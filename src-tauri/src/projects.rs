use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;
use tauri::State;

use crate::db::Database;
use crate::error::CommandError;

/// "Sin proyecto", inserted by the initial migration.
pub const DEFAULT_PROJECT_ID: &str = "00000000-0000-4000-8000-000000000001";

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Project {
    id: String,
    name: String,
    pending_count: i64,
    /// Together with the pending ones, the overall progress.
    completed_count: i64,
}

#[derive(Debug, PartialEq, Serialize, sqlx::FromRow)]
pub struct TaskCount {
    pending: i64,
    completed: i64,
}

/// What happens to the tasks of a deleted project.
#[derive(Debug, Clone, Copy, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum TaskHandling {
    Move,
    Delete,
}

#[tauri::command]
pub async fn list_projects(database: State<'_, Database>) -> Result<Vec<Project>, CommandError> {
    list(&database.pool()?).await
}

#[tauri::command]
pub async fn create_project(
    database: State<'_, Database>,
    id: String,
    name: String,
    name_key: String,
) -> Result<(), CommandError> {
    create(&database.pool()?, &id, &name, &name_key).await
}

#[tauri::command]
pub async fn rename_project(
    database: State<'_, Database>,
    id: String,
    name: String,
    name_key: String,
) -> Result<(), CommandError> {
    rename(&database.pool()?, &id, &name, &name_key).await
}

#[tauri::command]
pub async fn count_project_tasks(
    database: State<'_, Database>,
    id: String,
) -> Result<TaskCount, CommandError> {
    count_tasks(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn delete_project(
    database: State<'_, Database>,
    id: String,
    tasks: TaskHandling,
) -> Result<(), CommandError> {
    delete(&database.pool()?, &id, tasks).await
}

async fn list(pool: &SqlitePool) -> Result<Vec<Project>, CommandError> {
    let projects = sqlx::query_as(
        "SELECT projects.id, projects.name,
                count(tasks.id) FILTER (WHERE tasks.completed_at IS NULL) AS pending_count,
                count(tasks.id) FILTER (WHERE tasks.completed_at IS NOT NULL) AS completed_count
         FROM projects
         LEFT JOIN tasks ON tasks.project_id = projects.id AND tasks.deleted_at IS NULL
         WHERE projects.deleted_at IS NULL
         GROUP BY projects.id",
    )
    .fetch_all(pool)
    .await?;
    Ok(projects)
}

async fn create(
    pool: &SqlitePool,
    id: &str,
    name: &str,
    name_key: &str,
) -> Result<(), CommandError> {
    sqlx::query(
        "INSERT INTO projects (id, name, name_key, created_at, updated_at)
         VALUES ($1, $2, $3,
                 strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))",
    )
    .bind(id)
    .bind(name)
    .bind(name_key)
    .execute(pool)
    .await?;
    Ok(())
}

async fn rename(
    pool: &SqlitePool,
    id: &str,
    name: &str,
    name_key: &str,
) -> Result<(), CommandError> {
    reject_default(id)?;
    let result = sqlx::query(
        "UPDATE projects
         SET name = $1, name_key = $2, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $3 AND deleted_at IS NULL",
    )
    .bind(name)
    .bind(name_key)
    .bind(id)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected())
}

async fn count_tasks(pool: &SqlitePool, id: &str) -> Result<TaskCount, CommandError> {
    let count = sqlx::query_as(
        "SELECT count(*) FILTER (WHERE completed_at IS NULL) AS pending,
                count(*) FILTER (WHERE completed_at IS NOT NULL) AS completed
         FROM tasks
         WHERE project_id = $1 AND deleted_at IS NULL",
    )
    .bind(id)
    .fetch_one(pool)
    .await?;
    Ok(count)
}

/// Moves or deletes the tasks and deletes the project, all or nothing.
async fn delete(pool: &SqlitePool, id: &str, tasks: TaskHandling) -> Result<(), CommandError> {
    reject_default(id)?;
    let mut transaction = pool.begin().await?;

    // One timestamp for everything, to know what was deleted together.
    let now: String = sqlx::query_scalar("SELECT strftime('%Y-%m-%dT%H:%M:%fZ', 'now')")
        .fetch_one(&mut *transaction)
        .await?;

    let update_tasks = match tasks {
        TaskHandling::Move => sqlx::query(
            "UPDATE tasks SET project_id = $3, updated_at = $1
             WHERE project_id = $2 AND deleted_at IS NULL",
        )
        .bind(&now)
        .bind(id)
        .bind(DEFAULT_PROJECT_ID),
        TaskHandling::Delete => sqlx::query(
            "UPDATE tasks SET deleted_at = $1, updated_at = $1
             WHERE project_id = $2 AND deleted_at IS NULL",
        )
        .bind(&now)
        .bind(id),
    };
    update_tasks.execute(&mut *transaction).await?;

    let deleted = sqlx::query(
        "UPDATE projects SET deleted_at = $1, updated_at = $1
         WHERE id = $2 AND deleted_at IS NULL",
    )
    .bind(&now)
    .bind(id)
    .execute(&mut *transaction)
    .await?;
    require_one_row(deleted.rows_affected())?;

    transaction.commit().await?;
    Ok(())
}

fn reject_default(id: &str) -> Result<(), CommandError> {
    if id == DEFAULT_PROJECT_ID {
        return Err(CommandError::failed(
            "the default project cannot be changed",
        ));
    }
    Ok(())
}

fn require_one_row(rows: u64) -> Result<(), CommandError> {
    if rows == 1 {
        Ok(())
    } else {
        Err(CommandError::failed("the project does not exist"))
    }
}

#[cfg(test)]
mod tests;
