import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { App } from "../App";
import { useProjectStore } from "../features/projects/store";
import { DEFAULT_PROJECT_ID, type Project } from "../features/projects/types";
import { useTagStore } from "../features/tags/store";
import { useTaskStore } from "../features/tasks/store";

const WEB_ID = "7b1e3f2a-9c4d-4e8a-b1f6-2d5a8c9e0f13";
const MAIL_ID = "3c2b1a09-8f7e-4d6c-9b5a-4e3f2d1c0b9a";

let projects: Project[];
let calls: { command: string; args: unknown }[];
let responses: Record<string, () => unknown>;

beforeEach(() => {
  projects = [
    { id: WEB_ID, name: "Web Institucional", pendingCount: 3, completedCount: 0 },
    { id: DEFAULT_PROJECT_ID, name: "Sin proyecto", pendingCount: 2, completedCount: 0 },
    { id: MAIL_ID, name: "Correo", pendingCount: 0, completedCount: 0 },
  ];
  calls = [];
  responses = {
    list_projects: () => projects,
    list_tasks: () => [],
    list_tags: () => [],
    count_project_tasks: () => ({ pending: 0, completed: 0 }),
  };
  mockIPC((command, args) => {
    calls.push({ command, args });
    return responses[command]?.() ?? null;
  });
});

afterEach(() => {
  clearMocks();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useTagStore.setState(useTagStore.getInitialState(), true);
  useTaskStore.setState(useTaskStore.getInitialState(), true);
  document.body.style.backgroundColor = "";
});

/** Makes the command answer only when the returned function is called. */
function holdBack(command: string) {
  const answer = responses[command] ?? (() => null);
  const { promise: released, resolve: release } = Promise.withResolvers<void>();
  responses[command] = async () => {
    await released;
    return answer();
  };
  return release;
}

const projectLinks = () =>
  within(screen.getByRole("navigation", { name: "Proyectos" }))
    .queryAllByRole("link")
    .map((link) => link.textContent);

async function openProject(name: RegExp) {
  render(<App />);
  fireEvent.click(await screen.findByRole("link", { name }));
}

const argumentsOf = (command: string) => calls.find((call) => call.command === command)?.args;

describe("sidebar", () => {
  it("lists the default project first, then alphabetically, hiding zero counts", async () => {
    render(<App />);

    await waitFor(() =>
      expect(projectLinks()).toEqual(["Sin proyecto2", "Correo", "Web Institucional3"]),
    );
  });

  it("opens on all tasks, counting the pending ones of every project", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "Todas las tareas" })).toBeDefined();
    expect(await screen.findByRole("link", { name: /Todas\s*5/ })).toBeDefined();
  });
});

describe("opening the app", () => {
  it("shows the window in the background color of the page", async () => {
    document.body.style.backgroundColor = "rgb(33, 31, 27)";

    render(<App />);

    await waitFor(() => expect(argumentsOf("show_window")).toEqual({ background: [33, 31, 27] }));
  });

  it("shows the window without a color when the page has none yet", async () => {
    render(<App />);

    await waitFor(() => expect(argumentsOf("show_window")).toEqual({ background: null }));
  });

  it("shows the shape of the lists until their data arrive", async () => {
    const releases = ["list_projects", "list_tags", "list_tasks"].map(holdBack);

    render(<App />);

    expect(await screen.findByText("Cargando proyectos…")).toBeDefined();
    expect(screen.getByText("Cargando etiquetas…")).toBeDefined();
    expect(screen.getByText("Cargando tareas…")).toBeDefined();
    expect(screen.queryByText("Sin tareas")).toBeNull();

    for (const release of releases) release();

    expect(await screen.findByText("Sin tareas")).toBeDefined();
    expect(screen.queryByRole("status")).toBeNull();
    expect(projectLinks()).toEqual(["Sin proyecto2", "Correo", "Web Institucional3"]);
  });

  it("does not show the shape again when changing views", async () => {
    await openProject(/Correo/);
    await screen.findByText("Sin tareas");
    holdBack("list_tasks");
    fireEvent.click(screen.getByRole("link", { name: /Sin proyecto/ }));

    expect(await screen.findByRole("heading", { name: "Sin proyecto" })).toBeDefined();
    expect(screen.queryByText("Cargando tareas…")).toBeNull();
  });

  it("names the button to add a task, also when it only shows the +", () => {
    render(<App />);

    expect(screen.getByRole("button", { name: "Agregar tarea" }).title).toBe("Agregar tarea");
  });
});

