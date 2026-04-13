import type { Priority } from "../types/todo";

export const PRIORITY_ORDER: Priority[] = ["low", "medium", "high", "urgent"];

export const priorityLabel: Record<Priority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  urgent: "Urgent",
};

export const priorityClasses: Record<Priority, string> = {
  low: "bg-slate-100 text-slate-700 ring-slate-200",
  medium: "bg-amber-50 text-amber-900 ring-amber-200",
  high: "bg-orange-50 text-orange-900 ring-orange-200",
  urgent: "bg-rose-50 text-rose-900 ring-rose-200",
};
