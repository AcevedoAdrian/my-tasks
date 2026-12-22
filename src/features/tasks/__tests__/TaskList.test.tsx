import { clearMocks } from "@tauri-apps/api/mocks";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../../App";
import { closeWindow, holdWindowClose } from "../../../data/tauri/window";
import { fakeBackend, WEB_ID } from "../../../test/backend";
import { useProjectStore } from "../../projects/store";
import { DEFAULT_PROJECT_ID } from "../../projects/types";
import { useEditorStore } from "../editorStore";
import { UNDO_TIMEOUT_MS, useTaskStore } from "../store";

vi.mock("../../../data/tauri/window", () => ({
  holdWindowClose: vi.fn<(onAttempt: () => void) => Promise<() => void>>(() =>
    Promise.resolve(() => {}),
  ),
  closeWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  showWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
}));

let backend: ReturnType<typeof fakeBackend>;

beforeEach(() => {
  backend = fakeBackend();
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  clearMocks();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useTaskStore.setState(useTaskStore.getInitialState(), true);
  useEditorStore.setState(useEditorStore.getInitialState(), true);
});

const click = (name: string | RegExp, role = "button") =>
  fireEvent.click(screen.getByRole(role, { name }));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const valueOf = (label: string) => screen.getByLabelText<HTMLInputElement>(label).value;

const editor = () => screen.queryByRole("form");

async function start() {
  render(<App />);
  await screen.findByRole("link", { name: /Web/ });
}

async function openTask(title: string) {
  fireEvent.click(await screen.findByText(title));
}

const find = (title: string) => backend.tasks.find((task) => task.title === title);

describe("creating a task", () => {
  it("goes to the default project from all tasks", async () => {
    await start();
    click("Agregar tarea");
    type("Título", "Llamar al proveedor");
    click("Guardar");

    expect(await screen.findByText("Llamar al proveedor")).toBeDefined();
    expect(find("Llamar al proveedor")?.projectId).toBe(DEFAULT_PROJECT_ID);
    expect(editor()).toBeNull();
    expect(document.activeElement?.textContent).toBe("Agregar tarea");
    expect(await screen.findByRole("link", { name: /Todas\s*1/ })).toBeDefined();
  });

  it("goes to the project being viewed", async () => {
    await start();
    click(/^Web/, "link");
    await screen.findByRole("heading", { name: "Web" });
    click("Agregar tarea");
    type("Título", "Migrar landing");
    click("Guardar");

    await waitFor(() => expect(find("Migrar landing")?.projectId).toBe(WEB_ID));
  });

  it("shows what is missing and does not save", async () => {
    await start();
    click("Agregar tarea");
    type("Número de A/S", "12");
    type("Año de A/S", "");
    click("Guardar");

    expect(screen.getByText("Escribí un título.")).toBeDefined();
    expect(screen.getByText("Falta el año de la A/S.")).toBeDefined();
    expect(backend.tasks).toHaveLength(0);
  });

  it("keeps what was written when saving fails, and can retry", async () => {
    await start();
    backend.failures.add("create_task");
    click("Agregar tarea");
    type("Título", "Revisar antispam");
    click("Guardar");

    expect(await screen.findByText("No se pudo guardar la tarea.")).toBeDefined();
    expect(valueOf("Título")).toBe("Revisar antispam");

    backend.failures.clear();
    click("Reintentar");
    await waitFor(() => expect(backend.tasks).toHaveLength(1));
  });
});

describe("editing a task", () => {
  it("keeps the project of the task, also from all tasks", async () => {
    backend.add("Actualizar SSL", { projectId: WEB_ID });
    await start();

    await openTask("Actualizar SSL");
    expect(valueOf("Proyecto")).toBe(WEB_ID);
    type("Título", "Renovar SSL");
    click("Guardar");

    expect(await screen.findByText("Renovar SSL")).toBeDefined();
    expect(find("Renovar SSL")?.projectId).toBe(WEB_ID);
  });

  it("leaves the project view when moved to another project", async () => {
    backend.add("Actualizar SSL", { projectId: WEB_ID });
    await start();
    click(/^Web/, "link");

    await openTask("Actualizar SSL");
    type("Proyecto", DEFAULT_PROJECT_ID);
    click("Guardar");

    expect(await screen.findByText("Sin tareas")).toBeDefined();
  });
});

