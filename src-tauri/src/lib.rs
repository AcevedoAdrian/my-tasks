mod backups;
mod db;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let location = db::Location::new(&app.path().app_data_dir()?, tauri::is_dev());
            let pool = tauri::async_runtime::block_on(db::open(&location))?;
            app.manage(pool);
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
