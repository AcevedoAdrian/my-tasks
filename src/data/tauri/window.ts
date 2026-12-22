import { getCurrentWindow } from "@tauri-apps/api/window";

/** Keeps the window open when the user tries to close it. Returns how to stop doing it. */
export function holdWindowClose(onAttempt: () => void): Promise<() => void> {
  return getCurrentWindow().onCloseRequested((event) => {
    event.preventDefault();
    onAttempt();
  });
}

export function closeWindow(): Promise<void> {
  return getCurrentWindow().destroy();
}

/** Loads the app again, so every screen reads the data from scratch. */
export function reloadApp(): void {
  window.location.reload();
}
