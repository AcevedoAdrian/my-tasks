// What the app can do with its data. Stores depend on these interfaces only.

import type { Actor, ActorType } from "../features/actors/types";
import type { Project } from "../features/projects/types";
import type { TagColor } from "../features/tags/palette";
import type { Tag } from "../features/tags/types";
import type { ActionNumber, Task } from "../features/tasks/types";

/** A name that another record already uses. */
export class DuplicateNameError extends Error {}

/** The database could not be opened, so nothing can be read or written. */
export class DatabaseUnavailableError extends Error {
  readonly path: string;

  constructor(path: string, detail: string) {
    super(detail);
    this.path = path;
  }
}

/** The file chosen to restore is not a usable copy of this app's data. */
export class InvalidBackupError extends Error {}

export interface TaskCount {
  pending: number;
  completed: number;
}

export interface ProjectRepository {
  list(): Promise<Project[]>;
  create(name: string): Promise<Project>;
  rename(id: string, name: string): Promise<void>;
  countTasks(id: string): Promise<TaskCount>;
  /** `tasks` says whether they go to "Sin proyecto" or are deleted too. */
  delete(id: string, tasks: "move" | "delete"): Promise<void>;
}

export type TaskView =
  | { kind: "all" }
  | { kind: "project"; projectId: string }
  | { kind: "tag"; tagId: string }
  | { kind: "actor"; actorId: string };

/** Tags and actors that do not exist yet are created when the task is saved. */
export type TagAssignment = { id: string } | { name: string; color: TagColor };

export type ActorAssignment =
  | { id: string }
  | { name: string; typeId: string }
  | { name: string; typeName: string };

export interface TaskDraft {
  /** `null` for a new task. */
  id: string | null;
  projectId: string;
  title: string;
  description: string | null;
  actionNumber: ActionNumber | null;
  tags: TagAssignment[];
  actors: ActorAssignment[];
}

export interface TaskRepository {
  /** Newest first. */
  listPending(view: TaskView): Promise<Task[]>;
  /** Last completed first. */
  listCompleted(view: TaskView): Promise<Task[]>;
  save(draft: TaskDraft): Promise<void>;
  complete(id: string): Promise<void>;
  reopen(id: string): Promise<void>;
  delete(id: string): Promise<void>;
  /** Undoes a deletion. */
  restore(id: string): Promise<void>;
}

export interface TagRepository {
  list(): Promise<Tag[]>;
  create(name: string, color: TagColor): Promise<Tag>;
  update(id: string, changes: { name: string; color: TagColor }): Promise<void>;
  /** Pending and completed tasks that have the tag. */
  countTasks(id: string): Promise<number>;
  delete(id: string): Promise<void>;
}

export interface ActorRepository {
  list(): Promise<Actor[]>;
  listTypes(): Promise<ActorType[]>;
  update(id: string, changes: { name: string; typeId: string }): Promise<void>;
  /** Pending and completed tasks that have the actor. */
  countTasks(id: string): Promise<number>;
  delete(id: string): Promise<void>;
  renameType(id: string, name: string): Promise<void>;
  /** Only for types without actors. */
  deleteType(id: string): Promise<void>;
}

export interface BackupRepository {
  /** Asks where to save a copy. `null` if the user cancels. */
  chooseExportFile(): Promise<string | null>;
  exportTo(path: string): Promise<void>;
  /** Asks which copy to restore. `null` if the user cancels. */
  chooseRestoreFile(): Promise<string | null>;
  /** Replaces all the data. Returns where the replaced data were kept, if there were any. */
  restoreFrom(path: string): Promise<string | null>;
  /** Why today's automatic copy could not be made, if it could not. */
  automaticBackupFailure(): Promise<string | null>;
}
