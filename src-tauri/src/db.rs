use std::fmt;
use std::fs;
use std::path::{Path, PathBuf};

use sqlx::SqlitePool;
use sqlx::migrate::Migrator;
use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

use crate::backups;
use crate::error::CommandError;

static MIGRATOR: Migrator = sqlx::migrate!("./migrations");

#[derive(Debug)]
pub enum Error {
    Io(std::io::Error),
    Sql(sqlx::Error),
    Migration(sqlx::migrate::MigrateError),
}

impl fmt::Display for Error {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(error) => write!(formatter, "file error: {error}"),
            Self::Sql(error) => write!(formatter, "database error: {error}"),
            Self::Migration(error) => write!(formatter, "migration error: {error}"),
        }
    }
}

impl std::error::Error for Error {}

impl From<std::io::Error> for Error {
    fn from(error: std::io::Error) -> Self {
        Self::Io(error)
    }
}

impl From<sqlx::Error> for Error {
    fn from(error: sqlx::Error) -> Self {
        Self::Sql(error)
    }
}

impl From<sqlx::migrate::MigrateError> for Error {
    fn from(error: sqlx::migrate::MigrateError) -> Self {
        Self::Migration(error)
    }
}

/// The database the commands use, or why it could not be opened.
pub struct Database(Result<SqlitePool, Unavailable>);

struct Unavailable {
    path: String,
    detail: String,
}

impl Database {
    pub async fn load(location: &Location) -> Self {
        Self(open(location).await.map_err(|error| Unavailable {
            path: location.database.display().to_string(),
            detail: error.to_string(),
        }))
    }

    pub fn pool(&self) -> Result<&SqlitePool, CommandError> {
        self.0
            .as_ref()
            .map_err(|unavailable| CommandError::DatabaseUnavailable {
                path: unavailable.path.clone(),
                detail: unavailable.detail.clone(),
            })
    }
}

/// Where the database and its backups live. Development uses its own files.
pub struct Location {
    pub database: PathBuf,
    pub backups: PathBuf,
    pub backup_prefix: &'static str,
}

impl Location {
    pub fn new(data_dir: &Path, is_dev: bool) -> Self {
        let (name, backups) = if is_dev {
            ("mis-tareas-dev", "backups-dev")
        } else {
            ("mis-tareas", "backups")
        };
        Self {
            database: data_dir.join(format!("{name}.db")),
            backups: data_dir.join(backups),
            backup_prefix: name,
        }
    }
}

/// Opens the database, backs it up and applies the pending migrations.
/// The file is created only if it does not exist: an unreadable one is an error.
pub async fn open(location: &Location) -> Result<SqlitePool, Error> {
    if let Some(parent) = location.database.parent() {
        fs::create_dir_all(parent)?;
    }
    let existed = location.database.exists();
    let pool = connect(&location.database).await?;

    if existed {
        back_up_existing(&pool, location).await?;
    }
    MIGRATOR.run(&pool).await?;
    Ok(pool)
}

async fn connect(database: &Path) -> Result<SqlitePool, Error> {
    let options = SqliteConnectOptions::new()
        .filename(database)
        .create_if_missing(true)
        .foreign_keys(true);
    // A single connection serializes writes, so transactions never find the database busy.
    let pool = SqlitePoolOptions::new()
        .max_connections(1)
        .connect_with(options)
        .await?;
    Ok(pool)
}

/// A failed backup stops the app only when a migration is about to change the database.
async fn back_up_existing(pool: &SqlitePool, location: &Location) -> Result<(), Error> {
    let migrating = has_pending_migrations(pool).await?;
    let result = backups::back_up(pool, &location.backups, location.backup_prefix, migrating).await;

    match result {
        Err(error) if migrating => Err(error),
        Err(error) => {
            eprintln!("daily backup failed: {error}");
            Ok(())
        }
        Ok(_) => Ok(()),
    }
}

async fn has_pending_migrations(pool: &SqlitePool) -> Result<bool, Error> {
    let has_history: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM sqlite_master WHERE name = '_sqlx_migrations')",
    )
    .fetch_one(pool)
    .await?;
    if !has_history {
        return Ok(true);
    }
    let applied: Vec<i64> = sqlx::query_scalar("SELECT version FROM _sqlx_migrations")
        .fetch_all(pool)
        .await?;
    Ok(MIGRATOR
        .iter()
        .any(|migration| !applied.contains(&migration.version)))
}

/// A migrated database that lives only in memory.
#[cfg(test)]
pub async fn open_in_memory() -> SqlitePool {
    let pool = connect(Path::new(":memory:")).await.unwrap();
    MIGRATOR.run(&pool).await.unwrap();
    pool
}

#[cfg(test)]
mod tests;
