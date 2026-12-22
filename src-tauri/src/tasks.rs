use serde::{Deserialize, Serialize};
use sqlx::{SqliteConnection, SqlitePool};
use tauri::State;

use crate::actors::{self, NewActor};
use crate::db::Database;
use crate::error::CommandError;
use crate::projects::DEFAULT_PROJECT_ID;
use crate::tags::{self, NewTag};

#[derive(Debug, PartialEq, Serialize, Deserialize)]
pub struct ActionNumber {
    number: i64,
    year: i64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Task {
    id: String,
    project_id: String,
    title: String,
    description: Option<String>,
    action_number: Option<ActionNumber>,
    tag_ids: Vec<String>,
    actor_ids: Vec<String>,
    completed_at: Option<String>,
    created_at: String,
}

#[derive(sqlx::FromRow)]
struct TaskRow {
    id: String,
    project_id: String,
    title: String,
    description: Option<String>,
    as_number: Option<i64>,
    as_year: Option<i64>,
    completed_at: Option<String>,
    created_at: String,
    /// Comma separated, like `actor_ids`.
    tag_ids: Option<String>,
    actor_ids: Option<String>,
}

fn split(ids: Option<String>) -> Vec<String> {
    ids.map(|ids| ids.split(',').map(str::to_string).collect())
        .unwrap_or_default()
}

impl From<TaskRow> for Task {
    fn from(row: TaskRow) -> Self {
        Self {
            id: row.id,
            project_id: row.project_id,
            title: row.title,
            description: row.description,
            action_number: row
                .as_number
                .zip(row.as_year)
                .map(|(number, year)| ActionNumber { number, year }),
            tag_ids: split(row.tag_ids),
            actor_ids: split(row.actor_ids),
            completed_at: row.completed_at,
            created_at: row.created_at,
        }
    }
}

/// Which tasks are listed.
#[derive(Debug, Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase")]
pub enum TaskView {
    All,
    Project {
        #[serde(rename = "projectId")]
        project_id: String,
    },
    Tag {
        #[serde(rename = "tagId")]
        tag_id: String,
    },
    Actor {
        #[serde(rename = "actorId")]
        actor_id: String,
    },
}

/// The editable fields of a task.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct TaskInput {
    id: String,
    project_id: String,
    title: String,
    description: Option<String>,
    action_number: Option<ActionNumber>,
    tag_ids: Vec<String>,
    new_tags: Vec<NewTag>,
    actor_ids: Vec<String>,
    new_actors: Vec<NewActor>,
}

#[tauri::command]
pub async fn list_tasks(
    database: State<'_, Database>,
    view: TaskView,
    completed: bool,
) -> Result<Vec<Task>, CommandError> {
    list(&database.pool()?, &view, completed).await
}

#[tauri::command]
pub async fn create_task(
    database: State<'_, Database>,
    task: TaskInput,
) -> Result<(), CommandError> {
    create(&database.pool()?, &task).await
}

#[tauri::command]
pub async fn update_task(
    database: State<'_, Database>,
    task: TaskInput,
) -> Result<(), CommandError> {
    update(&database.pool()?, &task).await
}

