use tauri::async_runtime::block_on;

use super::*;
use crate::backups::BACKUPS_TO_KEEP;
use crate::test_support::{DEFAULT_PROJECT, NOW, TempDir, count, insert_task};

fn backups_of(location: &Location) -> Vec<PathBuf> {
    backups::list(&location.backups, location.backup_prefix).unwrap_or_default()
}

#[test]
fn creates_the_default_project_and_actor_types() {
    block_on(async {
        let dir = TempDir::new();
        let pool = open(&dir.location()).await.unwrap().pool;

        let default_projects = count(
            &pool,
            "SELECT count(*) FROM projects WHERE name = 'Sin proyecto'",
        )
        .await;
        assert_eq!(default_projects, 1);
        assert_eq!(count(&pool, "SELECT count(*) FROM actor_types").await, 3);
    });
}

#[test]
fn keeps_the_data_when_opened_again() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let pool = open(&location).await.unwrap().pool;
        insert_task(&pool, "a", DEFAULT_PROJECT, None)
            .await
            .unwrap();
        pool.close().await;

        let pool = open(&location).await.unwrap().pool;

        assert_eq!(count(&pool, "SELECT count(*) FROM tasks").await, 1);
        assert_eq!(count(&pool, "SELECT count(*) FROM projects").await, 1);
    });
}

#[test]
fn rolls_back_every_change_when_one_step_fails() {
    block_on(async {
        let dir = TempDir::new();
        let pool = open(&dir.location()).await.unwrap().pool;

        let mut transaction = pool.begin().await.unwrap();
        sqlx::query("UPDATE projects SET name = 'Changed'")
            .execute(&mut *transaction)
            .await
            .unwrap();
        let failure = sqlx::query("INSERT INTO task_tags VALUES ('x', 'y', $1, $1, NULL)")
            .bind(NOW)
            .execute(&mut *transaction)
            .await;
        assert!(failure.is_err());
        drop(transaction);

        let changed = count(
            &pool,
            "SELECT count(*) FROM projects WHERE name = 'Changed'",
        )
        .await;
        assert_eq!(changed, 0);
    });
}

#[test]
fn rejects_a_task_in_a_missing_project() {
    block_on(async {
        let dir = TempDir::new();
        let pool = open(&dir.location()).await.unwrap().pool;

        assert!(insert_task(&pool, "a", "missing", None).await.is_err());
    });
}

#[test]
fn rejects_an_action_number_without_a_year() {
    block_on(async {
        let dir = TempDir::new();
        let pool = open(&dir.location()).await.unwrap().pool;

        assert!(
            insert_task(&pool, "a", DEFAULT_PROJECT, Some(1234))
                .await
                .is_err()
        );
    });
}

#[test]
fn allows_reusing_the_name_of_a_deleted_record_only() {
    block_on(async {
        let dir = TempDir::new();
        let pool = open(&dir.location()).await.unwrap().pool;
        let insert = "INSERT INTO projects (id, name, name_key, created_at, updated_at)
                      VALUES ($1, 'Web', 'web', $2, $2)";
        sqlx::query(insert)
            .bind("a")
            .bind(NOW)
            .execute(&pool)
            .await
            .unwrap();
        let duplicate = sqlx::query(insert).bind("b").bind(NOW).execute(&pool).await;
        assert!(duplicate.is_err());

        sqlx::query("UPDATE projects SET deleted_at = $1 WHERE id = 'a'")
            .bind(NOW)
            .execute(&pool)
            .await
            .unwrap();

        sqlx::query(insert)
            .bind("b")
            .bind(NOW)
            .execute(&pool)
            .await
            .unwrap();
    });
}

#[test]
fn does_not_back_up_a_database_it_has_just_created() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();

        open(&location).await.unwrap();

        assert!(backups_of(&location).is_empty());
    });
}

#[test]
fn backs_up_once_a_day_with_the_data() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let pool = open(&location).await.unwrap().pool;
        insert_task(&pool, "a", DEFAULT_PROJECT, None)
            .await
            .unwrap();
        pool.close().await;

        open(&location).await.unwrap().pool.close().await;
        open(&location).await.unwrap().pool.close().await;

        let backups = backups_of(&location);
        assert_eq!(backups.len(), 1);
        let copy = connect(&backups[0]).await.unwrap();
        assert_eq!(count(&copy, "SELECT count(*) FROM tasks").await, 1);
    });
}

#[test]
fn backs_up_again_before_a_migration() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        open(&location).await.unwrap().pool.close().await;
        let pool = open(&location).await.unwrap().pool;
        assert_eq!(backups_of(&location).len(), 1);

        // Forget the history so the migration looks pending again.
        sqlx::query("DELETE FROM _sqlx_migrations")
            .execute(&pool)
            .await
            .unwrap();
        back_up_existing(&pool, &location).await.unwrap();

        assert_eq!(backups_of(&location).len(), 2);
    });
}

#[test]
fn opens_and_reports_it_when_the_daily_backup_fails() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        open(&location).await.unwrap().pool.close().await;
        // A file where the folder of the backups should be.
        fs::write(&location.backups, "").unwrap();

        let database = Database::load(Location {
            database: location.database.clone(),
            backups: location.backups.clone(),
            backup_prefix: location.backup_prefix,
        })
        .await;

        assert!(database.pool().is_ok());
        assert!(database.backup_failure().is_some());
    });
}

#[test]
fn reports_nothing_when_the_daily_backup_works() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        open(&location).await.unwrap().pool.close().await;

        let opened = open(&location).await.unwrap();

        assert!(opened.backup_failure.is_none());
    });
}

#[test]
fn keeps_only_the_newest_backups() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let pool = open(&location).await.unwrap().pool;
        fs::create_dir_all(&location.backups).unwrap();
        for day in 1..=BACKUPS_TO_KEEP {
            let name = format!("mis-tareas_2000-01-0{day}_10-00-00.000.db");
            fs::write(location.backups.join(name), "").unwrap();
        }
        let unrelated = location.backups.join("notes.txt");
        fs::write(&unrelated, "").unwrap();

        backups::back_up(&pool, &location.backups, location.backup_prefix, false)
            .await
            .unwrap();

        let backups = backups_of(&location);
        assert_eq!(backups.len(), BACKUPS_TO_KEEP);
        assert!(!backups[0].ends_with("mis-tareas_2000-01-01_10-00-00.000.db"));
        assert!(unrelated.exists());
    });
}

#[test]
fn never_replaces_a_database_it_cannot_read() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let garbage = "this is not a database".repeat(100);
        fs::write(&location.database, &garbage).unwrap();

        assert!(open(&location).await.is_err());

        assert_eq!(fs::read_to_string(&location.database).unwrap(), garbage);
    });
}

#[test]
fn uses_separate_files_in_development() {
    let production = Location::new(Path::new("/data"), false);
    let development = Location::new(Path::new("/data"), true);

    assert_eq!(production.database, Path::new("/data/mis-tareas.db"));
    assert_eq!(development.database, Path::new("/data/mis-tareas-dev.db"));
    assert_ne!(production.backups, development.backups);
}
