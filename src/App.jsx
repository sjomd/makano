import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { useEffect } from "react";
import AppLayout from "./ui/AppLayout";
import Home from "./pages/public/Home";
import Favorites from "./pages/public/Favorites";
import Tickets from "./pages/public/Tickets";
import { DarkModeProvider } from "./context/DarkModecontext";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Stays from "./pages/public/Stays";
import Stay from "./pages/public/Stay";
import ProfileLayout from "./pages/public/ProfileLayout";
import MyTripsPage from "./ui/booking/MyTripsPage";
import UserBookingDetailsPage from "./ui/booking/UserBookingDetailsPage";
import useAuth from "./hooks/auth/useAuth";
import { AuthPageSkeleton, PageLoadingSkeleton, StayDetailSkeleton } from "./ui/Skeletons";
import HomePageSkeleton from "./ui/HomePageSkeleton";
import MyFavoritesPage from "./ui/favorite/MyFavoritesPage";
import MyAccountPage from "./ui/account/MyAccountpage";
import AuthPage from "./features/authentication/AuthPage";
import ProtectedRoute from "./features/authentication/ProtectedRoute";
import ResetPassword from "./features/authentication/forget-password/ResetPassword";
import { Toaster } from "react-hot-toast";
import { queryClient } from "./services/queryClient";
import NotFoundPage from "./ui/NotFoundPage";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "./ui/ErrorFallback";
import AboutUsPage from "./pages/public/AboutUsPage";
import ContactUsPage from "./pages/public/ContactUsPage";
import BlogIndexPage from "./pages/public/BlogIndexPage";
import BlogArticlePage from "./pages/public/BlogArticlePage";
import FaqPage from "./pages/public/FaqPage";
import TermsPage from "./pages/public/TermsPage";
import PrivacyPolicyPage from "./pages/public/PrivacyPolicyPage";
import AdminLayout from "./layouts/admin/AdminLayout";
import AdminAnalyticsPage from "./features/admin/analytics/AdminAnalyticsPage";
import AdminStaysPage from "./features/admin/stays/AdminStaysPage";
import AdminStayDetailPage from "./features/admin/stays/AdminStayDetailPage";
import AdminBookingRequestsPage from "./features/admin/bookingRequests/AdminBookingRequestsPage";
import AdminBookingsPage from "./features/admin/bookings/AdminBookingsPage";
import AdminBookingDetailsPage from "./features/admin/bookings/AdminBookingDetailsPage";
import AdminTasksPage from "./features/admin/tasks/AdminTasksPage";
import AdminCitiesPage from "./features/admin/cities/AdminCitiesPage";
import AdminArticlesPage from "./features/admin/articles/AdminArticlesPage";
import AdminArticleEditorPage from "./features/admin/articles/AdminArticleEditorPage";
import PaymentPage from "./pages/public/PaymentPage";
import AdminSettingsPage from "./features/admin/settings/AdminSettingsPage";
import AdminReviewsPage from "./features/admin/reviews/AdminReviewsPage";
import AdminTransactionsPage from "./features/admin/transactions/AdminTransactionsPage";
import AdminUsersPage from "./features/admin/users/AdminUsersPage";
import AdminAdminsPage from "./features/admin/admins/AdminAdminsPage";
import MyTransactionsPage from "./ui/payment/MyTransactionsPage";
import AdminTicketsPage from "./features/admin/tickets/AdminTicketsPage";
import AdminActivityLogsPage from "./features/admin/activityLogs/AdminActivityLogsPage";
import CustomerSupportTicketsPage from "./ui/support/CustomerSupportTicketsPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

const ADMIN_ROLES = ["owner", "admin", "developer", "blogger", "support"];

function AuthRedirect() {
  const { profile, isLoading } = useAuth();

  if (isLoading) return <PageLoadingSkeleton />;

  return <Navigate replace to={ADMIN_ROLES.includes(profile?.role) ? "/admin" : "/home"} />;
}

