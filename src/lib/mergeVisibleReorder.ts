import { arrayMove } from "@dnd-kit/sortable";
import type { Task } from "../types/todo";

/**
 * Reorders `visibleIdsOrdered` by drag, then merges back into the full list
 * order so hidden tasks (filtered out) keep their relative slots.
 */
export function mergeVisibleReorder(
  allInListSorted: Task[],
  visibleIdsOrdered: string[],
  activeId: string,
  overId: string,
): string[] {
  const oldIndex = visibleIdsOrdered.indexOf(activeId);
  const newIndex = visibleIdsOrdered.indexOf(overId);
  if (oldIndex < 0 || newIndex < 0) {
    return allInListSorted.map((t) => t.id);
  }
  const newVisible = arrayMove(visibleIdsOrdered, oldIndex, newIndex);
  const vis = new Set(newVisible);
  let i = 0;
  return allInListSorted.map((t) => {
    if (vis.has(t.id)) {
      const next = newVisible[i];
      i += 1;
      return next ?? t.id;
    }
    return t.id;
  });
}
