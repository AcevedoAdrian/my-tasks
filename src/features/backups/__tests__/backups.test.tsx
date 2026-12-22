import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../../App";
import { reloadApp } from "../../../data/tauri/window";
import { fakeBackend } from "../../../test/backend";
import { useActorStore } from "../../actors/store";
import { useProjectStore } from "../../projects/store";
import { useTagStore } from "../../tags/store";
import { useBackupStore } from "../store";

vi.mock("../../../data/tauri/window", () => ({
  holdWindowClose: vi.fn<() => Promise<() => void>>(() => Promise.resolve(() => {})),
  closeWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  showWindow: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  reloadApp: vi.fn<() => void>(),
}));

let backend: ReturnType<typeof fakeBackend>;

beforeEach(() => {
  backend = fakeBackend();
});

afterEach(() => {
  clearMocks();
  vi.mocked(reloadApp).mockClear();
  useProjectStore.setState(useProjectStore.getInitialState(), true);
  useTagStore.setState(useTagStore.getInitialState(), true);
  useActorStore.setState(useActorStore.getInitialState(), true);
  useBackupStore.setState(useBackupStore.getInitialState(), true);
});

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

async function openDialog() {
  render(<App />);
  fireEvent.click(await screen.findByRole("button", { name: "Respaldos" }));
  return screen.findByRole("dialog", { name: "Respaldos" });
}

/** Chooses a copy to restore and gets to the confirmation. */
async function chooseCopy(path = "/datos/backups/mis-tareas_2026-12-21.db") {
  backend.backups.restoreFile = path;
  await openDialog();
  click("Restaurar copia");
  await screen.findByRole("dialog", { name: "¿Restaurar esta copia?" });
}

describe("exporting", () => {
  it("saves a copy where the user chooses and says where", async () => {
    backend.backups.exportFile = "/home/ana/mis-tareas-2026-12-22.db";
    await openDialog();

    click("Exportar copia");

    expect(await screen.findByRole("status")).toHaveProperty(
      "textContent",
      "Copia guardada en: /home/ana/mis-tareas-2026-12-22.db",
    );
    expect(backend.backups.exported).toEqual(["/home/ana/mis-tareas-2026-12-22.db"]);
  });

  it("does nothing when the user cancels the file dialog", async () => {
    await openDialog();

    click("Exportar copia");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Exportar copia" })).toBeDefined(),
    );
    expect(backend.backups.exported).toEqual([]);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows why it failed and stays open", async () => {
    backend.backups.exportFile = "/home/ana/copia.db";
    backend.failures.add("export_backup");
    await openDialog();

    click("Exportar copia");

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("No se pudo exportar la copia.")).toBeDefined();
    expect(within(alert).getByText("disk full")).toBeDefined();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("closes without exporting anything", async () => {
    await openDialog();

    click("Cerrar");

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(backend.backups.exported).toEqual([]);
  });
});

describe("restoring", () => {
  it("asks for confirmation, naming the file, before replacing anything", async () => {
    await chooseCopy();

    expect(screen.getByText("mis-tareas_2026-12-21.db")).toBeDefined();
    expect(screen.getByText(/Se reemplazan todos los proyectos, tareas/)).toBeDefined();
    expect(backend.backups.restored).toEqual([]);
  });

  it("goes back to the menu without restoring when the user cancels", async () => {
    await chooseCopy();

    click("Cancelar");

    expect(await screen.findByRole("dialog", { name: "Respaldos" })).toBeDefined();
    expect(backend.backups.restored).toEqual([]);
    expect(reloadApp).not.toHaveBeenCalled();
  });

  it("does not ask for confirmation when the user cancels the file dialog", async () => {
    await openDialog();

    click("Restaurar copia");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Restaurar copia" })).toBeDefined(),
    );
    expect(screen.queryByRole("dialog", { name: "¿Restaurar esta copia?" })).toBeNull();
  });

  it("restores the chosen copy and says where the replaced data were kept", async () => {
    await chooseCopy("/datos/backups/mis-tareas_2026-12-21.db");

    click("Restaurar");

    expect(await screen.findByRole("dialog", { name: "Copia restaurada" })).toBeDefined();
    expect(backend.backups.restored).toEqual(["/datos/backups/mis-tareas_2026-12-21.db"]);
    expect(
      screen.getByText("/datos/backups/mis-tareas-before-restore_2026-12-22.db"),
    ).toBeDefined();
  });

  it("loads the app again when the user accepts, so no screen shows the old data", async () => {
    await chooseCopy();
    click("Restaurar");
    await screen.findByRole("dialog", { name: "Copia restaurada" });
    expect(reloadApp).not.toHaveBeenCalled();

    click("Aceptar");

    expect(reloadApp).toHaveBeenCalledOnce();
  });

  it("explains that the file is not a usable copy and changes nothing", async () => {
    backend.backups.isInvalid = true;
    await chooseCopy();

    click("Restaurar");

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText(/no es una copia válida de Mis tareas/)).toBeDefined();
    expect(within(alert).getByText("it is not a copy of this app")).toBeDefined();
    expect(screen.getByRole("dialog", { name: "Respaldos" })).toBeDefined();
    expect(reloadApp).not.toHaveBeenCalled();
  });

  it("shows other failures with their detail", async () => {
    backend.failures.add("restore_backup");
    await chooseCopy();

    click("Restaurar");

    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("No se pudo restaurar la copia.")).toBeDefined();
    expect(within(alert).getByText("disk full")).toBeDefined();
  });
});

describe("automatic backup", () => {
  it("warns when today's copy could not be made, without offering to retry", async () => {
    backend.backups.automaticFailure = "file error: permission denied";
    render(<App />);

    const alert = await screen.findByRole("alert");

    expect(within(alert).getByText(/No se pudo hacer la copia automática de hoy/)).toBeDefined();
    expect(within(alert).getByText("file error: permission denied")).toBeDefined();
    expect(within(alert).queryByRole("button", { name: "Reintentar" })).toBeNull();
    fireEvent.click(within(alert).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("does not warn when the copy was made", async () => {
    render(<App />);
    await screen.findByRole("button", { name: "Respaldos" });

    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("when the database cannot be opened", () => {
  beforeEach(() => {
    mockIPC((command) => {
      if (command === "list_projects") {
        throw { kind: "databaseUnavailable", path: "/datos/mis-tareas.db", detail: "damaged" };
      }
      if (command === "choose_restore_file") return "/datos/backups/mis-tareas_2026-12-21.db";
      if (command === "restore_backup") return null;
      return null;
    });
  });

  it("offers to restore a copy, but not to export one", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: "Restaurar un respaldo" }));

    expect(await screen.findByRole("dialog", { name: "Respaldos" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Exportar copia" })).toBeNull();
    expect(screen.getByRole("button", { name: "Restaurar copia" })).toBeDefined();
  });

  it("restores and loads the app again, even if there was nothing to keep", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: "Restaurar un respaldo" }));
    click("Restaurar copia");
    await screen.findByRole("dialog", { name: "¿Restaurar esta copia?" });

    click("Restaurar");
    await screen.findByRole("dialog", { name: "Copia restaurada" });
    click("Aceptar");

    expect(screen.queryByText(/quedaron guardados en/)).toBeNull();
    expect(reloadApp).toHaveBeenCalledOnce();
  });
});