#[tauri::command]
pub async fn complete_task(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    complete(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn reopen_task(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    reopen(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn delete_task(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    delete(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn restore_task(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    restore(&database.pool()?, &id).await
}

/// Pending tasks come newest first; completed ones, last completed first.
async fn list(
    pool: &SqlitePool,
    view: &TaskView,
    completed: bool,
) -> Result<Vec<Task>, CommandError> {
    let (mut project_id, mut tag_id, mut actor_id) = (None, None, None);
    match view {
        TaskView::All => {}
        TaskView::Project { project_id: id } => project_id = Some(id.as_str()),
        TaskView::Tag { tag_id: id } => tag_id = Some(id.as_str()),
        TaskView::Actor { actor_id: id } => actor_id = Some(id.as_str()),
    }
    let rows: Vec<TaskRow> = sqlx::query_as(
        "SELECT tasks.id, tasks.project_id, tasks.title, tasks.description,
                tasks.as_number, tasks.as_year, tasks.completed_at, tasks.created_at,
                (SELECT group_concat(task_tags.tag_id)
                 FROM task_tags
                 JOIN tags ON tags.id = task_tags.tag_id AND tags.deleted_at IS NULL
                 WHERE task_tags.task_id = tasks.id AND task_tags.deleted_at IS NULL) AS tag_ids,
                (SELECT group_concat(task_actors.actor_id)
                 FROM task_actors
                 JOIN actors ON actors.id = task_actors.actor_id AND actors.deleted_at IS NULL
                 WHERE task_actors.task_id = tasks.id
                     AND task_actors.deleted_at IS NULL) AS actor_ids
         FROM tasks
         JOIN projects ON projects.id = tasks.project_id AND projects.deleted_at IS NULL
         WHERE tasks.deleted_at IS NULL
             AND (tasks.completed_at IS NOT NULL) = $1
             AND ($2 IS NULL OR tasks.project_id = $2)
             AND ($3 IS NULL OR EXISTS (
                 SELECT 1 FROM task_tags
                 WHERE task_id = tasks.id AND tag_id = $3 AND deleted_at IS NULL))
             AND ($4 IS NULL OR EXISTS (
                 SELECT 1 FROM task_actors
                 WHERE task_id = tasks.id AND actor_id = $4 AND deleted_at IS NULL))
         ORDER BY CASE WHEN $1 THEN tasks.completed_at ELSE tasks.created_at END DESC, tasks.id",
    )
    .bind(completed)
    .bind(project_id)
    .bind(tag_id)
    .bind(actor_id)
    .fetch_all(pool)
    .await?;
    Ok(rows.into_iter().map(Task::from).collect())
}

/// Saves a new task with its tags and actors, all or nothing.
async fn create(pool: &SqlitePool, task: &TaskInput) -> Result<(), CommandError> {
    let action = task.action_number.as_ref();
    let mut transaction = pool.begin().await?;
    let now = now(&mut transaction).await?;

    // Inserting from `projects` rejects a deleted or missing project.
    let result = sqlx::query(
        "INSERT INTO tasks
             (id, project_id, title, description, as_number, as_year, created_at, updated_at)
         SELECT $1, id, $3, $4, $5, $6, $7, $7
         FROM projects
         WHERE id = $2 AND deleted_at IS NULL",
    )
    .bind(&task.id)
    .bind(&task.project_id)
    .bind(&task.title)
    .bind(&task.description)
    .bind(action.map(|action| action.number))
    .bind(action.map(|action| action.year))
    .bind(&now)
    .execute(&mut *transaction)
    .await?;
    require_one_row(result.rows_affected(), "the project does not exist")?;

    tags::assign(
        &mut transaction,
        &task.id,
        &task.tag_ids,
        &task.new_tags,
        &now,
    )
    .await?;
    actors::assign(
        &mut transaction,
        &task.id,
        &task.actor_ids,
        &task.new_actors,
        &now,
    )
    .await?;
    transaction.commit().await?;
    Ok(())
}

/// Saves the changes of a task, its tags and its actors, all or nothing.
async fn update(pool: &SqlitePool, task: &TaskInput) -> Result<(), CommandError> {
    let action = task.action_number.as_ref();
    let mut transaction = pool.begin().await?;
    let now = now(&mut transaction).await?;

    let result = sqlx::query(
        "UPDATE tasks
         SET project_id = $2, title = $3, description = $4, as_number = $5, as_year = $6,
             updated_at = $7
         WHERE id = $1 AND deleted_at IS NULL
             AND EXISTS (SELECT 1 FROM projects WHERE id = $2 AND deleted_at IS NULL)",
    )
    .bind(&task.id)
    .bind(&task.project_id)
    .bind(&task.title)
    .bind(&task.description)
    .bind(action.map(|action| action.number))
    .bind(action.map(|action| action.year))
    .bind(&now)
    .execute(&mut *transaction)
    .await?;
    require_one_row(
        result.rows_affected(),
        "the task or the project does not exist",
    )?;

    tags::assign(
        &mut transaction,
        &task.id,
        &task.tag_ids,
        &task.new_tags,
        &now,
    )
    .await?;
    actors::assign(
        &mut transaction,
        &task.id,
        &task.actor_ids,
        &task.new_actors,
        &now,
    )
    .await?;
    transaction.commit().await?;
    Ok(())
}

async fn now(connection: &mut SqliteConnection) -> Result<String, CommandError> {
    let now = sqlx::query_scalar("SELECT strftime('%Y-%m-%dT%H:%M:%fZ', 'now')")
        .fetch_one(connection)
        .await?;
    Ok(now)
}

/// Completing twice keeps the first date.
async fn complete(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    change(
        pool,
        "UPDATE tasks
         SET completed_at = coalesce(completed_at, strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
        id,
    )
    .await
}

async fn reopen(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    change(
        pool,
        "UPDATE tasks
         SET completed_at = NULL, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
        id,
    )
    .await
}

async fn delete(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    change(
        pool,
        "UPDATE tasks
         SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
        id,
    )
    .await
}

/// Undoes a deletion. If the project was deleted meanwhile, the task goes to "Sin proyecto".
async fn restore(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE tasks
         SET deleted_at = NULL,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             project_id = coalesce(
                 (SELECT id FROM projects WHERE id = tasks.project_id AND deleted_at IS NULL), $2)
         WHERE id = $1 AND deleted_at IS NOT NULL",
    )
    .bind(id)
    .bind(DEFAULT_PROJECT_ID)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected(), "the task is not deleted")
}

/// Runs an update that must change exactly the task `$1`.
async fn change(pool: &SqlitePool, sql: &'static str, id: &str) -> Result<(), CommandError> {
    let result = sqlx::query(sql).bind(id).execute(pool).await?;
    require_one_row(result.rows_affected(), "the task does not exist")
}

fn require_one_row(rows: u64, message: &str) -> Result<(), CommandError> {
    if rows == 1 {
        Ok(())
    } else {
        Err(CommandError::failed(message))
    }
}

#[cfg(test)]
mod tests;
