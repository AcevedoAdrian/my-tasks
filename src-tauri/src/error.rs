use serde::Serialize;

/// What a command tells the frontend when it fails.
#[derive(Debug, Serialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum CommandError {
    DuplicateName,
    DatabaseUnavailable { path: String, detail: String },
    Failed { detail: String },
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
