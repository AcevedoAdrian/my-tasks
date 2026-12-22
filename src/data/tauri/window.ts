import { getCurrentWindow } from "@tauri-apps/api/window";
import { z } from "zod";

import { command } from "./command";

const nothing = z.unknown();

/** Red, green and blue of an opaque computed color, such as `rgb(33, 31, 27)`. */
function channels(color: string): [number, number, number] | null {
  const match = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(color);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}

/**
 * Shows the window, which starts hidden, in the background color of the page: until it draws,
 * the webview fills it with that color instead of white.
 */
export async function showWindow(): Promise<void> {
  const background = channels(getComputedStyle(document.body).backgroundColor);
  await command("show_window", nothing, { background });
}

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
