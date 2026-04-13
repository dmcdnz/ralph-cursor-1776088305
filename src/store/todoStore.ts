import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createId } from "../lib/id";
import type { Priority, Task, TaskList, TodoFilters } from "../types/todo";

const STORAGE_KEY = "todo-app-v1";

const DEFAULT_LISTS: TaskList[] = [
  { id: "list-work", name: "Work" },
  { id: "list-personal", name: "Personal" },
  { id: "list-shopping", name: "Shopping" },
];

function nextOrderForList(tasks: Task[], listId: string): number {
  const inList = tasks.filter((t) => t.listId === listId);
  if (inList.length === 0) return 0;
  return Math.max(...inList.map((t) => t.order)) + 1;
}

export type TodoState = {
  lists: TaskList[];
  tasks: Task[];
  filters: TodoFilters;
  searchQuery: string;
  /** List that receives newly created tasks */
  composerListId: string;
  selectedTaskId: string | null;
  setFilters: (patch: Partial<TodoFilters>) => void;
  setSearchQuery: (q: string) => void;
  setComposerListId: (id: string) => void;
  selectList: (listId: string | "all") => void;
  setSelectedTaskId: (id: string | null) => void;

  addList: (name: string) => void;
  renameList: (id: string, name: string) => void;
  deleteList: (id: string) => void;

  addTask: (input: {
    title: string;
    description: string;
    dueDate: string | null;
    priority: Priority;
  }) => void;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
  reorderTasksInList: (listId: string, orderedIds: string[]) => void;
};

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      lists: DEFAULT_LISTS,
      tasks: [],
      filters: {
        status: "all",
        priority: "all",
        listId: "all",
      },
      searchQuery: "",
      composerListId: DEFAULT_LISTS[0]?.id ?? "list-work",
      selectedTaskId: null,

      setFilters: (patch) =>
        set((s) => ({ filters: { ...s.filters, ...patch } })),
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      setComposerListId: (composerListId) => set({ composerListId }),
      selectList: (listId) =>
        set((s) => ({
          filters: { ...s.filters, listId: listId },
          composerListId:
            listId === "all" ? s.composerListId : listId,
        })),
      setSelectedTaskId: (selectedTaskId) => set({ selectedTaskId }),

      addList: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const id = createId();
        set((s) => ({
          lists: [...s.lists, { id, name: trimmed }],
          composerListId: id,
          filters: { ...s.filters, listId: id },
        }));
      },

      renameList: (id, name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        set((s) => ({
          lists: s.lists.map((l) => (l.id === id ? { ...l, name: trimmed } : l)),
        }));
      },

      deleteList: (id) => {
        const { lists, tasks, composerListId, filters } = get();
        if (lists.length <= 1) return;
        const remaining = lists.filter((l) => l.id !== id);
        const fallback = remaining[0]?.id ?? composerListId;
        set({
          lists: remaining,
          tasks: tasks.filter((t) => t.listId !== id),
          composerListId: composerListId === id ? fallback : composerListId,
          filters: {
            ...filters,
            listId: filters.listId === id ? "all" : filters.listId,
          },
        });
      },

      addTask: (input) => {
        const { composerListId, tasks } = get();
        const title = input.title.trim();
        if (!title) return;
        const id = createId();
        const order = nextOrderForList(tasks, composerListId);
        const task: Task = {
          id,
          listId: composerListId,
          title,
          description: input.description.trim(),
          dueDate: input.dueDate,
          priority: input.priority,
          completed: false,
          order,
        };
        set((s) => ({ tasks: [...s.tasks, task] }));
      },

      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          selectedTaskId: s.selectedTaskId === id ? null : s.selectedTaskId,
        })),

      toggleTask: (id) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, completed: !t.completed } : t,
          ),
        })),

      reorderTasksInList: (listId, orderedIds) =>
        set((s) => {
          const orderMap = new Map(orderedIds.map((oid, i) => [oid, i]));
          return {
            tasks: s.tasks.map((t) => {
              if (t.listId !== listId) return t;
              const o = orderMap.get(t.id);
              if (o === undefined) return t;
              return { ...t, order: o };
            }),
          };
        }),
    }),
    {
      name: STORAGE_KEY,
      partialize: (s) => ({
        lists: s.lists,
        tasks: s.tasks,
        filters: s.filters,
        searchQuery: s.searchQuery,
        composerListId: s.composerListId,
      }),
    },
  ),
);

export function getFilteredTasks(
  tasks: Task[],
  filters: TodoFilters,
  searchQuery: string,
): Task[] {
  const q = searchQuery.trim().toLowerCase();
  return tasks
    .filter((t) => {
      if (filters.listId !== "all" && t.listId !== filters.listId) {
        return false;
      }
      if (filters.priority !== "all" && t.priority !== filters.priority) {
        return false;
      }
      if (filters.status === "active" && t.completed) return false;
      if (filters.status === "completed" && !t.completed) return false;
      if (q) {
        const hay = `${t.title} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (a.listId !== b.listId) return a.listId.localeCompare(b.listId);
      return a.order - b.order;
    });
}

export function countTasksForList(
  tasks: Task[],
  listId: string,
  filters: TodoFilters,
  searchQuery: string,
): number {
  const q = searchQuery.trim().toLowerCase();
  return tasks.filter((t) => {
    if (t.listId !== listId) return false;
    if (filters.priority !== "all" && t.priority !== filters.priority) {
      return false;
    }
    if (filters.status === "active" && t.completed) return false;
    if (filters.status === "completed" && !t.completed) return false;
    if (q) {
      const hay = `${t.title} ${t.description}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).length;
}
