use tauri::async_runtime::block_on;

use super::*;
use crate::db::open_in_memory;
use crate::projects::DEFAULT_PROJECT_ID;

/// "Dirección" and "Área", inserted by the first migration.
const DIRECTION: &str = "00000000-0000-4000-8000-000000000002";
const AREA: &str = "00000000-0000-4000-8000-000000000003";
const NOW: &str = "2026-12-21T14:30:00.000Z";

fn actor(id: &str, name_key: &str, actor_type: TypeChoice) -> NewActor {
    NewActor {
        id: id.to_string(),
        name: name_key.to_string(),
        name_key: name_key.to_string(),
        actor_type,
    }
}

fn of(type_id: &str) -> TypeChoice {
    TypeChoice::Existing(type_id.to_string())
}

fn new_type(id: &str, name_key: &str) -> TypeChoice {
    TypeChoice::New(NewActorType {
        id: id.to_string(),
        name: name_key.to_string(),
        name_key: name_key.to_string(),
    })
}

async fn run(pool: &SqlitePool, sql: &'static str, id: &str) {
    sqlx::query(sql)
        .bind(NOW)
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
}

async fn add_task(pool: &SqlitePool, id: &str) {
    sqlx::query(
        "INSERT INTO tasks (id, project_id, title, created_at, updated_at)
         VALUES ($1, $2, 'Task', $3, $3)",
    )
    .bind(id)
    .bind(DEFAULT_PROJECT_ID)
    .bind(NOW)
    .execute(pool)
    .await
    .unwrap();
}

async fn assign_to(
    pool: &SqlitePool,
    task: &str,
    actor_ids: &[&str],
    new_actors: &[NewActor],
) -> Result<(), CommandError> {
    let ids: Vec<String> = actor_ids.iter().map(ToString::to_string).collect();
    let mut connection = pool.acquire().await.unwrap();
    assign(&mut connection, task, &ids, new_actors, NOW).await
}

/// The actor "sistemas" of "Dirección" on a pending, a completed and a deleted task.
async fn actor_with_tasks() -> SqlitePool {
    let pool = open_in_memory().await;
    for id in ["pending", "completed", "deleted"] {
        add_task(&pool, id).await;
        let new = actor("sistemas", "sistemas", of(DIRECTION));
        assign_to(&pool, id, &[], &[new]).await.unwrap();
    }
    let complete = "UPDATE tasks SET completed_at = $1 WHERE id = $2";
    run(&pool, complete, "completed").await;
    let delete = "UPDATE tasks SET deleted_at = $1 WHERE id = $2";
    run(&pool, delete, "deleted").await;
    pool
}

#[test]
fn creates_each_actor_once_per_type_and_name() {
    block_on(async {
        let pool = actor_with_tasks().await;
        let namesake = actor("area-sistemas", "sistemas", of(AREA));
        assign_to(&pool, "pending", &["sistemas"], &[namesake])
            .await
            .unwrap();

        let mut ids: Vec<String> = list(&pool)
            .await
            .unwrap()
            .into_iter()
            .map(|a| a.id)
            .collect();
        ids.sort();
        assert_eq!(ids, ["area-sistemas", "sistemas"]);
    });
}

#[test]
fn creates_a_new_type_once() {
    block_on(async {
        let pool = open_in_memory().await;
        add_task(&pool, "task").await;
        let actors = [
            actor("a", "a", new_type("first", "secretaria")),
            actor("b", "b", new_type("second", "secretaria")),
        ];
        assign_to(&pool, "task", &[], &actors).await.unwrap();

        assert_eq!(list_types(&pool).await.unwrap().len(), 4);
        assert!(
            list(&pool)
                .await
                .unwrap()
                .iter()
                .all(|a| a.type_id == "first")
        );
    });
}

#[test]
fn counts_pending_tasks_in_the_list_and_completed_ones_before_deleting() {
    block_on(async {
        let pool = actor_with_tasks().await;

        assert_eq!(list(&pool).await.unwrap()[0].pending_count, 1);
        assert_eq!(count_tasks(&pool, "sistemas").await.unwrap(), 2);
    });
}

#[test]
fn changes_the_name_and_the_type_but_does_not_merge() {
    block_on(async {
        let pool = actor_with_tasks().await;
        let other = actor("other", "compras", of(AREA));
        assign_to(&pool, "pending", &["sistemas"], &[other])
            .await
            .unwrap();

        let repeated = update(&pool, "sistemas", AREA, "compras", "compras").await;
        assert!(matches!(repeated, Err(CommandError::DuplicateName)));

        update(&pool, "sistemas", AREA, "Redes", "redes")
            .await
            .unwrap();
        let changed = list(&pool).await.unwrap();
        let changed = changed.iter().find(|a| a.id == "sistemas").unwrap();
        assert_eq!(
            (changed.type_id.as_str(), changed.name.as_str()),
            (AREA, "Redes")
        );
    });
}

#[test]
fn does_not_delete_a_type_with_actors() {
    block_on(async {
        let pool = actor_with_tasks().await;

        assert!(delete_type(&pool, DIRECTION).await.is_err());

        delete(&pool, "sistemas").await.unwrap();
        delete_type(&pool, DIRECTION).await.unwrap();
        assert_eq!(list_types(&pool).await.unwrap().len(), 2);
    });
}

#[test]
fn renames_a_type_unless_the_name_is_taken() {
    block_on(async {
        let pool = open_in_memory().await;

        let repeated = rename_type(&pool, DIRECTION, "area", "area").await;
        assert!(matches!(repeated, Err(CommandError::DuplicateName)));

        rename_type(&pool, DIRECTION, "Secretaría", "secretaria")
            .await
            .unwrap();
        let types = list_types(&pool).await.unwrap();
        assert!(types.iter().any(|t| t.name == "Secretaría"));
    });
}

#[test]
fn does_not_create_an_actor_of_a_deleted_type() {
    block_on(async {
        let pool = open_in_memory().await;
        add_task(&pool, "task").await;
        delete_type(&pool, AREA).await.unwrap();

        let new = actor("a", "a", of(AREA));
        assert!(assign_to(&pool, "task", &[], &[new]).await.is_err());
        assert!(list(&pool).await.unwrap().is_empty());
    });
}
