import { useState } from "react";
import type { Task, TodoFilters } from "../types/todo";
import { countTasksForList, useTodoStore } from "../store/todoStore";

function countAllMatching(
  tasks: Task[],
  filters: TodoFilters,
  searchQuery: string,
): number {
  const q = searchQuery.trim().toLowerCase();
  return tasks.filter((t) => {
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

export function Sidebar() {
  const lists = useTodoStore((s) => s.lists);
  const tasks = useTodoStore((s) => s.tasks);
  const filters = useTodoStore((s) => s.filters);
  const searchQuery = useTodoStore((s) => s.searchQuery);
  const selectList = useTodoStore((s) => s.selectList);
  const addList = useTodoStore((s) => s.addList);
  const deleteList = useTodoStore((s) => s.deleteList);
  const renameList = useTodoStore((s) => s.renameList);

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const allCount = countAllMatching(tasks, filters, searchQuery);

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 border-b border-slate-200/80 bg-white/90 p-4 shadow-sm backdrop-blur lg:h-auto lg:max-h-none lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
      <div>
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Lists
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">Organize by context</p>
      </div>

      <ul className="flex flex-col gap-1" aria-label="Task lists">
        <li>
          <button
            type="button"
            onClick={() => selectList("all")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
              filters.listId === "all"
                ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <span>All lists</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-nums">
              {allCount}
            </span>
          </button>
        </li>
        {lists.map((list) => {
          const count = countTasksForList(
            tasks,
            list.id,
            filters,
            searchQuery,
          );
          const active = filters.listId === list.id;
          return (
            <li key={list.id} className="group relative">
              {editingId === list.id ? (
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    renameList(list.id, editValue);
                    setEditingId(null);
                  }}
                >
                  <input
                    autoFocus
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-1.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-2 text-xs text-white"
                  >
                    Save
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => selectList(list.id)}
                    className={`flex min-w-0 flex-1 items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                      active
                        ? "bg-indigo-50 text-indigo-900 ring-1 ring-indigo-200"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate">{list.name}</span>
                    <span
                      className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                        active
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Rename ${list.name}`}
                    className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-slate-100 hover:text-slate-600 group-hover:opacity-100"
                    onClick={() => {
                      setEditingId(list.id);
                      setEditValue(list.name);
                    }}
                  >
                    ✎
                  </button>
                  {lists.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Delete ${list.name}`}
                      className="rounded-lg p-1.5 text-slate-400 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Delete list “${list.name}” and its tasks?`,
                          )
                        ) {
                          deleteList(list.id);
                        }
                      }}
                    >
                      ×
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <form
        className="mt-auto flex gap-2 border-t border-slate-100 pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          addList(newName);
          setNewName("");
        }}
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New list"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Add
        </button>
      </form>
    </aside>
  );
}
