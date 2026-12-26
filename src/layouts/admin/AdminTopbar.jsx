import { useLocation } from "react-router";
import {
  HiOutlineMenuAlt3,
  HiOutlineSearch,
  HiOutlineBell,
  HiChevronRight,
} from "react-icons/hi";
import { ADMIN_PAGE_TITLES } from "./adminNavItem";

const ROLE_LABELS = {
  owner: "مالک",
  admin: "مدیر کل",
  developer: "توسعه‌دهنده",
  blogger: "نویسنده",
  support: "پشتیبانی",
};

export default function AdminTopbar({
  isCollapsed,
  onToggleCollapse,
  onOpenMobile,
  user,
  profile,
}) {
  const { pathname } = useLocation();
  const pageTitle = pathname.startsWith("/admin/articles/")
    ? (pathname.endsWith("/new") ? "نوشتن مقاله" : "ویرایش مقاله")
    : ADMIN_PAGE_TITLES[pathname] || "پنل مدیریت";

  const metadata = user?.user_metadata ?? {};
  const displayName = [
    metadata.full_name,
    metadata.name,
    [metadata.first_name, metadata.last_name].filter(Boolean).join(" "),
  ].find((value) => typeof value === "string" && value.trim())?.trim()
    || user?.email
    || "کاربر";
  const avatarInitial = displayName.trim().charAt(0) || "م";
  const roleLabel = ROLE_LABELS[profile?.role] || "کاربر پنل";

  return (
    <header className="sticky top-0 z-30 h-18 bg-card/80 backdrop-blur-xl border-b border-border px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-x-3">
        <button type="button" onClick={onOpenMobile} className="lg:hidden p-2 rounded-xl bg-base border border-border text-main cursor-pointer">
          <HiOutlineMenuAlt3 className="text-xl" />
        </button>
        <button type="button" onClick={onToggleCollapse} className="hidden lg:flex p-2 rounded-xl bg-base border border-border hover:border-primary/50 text-muted hover:text-main transition-all cursor-pointer">
          <HiChevronRight className={`text-lg transition-transform duration-300 ${isCollapsed ? "rotate-180" : ""}`} />
        </button>
        <div>
          <h1 className="text-sm sm:text-[16px] font-PeydaBlack text-main">{pageTitle}</h1>
          <span className="text-[10px] text-muted hidden sm:block">مکانو / مدیریت / {pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-x-3">
        <div className="relative hidden md:flex items-center w-64">
          <HiOutlineSearch className="absolute right-3.5 text-muted text-[16px] pointer-events-none" />
          <input type="text" placeholder="جستجوی کد رزرو، ویلا یا مسافر..." className="w-full bg-base border border-border focus:border-primary rounded-2xl pr-10 pl-3 py-2 text-xs text-main outline-none transition-all" />
        </div>

        <button type="button" aria-label="اعلانات" className="relative p-2.5 rounded-2xl bg-base border border-border hover:border-primary/40 text-muted hover:text-main transition-all cursor-pointer">
          <HiOutlineBell className="text-lg" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary animate-ping" />
          <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary" />
        </button>

        <div className="flex items-center gap-x-2.5 pr-2 border-r border-border/60 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 text-primary font-PeydaBold text-sm flex items-center justify-center shrink-0">
            {avatarInitial}
          </div>
          <div className="hidden sm:block leading-tight min-w-0">
            <span className="text-xs font-PeydaBold text-main block truncate max-w-40">{displayName}</span>
            <span className="text-[10px] text-primary font-PeydaMedium">{roleLabel}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
