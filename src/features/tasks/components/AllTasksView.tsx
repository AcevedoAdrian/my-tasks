import { ViewTitle } from "../../../components/ViewTitle";
import { TaskList } from "./TaskList";

export function AllTasksView() {
  return <TaskList heading={<ViewTitle>Todas las tareas</ViewTitle>} />;
}
