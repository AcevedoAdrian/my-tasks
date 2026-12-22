use tauri::async_runtime::block_on;

use super::*;
use crate::db::Location;
use crate::test_support::{DEFAULT_PROJECT, TempDir, count, insert_task};

const TASKS: &str = "SELECT count(*) FROM tasks";

/// A database in use with the given tasks.
async fn database_with(location: &Location, tasks: &[&str]) -> Database {
    let pool = db::open(location).await.unwrap().pool;
    for id in tasks {
        insert_task(&pool, id, DEFAULT_PROJECT, None).await.unwrap();
    }
    pool.close().await;
    Database::load(Location {
        database: location.database.clone(),
        backups: location.backups.clone(),
        backup_prefix: location.backup_prefix,
    })
    .await
}

/// Exports the data in use and returns the file.
async fn exported(database: &Database, dir: &TempDir) -> PathBuf {
    let file = dir.path().join("exported.db");
    let pool = database.pool().unwrap();
    export(&pool, &database.location().database, &file)
        .await
        .unwrap();
    file
}

async fn tasks_in(database: &Database) -> i64 {
    count(&database.pool().unwrap(), TASKS).await
}

async fn add_task(database: &Database, id: &str) {
    let pool = database.pool().unwrap();
    insert_task(&pool, id, DEFAULT_PROJECT, None).await.unwrap();
}

fn kept_copies(location: &Location) -> Vec<PathBuf> {
    let prefix = format!("{}-{BEFORE_RESTORE}", location.backup_prefix);
    list(&location.backups, &prefix).unwrap_or_default()
}

#[test]
fn exports_a_copy_with_all_the_data() {
    block_on(async {
        let dir = TempDir::new();
        let database = database_with(&dir.location(), &["a", "b"]).await;

        let file = exported(&database, &dir).await;

        let copy = db::connect(&file).await.unwrap();
        assert_eq!(count(&copy, TASKS).await, 2);
    });
}

#[test]
fn replaces_the_file_it_exports_to_and_leaves_nothing_else() {
    block_on(async {
        let dir = TempDir::new();
        let database = database_with(&dir.location(), &["a"]).await;
        let file = dir.path().join("exported.db");
        fs::write(&file, "old").unwrap();

        exported(&database, &dir).await;

        let copy = db::connect(&file).await.unwrap();
        assert_eq!(count(&copy, TASKS).await, 1);
        assert!(!appended(&file, ".partial").exists());
    });
}

#[test]
fn never_exports_over_the_database_in_use() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &["a"]).await;
        let pool = database.pool().unwrap();

        let result = export(&pool, &location.database, &location.database).await;

        assert!(result.is_err());
        assert_eq!(tasks_in(&database).await, 1);
    });
}

#[test]
fn restores_the_data_of_a_copy_and_keeps_the_ones_it_replaces() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &["a"]).await;
        let copy = exported(&database, &dir).await;
        add_task(&database, "b").await;
        add_task(&database, "c").await;

        let kept = restore(&database, &copy).await.unwrap().unwrap();

        assert_eq!(tasks_in(&database).await, 1);
        let before = db::connect(&kept).await.unwrap();
        assert_eq!(count(&before, TASKS).await, 3);
        assert_eq!(kept_copies(&location), vec![kept]);
    });
}

#[test]
fn keeps_working_after_a_restore() {
    block_on(async {
        let dir = TempDir::new();
        let database = database_with(&dir.location(), &["a"]).await;
        let copy = exported(&database, &dir).await;

        restore(&database, &copy).await.unwrap();
        add_task(&database, "b").await;

        assert_eq!(tasks_in(&database).await, 2);
        assert!(database.backup_failure().is_none());
    });
}

#[test]
fn does_not_apply_the_journal_of_the_replaced_database() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &[]).await;
        let copy = exported(&database, &dir).await;
        add_task(&database, "unsaved-in-the-journal").await;
        fs::write(appended(&location.database, "-wal"), "stale").unwrap();

        restore(&database, &copy).await.unwrap();

        assert_eq!(tasks_in(&database).await, 0);
    });
}

