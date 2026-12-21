//! The tags and actors of a task: rows that are soft deleted and brought back.

use sqlx::SqliteConnection;

use crate::error::CommandError;

/// The statements for one of the tables that link tasks with something else.
pub struct Links {
    /// IDs assigned to the task `$1`. Deleted records are left out, so they are never touched.
    pub current: &'static str,
    /// Removes `$2` from the task `$1` at `$3`.
    pub remove: &'static str,
    /// Assigns `$2` to the task `$1` at `$3`. Changes no row if `$2` does not exist.
    pub add: &'static str,
}

/// Leaves the task with exactly these IDs assigned.
pub async fn replace(
    connection: &mut SqliteConnection,
    links: &Links,
    task_id: &str,
    wanted: &[String],
    now: &str,
) -> Result<(), CommandError> {
    let current: Vec<String> = sqlx::query_scalar(links.current)
        .bind(task_id)
        .fetch_all(&mut *connection)
        .await?;

    for id in current.iter().filter(|id| !wanted.contains(id)) {
        sqlx::query(links.remove)
            .bind(task_id)
            .bind(id)
            .bind(now)
            .execute(&mut *connection)
            .await?;
    }

    for id in wanted.iter().filter(|id| !current.contains(id)) {
        let result = sqlx::query(links.add)
            .bind(task_id)
            .bind(id)
            .bind(now)
            .execute(&mut *connection)
            .await?;
        if result.rows_affected() != 1 {
            return Err(CommandError::failed("the assigned record does not exist"));
        }
    }
    Ok(())
}