async function write(title: string) {
  await start();
  click("Agregar tarea");
  type("Título", title);
}

describe("unsaved changes", () => {
  it("are discarded by Cancelar without asking", async () => {
    await write("Borrador");
    click("Cancelar");

    expect(editor()).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("are asked about with Escape", async () => {
    await write("Borrador");
    fireEvent.keyDown(screen.getByLabelText("Título"), { key: "Escape" });

    click("Seguir editando");
    expect(valueOf("Título")).toBe("Borrador");
  });

  it("are asked about on a click outside, and then the click happens", async () => {
    await write("Borrador");
    click(/^Web/, "link");

    expect(screen.getByRole("heading", { name: "Todas las tareas" })).toBeDefined();
    click("Descartar");

    expect(await screen.findByRole("heading", { name: "Web" })).toBeDefined();
    expect(backend.tasks).toHaveLength(0);
  });

  it("can be saved before leaving", async () => {
    await write("Borrador");
    click(/^Web/, "link");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Guardar" }));

    expect(await screen.findByRole("heading", { name: "Web" })).toBeDefined();
    expect(find("Borrador")).toBeDefined();
  });

  it("do not stop anything when nothing was written", async () => {
    await start();
    click("Agregar tarea");
    click(/^Web/, "link");

    expect(await screen.findByRole("heading", { name: "Web" })).toBeDefined();
    expect(editor()).toBeNull();
  });

  it("are asked about before closing the app", async () => {
    await write("Borrador");
    const attempt = vi.mocked(holdWindowClose).mock.lastCall?.[0];
    act(() => attempt?.());

    expect(closeWindow).not.toHaveBeenCalled();
    click("Descartar");

    expect(closeWindow).toHaveBeenCalledOnce();
  });
});

describe("completing a task", () => {
  it("offers to undo for a while and then hides it", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    backend.add("Pedir presupuesto");
    await start();

    click("Completar: Pedir presupuesto", "checkbox");
    expect(await screen.findByRole("button", { name: "Deshacer" })).toBeDefined();
    expect(find("Pedir presupuesto")?.completedAt).not.toBeNull();

    await act(() => vi.advanceTimersByTimeAsync(UNDO_TIMEOUT_MS));

    expect(screen.queryByText("Pedir presupuesto")).toBeNull();
    expect(screen.getByText("✓ Todo al día")).toBeDefined();
  });

  it("can be undone", async () => {
    backend.add("Pedir presupuesto");
    await start();

    fireEvent.click(await screen.findByRole("checkbox"));
    fireEvent.click(await screen.findByRole("button", { name: "Deshacer" }));

    expect(
      await screen.findByRole("checkbox", { name: "Completar: Pedir presupuesto" }),
    ).toBeDefined();
    expect(find("Pedir presupuesto")?.completedAt).toBeNull();
  });

  it("can be seen later and returned to pending", async () => {
    backend.add("Vieja", { completedAt: "2026-01-02T00:00:00.000Z" });
    await start();

    fireEvent.click(await screen.findByRole("button", { name: "Mostrar completadas (1)" }));
    click("Volver a pendientes: Vieja", "checkbox");

    await waitFor(() => expect(find("Vieja")?.completedAt).toBeNull());
  });

  it("warns and offers to retry when it fails", async () => {
    backend.add("Pedir presupuesto");
    backend.failures.add("complete_task");
    await start();

    fireEvent.click(await screen.findByRole("checkbox"));

    expect(await screen.findByText("No se pudo completar la tarea.")).toBeDefined();
    backend.failures.clear();
    click("Reintentar");
    await waitFor(() => expect(find("Pedir presupuesto")?.completedAt).not.toBeNull());
  });
});

describe("deleting a task", () => {
  it("asks first and then offers to undo", async () => {
    backend.add("Duplicada");
    await start();

    await openTask("Duplicada");
    click("Borrar tarea");
    expect(find("Duplicada")?.deleted).toBe(false);
    click("Borrar");

    expect(await screen.findByText("Tarea borrada: Duplicada")).toBeDefined();
    expect(find("Duplicada")?.deleted).toBe(true);

    click("Deshacer");
    expect(await screen.findByRole("checkbox", { name: "Completar: Duplicada" })).toBeDefined();
  });
});
