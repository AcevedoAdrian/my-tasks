use std::ffi::OsString;
use std::fs;
use std::io;
use std::path::{Path, PathBuf};

use sqlx::SqlitePool;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_dialog::{DialogExt, FilePath};

use crate::db::{self, Database, Error, MIGRATOR};
use crate::error::CommandError;

pub const BACKUPS_TO_KEEP: usize = 7;

const EXTENSION: &str = ".db";
const DATE_LENGTH: usize = "2026-01-01".len();
/// Copies of the data that a restore replaces. They have their own prefix, so the
/// automatic copies of each day never push them out.
const BEFORE_RESTORE: &str = "before-restore";
const STAGED: &str = ".restoring";
const FILE_FILTER: &str = "Base de datos";

/// Copies the database into `directory`, unless there is already a copy from today.
/// `force` makes a copy anyway: it is used before applying migrations.
pub async fn back_up(
    pool: &SqlitePool,
    directory: &Path,
    prefix: &str,
    force: bool,
) -> Result<Option<PathBuf>, Error> {
    let timestamp = timestamp().await?;
    let today = &timestamp[..DATE_LENGTH];

    fs::create_dir_all(directory)?;
    let has_copy_from_today = list(directory, prefix)?
        .iter()
        .any(|path| file_name(path).starts_with(&format!("{prefix}_{today}")));
    if has_copy_from_today && !force {
        return Ok(None);
    }

    let target = directory.join(format!("{prefix}_{timestamp}{EXTENSION}"));
    write_copy(pool, &target).await?;

    prune(directory, prefix)?;
    Ok(Some(target))
}

/// Writes a consistent copy of the database to `target`, replacing what is there.
async fn write_copy(pool: &SqlitePool, target: &Path) -> Result<(), Error> {
    // Written under another name first, so a failed copy never counts as a backup.
    let partial = appended(target, ".partial");
    remove_if_exists(&partial)?;
    let written = sqlx::query("VACUUM INTO $1")
        .bind(partial.to_string_lossy().into_owned())
        .execute(pool)
        .await;
    if let Err(error) = written {
        remove_if_exists(&partial)?;
        return Err(error.into());
    }
    fs::rename(&partial, target)?;
    Ok(())
}

/// Copies the database to a file the user chose.
pub async fn export(pool: &SqlitePool, database: &Path, destination: &Path) -> Result<(), Error> {
    if is_same_file(destination, database) {
        return Err(io::Error::other("the copy cannot replace the database itself").into());
    }
    write_copy(pool, destination).await
}

/// Replaces all the data with the copy in `source`, and returns where the data it
/// replaces were kept. Nothing changes if the copy is not usable.
pub async fn restore(database: &Database, source: &Path) -> Result<Option<PathBuf>, CommandError> {
    let live = &database.location().database;
    if is_same_file(source, live) {
        return Err(Error::NotABackup("it is the database in use".into()).into());
    }

    let staged = appended(live, STAGED);
    let result = swap_in(database, source, &staged).await;
    if result.is_err() {
        // A leftover staged file would be taken for a database that is being restored.
        let _ = remove_with_sidecars(&staged);
    }
    result
}

async fn swap_in(
    database: &Database,
    source: &Path,
    staged: &Path,
) -> Result<Option<PathBuf>, CommandError> {
    let live = &database.location().database;
    remove_with_sidecars(staged)?;
    fs::copy(source, staged)?;
    check(staged).await?;

    let kept = keep_current(database).await?;

    database.close().await;
    remove_sidecars(live)?;
    if let Err(error) = fs::rename(staged, live) {
        // The old file is still in place.
        let _ = database.reopen().await;
        return Err(Error::from(error).into());
    }
    database.reopen().await?;
    Ok(kept)
}

/// Opens the staged copy and brings it up to date. This also proves that the file is
/// intact, belongs to this app and was not made by a newer version of it.
async fn check(staged: &Path) -> Result<(), Error> {
    let not_a_backup = |reason: String| Error::NotABackup(reason);
    let pool = db::connect(staged)
        .await
        .map_err(|error| not_a_backup(error.to_string()))?;

    let result = check_contents(&pool).await;
    pool.close().await;
    remove_sidecars(staged)?;
    result
}

async fn check_contents(pool: &SqlitePool) -> Result<(), Error> {
    let not_a_backup = |reason: &str| Error::NotABackup(reason.into());

    let integrity: String = sqlx::query_scalar("PRAGMA integrity_check")
        .fetch_one(pool)
        .await
        .map_err(|error| Error::NotABackup(error.to_string()))?;
    if integrity != "ok" {
        return Err(not_a_backup("the file is damaged"));
    }
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM sqlite_master WHERE name = '_sqlx_migrations')",
    )
    .fetch_one(pool)
    .await?;
    if !has_history {
        return Err(not_a_backup("it is not a copy of this app"));
    }
    MIGRATOR
        .run(pool)
        .await
        .map_err(|error| Error::NotABackup(error.to_string()))
}

/// Saves the data in use before they are replaced. If the database cannot be opened,
/// its file is copied as it is.
async fn keep_current(database: &Database) -> Result<Option<PathBuf>, Error> {
    let location = database.location();
    let prefix = format!("{}-{BEFORE_RESTORE}", location.backup_prefix);

    if let Ok(pool) = database.pool() {
        return back_up(&pool, &location.backups, &prefix, true).await;
    }
    if !location.database.exists() {
        return Ok(None);
    }
    fs::create_dir_all(&location.backups)?;
    let target = location
        .backups
        .join(format!("{prefix}_{}{EXTENSION}", timestamp().await?));
    fs::copy(&location.database, &target)?;
    prune(&location.backups, &prefix)?;
    Ok(Some(target))
}

