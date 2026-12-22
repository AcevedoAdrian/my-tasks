use serde::{Deserialize, Serialize};
use sqlx::{SqliteConnection, SqlitePool};
use tauri::State;

use crate::assignments::{self, Links};
use crate::db::Database;
use crate::error::CommandError;

#[derive(Debug, Serialize, sqlx::FromRow)]
#[serde(rename_all = "camelCase")]
pub struct Actor {
    id: String,
    type_id: String,
    name: String,
    pending_count: i64,
}

#[derive(Debug, Serialize, sqlx::FromRow)]
pub struct ActorType {
    id: String,
    name: String,
}

/// A type written in the "Nuevo actor" dialog that does not exist yet.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NewActorType {
    id: String,
    name: String,
    name_key: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum TypeChoice {
    Existing(String),
    New(NewActorType),
}

/// An actor written in the task editor that does not exist yet.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NewActor {
    id: String,
    name: String,
    name_key: String,
    actor_type: TypeChoice,
}

#[cfg(test)]
impl NewActor {
    /// Named like its ID, for the tests of other modules.
    pub fn of_type(id: &str, type_id: &str) -> Self {
        Self {
            id: id.to_string(),
            name: id.to_string(),
            name_key: id.to_string(),
            actor_type: TypeChoice::Existing(type_id.to_string()),
        }
    }
}

#[tauri::command]
pub async fn list_actors(database: State<'_, Database>) -> Result<Vec<Actor>, CommandError> {
    list(&database.pool()?).await
}

#[tauri::command]
pub async fn list_actor_types(
    database: State<'_, Database>,
) -> Result<Vec<ActorType>, CommandError> {
    list_types(&database.pool()?).await
}

#[tauri::command]
pub async fn update_actor(
    database: State<'_, Database>,
    id: String,
    type_id: String,
    name: String,
    name_key: String,
) -> Result<(), CommandError> {
    update(&database.pool()?, &id, &type_id, &name, &name_key).await
}

#[tauri::command]
pub async fn count_actor_tasks(
    database: State<'_, Database>,
    id: String,
) -> Result<i64, CommandError> {
    count_tasks(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn delete_actor(database: State<'_, Database>, id: String) -> Result<(), CommandError> {
    delete(&database.pool()?, &id).await
}

#[tauri::command]
pub async fn rename_actor_type(
    database: State<'_, Database>,
    id: String,
    name: String,
    name_key: String,
) -> Result<(), CommandError> {
    rename_type(&database.pool()?, &id, &name, &name_key).await
}

#[tauri::command]
pub async fn delete_actor_type(
    database: State<'_, Database>,
    id: String,
) -> Result<(), CommandError> {
    delete_type(&database.pool()?, &id).await
}

async fn list(pool: &SqlitePool) -> Result<Vec<Actor>, CommandError> {
    let actors = sqlx::query_as(
        "SELECT actors.id, actors.type_id, actors.name, count(tasks.id) AS pending_count
         FROM actors
         LEFT JOIN task_actors ON task_actors.actor_id = actors.id
             AND task_actors.deleted_at IS NULL
         LEFT JOIN tasks ON tasks.id = task_actors.task_id
             AND tasks.completed_at IS NULL AND tasks.deleted_at IS NULL
         WHERE actors.deleted_at IS NULL
         GROUP BY actors.id",
    )
    .fetch_all(pool)
    .await?;
    Ok(actors)
}

async fn list_types(pool: &SqlitePool) -> Result<Vec<ActorType>, CommandError> {
    let types = sqlx::query_as("SELECT id, name FROM actor_types WHERE deleted_at IS NULL")
        .fetch_all(pool)
        .await?;
    Ok(types)
}

async fn update(
    pool: &SqlitePool,
    id: &str,
    type_id: &str,
    name: &str,
    name_key: &str,
) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE actors
         SET type_id = $2, name = $3, name_key = $4,
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL
             AND EXISTS (SELECT 1 FROM actor_types WHERE id = $2 AND deleted_at IS NULL)",
    )
    .bind(id)
    .bind(type_id)
    .bind(name)
    .bind(name_key)
    .execute(pool)
    .await?;
    require_one_row(
        result.rows_affected(),
        "the actor or the type does not exist",
    )
}

/// Pending and completed tasks that have the actor.
async fn count_tasks(pool: &SqlitePool, id: &str) -> Result<i64, CommandError> {
    let count = sqlx::query_scalar(
        "SELECT count(*)
         FROM task_actors
         JOIN tasks ON tasks.id = task_actors.task_id AND tasks.deleted_at IS NULL
         WHERE task_actors.actor_id = $1 AND task_actors.deleted_at IS NULL",
    )
    .bind(id)
    .fetch_one(pool)
    .await?;
    Ok(count)
}

