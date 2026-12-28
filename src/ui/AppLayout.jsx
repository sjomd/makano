import { Outlet, useLocation } from "react-router";
import BottomNav from "./BottomNav";
import Header from "./Header";
import MobileSearchBox from "./MobileSearchBox";
import Footer from "./Footer";

function AppLayout() {
  const location = useLocation();
  const isInPannel = location.pathname.startsWith("/profile");
  const isStayRoute = location.pathname === "/stays" || location.pathname.startsWith("/stays/");
  const isStayDetail = location.pathname.startsWith("/stays/");

  return (
    <div
      className={
        isInPannel
          ? "flex h-dvh flex-col overflow-hidden bg-base"
          : `relative ${isStayDetail ? "pb-0" : "pb-20.5 lg:pb-0"}`
      }
    >
      <div className={isInPannel ? "relative z-50 shrink-0" : "relative h-[68px] sm:h-[76px] lg:h-[68px]"}>
        <Header isInPannel={isInPannel} />
      </div>
      {!isInPannel && !isStayRoute && <MobileSearchBox />}
      <main className={isInPannel ? "min-h-0 flex-1 overflow-hidden" : ""}>
        <Outlet />
      </main>
      {(!isStayDetail || isInPannel) && <BottomNav />}
      {!isInPannel && <Footer />}
    </div>
  );
}

export default AppLayout;
