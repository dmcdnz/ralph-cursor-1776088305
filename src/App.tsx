import { useEffect } from "react";
import { useTodoKeyboard } from "./hooks/useTodoKeyboard";
import { useTodoStore } from "./store/todoStore";
import { Sidebar } from "./components/Sidebar";
import { TaskComposer } from "./components/TaskComposer";
import { TaskFilters } from "./components/TaskFilters";
import { TaskBoard } from "./components/TaskBoard";

export function App() {
  useTodoKeyboard();

  useEffect(() => {
    const { lists, composerListId, setComposerListId } =
      useTodoStore.getState();
    if (!lists.some((l) => l.id === composerListId) && lists[0]) {
      setComposerListId(lists[0].id);
    }
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col lg:flex-row">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 pb-10 sm:p-6 lg:p-8">
        <header className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Tasks
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Stay on top of your day
          </h1>
          <p className="max-w-2xl text-sm text-slate-600 sm:text-base">
            Create lists, set priorities and due dates, then filter and search.
            Everything saves in your browser.
          </p>
        </header>
        <TaskComposer />
        <TaskFilters />
        <TaskBoard />
      </main>
    </div>
  );
}
