import { Outlet, useLocation } from "react-router";
import BottomNav from "./BottomNav";
import Header from "./Header";
import MobileSearchBox from "./MobileSearchBox";
import Footer from "./Footer";

function AppLayout() {
  const location = useLocation();
  const isInPannel = location.pathname.startsWith("/profile");
  const isStayRoute = location.pathname === "/stays" || location.pathname.startsWith("/stays/");
  const isStayDetail = /^\\/stays\\/[^/]+/.test(location.pathname);

  return (
    <div className={`relative ${isStayDetail ? "pb-0" : "pb-20.5 lg:pb-0"}`}>
      <Header isInPannel={isInPannel} />
      {!isInPannel && !isStayRoute && <MobileSearchBox />}
      <main>
        <Outlet />
      </main>
      {!isStayDetail && <BottomNav />}
      <Footer />
    </div>
  );
}

export default AppLayout;
