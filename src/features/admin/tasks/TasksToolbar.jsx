import { HiOutlinePlus, HiOutlineSearch } from "react-icons/hi";
import { ROLE_BADGE_MAP, TASK_STATUS_MAP, TASK_STATUSES } from "./tasksData";

export default function TasksToolbar({ search, onSearchChange, statusFilter, onStatusFilterChange, memberFilter, onMemberFilterChange, canManage, members, onOpenCreate }) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-xl lg:flex-row lg:items-center sm:p-4">
      <div className="flex max-w-3xl flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <HiOutlineSearch className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[16px] text-muted" />
          <input value={search} onChange={(e) => onSearchChange(e.target.value)} placeholder="جستجوی عنوان، توضیحات یا نام مسئول..." className="w-full rounded-xl border border-border bg-base py-2.5 pl-4 pr-10 text-xs text-main outline-none focus:border-primary" />
        </div>
        {canManage && <select value={memberFilter} onChange={(e) => onMemberFilterChange(e.target.value)} aria-label="فیلتر عضو تیم" className="rounded-xl border border-border bg-base px-3 py-2.5 text-xs text-main sm:w-48">
          <option value="all">همه اعضای تیم</option>
          {members.map((member) => <option key={member.id} value={member.id}>{member.full_name || "بدون نام"} · {ROLE_BADGE_MAP[member.role]?.label || member.role}</option>)}
        </select>}
      </div>
      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <select value={statusFilter} onChange={(e) => onStatusFilterChange(e.target.value)} aria-label="فیلتر وضعیت تسک" className="rounded-xl border border-border bg-base px-3 py-2.5 text-xs text-main">
          <option value="all">همه وضعیت‌ها</option>
          {TASK_STATUSES.map((status) => <option key={status} value={status}>{TASK_STATUS_MAP[status].label}</option>)}
        </select>
        {canManage && <button type="button" onClick={onOpenCreate} className="flex shrink-0 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-PeydaBold text-white transition-colors hover:bg-primary-hover">
          <HiOutlinePlus className="text-base" /> تسک جدید
        </button>}
      </div>
    </div>
  );
}
