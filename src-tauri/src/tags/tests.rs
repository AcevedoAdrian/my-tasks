use tauri::async_runtime::block_on;

use super::*;
use crate::db::open_in_memory;
use crate::projects::DEFAULT_PROJECT_ID;

const NOW: &str = "2026-12-21T14:30:00.000Z";

fn tag(id: &str, name_key: &str) -> NewTag {
    NewTag {
        id: id.to_string(),
        name: name_key.to_string(),
        name_key: name_key.to_string(),
        color: "blue".to_string(),
    }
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

async fn change_task(pool: &SqlitePool, sql: &'static str, id: &str) {
    sqlx::query(sql)
        .bind(NOW)
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
}

async fn assign_to(
    pool: &SqlitePool,
    task: &str,
    tag_ids: &[&str],
    new_tags: &[NewTag],
) -> Result<(), CommandError> {
    let ids: Vec<String> = tag_ids.iter().map(ToString::to_string).collect();
    let mut connection = pool.acquire().await.unwrap();
    assign(&mut connection, task, &ids, new_tags, NOW).await
}

async fn assigned(pool: &SqlitePool, task: &'static str) -> Vec<String> {
    sqlx::query_scalar(
        "SELECT tag_id FROM task_tags WHERE task_id = $1 AND deleted_at IS NULL ORDER BY tag_id",
    )
    .bind(task)
    .fetch_all(pool)
    .await
    .unwrap()
}

async fn pending_count(pool: &SqlitePool, id: &str) -> Option<i64> {
    list(pool)
        .await
        .unwrap()
        .into_iter()
        .find(|candidate| candidate.id == id)
        .map(|found| found.pending_count)
}

/// The tag "web" on a pending, a completed and a deleted task.
async fn tag_with_tasks() -> SqlitePool {
    let pool = open_in_memory().await;
    create(&pool, &tag("web", "web")).await.unwrap();
    for id in ["pending", "completed", "deleted"] {
        add_task(&pool, id).await;
        assign_to(&pool, id, &["web"], &[]).await.unwrap();
    }
    let complete = "UPDATE tasks SET completed_at = $1 WHERE id = $2";
    change_task(&pool, complete, "completed").await;
    let delete = "UPDATE tasks SET deleted_at = $1 WHERE id = $2";
    change_task(&pool, delete, "deleted").await;
    pool
}

#[test]
fn counts_pending_tasks_in_the_list_and_completed_ones_before_deleting() {
    block_on(async {
        let pool = tag_with_tasks().await;

        assert_eq!(pending_count(&pool, "web").await, Some(1));
        assert_eq!(count_tasks(&pool, "web").await.unwrap(), 2);
    });
}

#[test]
fn rejects_a_repeated_name() {
    block_on(async {
        let pool = open_in_memory().await;
        create(&pool, &tag("a", "web")).await.unwrap();

        let result = create(&pool, &tag("b", "web")).await;

        assert!(matches!(result, Err(CommandError::DuplicateName)));
    });
}

#[test]
fn changes_the_name_and_the_color() {
    block_on(async {
        let pool = open_in_memory().await;
        create(&pool, &tag("a", "web")).await.unwrap();
        let changes = NewTag {
            color: "red".to_string(),
            ..tag("a", "correo")
        };

        update(&pool, &changes).await.unwrap();

        let saved = &list(&pool).await.unwrap()[0];
        assert_eq!(
            (saved.name.as_str(), saved.color.as_str()),
            ("correo", "red")
        );
    });
}

#[test]
fn keeps_the_assignments_of_a_deleted_tag() {
    block_on(async {
        let pool = tag_with_tasks().await;

        delete(&pool, "web").await.unwrap();
        assign_to(&pool, "pending", &[], &[]).await.unwrap();

        assert_eq!(pending_count(&pool, "web").await, None);
        assert_eq!(assigned(&pool, "pending").await, ["web"]);
    });
}

#[test]
fn does_not_assign_a_deleted_tag() {
    block_on(async {
        let pool = open_in_memory().await;
        add_task(&pool, "task").await;
        create(&pool, &tag("web", "web")).await.unwrap();
        delete(&pool, "web").await.unwrap();

        assert!(assign_to(&pool, "task", &["web"], &[]).await.is_err());
    });
}

#[test]
fn removes_and_assigns_a_tag_again() {
    block_on(async {
        let pool = open_in_memory().await;
        add_task(&pool, "task").await;
        create(&pool, &tag("web", "web")).await.unwrap();

        assign_to(&pool, "task", &["web"], &[]).await.unwrap();
        assign_to(&pool, "task", &[], &[]).await.unwrap();
        assert!(assigned(&pool, "task").await.is_empty());

        assign_to(&pool, "task", &["web"], &[]).await.unwrap();
        assert_eq!(assigned(&pool, "task").await, ["web"]);
    });
}

#[test]
fn creates_the_new_tags_reusing_the_ones_with_the_same_name() {
    block_on(async {
        let pool = open_in_memory().await;
        add_task(&pool, "task").await;
        create(&pool, &tag("web", "web")).await.unwrap();
        let new_tags = [tag("again", "web"), tag("mail", "correo")];

        assign_to(&pool, "task", &[], &new_tags).await.unwrap();

        assert_eq!(assigned(&pool, "task").await, ["mail", "web"]);
        assert_eq!(list(&pool).await.unwrap().len(), 2);
    });
}
