/** `due` is YYYY-MM-DD or null */
export function formatDueLabel(due: string | null): string {
  if (!due) return "";
  const d = new Date(`${due}T12:00:00`);
  if (Number.isNaN(d.getTime())) return due;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function isOverdue(due: string | null, completed: boolean): boolean {
  if (!due || completed) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(`${due}T12:00:00`);
  d.setHours(0, 0, 0, 0);
  return d < today;
}
