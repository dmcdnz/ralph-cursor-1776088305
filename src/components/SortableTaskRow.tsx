import type { ButtonHTMLAttributes, CSSProperties } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Task } from "../types/todo";
import { TaskRow } from "./TaskRow";

type SortableTaskRowProps = {
  task: Task;
  listName?: string;
};

export function SortableTaskRow({ task, listName }: SortableTaskRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style: CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`touch-none ${isDragging ? "z-20" : ""}`}
    >
      <TaskRow
        task={task}
        listName={listName}
        handleProps={
          {
            ...attributes,
            ...listeners,
          } as ButtonHTMLAttributes<HTMLButtonElement>
        }
        isDragging={isDragging}
      />
    </div>
  );
}
