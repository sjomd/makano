import { useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";
import useAuth from "@/hooks/auth/useAuth";
import { PageLoadingSkeleton } from "@/ui/Skeletons";

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { user, profile, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageLoadingSkeleton />;
  if (!user) return <Navigate to="/login" replace />;
  if (!profile || !["owner", "admin", "developer", "blogger", "support"].includes(profile.role)) return <Navigate to="/home" replace />;
  if (profile.role === "support" && location.pathname !== "/admin/tickets") return <Navigate to="/admin/tickets" replace />;

  return (
    <div className="min-h-screen bg-base text-main flex" dir="rtl">
      <AdminSidebar profile={profile} isCollapsed={isCollapsed} isMobileOpen={isMobileOpen} onCloseMobile={() => setIsMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 relative">
        <div className="fixed top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
        <AdminTopbar isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed((prev) => !prev)} onOpenMobile={() => setIsMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 relative z-10"><Outlet /></main>
      </div>
    </div>
  );
}
