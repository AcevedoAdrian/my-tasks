import { clearMocks } from "@tauri-apps/api/mocks";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../../App";
import { fakeBackend, WEB_ID } from "../../../test/backend";
import { useProjectStore } from "../../projects/store";
import { useEditorStore } from "../../tasks/editorStore";
import { UNDO_TIMEOUT_MS, useTaskStore } from "../../tasks/store";
import { useTagStore } from "../store";

vi.mock("../../../data/tauri/window", () => ({
  holdWindowClose: vi.fn<() => Promise<() => void>>(() => Promise.resolve(() => {})),
  closeWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  showWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
}));

let backend: ReturnType<typeof fakeBackend>;

beforeEach(() => {
  backend = fakeBackend();
});

afterEach(() => {
  vi.useRealTimers();
  clearMocks();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useTagStore.setState(useTagStore.getInitialState(), true);
  useTaskStore.setState(useTaskStore.getInitialState(), true);
  useEditorStore.setState(useEditorStore.getInitialState(), true);
});

const click = (name: string | RegExp, role = "button") =>
  fireEvent.click(screen.getByRole(role, { name }));

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

const press = (label: string, key: string) =>
  fireEvent.keyDown(screen.getByLabelText(label), { key });

const find = (title: string) => backend.tasks.find((task) => task.title === title);

async function start() {
  render(<App />);
  const projects = await screen.findByRole("navigation", { name: "Proyectos" });
  await within(projects).findByRole("link", { name: /Web/ });
}

const sidebar = () => screen.getByRole("navigation", { name: "Etiquetas" });

async function openView(name: RegExp, nav = sidebar) {
  fireEvent.click(await within(nav()).findByRole("link", { name }));
}

const openProject = () =>
  openView(/^Web/, () => screen.getByRole("navigation", { name: "Proyectos" }));

async function writeTask(title: string) {
  await start();
  click("Agregar tarea");
  type("Título", title);
  act(() => screen.getByLabelText("Agregar etiqueta").focus());
}

describe("tags of a task", () => {
  it("creates the written tag only when the task is saved", async () => {
    await writeTask("Actualizar SSL");
    type("Agregar etiqueta", "Seguridad");
    press("Agregar etiqueta", "Enter");

    expect(screen.getByRole("button", { name: "Quitar etiqueta Seguridad" })).toBeDefined();
    expect(backend.tags).toHaveLength(0);

    click("Guardar");

    expect(await within(sidebar()).findByRole("link", { name: /Seguridad\s*1/ })).toBeDefined();
    expect(find("Actualizar SSL")?.tagIds).toEqual([backend.tags[0]?.id]);
  });

  it("uses the existing tag with that name", async () => {
    const web = backend.addTag("Web");
    await writeTask("Migrar landing");
    await within(sidebar()).findByRole("link", { name: /Web/ });
    type("Agregar etiqueta", "web");

    expect(screen.queryByRole("option", { name: /Crear/ })).toBeNull();
    press("Agregar etiqueta", "Enter");
    click("Guardar");

    await waitFor(() => expect(find("Migrar landing")?.tagIds).toEqual([web.id]));
  });

  it("closes only the list with Escape", async () => {
    await writeTask("Borrador");
    type("Agregar etiqueta", "Web");
    press("Agregar etiqueta", "Escape");

    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("form")).toBeDefined();
  });

  it("can be removed", async () => {
    const web = backend.addTag("Web");
    backend.add("Migrar landing", { tagIds: [web.id] });
    await start();

    fireEvent.click(await screen.findByText("Migrar landing"));
    click("Quitar etiqueta Web");
    click("Guardar");

    await waitFor(() => expect(find("Migrar landing")?.tagIds).toEqual([]));
  });
});

describe("tag view", () => {
  it("lists the tasks of every project and preselects the tag", async () => {
    const web = backend.addTag("Seguridad");
    backend.add("En Web", { projectId: WEB_ID, tagIds: [web.id] });
    backend.add("Suelta", { tagIds: [web.id] });
    backend.add("Otra");
    await start();
    await openView(/Seguridad/);

    expect(await screen.findByText("En Web")).toBeDefined();
    expect(screen.getByText("Suelta")).toBeDefined();
    expect(screen.queryByText("Otra")).toBeNull();

    click("Agregar tarea");
    expect(screen.getByRole("button", { name: "Quitar etiqueta Seguridad" })).toBeDefined();
  });

  it("says how many tasks lose the tag before deleting it", async () => {
    const tag = backend.addTag("Correo");
    backend.add("Una", { tagIds: [tag.id] });
    backend.add("Hecha", { tagIds: [tag.id], completedAt: "2026-01-02T00:00:00.000Z" });
    await start();
    await openView(/Correo/);

    click("Borrar etiqueta");
    expect(await screen.findByText("Se va a quitar de 2 tareas.")).toBeDefined();
    click("Borrar");

    expect(await screen.findByRole("heading", { name: "Todas las tareas" })).toBeDefined();
    expect(within(sidebar()).queryByRole("link")).toBeNull();
    // The title is there before the list of the view has loaded.
    expect(await screen.findByText("Una")).toBeDefined();
  });

  it("changes the name and the color", async () => {
    backend.addTag("Correo", "red");
    await start();
    await openView(/Correo/);

    click("Editar etiqueta");
    type("Nombre", "Mail");
    click("Verde", "radio");
    click("Guardar");

    expect(await screen.findByRole("heading", { name: "Mail" })).toBeDefined();
    expect(backend.tags[0]?.color).toBe("green");
  });

  it("is opened after creating a tag, which gets the least used color", async () => {
    backend.addTag("Correo", "red");
    await start();
    await within(sidebar()).findByRole("link", { name: /Correo/ });

    click("Nueva etiqueta");
    type("Nombre", "Web");
    click("Crear");

    expect(await screen.findByRole("heading", { name: "Web" })).toBeDefined();
    expect(backend.tags[1]?.color).toBe("orange");
  });
});

/** A project with a tagged task and one without tags, filtered by the tag. */
async function filterProject() {
  const tag = backend.addTag("Correo");
  backend.add("Con etiqueta", { projectId: WEB_ID, tagIds: [tag.id] });
  backend.add("Sin etiqueta", { projectId: WEB_ID });
  await start();
  await openProject();
  const filter = await screen.findByRole("group", { name: "Filtrar" });
  fireEvent.click(within(filter).getByRole("button", { name: "Correo" }));
  return tag;
}

describe("filter by tag in a project", () => {
  it("shows the tasks of the tag and preselects it in a new task", async () => {
    await filterProject();

    expect(screen.getByText("Con etiqueta")).toBeDefined();
    expect(screen.queryByText("Sin etiqueta")).toBeNull();

    click("Agregar tarea");
    expect(screen.getByRole("button", { name: "Quitar etiqueta Correo" })).toBeDefined();
  });

  it("stays after completing its last task", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await filterProject();

    click("Completar: Con etiqueta", "checkbox");
    await screen.findByRole("button", { name: "Deshacer" });
    await act(() => vi.advanceTimersByTimeAsync(UNDO_TIMEOUT_MS));

    expect(screen.getByText("✓ Todo al día")).toBeDefined();
    expect(screen.getByRole("button", { name: "Correo" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "Mostrar completadas (1)" })).toBeDefined();
  });

  it("is not shown when the project has no tags", async () => {
    backend.add("Sin etiqueta", { projectId: WEB_ID });
    await start();
    await openProject();

    await screen.findByText("Sin etiqueta");
    expect(screen.queryByRole("group", { name: "Filtrar" })).toBeNull();
  });
});
