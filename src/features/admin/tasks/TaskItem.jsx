import { HiOutlineClock, HiOutlinePencil, HiOutlineTrash } from "react-icons/hi";
import { PRIORITY_MAP, ROLE_BADGE_MAP, TASK_STATUS_MAP, formatTaskDate } from "./tasksData";

const STAFF_STATUSES = ["todo", "in_progress", "done"];

export default function TaskItem({ task, canManage, onStatusChange, onEdit, onDelete, isUpdating }) {
  const priority = PRIORITY_MAP[task.priority] ?? PRIORITY_MAP.medium;
  const status = TASK_STATUS_MAP[task.status] ?? TASK_STATUS_MAP.todo;
  const assignee = task.assignee;
  const creator = task.creator;
  const role = ROLE_BADGE_MAP[assignee?.role];

  return (
    <article className={`rounded-2xl border bg-card p-3.5 shadow-sm transition-colors sm:px-4 ${task.status === "done" ? "border-border/50 opacity-80" : "border-border hover:border-primary/30"}`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className={`text-sm font-PeydaBold ${task.status === "done" ? "text-muted line-through" : "text-main"}`}>{task.title}</h3>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${priority.cls}`}>{priority.label}</span>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] ${status.cls}`}>{status.label}</span>
          </div>
          {task.description && <p className="whitespace-pre-wrap text-xs leading-6 text-muted">{task.description}</p>}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
            <span>مسئول: <strong className="text-main">{assignee?.full_name || "کاربر بدون نام"}</strong>{role && <span className={`mr-1 rounded-md border px-1.5 py-0.5 ${role.cls}`}>{role.label}</span>}</span>
            {canManage && creator && <span>ثبت‌کننده: <strong className="text-main">{creator.full_name || "بدون نام"}</strong></span>}
            <span className="inline-flex items-center gap-1"><HiOutlineClock className="text-primary" />{formatTaskDate(task.due_at)}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <select
            aria-label="تغییر وضعیت تسک"
            disabled={isUpdating || task.status === "cancelled"}
            value={task.status}
            onChange={(event) => onStatusChange(task.id, event.target.value)}
            className="max-w-[118px] rounded-lg border border-border bg-base px-2 py-2 text-[10px] text-main disabled:opacity-50"
          >
            {STAFF_STATUSES.map((value) => <option key={value} value={value}>{TASK_STATUS_MAP[value].label}</option>)}
            {(canManage || task.status === "cancelled") && <option value="cancelled">{TASK_STATUS_MAP.cancelled.label}</option>}
          </select>
          {canManage && <>
            <button type="button" onClick={() => onEdit(task)} title="ویرایش تسک" className="rounded-lg p-2 text-muted transition-colors hover:bg-primary/10 hover:text-primary"><HiOutlinePencil /></button>
            <button type="button" onClick={() => onDelete(task)} title="حذف تسک" className="rounded-lg p-2 text-muted transition-colors hover:bg-rose-500/10 hover:text-rose-400"><HiOutlineTrash /></button>
          </>}
        </div>
      </div>
    </article>
  );
}