/// The assignments are kept, so that the actor can be restored with them.
async fn delete(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE actors
         SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
    )
    .bind(id)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected(), "the actor does not exist")
}

async fn rename_type(
    pool: &SqlitePool,
    id: &str,
    name: &str,
    name_key: &str,
) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE actor_types
         SET name = $2, name_key = $3, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL",
    )
    .bind(id)
    .bind(name)
    .bind(name_key)
    .execute(pool)
    .await?;
    require_one_row(result.rows_affected(), "the type does not exist")
}

/// Only a type without actors can be deleted.
async fn delete_type(pool: &SqlitePool, id: &str) -> Result<(), CommandError> {
    let result = sqlx::query(
        "UPDATE actor_types
         SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE id = $1 AND deleted_at IS NULL
             AND NOT EXISTS (SELECT 1 FROM actors WHERE type_id = $1 AND deleted_at IS NULL)",
    )
    .bind(id)
    .execute(pool)
    .await?;
    require_one_row(
        result.rows_affected(),
        "the type does not exist or has actors",
    )
}

const LINKS: Links = Links {
    current: "SELECT task_actors.actor_id
              FROM task_actors
              JOIN actors ON actors.id = task_actors.actor_id AND actors.deleted_at IS NULL
              WHERE task_actors.task_id = $1 AND task_actors.deleted_at IS NULL",
    remove: "UPDATE task_actors SET deleted_at = $3, updated_at = $3
             WHERE task_id = $1 AND actor_id = $2",
    // Selecting from `actors` rejects a deleted or missing actor.
    add: "INSERT INTO task_actors (task_id, actor_id, created_at, updated_at)
          SELECT $1, id, $3, $3 FROM actors WHERE id = $2 AND deleted_at IS NULL
          ON CONFLICT (task_id, actor_id)
              DO UPDATE SET deleted_at = NULL, updated_at = excluded.updated_at",
};

/// Leaves the task with exactly these actors, creating the new ones and their types.
/// Runs inside the transaction that saves the task.
pub async fn assign(
    connection: &mut SqliteConnection,
    task_id: &str,
    actor_ids: &[String],
    new_actors: &[NewActor],
    now: &str,
) -> Result<(), CommandError> {
    let mut wanted = actor_ids.to_vec();
    for actor in new_actors {
        wanted.push(find_or_create(connection, actor, now).await?);
    }
    assignments::replace(connection, &LINKS, task_id, &wanted, now).await
}

/// Returns the ID of the actor with that type and name, inserting it if there is none.
async fn find_or_create(
    connection: &mut SqliteConnection,
    actor: &NewActor,
    now: &str,
) -> Result<String, CommandError> {
    let type_id = match &actor.actor_type {
        TypeChoice::Existing(id) => id.clone(),
        TypeChoice::New(new_type) => find_or_create_type(connection, new_type, now).await?,
    };
    // Selecting from `actor_types` rejects a deleted or missing type.
    sqlx::query(
        "INSERT INTO actors (id, type_id, name, name_key, created_at, updated_at)
         SELECT $1, id, $3, $4, $5, $5 FROM actor_types WHERE id = $2 AND deleted_at IS NULL
         ON CONFLICT (type_id, name_key) WHERE deleted_at IS NULL DO NOTHING",
    )
    .bind(&actor.id)
    .bind(&type_id)
    .bind(&actor.name)
    .bind(&actor.name_key)
    .bind(now)
    .execute(&mut *connection)
    .await?;
    let id = sqlx::query_scalar(
        "SELECT id FROM actors WHERE type_id = $1 AND name_key = $2 AND deleted_at IS NULL",
    )
    .bind(&type_id)
    .bind(&actor.name_key)
    .fetch_one(&mut *connection)
    .await?;
    Ok(id)
}

async fn find_or_create_type(
    connection: &mut SqliteConnection,
    new_type: &NewActorType,
    now: &str,
) -> Result<String, CommandError> {
    sqlx::query(
        "INSERT INTO actor_types (id, name, name_key, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $4)
         ON CONFLICT (name_key) WHERE deleted_at IS NULL DO NOTHING",
    )
    .bind(&new_type.id)
    .bind(&new_type.name)
    .bind(&new_type.name_key)
    .bind(now)
    .execute(&mut *connection)
    .await?;
    let id =
        sqlx::query_scalar("SELECT id FROM actor_types WHERE name_key = $1 AND deleted_at IS NULL")
            .bind(&new_type.name_key)
            .fetch_one(&mut *connection)
            .await?;
    Ok(id)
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
