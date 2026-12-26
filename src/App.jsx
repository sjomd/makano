import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { lazy, Suspense, useEffect } from "react";

import AppLayout from "./ui/AppLayout";
const Home = lazy(() => import("./pages/public/Home"));
const Favorites = lazy(() => import("./pages/public/Favorites"));
const Tickets = lazy(() => import("./pages/public/Tickets"));
import { DarkModeProvider } from "./context/DarkModecontext";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
const Stays = lazy(() => import("./pages/public/Stays"));
const Stay = lazy(() => import("./pages/public/Stay"));
import ProfileLayout from "./pages/public/ProfileLayout";
const MyTripsPage = lazy(() => import("./ui/booking/MyTripsPage"));
const UserBookingDetailsPage = lazy(() => import("./ui/booking/UserBookingDetailsPage"));
import useAuth from "./hooks/auth/useAuth";
import { AuthPageSkeleton, PageLoadingSkeleton, StayDetailSkeleton } from "./ui/Skeletons";
import HomePageSkeleton from "./ui/HomePageSkeleton";
const MyFavoritesPage = lazy(() => import("./ui/favorite/MyFavoritesPage"));
const MyAccountPage = lazy(() => import("./ui/account/MyAccountpage"));
const AuthPage = lazy(() => import("./features/authentication/AuthPage"));
import ProtectedRoute from "./features/authentication/ProtectedRoute";
const ResetPassword = lazy(() => import("./features/authentication/forget-password/ResetPassword"));
import { Toaster } from "react-hot-toast";
import { queryClient } from "./services/queryClient";
import NotFoundPage from "./ui/NotFoundPage";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "./ui/ErrorFallback";
const AboutUsPage = lazy(() => import("./pages/public/AboutUsPage"));
const ContactUsPage = lazy(() => import("./pages/public/ContactUsPage"));
const BlogIndexPage = lazy(() => import("./pages/public/BlogIndexPage"));
const BlogArticlePage = lazy(() => import("./pages/public/BlogArticlePage"));
const FaqPage = lazy(() => import("./pages/public/FaqPage"));
const TermsPage = lazy(() => import("./pages/public/TermsPage"));
const PrivacyPolicyPage = lazy(() => import("./pages/public/PrivacyPolicyPage"));
import AdminLayout from "./layouts/admin/AdminLayout";
const AdminAnalyticsPage = lazy(() => import("./features/admin/analytics/AdminAnalyticsPage"));
const AdminStaysPage = lazy(() => import("./features/admin/stays/AdminStaysPage"));
const AdminStayDetailPage = lazy(() => import("./features/admin/stays/AdminStayDetailPage"));
const AdminBookingRequestsPage = lazy(() => import("./features/admin/bookingRequests/AdminBookingRequestsPage"));
const AdminBookingsPage = lazy(() => import("./features/admin/bookings/AdminBookingsPage"));
const AdminBookingDetailsPage = lazy(() => import("./features/admin/bookings/AdminBookingDetailsPage"));
const AdminTasksPage = lazy(() => import("./features/admin/tasks/AdminTasksPage"));
const AdminCitiesPage = lazy(() => import("./features/admin/cities/AdminCitiesPage"));
const AdminArticlesPage = lazy(() => import("./features/admin/articles/AdminArticlesPage"));
const AdminArticleEditorPage = lazy(() => import("./features/admin/articles/AdminArticleEditorPage"));
const PaymentPage = lazy(() => import("./pages/public/PaymentPage"));
const AdminSettingsPage = lazy(() => import("./features/admin/settings/AdminSettingsPage"));
const AdminReviewsPage = lazy(() => import("./features/admin/reviews/AdminReviewsPage"));
const AdminTransactionsPage = lazy(() => import("./features/admin/transactions/AdminTransactionsPage"));
const AdminUsersPage = lazy(() => import("./features/admin/users/AdminUsersPage"));
const AdminAdminsPage = lazy(() => import("./features/admin/admins/AdminAdminsPage"));
const MyTransactionsPage = lazy(() => import("./ui/payment/MyTransactionsPage"));
const AdminTicketsPage = lazy(() => import("./features/admin/tickets/AdminTicketsPage"));
const AdminActivityLogsPage = lazy(() => import("./features/admin/activityLogs/AdminActivityLogsPage"));
const CustomerSupportTicketsPage = lazy(() => import("./ui/support/CustomerSupportTicketsPage"));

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
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
        <BrowserRouter>
          <ScrollToTop />
          <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => window.location.reload()}>
            <Suspense fallback={<PageLoadingSkeleton />}>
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
          </Suspense>
          </ErrorBoundary>
          <Toaster position="top-center" gutter={10} containerStyle={{ margin: "12px", zIndex: 9999 }} toastOptions={{ duration: 3500, className: "mekano-toast", success: { duration: 3500, className: "mekano-toast mekano-toast-success" }, error: { duration: 5000, className: "mekano-toast mekano-toast-error" }, loading: { className: "mekano-toast mekano-toast-loading" } }} />
        </BrowserRouter>
      </QueryClientProvider>
    </DarkModeProvider>
  );
}

export default App;
