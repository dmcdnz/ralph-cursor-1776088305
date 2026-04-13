import { useMemo } from "react";
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { getFilteredTasks, useTodoStore } from "../store/todoStore";
import { mergeVisibleReorder } from "../lib/mergeVisibleReorder";
import { SortableTaskRow } from "./SortableTaskRow";

export function TaskBoard() {
  const tasks = useTodoStore((s) => s.tasks);
  const lists = useTodoStore((s) => s.lists);
  const filters = useTodoStore((s) => s.filters);
  const searchQuery = useTodoStore((s) => s.searchQuery);
  const reorderTasksInList = useTodoStore((s) => s.reorderTasksInList);

  const visible = useMemo(
    () => getFilteredTasks(tasks, filters, searchQuery),
    [tasks, filters, searchQuery],
  );

  const listNameById = useMemo(() => {
    const m = new Map<string, string>();
    for (const l of lists) m.set(l.id, l.name);
    return m;
  }, [lists]);

  const groups = useMemo(() => {
    if (filters.listId !== "all") {
      return [
        {
          listId: filters.listId,
          title: listNameById.get(filters.listId) ?? "List",
          tasks: visible,
        },
      ];
    }
    const byList = new Map<string, typeof visible>();
    for (const t of visible) {
      const arr = byList.get(t.listId) ?? [];
      arr.push(t);
      byList.set(t.listId, arr);
    }
    return lists
      .map((l) => ({
        listId: l.id,
        title: l.name,
        tasks: (byList.get(l.id) ?? []).slice().sort((a, b) => a.order - b.order),
      }))
      .filter((g) => g.tasks.length > 0);
  }, [visible, filters.listId, lists, listNameById]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeTask = tasks.find((t) => t.id === activeId);
    const overTask = tasks.find((t) => t.id === overId);
    if (!activeTask || !overTask || activeTask.listId !== overTask.listId) {
      return;
    }
    const listId = activeTask.listId;
    const allInListSorted = tasks
      .filter((t) => t.listId === listId)
      .sort((a, b) => a.order - b.order);
    const visibleInList = visible
      .filter((t) => t.listId === listId)
      .sort((a, b) => a.order - b.order);
    const visibleIds = visibleInList.map((t) => t.id);
    const nextIds = mergeVisibleReorder(
      allInListSorted,
      visibleIds,
      activeId,
      overId,
    );
    reorderTasksInList(listId, nextIds);
  };

  const isEmpty = visible.length === 0;

  return (
    <div className="flex flex-col gap-6">
      {isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-gradient-to-b from-slate-50/80 to-white px-6 py-16 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
            ✓
          </div>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            Nothing here yet
          </h3>
          <p className="mt-2 max-w-sm text-sm text-slate-600">
            Add a task above, or relax filters — your tasks will show up here
            with priorities, due dates, and smooth reordering.
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
        >
          {groups.map((group) => {
            const ids = group.tasks.map((t) => t.id);
            return (
              <section key={group.listId} className="flex flex-col gap-3">
                {filters.listId === "all" && (
                  <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-slate-500">
                    {group.title}
                  </h3>
                )}
                <SortableContext
                  items={ids}
                  strategy={verticalListSortingStrategy}
                >
                  <ul className="flex flex-col gap-3">
                    {group.tasks.map((task) => (
                      <li key={task.id}>
                        <SortableTaskRow
                          task={task}
                          listName={
                            filters.listId === "all"
                              ? listNameById.get(task.listId)
                              : undefined
                          }
                        />
                      </li>
                    ))}
                  </ul>
                </SortableContext>
              </section>
            );
          })}
        </DndContext>
      )}
    </div>
  );
}
