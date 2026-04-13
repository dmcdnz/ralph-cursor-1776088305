import { useTodoStore } from "../store/todoStore";
import type { FilterStatus, Priority } from "../types/todo";
import { priorityLabel } from "../lib/priorityStyles";

const statusOptions: { value: FilterStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Done" },
];

const priorityOptions: { value: Priority | "all"; label: string }[] = [
  { value: "all", label: "Any priority" },
  { value: "low", label: priorityLabel.low },
  { value: "medium", label: priorityLabel.medium },
  { value: "high", label: priorityLabel.high },
  { value: "urgent", label: priorityLabel.urgent },
];

export function TaskFilters() {
  const lists = useTodoStore((s) => s.lists);
  const filters = useTodoStore((s) => s.filters);
  const setFilters = useTodoStore((s) => s.setFilters);
  const selectList = useTodoStore((s) => s.selectList);
  const searchQuery = useTodoStore((s) => s.searchQuery);
  const setSearchQuery = useTodoStore((s) => s.setSearchQuery);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <label className="flex min-w-[200px] flex-1 flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Search
        </span>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Find tasks…"
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Status
        </span>
        <select
          value={filters.status}
          onChange={(e) =>
            setFilters({ status: e.target.value as FilterStatus })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {statusOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          List
        </span>
        <select
          value={filters.listId}
          onChange={(e) => {
            const v = e.target.value;
            selectList(v === "all" ? "all" : v);
          }}
          className="min-w-[10rem] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          <option value="all">All lists</option>
          {lists.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
          Priority
        </span>
        <select
          value={filters.priority}
          onChange={(e) =>
            setFilters({ priority: e.target.value as Priority | "all" })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        >
          {priorityOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
