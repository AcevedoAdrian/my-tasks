use tauri::async_runtime::block_on;

use super::*;
use crate::db::open_in_memory;

async fn add_task(pool: &SqlitePool, id: &str, project: &str, state: &str) {
    let now = "2026-12-21T14:30:00.000Z";
    let completed = (state == "completed").then_some(now);
    let deleted = (state == "deleted").then_some(now);
    sqlx::query(
        "INSERT INTO tasks (id, project_id, title, completed_at, deleted_at, created_at, updated_at)
         VALUES ($1, $2, 'Task', $3, $4, $5, $5)",
    )
    .bind(id)
    .bind(project)
    .bind(completed)
    .bind(deleted)
    .bind(now)
    .execute(pool)
    .await
    .unwrap();
}

/// A project "web" with one pending, one completed and one deleted task.
async fn project_with_tasks() -> SqlitePool {
    let pool = open_in_memory().await;
    create(&pool, "web", "Web", "web").await.unwrap();
    add_task(&pool, "pending", "web", "pending").await;
    add_task(&pool, "completed", "web", "completed").await;
    add_task(&pool, "deleted", "web", "deleted").await;
    pool
}

async fn project_of(pool: &SqlitePool, task: &'static str) -> String {
    sqlx::query_scalar("SELECT project_id FROM tasks WHERE id = $1")
        .bind(task)
        .fetch_one(pool)
        .await
        .unwrap()
}

/// The pending and completed tasks that the list shows for the project, if it is listed.
async fn listed_counts(pool: &SqlitePool, project: &str) -> Option<(i64, i64)> {
    list(pool)
        .await
        .unwrap()
        .into_iter()
        .find(|candidate| candidate.id == project)
        .map(|found| (found.pending_count, found.completed_count))
}

#[test]
fn lists_projects_with_their_pending_and_completed_tasks() {
    block_on(async {
        let pool = project_with_tasks().await;

        assert_eq!(listed_counts(&pool, "web").await, Some((1, 1)));
        assert_eq!(listed_counts(&pool, DEFAULT_PROJECT_ID).await, Some((0, 0)));
    });
}

#[test]
fn rejects_a_repeated_name() {
    block_on(async {
        let pool = open_in_memory().await;
        create(&pool, "a", "Web", "web").await.unwrap();

        let result = create(&pool, "b", "WEB", "web").await;

        assert!(matches!(result, Err(CommandError::DuplicateName)));
    });
}

#[test]
fn renames_a_project() {
    block_on(async {
        let pool = open_in_memory().await;
        create(&pool, "a", "Web", "web").await.unwrap();

        rename(&pool, "a", "Correo", "correo").await.unwrap();

        let projects = list(&pool).await.unwrap();
        assert!(projects.iter().any(|project| project.name == "Correo"));
    });
}

#[test]
fn does_not_change_the_default_project() {
    block_on(async {
        let pool = open_in_memory().await;

        assert!(
            rename(&pool, DEFAULT_PROJECT_ID, "Otro", "otro")
                .await
                .is_err()
        );
        assert!(
            delete(&pool, DEFAULT_PROJECT_ID, TaskHandling::Delete)
                .await
                .is_err()
        );
    });
}

#[test]
fn counts_pending_and_completed_tasks_only() {
    block_on(async {
        let pool = project_with_tasks().await;

        let count = count_tasks(&pool, "web").await.unwrap();

        assert_eq!(
            count,
            TaskCount {
                pending: 1,
                completed: 1
            }
        );
    });
}

#[test]
fn moves_the_tasks_to_the_default_project() {
    block_on(async {
        let pool = project_with_tasks().await;

        delete(&pool, "web", TaskHandling::Move).await.unwrap();

        assert_eq!(project_of(&pool, "pending").await, DEFAULT_PROJECT_ID);
        assert_eq!(project_of(&pool, "completed").await, DEFAULT_PROJECT_ID);
        assert_eq!(project_of(&pool, "deleted").await, "web");
        assert_eq!(listed_counts(&pool, "web").await, None);
        assert_eq!(listed_counts(&pool, DEFAULT_PROJECT_ID).await, Some((1, 1)));
    });
}

#[test]
fn deletes_the_tasks_with_the_same_timestamp_as_the_project() {
    block_on(async {
        let pool = project_with_tasks().await;

        delete(&pool, "web", TaskHandling::Delete).await.unwrap();

        let deleted_together: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM tasks
             JOIN projects ON projects.id = tasks.project_id
             WHERE tasks.deleted_at = projects.deleted_at",
        )
        .fetch_one(&pool)
        .await
        .unwrap();
        assert_eq!(deleted_together, 2);
    });
}

#[test]
fn keeps_the_tasks_where_they_were_if_the_project_cannot_be_deleted() {
    block_on(async {
        let pool = project_with_tasks().await;
        sqlx::query(
            "CREATE TRIGGER fail BEFORE UPDATE ON projects
             BEGIN SELECT RAISE(ABORT, 'forced failure'); END",
        )
        .execute(&pool)
        .await
        .unwrap();

        let result = delete(&pool, "web", TaskHandling::Move).await;

        assert!(result.is_err());
        assert_eq!(project_of(&pool, "pending").await, "web");
    });
}

#[test]
fn reports_why_the_database_is_unavailable() {
    block_on(async {
        let location = crate::db::Location::new(std::path::Path::new("/dev/null"), false);

        let database = Database::load(location).await;

        assert!(matches!(
            database.pool(),
            Err(CommandError::DatabaseUnavailable { .. })
        ));
    });
}
