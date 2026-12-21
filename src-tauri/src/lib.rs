mod actors;
mod assignments;
mod backups;
mod db;
mod error;
mod projects;
mod tags;
mod tasks;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let location = db::Location::new(&app.path().app_data_dir()?, tauri::is_dev());
            let database = tauri::async_runtime::block_on(db::Database::load(&location));
            app.manage(database);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            projects::list_projects,
            projects::create_project,
            projects::rename_project,
            projects::count_project_tasks,
            projects::delete_project,
            tasks::list_tasks,
            tasks::create_task,
            tasks::update_task,
            tasks::complete_task,
            tasks::reopen_task,
            tasks::delete_task,
            tasks::restore_task,
            tags::list_tags,
            tags::create_tag,
            tags::update_tag,
            tags::count_tag_tasks,
            tags::delete_tag,
            actors::list_actors,
            actors::list_actor_types,
            actors::update_actor,
            actors::count_actor_tasks,
            actors::delete_actor,
            actors::rename_actor_type,
            actors::delete_actor_type,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
