use serde::Serialize;

use crate::db;

/// What a command tells the frontend when it fails.
#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum CommandError {
    DuplicateName,
    DatabaseUnavailable {
        path: String,
        detail: String,
    },
    /// The file chosen to restore is not a usable copy.
    InvalidBackup {
        detail: String,
    },
    Failed {
        detail: String,
    },
}

impl CommandError {
    pub fn failed(detail: impl Into<String>) -> Self {
        Self::Failed {
            detail: detail.into(),
        }
    }
}

impl From<sqlx::Error> for CommandError {
    fn from(error: sqlx::Error) -> Self {
        match &error {
            sqlx::Error::Database(cause) if cause.is_unique_violation() => Self::DuplicateName,
            _ => Self::failed(error.to_string()),
        }
    }
}

impl From<db::Error> for CommandError {
    fn from(error: db::Error) -> Self {
        match error {
            db::Error::NotABackup(detail) => Self::InvalidBackup { detail },
            other => Self::failed(other.to_string()),
        }
    }
}

impl From<tauri::Error> for CommandError {
    fn from(error: tauri::Error) -> Self {
        Self::failed(error.to_string())
    }
}

impl From<std::io::Error> for CommandError {
    fn from(error: std::io::Error) -> Self {
        db::Error::from(error).into()
    }
}