/// Backups with this prefix, oldest first.
pub fn list(directory: &Path, prefix: &str) -> Result<Vec<PathBuf>, Error> {
    let start = format!("{prefix}_");
    let mut backups = Vec::new();
    for entry in fs::read_dir(directory)? {
        let path = entry?.path();
        let name = file_name(&path);
        if name.starts_with(&start) && name.ends_with(EXTENSION) {
            backups.push(path);
        }
    }
    backups.sort();
    Ok(backups)
}

fn prune(directory: &Path, prefix: &str) -> Result<(), Error> {
    let backups = list(directory, prefix)?;
    let excess = backups.len().saturating_sub(BACKUPS_TO_KEEP);
    for old in &backups[..excess] {
        fs::remove_file(old)?;
    }
    Ok(())
}

/// Local date and time for the names of the copies. It does not depend on the database
/// in use, which may be the one that cannot be opened.
async fn timestamp() -> Result<String, Error> {
    let pool = db::connect(Path::new(":memory:")).await?;
    let timestamp = sqlx::query_scalar("SELECT strftime('%Y-%m-%d_%H-%M-%f', 'now', 'localtime')")
        .fetch_one(&pool)
        .await?;
    pool.close().await;
    Ok(timestamp)
}

fn file_name(path: &Path) -> String {
    path.file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default()
}

fn appended(path: &Path, suffix: &str) -> PathBuf {
    let mut name: OsString = path.as_os_str().to_owned();
    name.push(suffix);
    PathBuf::from(name)
}

fn is_same_file(a: &Path, b: &Path) -> bool {
    matches!((fs::canonicalize(a), fs::canonicalize(b)), (Ok(a), Ok(b)) if a == b)
}

fn remove_if_exists(path: &Path) -> Result<(), io::Error> {
    match fs::remove_file(path) {
        Err(error) if error.kind() != io::ErrorKind::NotFound => Err(error),
        _ => Ok(()),
    }
}

/// The files SQLite keeps next to a database while it is open. They belong to the
/// database that was there: one left behind would be applied to its replacement.
fn remove_sidecars(database: &Path) -> Result<(), io::Error> {
    remove_if_exists(&appended(database, "-wal"))?;
    remove_if_exists(&appended(database, "-shm"))
}

fn remove_with_sidecars(database: &Path) -> Result<(), io::Error> {
    remove_sidecars(database)?;
    remove_if_exists(database)
}

/// Asks where to save a copy. `None` if the user cancels.
#[tauri::command]
pub async fn choose_export_file(
    app: AppHandle,
    database: State<'_, Database>,
) -> Result<Option<String>, CommandError> {
    let name = format!(
        "{}-{}{EXTENSION}",
        database.location().backup_prefix,
        &timestamp().await?[..DATE_LENGTH]
    );
    let chosen = pick(move || {
        let dialog = app
            .dialog()
            .file()
            .set_title("Exportar respaldo")
            .set_file_name(name)
            .add_filter(FILE_FILTER, &["db"]);
        with_parent(&app, dialog).blocking_save_file()
    })
    .await?;
    Ok(chosen)
}

/// Asks which copy to restore, starting in the folder of the automatic ones.
/// `None` if the user cancels.
#[tauri::command]
pub async fn choose_restore_file(
    app: AppHandle,
    database: State<'_, Database>,
) -> Result<Option<String>, CommandError> {
    let folder = database.location().backups.clone();
    let chosen = pick(move || {
        let mut dialog = app
            .dialog()
            .file()
            .set_title("Restaurar respaldo")
            .add_filter(FILE_FILTER, &["db"]);
        if folder.is_dir() {
            dialog = dialog.set_directory(folder);
        }
        with_parent(&app, dialog).blocking_pick_file()
    })
    .await?;
    Ok(chosen)
}

fn with_parent<R: tauri::Runtime>(
    app: &AppHandle<R>,
    dialog: tauri_plugin_dialog::FileDialogBuilder<R>,
) -> tauri_plugin_dialog::FileDialogBuilder<R> {
    match app.get_webview_window("main") {
        Some(window) => dialog.set_parent(&window),
        None => dialog,
    }
}

/// Runs a dialog off the async threads, because it waits for the user.
async fn pick(
    dialog: impl FnOnce() -> Option<FilePath> + Send + 'static,
) -> Result<Option<String>, CommandError> {
    let chosen = tauri::async_runtime::spawn_blocking(dialog)
        .await
        .map_err(|error| CommandError::failed(error.to_string()))?;
    chosen
        .map(|file| file.into_path())
        .transpose()
        .map(|path| path.map(|path| path.to_string_lossy().into_owned()))
        .map_err(|error| CommandError::failed(error.to_string()))
}

#[tauri::command]
pub async fn export_backup(
    database: State<'_, Database>,
    destination: String,
) -> Result<(), CommandError> {
    let pool = database.pool()?;
    export(
        &pool,
        &database.location().database,
        Path::new(&destination),
    )
    .await?;
    Ok(())
}

/// Returns where the data it replaced were kept, if there were any.
#[tauri::command]
pub async fn restore_backup(
    database: State<'_, Database>,
    source: String,
) -> Result<Option<String>, CommandError> {
    let kept = restore(&database, Path::new(&source)).await?;
    Ok(kept.map(|path| path.to_string_lossy().into_owned()))
}

/// Why today's automatic backup was not made, if it was not.
#[tauri::command]
pub fn automatic_backup_failure(database: State<'_, Database>) -> Option<String> {
    database.backup_failure()
}

#[cfg(test)]
mod tests;