function submitName(name: string) {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Nuevo proyecto" }));
  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: name } });
  fireEvent.click(screen.getByRole("button", { name: "Crear" }));
}

describe("creating a project", () => {
  it("saves the cleaned name and the key used to compare it", async () => {
    submitName("  Área   de   Redes ");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(argumentsOf("create_project")).toMatchObject({
      name: "Área de Redes",
      nameKey: "area de redes",
    });
  });

  it("says that the name is already used and keeps what was written", async () => {
    responses["create_project"] = () => {
      throw { kind: "duplicateName" };
    };

    submitName("Correo");

    expect(await screen.findByText("Ya existe un proyecto con ese nombre.")).toBeDefined();
    expect(screen.getByLabelText<HTMLInputElement>("Nombre").value).toBe("Correo");
  });

  it("asks for a name when it only has spaces", () => {
    submitName("   ");

    expect(screen.getByText("Escribí un nombre.")).toBeDefined();
    expect(argumentsOf("create_project")).toBeUndefined();
  });
});

describe("project view", () => {
  it("does not allow renaming or deleting the default project", async () => {
    await openProject(/Sin proyecto/);

    expect(await screen.findByRole("heading", { name: "Sin proyecto" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Borrar proyecto" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Renombrar proyecto" })).toBeNull();
  });

  it("renames a project", async () => {
    await openProject(/Correo/);
    fireEvent.click(await screen.findByRole("button", { name: "Renombrar proyecto" }));
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Mail" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() =>
      expect(argumentsOf("rename_project")).toMatchObject({ id: MAIL_ID, name: "Mail" }),
    );
  });

  it("asks what to do with the tasks and goes back to all tasks", async () => {
    responses["count_project_tasks"] = () => ({ pending: 5, completed: 12 });
    responses["delete_project"] = () => {
      projects = projects.filter((project) => project.id !== WEB_ID);
      return null;
    };
    await openProject(/Web Institucional/);
    fireEvent.click(await screen.findByRole("button", { name: "Borrar proyecto" }));

    expect(
      await screen.findByText("Este proyecto tiene 17 tareas (5 pendientes y 12 completadas)."),
    ).toBeDefined();
    fireEvent.click(screen.getByRole("radio", { name: "Borrarlas también" }));
    fireEvent.click(screen.getByRole("button", { name: "Borrar" }));

    expect(await screen.findByRole("heading", { name: "Todas las tareas" })).toBeDefined();
    expect(argumentsOf("delete_project")).toEqual({ id: WEB_ID, tasks: "delete" });
  });

  it("only asks for confirmation when the project has no tasks", async () => {
    await openProject(/Correo/);
    fireEvent.click(await screen.findByRole("button", { name: "Borrar proyecto" }));

    expect(await screen.findByText("El proyecto no tiene tareas.")).toBeDefined();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(argumentsOf("delete_project")).toBeUndefined();
  });

  it("asks again when the retry button is used after failing to count", async () => {
    responses["count_project_tasks"] = () => {
      throw { kind: "failed", detail: "busy" };
    };
    await openProject(/Correo/);
    fireEvent.click(await screen.findByRole("button", { name: "Borrar proyecto" }));
    const retry = await screen.findByRole("button", { name: "Reintentar" });

    responses["count_project_tasks"] = () => ({ pending: 1, completed: 0 });
    fireEvent.click(retry);

    expect(
      await screen.findByText("Este proyecto tiene 1 tarea (1 pendiente y 0 completadas)."),
    ).toBeDefined();
  });

  it("stays on the project and offers to retry when the deletion fails", async () => {
    responses["delete_project"] = () => {
      throw { kind: "failed", detail: "disk full" };
    };
    await openProject(/Correo/);
    fireEvent.click(await screen.findByRole("button", { name: "Borrar proyecto" }));
    fireEvent.click(await screen.findByRole("button", { name: "Borrar" }));

    expect(await screen.findByText("No se pudo borrar el proyecto.")).toBeDefined();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeDefined();
    expect(screen.getByRole("heading", { name: "Correo" })).toBeDefined();
  });
});

describe("unreadable database", () => {
  it("shows where the file is", async () => {
    responses["list_projects"] = () => {
      throw { kind: "databaseUnavailable", path: "/data/mis-tareas.db", detail: "not a database" };
    };

    render(<App />);

    expect(await screen.findByText("/data/mis-tareas.db")).toBeDefined();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