fn invalid_reason(result: Result<Option<PathBuf>, CommandError>) -> String {
    match result {
        Err(CommandError::InvalidBackup { detail }) => detail,
        other => panic!("expected an invalid backup, got {other:?}"),
    }
}

#[test]
fn rejects_a_file_that_is_not_a_database_and_changes_nothing() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &["a"]).await;
        let file = dir.path().join("notes.db");
        fs::write(&file, "this is not a database".repeat(100)).unwrap();

        invalid_reason(restore(&database, &file).await);

        assert_eq!(tasks_in(&database).await, 1);
        assert!(kept_copies(&location).is_empty());
        assert!(!appended(&location.database, STAGED).exists());
    });
}

#[test]
fn rejects_a_database_that_is_not_from_this_app() {
    block_on(async {
        let dir = TempDir::new();
        let database = database_with(&dir.location(), &["a"]).await;
        let file = dir.path().join("other.db");
        let other = db::connect(&file).await.unwrap();
        sqlx::query("CREATE TABLE notes (text TEXT)")
            .execute(&other)
            .await
            .unwrap();
        other.close().await;

        let reason = invalid_reason(restore(&database, &file).await);

        assert!(reason.contains("not a copy of this app"), "{reason}");
        assert_eq!(tasks_in(&database).await, 1);
    });
}

#[test]
fn rejects_a_copy_made_by_a_newer_version() {
    block_on(async {
        let dir = TempDir::new();
        let database = database_with(&dir.location(), &["a"]).await;
        let file = exported(&database, &dir).await;
        let copy = db::connect(&file).await.unwrap();
        sqlx::query(
            "INSERT INTO _sqlx_migrations
             (version, description, success, checksum, execution_time)
             VALUES (9999, 'future', 1, x'00', 0)",
        )
        .execute(&copy)
        .await
        .unwrap();
        copy.close().await;
        add_task(&database, "b").await;

        invalid_reason(restore(&database, &file).await);

        assert_eq!(tasks_in(&database).await, 2);
    });
}

#[test]
fn rejects_restoring_the_database_in_use() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &["a"]).await;

        invalid_reason(restore(&database, &location.database).await);

        assert_eq!(tasks_in(&database).await, 1);
    });
}

#[test]
fn restores_when_the_database_cannot_be_opened_and_keeps_its_file() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let source = database_with(&location, &["a"]).await;
        let copy = exported(&source, &dir).await;
        source.close().await;
        let damaged = "this is not a database".repeat(100);
        fs::write(&location.database, &damaged).unwrap();
        let database = Database::load(Location {
            database: location.database.clone(),
            backups: location.backups.clone(),
            backup_prefix: location.backup_prefix,
        })
        .await;
        assert!(database.pool().is_err());

        let kept = restore(&database, &copy).await.unwrap().unwrap();

        assert_eq!(tasks_in(&database).await, 1);
        assert_eq!(fs::read_to_string(kept).unwrap(), damaged);
    });
}

#[test]
fn keeps_only_the_latest_copies_of_replaced_data() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &[]).await;
        let copy = exported(&database, &dir).await;
        fs::create_dir_all(&location.backups).unwrap();
        let prefix = format!("{}-{BEFORE_RESTORE}", location.backup_prefix);
        for day in 1..=BACKUPS_TO_KEEP {
            let name = format!("{prefix}_2000-01-0{day}_10-00-00.000.db");
            fs::write(location.backups.join(name), "").unwrap();
        }

        restore(&database, &copy).await.unwrap();

        let kept = kept_copies(&location);
        assert_eq!(kept.len(), BACKUPS_TO_KEEP);
        assert!(!file_name(&kept[0]).contains("2000-01-01"));
    });
}

#[test]
fn does_not_count_the_replaced_data_as_the_copy_of_the_day() {
    block_on(async {
        let dir = TempDir::new();
        let location = dir.location();
        let database = database_with(&location, &[]).await;
        let copy = exported(&database, &dir).await;

        restore(&database, &copy).await.unwrap();

        let automatic = list(&location.backups, location.backup_prefix).unwrap();
        assert!(automatic.len() <= 1);
        assert_eq!(kept_copies(&location).len(), 1);
    });
}
