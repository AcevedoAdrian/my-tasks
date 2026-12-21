use std::fs;
use std::path::{Path, PathBuf};

use sqlx::SqlitePool;

use crate::db::Error;

pub const BACKUPS_TO_KEEP: usize = 7;

const EXTENSION: &str = ".db";
const DATE_LENGTH: usize = "2026-01-01".len();

/// Copies the database into `directory`, unless there is already a copy from today.
/// `force` makes a copy anyway: it is used before applying migrations.
pub async fn back_up(
    pool: &SqlitePool,
    directory: &Path,
    prefix: &str,
    force: bool,
) -> Result<Option<PathBuf>, Error> {
    let timestamp: String =
        sqlx::query_scalar("SELECT strftime('%Y-%m-%d_%H-%M-%f', 'now', 'localtime')")
            .fetch_one(pool)
            .await?;
    let today = &timestamp[..DATE_LENGTH];

    fs::create_dir_all(directory)?;
    let has_copy_from_today = list(directory, prefix)?
        .iter()
        .any(|path| file_name(path).starts_with(&format!("{prefix}_{today}")));
    if has_copy_from_today && !force {
        return Ok(None);
    }

    let target = directory.join(format!("{prefix}_{timestamp}{EXTENSION}"));
    // Written under another name first, so a failed copy never counts as a backup.
    let partial = target.with_extension("partial");
    remove_if_exists(&partial)?;
    sqlx::query("VACUUM INTO $1")
        .bind(partial.to_string_lossy().into_owned())
        .execute(pool)
        .await?;
    fs::rename(&partial, &target)?;

    prune(directory, prefix)?;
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

fn file_name(path: &Path) -> String {
    path.file_name()
        .map(|name| name.to_string_lossy().into_owned())
        .unwrap_or_default()
}

fn remove_if_exists(path: &Path) -> Result<(), Error> {
    if path.exists() {
        fs::remove_file(path)?;
    }
    Ok(())
}
