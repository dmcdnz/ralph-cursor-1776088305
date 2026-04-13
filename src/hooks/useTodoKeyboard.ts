import { useEffect } from "react";
import { useTodoStore } from "../store/todoStore";

/**
 * Delete: remove selected task.
 * Space: toggle selected task (when not typing in an input).
 */
export function useTodoKeyboard(): void {
  const deleteTask = useTodoStore((s) => s.deleteTask);
  const toggleTask = useTodoStore((s) => s.toggleTask);
  const selectedTaskId = useTodoStore((s) => s.selectedTaskId);
  const setSelectedTaskId = useTodoStore((s) => s.setSelectedTaskId);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const editable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable;

      if (e.key === " " && selectedTaskId && !editable) {
        e.preventDefault();
        toggleTask(selectedTaskId);
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (editable) return;
        if (selectedTaskId) {
          e.preventDefault();
          deleteTask(selectedTaskId);
          setSelectedTaskId(null);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteTask, toggleTask, selectedTaskId, setSelectedTaskId]);
}