function App() {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    const pathname = window.location.pathname;
    const isHomeRoute = pathname === "/" || pathname === "/home";
    const isStayDetailRoute = pathname.startsWith("/stays/") && pathname.split("/").filter(Boolean).length === 2;
    const isAuthRoute = pathname === "/login";
    return (
      <DarkModeProvider>
        {isHomeRoute ? (
          <HomePageSkeleton />
        ) : isAuthRoute ? (
          <AuthPageSkeleton />
        ) : isStayDetailRoute ? (
          <StayDetailSkeleton />
        ) : (
          <PageLoadingSkeleton />
        )}
      </DarkModeProvider>
    );
  }
  return (
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} />
        <BrowserRouter>
          <ScrollToTop />
          <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<AuthRedirect />} />
                <Route path="home" element={<Home />} />
                <Route path="stays" element={<Stays />} />
                <Route path="/stays/:id" element={<Stay />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="about-us" element={<AboutUsPage />} />
                <Route path="contact-us" element={<ContactUsPage />} />
                <Route path="faq" element={<FaqPage />} />
                <Route path="policy" element={<TermsPage />} />
                <Route path="privacy" element={<PrivacyPolicyPage />} />
                <Route path="blog" element={<BlogIndexPage />} />
                <Route path="blog/:slug" element={<BlogArticlePage />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/profile" element={<ProfileLayout user={user} />}>
                    <Route index element={<Navigate to="trips" replace />} />
                    <Route path="account" element={<MyAccountPage user={user} />} />
                    <Route path="trips" element={<MyTripsPage user={user} />} />
                    <Route path="trips/:bookingId" element={<UserBookingDetailsPage user={user} />} />
                    <Route path="favorites" element={<MyFavoritesPage />} />
                    <Route path="transactions" element={<MyTransactionsPage />} />
                    <Route path="tickets" element={<CustomerSupportTicketsPage />} />
                  </Route>
                </Route>
              </Route>
              <Route path="reset-password" element={<ResetPassword />} />
              <Route path="login" element={<AuthPage />} />
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminAnalyticsPage mode="dashboard" />} />
                <Route path="finance" element={<AdminAnalyticsPage mode="finance" />} />
                <Route path="stays" element={<AdminStaysPage />} />
                {/* <Route path="stays/new" element={<AdminStayDetailPage />} /> */}
                <Route path="stays/:stayId" element={<AdminStayDetailPage />} />
                <Route path="booking-requests" element={<AdminBookingRequestsPage />} />
                <Route path="bookings" element={<AdminBookingsPage />} />
                <Route
                  path="bookings/:bookingId"
                  element={<AdminBookingDetailsPage />}
                />
                <Route path="tasks" element={<AdminTasksPage />} />
                <Route path="cities" element={<AdminCitiesPage />} />
                <Route path="articles" element={<AdminArticlesPage />} />
                <Route path="articles/new" element={<AdminArticleEditorPage />} />
                <Route path="articles/:articleId/edit" element={<AdminArticleEditorPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
                <Route path="transactions" element={<AdminTransactionsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="admins" element={<AdminAdminsPage />} />
                <Route path="activity-logs" element={<AdminActivityLogsPage />} />
                <Route path="tickets" element={<AdminTicketsPage />} />
                <Route path="contact-messages" element={<Navigate to="/admin/tickets" replace />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
              <Route path="payment/:bookingId" element={<PaymentPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ErrorBoundary>
          <Toaster position="top-center" gutter={10} containerStyle={{ margin: "12px", zIndex: 9999 }} toastOptions={{ duration: 3500, className: "mekano-toast", success: { duration: 3500, className: "mekano-toast mekano-toast-success" }, error: { duration: 5000, className: "mekano-toast mekano-toast-error" }, loading: { className: "mekano-toast mekano-toast-loading" } }} />
        </BrowserRouter>
      </QueryClientProvider>
    </DarkModeProvider>
  );
}

export default App;
