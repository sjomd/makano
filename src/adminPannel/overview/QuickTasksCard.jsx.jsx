import { useState } from "react";
import { Link } from "react-router";
import { HiCheck, HiArrowLeft } from "react-icons/hi";
import { INITIAL_TASKS } from "./overviewData";

export default function QuickTasksCard() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);

  const toggleTask = (id) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  return (
    <div className="bg-card border border-border rounded-[28px] p-5 sm:p-6 shadow-xl space-y-4 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-PeydaBold text-main">تسک‌های امروز تیم</h2>
        <Link
          to="/admin/tasks"
          className="text-xs font-PeydaBold text-primary hover:underline flex items-center gap-x-1"
        >
          <span>مدیریت</span>
          <HiArrowLeft className="text-xs" />
        </Link>
      </div>

      <div className="space-y-2.5 flex-1">
        {tasks.map(({ id, title, tag, done }) => (
          <button
            key={id}
            type="button"
            onClick={() => toggleTask(id)}
            className={`w-full text-right bg-base border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${done ? "border-border/40 opacity-60" : "border-border hover:border-primary/40"}`}
          >
            <div className="flex items-center gap-x-3 min-w-0">
              <span
                className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${done ? "bg-primary border-primary text-white" : "border-border"}`}
              >
                {done && <HiCheck className="text-xs" />}
              </span>
              <span
                className={`text-xs font-PeydaMedium truncate ${done ? "line-through text-muted" : "text-main"}`}
              >
                {title}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-PeydaBold bg-card border border-border text-muted shrink-0">
              {tag}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
