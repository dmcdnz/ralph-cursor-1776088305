import type { ButtonHTMLAttributes } from "react";
import { useTodoStore } from "../store/todoStore";
import type { Priority, Task } from "../types/todo";
import { formatDueLabel, isOverdue } from "../lib/formatDate";
import {
  PRIORITY_ORDER,
  priorityClasses,
  priorityLabel,
} from "../lib/priorityStyles";
type TaskRowProps = {
  task: Task;
  listName?: string;
  handleProps: ButtonHTMLAttributes<HTMLButtonElement>;
  isDragging: boolean;
};

export function TaskRow({
  task,
  listName,
  handleProps,
  isDragging,
}: TaskRowProps) {
  const updateTask = useTodoStore((s) => s.updateTask);
  const deleteTask = useTodoStore((s) => s.deleteTask);
  const toggleTask = useTodoStore((s) => s.toggleTask);
  const selectedTaskId = useTodoStore((s) => s.selectedTaskId);
  const setSelectedTaskId = useTodoStore((s) => s.setSelectedTaskId);

  const selected = selectedTaskId === task.id;
  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <article
      tabIndex={0}
      onClick={() => setSelectedTaskId(task.id)}
      onFocus={() => setSelectedTaskId(task.id)}
      className={`group flex gap-3 rounded-2xl border bg-white p-3 shadow-sm transition-all duration-200 animate-slide-up ${
        selected
          ? "border-indigo-400 ring-2 ring-indigo-200"
          : "border-slate-200/90 hover:border-slate-300"
      } ${isDragging ? "shadow-lg ring-2 ring-indigo-100" : ""} ${
        task.completed ? "opacity-75" : ""
      }`}
    >
      <button
        type="button"
        className="mt-0.5 flex h-9 w-6 shrink-0 cursor-grab touch-none items-start justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing"
        aria-label="Drag to reorder"
        {...handleProps}
      >
        <span className="text-lg leading-none">⋮⋮</span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start gap-2">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => toggleTask(task.id)}
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 h-4 w-4 shrink-0 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
          />
          <input
            value={task.title}
            onChange={(e) => updateTask(task.id, { title: e.target.value })}
            onClick={(e) => e.stopPropagation()}
            className={`min-w-0 flex-1 border-b border-transparent bg-transparent text-sm font-semibold outline-none focus:border-indigo-300 ${
              task.completed ? "text-slate-500 line-through" : "text-slate-900"
            }`}
          />
        </div>
        <textarea
          value={task.description}
          onChange={(e) => updateTask(task.id, { description: e.target.value })}
          onClick={(e) => e.stopPropagation()}
          placeholder="Description"
          rows={2}
          className="w-full resize-y rounded-xl border border-slate-100 bg-slate-50/80 px-2 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-indigo-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15"
        />
        <div className="flex flex-wrap items-center gap-2">
          {listName && (
            <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              {listName}
            </span>
          )}
          <label className="flex items-center gap-1 text-xs text-slate-500">
            <span className="sr-only">Due date</span>
            <input
              type="date"
              value={task.dueDate ?? ""}
              onChange={(e) =>
                updateTask(task.id, {
                  dueDate: e.target.value ? e.target.value : null,
                })
              }
              onClick={(e) => e.stopPropagation()}
              className={`rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                overdue ? "border-rose-300 text-rose-800" : ""
              }`}
            />
          </label>
          {task.dueDate && (
            <span
              className={`text-xs ${
                overdue ? "font-medium text-rose-600" : "text-slate-500"
              }`}
            >
              {formatDueLabel(task.dueDate)}
            </span>
          )}
          <label className="ml-auto flex items-center gap-1">
            <span className="sr-only">Priority</span>
            <select
              value={task.priority}
              onChange={(e) =>
                updateTask(task.id, {
                  priority: e.target.value as Priority,
                })
              }
              onClick={(e) => e.stopPropagation()}
              className={`rounded-lg px-2 py-1 text-xs font-medium ring-1 ring-inset ${priorityClasses[task.priority]}`}
            >
              {PRIORITY_ORDER.map((p) => (
                <option key={p} value={p}>
                  {priorityLabel[p]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              deleteTask(task.id);
            }}
            className="rounded-lg px-2 py-1 text-xs font-medium text-rose-600 opacity-0 transition-opacity hover:bg-rose-50 group-hover:opacity-100"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
