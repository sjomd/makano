import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { HiOutlineExternalLink, HiOutlineLogout, HiX } from "react-icons/hi";
import { supabase } from "@/services/supabase";
import { ADMIN_NAV_GROUPS } from "./adminNavItem";

export default function AdminSidebar({ isCollapsed, isMobileOpen, onCloseMobile, profile }) {
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const navigate = useNavigate();

  const canViewActivityLogs = ["owner", "admin", "developer", "demo"].includes(profile?.role);
  const groups = profile?.role === "support"
    ? ADMIN_NAV_GROUPS.filter((group) => group.title === "پشتیبانی و تعامل").map((group) => ({
        ...group,
        items: group.items.filter((item) => item.to === "/admin/tickets"),
      }))
    : ADMIN_NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          item.to !== "/admin/activity-logs" || canViewActivityLogs
        ),
      })).filter((group) => group.items.length > 0);

  const linkClass = ({ isActive }) =>
    `group relative flex items-center gap-x-3 px-3.5 py-3 rounded-2xl text-xs font-PeydaBold transition-all ${isActive ? "bg-primary text-white shadow-lg shadow-primary/30" : "text-muted hover:bg-base hover:text-main"} ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`;

  async function handleSignOut() {
    if (isSigningOut) return;

    setIsSigningOut(true);
    setSignOutError("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setSignOutError("خروج از حساب انجام نشد. دوباره تلاش کنید.");
      setIsSigningOut(false);
      return;
    }

    onCloseMobile?.();
    navigate("/login", { replace: true });
  }

  return (
    <>
      {isMobileOpen && <div onClick={onCloseMobile} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" />}
      <aside className={`fixed lg:sticky top-0 right-0 z-50 h-[100dvh] max-h-[100dvh] overflow-y-auto overscroll-contain bg-card border-l border-border flex flex-col transition-all duration-300 ${isCollapsed ? "lg:w-20" : "lg:w-64"} ${isMobileOpen ? "translate-x-0 w-64" : "translate-x-full lg:translate-x-0"}`}>
        <div className="shrink-0 p-4 space-y-6">
          <div className={`flex items-center ${isCollapsed ? "lg:justify-center" : "justify-between"} px-1`}>
            <Link to={profile?.role === "support" ? "/admin/tickets" : "/admin"} className="flex items-center gap-x-2.5">
              <span className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/40 text-primary font-PeydaBlack text-lg flex items-center justify-center shrink-0">م</span>
              {!isCollapsed && <div><span className="text-sm font-PeydaBlack text-main block leading-none">پنل مکانو</span><span className="text-[10px] text-primary font-PeydaMedium">مدیریت مرکزی</span></div>}
            </Link>
            <button type="button" onClick={onCloseMobile} className="lg:hidden text-muted hover:text-main p-1.5 cursor-pointer"><HiX className="text-lg" /></button>
          </div>

          <nav className="space-y-5">
            {groups.map((group) => <div key={group.title} className="space-y-1.5">
              {!isCollapsed && <span className="text-[10px] font-PeydaMedium text-muted/70 px-3 block">{group.title}</span>}
              {group.items.map(({ to, label, icon: Icon, end, badge }) => <NavLink key={to} to={to} end={end} onClick={onCloseMobile} title={isCollapsed ? label : ""} className={linkClass}><Icon className="text-lg shrink-0" />{!isCollapsed && <span className="flex-1 truncate">{label}</span>}{!isCollapsed && badge && <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/15 font-mono">{badge}</span>}</NavLink>)}
            </div>)}
          </nav>
        </div>

        <div className="mt-auto shrink-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-border/60 space-y-2">
          {profile?.role !== "support" && <Link to="/" target="_blank" className={`flex items-center gap-x-2.5 px-3.5 py-2.5 rounded-xl bg-base border border-border hover:border-primary/40 text-xs font-PeydaBold text-main transition-all ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`}><HiOutlineExternalLink className="text-[16px] text-primary shrink-0" />{!isCollapsed && <span>مشاهده سایت</span>}</Link>}
          {signOutError && !isCollapsed && <p role="alert" className="px-2 text-[10px] text-rose-500">{signOutError}</p>}
          <button type="button" onClick={handleSignOut} disabled={isSigningOut} title={isCollapsed ? "خروج از حساب" : undefined} className={`w-full flex items-center gap-x-2.5 px-3.5 py-2.5 rounded-xl hover:bg-rose-500/10 text-xs font-PeydaBold text-muted hover:text-rose-400 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`}>
            <HiOutlineLogout className="text-base shrink-0" />
            {!isCollapsed && <span>{isSigningOut ? "در حال خروج..." : "خروج از حساب"}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
