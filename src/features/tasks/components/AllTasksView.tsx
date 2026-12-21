import { TaskList } from "./TaskList";

export function AllTasksView() {
  return (
    <>
      <h1 className="text-2xl font-semibold">Todas las tareas</h1>
      <TaskList />
    </>
  );
}
