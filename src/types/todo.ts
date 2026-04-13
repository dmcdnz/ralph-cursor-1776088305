export type Priority = "low" | "medium" | "high" | "urgent";

export type FilterStatus = "all" | "active" | "completed";

export type TaskList = {
  id: string;
  name: string;
};

export type Task = {
  id: string;
  listId: string;
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  completed: boolean;
  order: number;
};

export type TodoFilters = {
  status: FilterStatus;
  priority: Priority | "all";
  listId: string | "all";
};
