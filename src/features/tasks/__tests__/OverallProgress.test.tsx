import { clearMocks } from "@tauri-apps/api/mocks";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../../App";
import { fakeBackend, WEB_ID } from "../../../test/backend";
import { useProjectStore } from "../../projects/store";
import { useEditorStore } from "../editorStore";
import { useTaskStore } from "../store";

vi.mock("../../../data/tauri/window", () => ({
  holdWindowClose: vi.fn<(onAttempt: () => void) => Promise<() => void>>(() =>
    Promise.resolve(() => {}),
  ),
  closeWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  showWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
}));

const DONE = "2026-01-02T00:00:00.000Z";

let backend: ReturnType<typeof fakeBackend>;

beforeEach(() => {
  backend = fakeBackend();
});

afterEach(() => {
  vi.clearAllMocks();
  clearMocks();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useTaskStore.setState(useTaskStore.getInitialState(), true);
  useEditorStore.setState(useEditorStore.getInitialState(), true);
});

const click = (name: string | RegExp, role = "button") =>
  fireEvent.click(screen.getByRole(role, { name }));

const bar = () => screen.queryByRole("progressbar", { name: "Progreso general" });

async function start() {
  render(<App />);
  await screen.findByRole("link", { name: /Web/ });
}

describe("overall progress", () => {
  it("is not shown without tasks", async () => {
    await start();

    expect(bar()).toBeNull();
    expect(screen.queryByText("Progreso general")).toBeNull();
  });

  it("counts the tasks of every project, whatever the view", async () => {
    backend.add("Llamar al proveedor");
    backend.add("Actualizar SSL", { projectId: WEB_ID, completedAt: DONE });
    backend.add("Migrar landing", { projectId: WEB_ID, completedAt: DONE });
    await start();
    click(/^Web/, "link");
    await screen.findByRole("heading", { name: "Web" });

    expect(await screen.findByText("2 de 3 completadas")).toBeDefined();
    expect(screen.getByText("66%")).toBeDefined();
    expect(bar()?.getAttribute("aria-valuenow")).toBe("66");
  });

  it("follows a task being completed and undone", async () => {
    backend.add("Pedir presupuesto");
    backend.add("Llamar al proveedor");
    await start();
    expect(await screen.findByText("0 de 2 completadas")).toBeDefined();

    fireEvent.click(await screen.findByRole("checkbox", { name: "Completar: Pedir presupuesto" }));
    expect(await screen.findByText("1 de 2 completadas")).toBeDefined();
    expect(screen.getByText("50%")).toBeDefined();

    fireEvent.click(await screen.findByRole("button", { name: "Deshacer" }));
    expect(await screen.findByText("0 de 2 completadas")).toBeDefined();
  });

  it("follows a task being created and deleted", async () => {
    backend.add("Actualizar SSL", { completedAt: DONE });
    await start();
    expect(await screen.findByText("1 de 1 completada")).toBeDefined();
    expect(screen.getByText("100%")).toBeDefined();

    click("Agregar tarea");
    fireEvent.change(screen.getByLabelText("Título"), { target: { value: "Duplicada" } });
    click("Guardar");
    expect(await screen.findByText("1 de 2 completadas")).toBeDefined();

    fireEvent.click(await screen.findByText("Duplicada"));
    click("Borrar tarea");
    click("Borrar");
    expect(await screen.findByText("1 de 1 completada")).toBeDefined();
  });
});
