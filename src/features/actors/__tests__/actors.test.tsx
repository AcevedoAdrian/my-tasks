import { clearMocks } from "@tauri-apps/api/mocks";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../../App";
import { AREA_ID, DIRECTION_ID, fakeBackend } from "../../../test/backend";
import { useProjectStore } from "../../projects/store";
import { useEditorStore } from "../../tasks/editorStore";
import { useTaskStore } from "../../tasks/store";
import { useActorStore } from "../store";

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
  clearMocks();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useActorStore.setState(useActorStore.getInitialState(), true);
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
  await screen.findByRole("link", { name: /Web/ });
  await waitFor(() => expect(useActorStore.getState().loaded).toBe(true));
}

async function openList() {
  await start();
  click("Actores", "link");
  await screen.findByRole("heading", { name: "Actores" });
}

async function writeTask(title: string) {
  await start();
  click("Agregar tarea");
  type("Título", title);
  act(() => screen.getByLabelText("Agregar actor").focus());
}

/** Writes a name and chooses "Crear", which is always the last option. */
function startActor(name: string) {
  type("Agregar actor", name);
  fireEvent.click(screen.getByRole("option", { name: `Crear "${name}"` }));
}

const dialog = () => screen.getByRole("dialog");

const createInDialog = () =>
  fireEvent.click(within(dialog()).getByRole("button", { name: "Crear" }));

describe("actors of a task", () => {
  it("creates the actor and its new type only when the task is saved", async () => {
    await writeTask("Pedir informe");
    startActor("Legislativa");
    type("Tipo", "new-type");
    type("Nombre del tipo", "Prosecretaría");
    createInDialog();

    const chip = "Quitar actor Prosecretaría · Legislativa";
    expect(await screen.findByRole("button", { name: chip })).toBeDefined();
    expect(backend.actors).toHaveLength(0);
    expect(backend.tasks).toHaveLength(0);
    const field = screen.getByLabelText("Agregar actor");
    await waitFor(() => expect(document.activeElement).toBe(field));

    click("Guardar");

    await waitFor(() => expect(backend.actors).toHaveLength(1));
    expect(backend.types.map((actorType) => actorType.name)).toContain("Prosecretaría");
    expect(find("Pedir informe")?.actorIds).toEqual([backend.actors[0]?.id]);
  });

  it("chooses the existing actor with Enter", async () => {
    const actor = backend.addActor("Sistemas");
    await writeTask("Configurar proxy");
    type("Agregar actor", "sistemas");
    press("Agregar actor", "Enter");
    click("Guardar");

    await waitFor(() => expect(find("Configurar proxy")?.actorIds).toEqual([actor.id]));
    expect(backend.actors).toHaveLength(1);
  });

  it("creates a namesake in another type, but not a repeated one", async () => {
    backend.addActor("Compras", DIRECTION_ID);
    await writeTask("Presupuesto");
    startActor("Compras");
    type("Tipo", DIRECTION_ID);
    createInDialog();

    expect(screen.getByText("Ya existe un actor con ese tipo y nombre.")).toBeDefined();

    type("Tipo", AREA_ID);
    createInDialog();

    const chip = "Quitar actor Área · Compras";
    expect(await screen.findByRole("button", { name: chip })).toBeDefined();
  });
});

describe("list of actors", () => {
  it("groups them by type, also the types without actors", async () => {
    const actor = backend.addActor("Sistemas");
    backend.add("Pendiente", { actorIds: [actor.id] });
    await openList();

    const direction = screen.getByRole("region", { name: "Dirección" });
    expect(within(direction).getByRole("link", { name: /Sistemas\s*1/ })).toBeDefined();
    expect(screen.getByRole("region", { name: "Área" })).toBeDefined();
  });

  it("searches by name, ignoring accents", async () => {
    backend.addActor("Informática");
    backend.addActor("Personal", AREA_ID);
    await openList();

    type("Buscar actor", "informatica");

    expect(screen.getByRole("link", { name: "Informática" })).toBeDefined();
    expect(screen.queryByRole("link", { name: "Personal" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Área" })).toBeNull();
  });

  it("does not delete a type with actors", async () => {
    backend.addActor("Sistemas");
    await openList();
    click("Borrar tipo Dirección");

    expect(screen.getByText(/Primero hay que borrarlos/)).toBeDefined();
    click("Entendido");
    expect(backend.types).toHaveLength(2);
  });

  it("renames and deletes a type without actors", async () => {
    await openList();
    click("Renombrar tipo Área");
    type("Nombre", "Departamento");
    click("Guardar");

    expect(await screen.findByRole("region", { name: "Departamento" })).toBeDefined();

    click("Borrar tipo Departamento");
    click("Borrar");
    await waitFor(() => expect(backend.types).toHaveLength(1));
  });
});

/** The view of "Sistemas", which has one of the two tasks. */
async function openActor() {
  const actor = backend.addActor("Sistemas");
  backend.add("Con actor", { actorIds: [actor.id] });
  backend.add("Otra");
  await openList();
  click(/Sistemas/, "link");
  await screen.findByRole("heading", { name: "Dirección · Sistemas" });
}

describe("actor view", () => {
  it("lists the tasks of the actor and preselects it", async () => {
    await openActor();

    expect(await screen.findByText("Con actor")).toBeDefined();
    expect(screen.queryByText("Otra")).toBeNull();

    click("Agregar tarea");
    expect(screen.getByRole("button", { name: "Quitar actor Dirección · Sistemas" })).toBeDefined();
  });

  it("changes the name and the type", async () => {
    await openActor();
    click("Editar actor");
    type("Tipo", AREA_ID);
    type("Nombre", "Redes");
    click("Guardar");

    expect(await screen.findByRole("heading", { name: "Área · Redes" })).toBeDefined();
  });

  it("says how many tasks lose the actor, and goes back to the list", async () => {
    await openActor();
    click("Borrar actor");

    expect(await screen.findByText("Se va a quitar de 1 tarea.")).toBeDefined();
    click("Borrar");

    expect(await screen.findByRole("heading", { name: "Actores" })).toBeDefined();
    expect(backend.actors).toHaveLength(0);
  });
});
