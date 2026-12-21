use serde::{Deserialize, Serialize};
use sqlx::{SqliteConnection, SqlitePool};
use tauri::State;

use crate::db::Database;
use crate::error::CommandError;

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Tag {
    id: String,
    name: String,
    color: String,
    pending_count: i64,
}

/// A tag written in the task editor that does not exist yet.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NewTag {
    pub id: String,
    pub name: String,
    pub name_key: String,
    pub color: String,
}

#[tauri::command]
pub async fn list_tags(database: State<'_, Database>) -> Result<Vec<Tag>, CommandError> {
    list(database.pool()?).await
}

#[tauri::command]
pub async fn create_tag(
    database: State<'_, Database>,
    id: String,
    name: String,
    name_key: String,
    color: String,
) -> Result<(), CommandError> {
    let tag = NewTag {
        id,
        name,
        name_key,
        color,
    };
    create(database.pool()?, &tag).await
}

#[tauri::command]
pub async fn update_tag(
    database: State<'_, Database>,
    id: String,
    name: String,
    name_key: String,
    color: String,
) -> Result<(), CommandError> {
    let tag = NewTag {
        id,
        name,
        name_key,
        color,
    };
    update(database.pool()?, &tag).await
}

#[tauri::command]
pub async fn count_tag_tasks(
    database: State<'_, Database>,
    id: String,
) -> Result<i64, CommandError> {
    count_tasks(database.pool()?, &id).await
}

#[tauri::command]
pub async fn delete_tag(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    delete(database.pool()?, &id).await
}

async fn list(pool: &SqlitePool) -> Result<Vec<Tag>, CommandError> {
    let tags = sqlx::query_as(
        "SELECT tags.id, tags.name, tags.color, count(tasks.id) AS pending_count
         FROM tags
         LEFT JOIN task_tags ON task_tags.tag_id = tags.id AND task_tags.deleted_at IS NULL
         LEFT JOIN tasks ON tasks.id = task_tags.task_id
             AND tasks.completed_at IS NULL AND tasks.deleted_at IS NULL
         WHERE tags.deleted_at IS NULL
         GROUP BY tags.id",
    )
    .fetch_all(pool)
    .await?;
    Ok(tags)
}

async fn create(pool: &SqlitePool, tag: &NewTag) -> Result<(), CommandError> {
    sqlx::query(
        "INSERT INTO tags (id, name, name_key, color, created_at, updated_at)
         VALUES ($1, $2, $3, $4,
                 strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))",
    )
    .bind(&tag.id)
    .bind(&tag.name)
    .bind(&tag.name_key)
    .bind(&tag.color)
    .execute(pool)
    .await?;
    Ok(())
}

async fn update(pool: &SqlitePool, tag: &NewTag) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE tags
         SET name = $2, name_key = $3, color = $4,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
    )
    .bind(&tag.id)
    .bind(&tag.name)
    .bind(&tag.name_key)
    .bind(&tag.color)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected())
}

/// Pending and completed tasks that have the tag.
async fn count_tasks(pool: &SqlitePool, id: &str) -> Result<i64, CommandError> {
    let count = sqlx::query_scalar(
        "SELECT count(*)
         FROM task_tags
         JOIN tasks ON tasks.id = task_tags.task_id AND tasks.deleted_at IS NULL
         WHERE task_tags.tag_id = $1 AND task_tags.deleted_at IS NULL",
    )
    .bind(id)
    .fetch_one(pool)
    .await?;
    Ok(count)
}

/// The assignments are kept, so that the tag can be restored with them.
async fn delete(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE tags
         SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
    )
    .bind(id)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected())
}

/// Leaves the task with exactly these tags, creating the new ones. Runs inside the
/// transaction that saves the task.
pub async fn assign(
    connection: &mut SqliteConnection,
    task_id: &str,
    tag_ids: &[String],
    new_tags: &[NewTag],
    now: &str,
) -> Result<(), CommandError> {
    let mut wanted = tag_ids.to_vec();
    for tag in new_tags {
        wanted.push(find_or_create(connection, tag, now).await?);
    }

    // Assignments of deleted tags are not listed here, so they are never touched.
    let current: Vec<String> = sqlx::query_scalar(
        "SELECT task_tags.tag_id
         FROM task_tags
         JOIN tags ON tags.id = task_tags.tag_id AND tags.deleted_at IS NULL
         WHERE task_tags.task_id = $1 AND task_tags.deleted_at IS NULL",
    )
    .bind(task_id)
    .fetch_all(&mut *connection)
    .await?;

    for tag_id in current.iter().filter(|id| !wanted.contains(id)) {
        sqlx::query(
            "UPDATE task_tags SET deleted_at = $3, updated_at = $3
             WHERE task_id = $1 AND tag_id = $2",
        )
        .bind(task_id)
        .bind(tag_id)
        .bind(now)
        .execute(&mut *connection)
        .await?;
    }

    for tag_id in wanted.iter().filter(|id| !current.contains(id)) {
        // Selecting from `tags` rejects a deleted or missing tag.
        let result = sqlx::query(
            "INSERT INTO task_tags (task_id, tag_id, created_at, updated_at)
             SELECT $1, id, $3, $3 FROM tags WHERE id = $2 AND deleted_at IS NULL
             ON CONFLICT (task_id, tag_id)
                 DO UPDATE SET deleted_at = NULL, updated_at = excluded.updated_at",
        )
        .bind(task_id)
        .bind(tag_id)
        .bind(now)
        .execute(&mut *connection)
        .await?;
        require_one_row(result.rows_affected())?;
    }
    Ok(())
}

/// Returns the ID of the tag with that name, inserting it if there is none.
async fn find_or_create(
    connection: &mut SqliteConnection,
    tag: &NewTag,
    now: &str,
) -> Result<String, CommandError> {
    sqlx::query(
        "INSERT INTO tags (id, name, name_key, color, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $5)
         ON CONFLICT (name_key) WHERE deleted_at IS NULL DO NOTHING",
    )
    .bind(&tag.id)
    .bind(&tag.name)
    .bind(&tag.name_key)
    .bind(&tag.color)
    .bind(now)
    .execute(&mut *connection)
    .await?;
    let id = sqlx::query_scalar("SELECT id FROM tags WHERE name_key = $1 AND deleted_at IS NULL")
        .bind(&tag.name_key)
        .fetch_one(&mut *connection)
        .await?;
    Ok(id)
}

fn require_one_row(rows: u64) -> Result<(), CommandError> {
    if rows == 1 {
        Ok(())
    } else {
        Err(CommandError::failed("the tag does not exist"))
    }
}

#[cfg(test)]
mod tests;
