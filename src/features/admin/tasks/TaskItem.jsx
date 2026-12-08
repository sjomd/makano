import {
  HiCheck,
  HiOutlineArrowLeft,
  HiOutlineClock,
  HiOutlineTrash,
} from "react-icons/hi";
import { PRIORITY_MAP, ROLE_BADGE_MAP } from "./tasksData";

export default function TaskItem({ task, membersMap, onToggleDone, onDelete }) {
  const { id, title, assigneeId, creatorId, priority, due, done } = task;
  const assignee = membersMap[assigneeId];
  const creator = membersMap[creatorId];
  const prio = PRIORITY_MAP[priority] || PRIORITY_MAP.medium;
  const assigneeRole = ROLE_BADGE_MAP[assignee?.role];
  const creatorRole = ROLE_BADGE_MAP[creator?.role];

  return (
    <div
      className={`bg-card border rounded-2xl p-3.5 sm:px-4 sm:py-3.5 shadow-md flex items-start sm:items-center justify-between gap-3 transition-all ${
        done
          ? "border-border/40 opacity-65"
          : "border-border hover:border-primary/40"
      }`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggleDone(id)}
          aria-label="تغییر وضعیت انجام تسک"
          className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            done
              ? "bg-emerald-500 border-emerald-500 text-white"
              : "border-border bg-base hover:border-primary"
          }`}
        >
          {done && <HiCheck className="text-xs" />}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-xs sm:text-sm font-PeydaBold ${done ? "line-through text-muted" : "text-main"}`}
            >
              {title}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-PeydaBold border ${prio.cls}`}
            >
              {prio.label}
            </span>
          </div>

          {/* مسیر تسک: از فرستنده به مسئول انجام */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
            <span>
              از{" "}
              <strong className="text-main font-PeydaMedium">
                {creator?.name}
              </strong>
              {creatorRole && (
                <span className="text-[10px] opacity-80">
                  {" "}
                  ({creatorRole.label})
                </span>
              )}
            </span>
            <HiOutlineArrowLeft className="text-primary text-xs shrink-0" />
            <span>
              برای{" "}
              <strong className="text-main font-PeydaMedium">
                {assignee?.name}
              </strong>
              {assigneeRole && (
                <span
                  className={`mr-1 px-1.5 py-0.2 rounded-md text-[10px] border ${assigneeRole.cls}`}
                >
                  {assigneeRole.label}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-x-1 font-mono text-[10px] mr-auto sm:mr-2">
              <HiOutlineClock className="text-primary text-xs" />
              {due}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onDelete(id)}
        title="حذف تسک"
        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all cursor-pointer shrink-0"
      >
        <HiOutlineTrash className="text-sm" />
      </button>
    </div>
  );
}
