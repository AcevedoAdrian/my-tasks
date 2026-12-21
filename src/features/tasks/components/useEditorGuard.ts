import { type RefObject, useEffect } from "react";

import { closeWindow, holdWindowClose } from "../../../data/tauri/window";
import { isDirty, useEditorStore } from "../editorStore";

/** Clicks on these never close the editor. */
const KEEPS_EDITOR = "dialog, [data-keeps-editor]";
const CLICKABLE = "a, button, input, label";

/** Closes the editor on a click outside it, or asks first if there are unsaved changes. */
function useClickOutside(editor: RefObject<HTMLElement | null>) {
  useEffect(() => {
    // A selection that starts inside and ends outside is not a click outside.
    let startedInside = false;

    const isInside = (target: Element) => editor.current?.contains(target) ?? false;

    function onMouseDown({ target }: MouseEvent) {
      startedInside = target instanceof Element && isInside(target);
    }

    function onClick(event: MouseEvent) {
      const { target } = event;
      if (!(target instanceof Element)) return;
      const inside = startedInside || isInside(target);
      startedInside = false;
      if (inside || target.closest(KEEPS_EDITOR)) return;

      const state = useEditorStore.getState();
      if (!isDirty(state)) {
        state.discard();
        return;
      }
      // Hold the click and repeat it once the changes are saved or discarded.
      event.preventDefault();
      event.stopPropagation();
      const clicked = target.closest<HTMLElement>(CLICKABLE);
      state.requestClose(() => clicked?.click());
    }

    document.addEventListener("mousedown", onMouseDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("mousedown", onMouseDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [editor]);
}

/** Asks before closing the app with unsaved changes. */
function useWindowClose() {
  const dirty = useEditorStore(isDirty);

  useEffect(() => {
    if (!dirty) return undefined;
    let release: (() => void) | undefined;
    let stale = false;
    const attempt = () => useEditorStore.getState().requestClose(() => void closeWindow());
    void holdWindowClose(attempt).then((unlisten) => {
      if (stale) unlisten();
      else release = unlisten;
    });
    return () => {
      stale = true;
      release?.();
    };
  }, [dirty]);
}

export function useEditorGuard(editor: RefObject<HTMLElement | null>) {
  useClickOutside(editor);
  useWindowClose();
}
