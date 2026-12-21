use tauri::async_runtime::block_on;

use super::*;
use crate::db::open_in_memory;

const ALL: TaskView = TaskView::All;

fn input(id: &str) -> TaskInput {
    TaskInput {
        id: id.to_string(),
        project_id: DEFAULT_PROJECT_ID.to_string(),
        title: format!("Task {id}"),
        description: None,
        action_number: None,
        tag_ids: Vec::new(),
        new_tags: Vec::new(),
        actor_ids: Vec::new(),
        new_actors: Vec::new(),
    }
}

async fn database_with(ids: &[&str]) -> SqlitePool {
    let pool = open_in_memory().await;
    for id in ids {
        create(&pool, &input(id)).await.unwrap();
    }
    pool
}

async fn add_project(pool: &SqlitePool, id: &'static str) {
    sqlx::query(
        "INSERT INTO projects (id, name, name_key, created_at, updated_at)
         VALUES ($1, $1, $1, '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')",
    )
    .bind(id)
    .execute(pool)
    .await
    .unwrap();
}

async fn delete_project(pool: &SqlitePool, id: &'static str) {
    sqlx::query("UPDATE projects SET deleted_at = '2026-01-02T00:00:00.000Z' WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
}

async fn set_date(pool: &SqlitePool, sql: &'static str, id: &str, date: &str) {
    sqlx::query(sql)
        .bind(date)
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
}

async fn ids(pool: &SqlitePool, view: &TaskView, completed: bool) -> Vec<String> {
    list(pool, view, completed)
        .await
        .unwrap()
        .into_iter()
        .map(|task| task.id)
        .collect()
}

#[test]
fn lists_the_newest_task_first() {
    block_on(async {
        let pool = database_with(&["old", "new"]).await;
        let sql = "UPDATE tasks SET created_at = $1 WHERE id = $2";
        set_date(&pool, sql, "old", "2026-01-01T00:00:00.000Z").await;
        set_date(&pool, sql, "new", "2026-02-01T00:00:00.000Z").await;

        assert_eq!(ids(&pool, &ALL, false).await, ["new", "old"]);
    });
}

#[test]
fn lists_the_last_completed_task_first() {
    block_on(async {
        let pool = database_with(&["first", "last"]).await;
        complete(&pool, "first").await.unwrap();
        complete(&pool, "last").await.unwrap();
        let sql = "UPDATE tasks SET completed_at = $1 WHERE id = $2";
        set_date(&pool, sql, "first", "2026-01-01T00:00:00.000Z").await;
        set_date(&pool, sql, "last", "2026-02-01T00:00:00.000Z").await;

        assert_eq!(ids(&pool, &ALL, true).await, ["last", "first"]);
        assert!(ids(&pool, &ALL, false).await.is_empty());
    });
}

#[test]
fn lists_only_the_tasks_of_the_project() {
    block_on(async {
        let pool = database_with(&["loose"]).await;
        add_project(&pool, "web").await;
        let task = TaskInput {
            project_id: "web".to_string(),
            ..input("web-task")
        };
        create(&pool, &task).await.unwrap();
        let view = TaskView::Project {
            project_id: "web".to_string(),
        };

        assert_eq!(ids(&pool, &view, false).await, ["web-task"]);
        assert_eq!(ids(&pool, &ALL, false).await.len(), 2);
    });
}

#[test]
fn saves_the_description_and_the_action_number() {
    block_on(async {
        let pool = open_in_memory().await;
        let task = TaskInput {
            description: Some("Line 1\nLine 2".to_string()),
            action_number: Some(ActionNumber {
                number: 1234,
                year: 2026,
            }),
            ..input("a")
        };

        create(&pool, &task).await.unwrap();

        let saved = &list(&pool, &ALL, false).await.unwrap()[0];
        assert_eq!(saved.description.as_deref(), Some("Line 1\nLine 2"));
        assert_eq!(saved.action_number, task.action_number);
    });
}

#[test]
fn updates_and_moves_a_task() {
    block_on(async {
        let pool = database_with(&["a"]).await;
        add_project(&pool, "web").await;
        let changes = TaskInput {
            project_id: "web".to_string(),
            title: "Renamed".to_string(),
            ..input("a")
        };

        update(&pool, &changes).await.unwrap();

        let saved = &list(&pool, &ALL, false).await.unwrap()[0];
        assert_eq!(saved.title, "Renamed");
        assert_eq!(saved.project_id, "web");
    });
}

#[test]
fn does_not_save_a_task_in_a_deleted_project() {
    block_on(async {
        let pool = database_with(&["a"]).await;
        add_project(&pool, "web").await;
        delete_project(&pool, "web").await;
        let in_deleted = |id| TaskInput {
            project_id: "web".to_string(),
            ..input(id)
        };

        assert!(create(&pool, &in_deleted("b")).await.is_err());
        assert!(update(&pool, &in_deleted("a")).await.is_err());
    });
}

#[test]
fn completes_and_reopens_a_task() {
    block_on(async {
        let pool = database_with(&["a"]).await;

        complete(&pool, "a").await.unwrap();
        assert_eq!(ids(&pool, &ALL, true).await, ["a"]);

        reopen(&pool, "a").await.unwrap();
        assert_eq!(ids(&pool, &ALL, false).await, ["a"]);
        assert!(ids(&pool, &ALL, true).await.is_empty());
    });
}

#[test]
fn deletes_and_restores_a_task() {
    block_on(async {
        let pool = database_with(&["a"]).await;

        delete(&pool, "a").await.unwrap();
        assert!(ids(&pool, &ALL, false).await.is_empty());
        assert!(complete(&pool, "a").await.is_err());

        restore(&pool, "a").await.unwrap();
        assert_eq!(ids(&pool, &ALL, false).await, ["a"]);
    });
}

#[test]
fn restores_to_the_default_project_if_its_project_is_gone() {
    block_on(async {
        let pool = open_in_memory().await;
        add_project(&pool, "web").await;
        let task = TaskInput {
            project_id: "web".to_string(),
            ..input("a")
        };
        create(&pool, &task).await.unwrap();
        delete(&pool, "a").await.unwrap();
        delete_project(&pool, "web").await;

        restore(&pool, "a").await.unwrap();

        let restored = &list(&pool, &ALL, false).await.unwrap()[0];
        assert_eq!(restored.project_id, DEFAULT_PROJECT_ID);
    });
}

fn new_tag(id: &str) -> NewTag {
    NewTag {
        id: id.to_string(),
        name: id.to_string(),
        name_key: id.to_string(),
        color: "blue".to_string(),
    }
}

#[test]
fn saves_the_tags_and_lists_the_tasks_of_a_tag() {
    block_on(async {
        let pool = database_with(&["plain"]).await;
        let task = TaskInput {
            new_tags: vec![new_tag("web")],
            ..input("tagged")
        };
        create(&pool, &task).await.unwrap();
        let view = TaskView::Tag {
            tag_id: "web".to_string(),
        };

        assert_eq!(ids(&pool, &view, false).await, ["tagged"]);
        assert_eq!(list(&pool, &view, false).await.unwrap()[0].tag_ids, ["web"]);

        update(&pool, &input("tagged")).await.unwrap();
        assert!(ids(&pool, &view, false).await.is_empty());
    });
}

#[test]
fn does_not_save_the_task_if_a_tag_cannot_be_assigned() {
    block_on(async {
        let pool = open_in_memory().await;
        let task = TaskInput {
            tag_ids: vec!["missing".to_string()],
            new_tags: vec![new_tag("web")],
            ..input("a")
        };

        assert!(create(&pool, &task).await.is_err());

        assert!(ids(&pool, &ALL, false).await.is_empty());
        let tags: i64 = sqlx::query_scalar("SELECT count(*) FROM tags")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(tags, 0);
    });
}

#[test]
fn saves_the_actors_and_lists_the_tasks_of_an_actor() {
    block_on(async {
        let pool = database_with(&["other"]).await;
        let mut task = input("task");
        task.new_actors = vec![NewActor::of_type(
            "sistemas",
            "00000000-0000-4000-8000-000000000002",
        )];
        create(&pool, &task).await.unwrap();

        let view = TaskView::Actor {
            actor_id: "sistemas".to_string(),
        };
        assert_eq!(ids(&pool, &view, false).await, ["task"]);
        let saved = list(&pool, &view, false).await.unwrap().remove(0);
        assert_eq!(saved.actor_ids, ["sistemas"]);
    });
}

#[test]
fn does_not_save_the_task_if_an_actor_cannot_be_assigned() {
    block_on(async {
        let pool = database_with(&[]).await;
        let mut task = input("task");
        task.actor_ids = vec!["missing".to_string()];

        assert!(create(&pool, &task).await.is_err());
        assert!(ids(&pool, &ALL, false).await.is_empty());
    });
}
