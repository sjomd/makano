import { Outlet, useNavigate } from "react-router";
import { PROFILE_NAV_ITEMS } from "@/ui/profile/profilenavConfig";
import AppSidebar from "@/ui/AppSidebar";
import PanelContentShell from "@/ui/PanelContentShell";
import ProfileMobileHeader from "@/ui/ProfileMobileHeader";
import SidebarPromoCard from "@/ui/profile/SidebarPromoCard";
import { logout } from "@/services/authApi";
import useUserProfile from "@/features/authentication/useUserProfile";

export default function ProfileLayout({ user }) {
  const { profile, isLoading } = useUserProfile(user?.id);
  const navigate = useNavigate();
  function handleLogout() {
    logout?.();
  }
  if (!user) navigate("/");
  return (
    <div
      className="flex h-full min-h-0 flex-col overflow-hidden bg-base text-main "
      dir="rtl"
    >
      {/* هدر مخصوص موبایل و تبلت (تا 1024px) */}
      <ProfileMobileHeader
        user={profile}
        onLogout={handleLogout}
        navItems={PROFILE_NAV_ITEMS}
      />

      {/* گرید دسکتاپ: سایدبار ریوزبل + قاب دورگرد محتوا */}
      <div className="container mx-auto min-h-0 w-full flex-1 overflow-hidden px-4 pt-3 pb-20 sm:px-6 lg:px-8 lg:py-4 lg:pb-6">
        <div className="grid h-full min-h-0 grid-cols-1 items-stretch gap-6 overflow-hidden lg:grid-cols-12">
          <AppSidebar
            user={profile}
            navItems={PROFILE_NAV_ITEMS}
            footerSlot={<SidebarPromoCard />}
            onLogout={handleLogout}
          />

          <PanelContentShell>
            <Outlet />
          </PanelContentShell>
        </div>
      </div>
    </div>
  );
}
