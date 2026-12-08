import { HiOutlineSearch, HiOutlinePlus } from "react-icons/hi";
import { ROLE_BADGE_MAP, TEAM_MEMBERS } from "./tasksData";

export default function TasksToolbar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  memberFilter,
  onMemberFilterChange,
  canViewAllTeam,
  onOpenCreate,
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 max-w-2xl">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted text-[16px] pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="جستجوی عنوان یا کد تسک..."
            className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-4 py-2.5 text-xs text-main outline-none transition-all"
          />
        </div>

        {canViewAllTeam && (
          <select
            value={memberFilter}
            onChange={(e) => onMemberFilterChange(e.target.value)}
            aria-label="فیلتر عضو تیم"
            className="bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs font-PeydaBold text-main outline-none cursor-pointer sm:w-48"
          >
            <option value="all">همه اعضای تیم</option>
            {TEAM_MEMBERS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({ROLE_BADGE_MAP[m.role]?.label})
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2">
        <select
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          aria-label="فیلتر وضعیت تسک"
          className="bg-base border border-border focus:border-primary rounded-2xl px-3.5 py-2.5 text-xs font-PeydaMedium text-main outline-none cursor-pointer"
        >
          <option value="all">همه تسک‌ها</option>
          <option value="pending">انجام‌نشده</option>
          <option value="done">انجام‌شده</option>
        </select>

        <button
          type="button"
          onClick={onOpenCreate}
          className="bg-primary hover:bg-primary-hover text-white text-xs font-PeydaBold px-4 py-2.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-x-1.5 cursor-pointer shrink-0"
        >
          <HiOutlinePlus className="text-base" />
          <span>تسک جدید</span>
        </button>
      </div>
    </div>
  );
}
