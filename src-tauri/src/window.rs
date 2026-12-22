use std::thread;
use std::time::Duration;

use tauri::webview::{PageLoadEvent, PageLoadPayload};
use tauri::window::Color;
use tauri::{Runtime, Webview, WebviewWindow};

use crate::error::CommandError;

/// If the frontend has not shown the window by then after the page loaded, it failed.
const FALLBACK_DELAY: Duration = Duration::from_secs(3);

/// Shows the window, which starts hidden, painted in the background color of the page. Until the
/// webview draws its first frame, WebKitGTK fills it with this color: without it, it is white.
#[tauri::command]
pub fn show_window(window: WebviewWindow, background: Option<Color>) -> Result<(), CommandError> {
    if background.is_some() {
        window.set_background_color(background)?;
    }
    window.show()?;
    Ok(())
}

/// Shows the window if the frontend did not, so that an error in it cannot keep the app hidden.
pub fn show_if_forgotten<R: Runtime>(webview: &Webview<R>, payload: &PageLoadPayload<'_>) {
    if payload.event() != PageLoadEvent::Finished {
        return;
    }
    let window = webview.window();
    thread::spawn(move || {
        thread::sleep(FALLBACK_DELAY);
        if !window.is_visible().unwrap_or(false)
            && let Err(error) = window.show()
        {
            eprintln!("could not show the window: {error}");
        }
    });
}
