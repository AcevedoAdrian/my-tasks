use std::fmt;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::{PoisonError, RwLock, RwLockReadGuard, RwLockWriteGuard};

use sqlx::SqlitePool;
use sqlx::migrate::Migrator;
use sqlx::sqlite::{SqliteConnectOptions, SqlitePoolOptions};

use crate::backups;
use crate::error::CommandError;

pub static MIGRATOR: Migrator = sqlx::migrate!("./migrations");

#[derive(Debug)]
pub enum Error {
    Io(std::io::Error),
    Sql(sqlx::Error),
    Migration(sqlx::migrate::MigrateError),
    /// A file chosen to restore that is not a usable copy of this app's database.
    NotABackup(String),
}

impl fmt::Display for Error {
    fn fmt(&self, formatter: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Io(error) => write!(formatter, "file error: {error}"),
            Self::Sql(error) => write!(formatter, "database error: {error}"),
            Self::Migration(error) => write!(formatter, "migration error: {error}"),
            Self::NotABackup(reason) => write!(formatter, "not a usable backup: {reason}"),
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
/// Restoring a backup replaces it while the app runs, so it sits behind a lock.
pub struct Database {
    location: Location,
    state: RwLock<State>,
}

struct State {
    pool: Result<SqlitePool, Unavailable>,
    /// Why today's automatic backup could not be made.
    backup_failure: Option<String>,
}

struct Unavailable {
    path: String,
    detail: String,
}

impl State {
    async fn open(location: &Location) -> Self {
        match open(location).await {
            Ok(opened) => Self {
                pool: Ok(opened.pool),
                backup_failure: opened.backup_failure,
            },
            Err(error) => Self {
                pool: Err(Unavailable {
                    path: location.database.display().to_string(),
                    detail: error.to_string(),
                }),
                backup_failure: None,
            },
        }
    }
}

impl Database {
    pub async fn load(location: Location) -> Self {
        let state = State::open(&location).await;
        Self {
            location,
            state: RwLock::new(state),
        }
    }

    pub fn location(&self) -> &Location {
        &self.location
    }

    /// A handle to the open database. It stops working if the database is closed.
    pub fn pool(&self) -> Result<SqlitePool, CommandError> {
        self.read()
            .pool
            .as_ref()
            .map(SqlitePool::clone)
            .map_err(|unavailable| CommandError::DatabaseUnavailable {
                path: unavailable.path.clone(),
                detail: unavailable.detail.clone(),
            })
    }

    pub fn backup_failure(&self) -> Option<String> {
        self.read().backup_failure.clone()
    }

    /// Waits for the running queries and closes the database, so its file can be replaced.
    pub async fn close(&self) {
        if let Ok(pool) = self.pool() {
            pool.close().await;
        }
    }

    /// Opens the database file again, as when the app starts.
    pub async fn reopen(&self) -> Result<(), CommandError> {
        let state = State::open(&self.location).await;
        *self.write() = state;
        self.pool().map(drop)
    }

    // A panic while holding the lock cannot leave the state half written: it is replaced whole.
    fn read(&self) -> RwLockReadGuard<'_, State> {
        self.state.read().unwrap_or_else(PoisonError::into_inner)
    }

    fn write(&self) -> RwLockWriteGuard<'_, State> {
        self.state.write().unwrap_or_else(PoisonError::into_inner)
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

/// An open database, and whether the automatic backup of the day failed.
pub struct Opened {
    pub pool: SqlitePool,
    pub backup_failure: Option<String>,
}

/// Opens the database, backs it up and applies the pending migrations.
/// The file is created only if it does not exist: an unreadable one is an error.
pub async fn open(location: &Location) -> Result<Opened, Error> {
    if let Some(parent) = location.database.parent() {
        fs::create_dir_all(parent)?;
    }
    let existed = location.database.exists();
    let pool = connect(&location.database).await?;

    let backup_failure = if existed {
        back_up_existing(&pool, location).await?
    } else {
        None
    };
    MIGRATOR.run(&pool).await?;
    Ok(Opened {
        pool,
        backup_failure,
    })
}

pub async fn connect(database: &Path) -> Result<SqlitePool, Error> {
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
/// Otherwise the app opens and the reason is returned, so it can be shown.
async fn back_up_existing(pool: &SqlitePool, location: &Location) -> Result<Option<String>, Error> {
    let migrating = has_pending_migrations(pool).await?;
    let result = backups::back_up(pool, &location.backups, location.backup_prefix, migrating).await;

    match result {
        Err(error) if migrating => Err(error),
        Err(error) => {
            eprintln!("daily backup failed: {error}");
            Ok(Some(error.to_string()))
        }
        Ok(_) => Ok(None),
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
