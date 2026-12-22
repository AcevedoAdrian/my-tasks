//! What the tests of several modules share.

use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU32, Ordering};

use sqlx::SqlitePool;

use crate::db::Location;

pub const DEFAULT_PROJECT: &str = "00000000-0000-4000-8000-000000000001";
pub const NOW: &str = "2026-12-21T14:30:00.000Z";

/// A data directory that is removed when the test ends.
pub struct TempDir(PathBuf);

impl TempDir {
    pub fn new() -> Self {
        static NEXT: AtomicU32 = AtomicU32::new(0);
        let path = std::env::temp_dir().join(format!(
            "mis-tareas-test-{}-{}",
            std::process::id(),
            NEXT.fetch_add(1, Ordering::Relaxed)
        ));
        let _ = fs::remove_dir_all(&path);
        fs::create_dir_all(&path).unwrap();
        Self(path)
    }

    pub fn path(&self) -> &Path {
        &self.0
    }

    pub fn location(&self) -> Location {
        Location::new(&self.0, false)
    }
}

impl Drop for TempDir {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

pub async fn count(pool: &SqlitePool, sql: &'static str) -> i64 {
    sqlx::query_scalar(sql).fetch_one(pool).await.unwrap()
}

pub async fn insert_task(
    pool: &SqlitePool,
    id: &str,
    project_id: &str,
    as_number: Option<i64>,
) -> Result<(), sqlx::Error> {
    sqlx::query(
        "INSERT INTO tasks (id, project_id, title, as_number, created_at, updated_at)
         VALUES ($1, $2, 'Task', $3, $4, $4)",
    )
    .bind(id)
    .bind(project_id)
    .bind(as_number)
    .bind(NOW)
    .execute(pool)
    .await
    .map(|_| ())
}
