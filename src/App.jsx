import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import AppLayout from "./ui/AppLayout";
import Home from "./app/pages/Home";
import Favorites from "./app/pages/Favorites";
import Tickets from "./app/pages/Tickets";
import { DarkModeProvider } from "./context/DarkModecontext";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import Stays from "./app/pages/Stays";
import Stay from "./app/pages/Stay";
import ProfileLayout from "./app/pages/ProfileLayout";
import MyTripsPage from "./ui/booking/MyTripsPage";
import useAuth from "./hooks/auth/useAuth";
import NeonSpinner from "./ui/NeonSpinner";
import MyFavoritesPage from "./ui/favorite/MyFavoritesPage";
import MyAccountPage from "./ui/account/MyAccountpage";
import AuthPage from "./authentication/AuthPage";
import ProtectedRoute from "./authentication/ProtectedRoute";
import AdminRoute from "./authentication/AdminRoute";
import ResetPassword from "./authentication/forget-password/ResetPassword";
import { Toaster } from "react-hot-toast";
import { queryClient } from "./services/queryClient";
import NotFoundPage from "./ui/NotFoundPage";
import { ErrorBoundary } from "react-error-boundary";
import ErrorFallback from "./ui/ErrorFallback";
import AboutUsPage from "./app/pages/AboutUsPage";
import ContactUsPage from "./app/pages/ContactUsPage";
import FaqPage from "./app/pages/FaqPage";
import TermsPage from "./app/pages/TermsPage";
import PrivacyPolicyPage from "./app/pages/PrivacyPolicyPage";
import AdminLayout from "./adminPannel/layout/AdminLayout";
import AdminOverviewPage from "./adminPannel/overview/AdminOverviewPage";
import AdminStaysPage from "./adminPannel/stays/AdminStaysPage";
import AdminStayDetailPage from "./adminPannel/stays/AdminStayDetailPage";
import AdminBookingRequestsPage from "./adminPannel/bookingRequests/AdminBookingRequestsPage";
import AdminBookingsPage from "./adminPannel/bookings/AdminBookingsPage";
import AdminTasksPage from "./adminPannel/tasks/AdminTasksPage";
import AdminCitiesPage from "./adminPannel/cities/AdminCitiesPage";
import AdminArticlesPage from "./adminPannel/articles/AdminArticlesPage";
import PaymentPage from "./app/pages/PaymentPage";
import AdminSettingsPage from "./adminPannel/settings/AdminSettingsPage";

function App() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <NeonSpinner />;

  return (
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <ReactQueryDevtools initialIsOpen={false} />
        <BrowserRouter>
          <ErrorBoundary
            FallbackComponent={ErrorFallback}
            onReset={() => window.location.replace("/")}
          >
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<Navigate replace to="home" />} />
                <Route path="home" element={<Home />} />
                <Route path="stays" element={<Stays />} />
                <Route path="stays/:id" element={<Stay />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="tickets" element={<Tickets />} />
                <Route path="about-us" element={<AboutUsPage />} />
                <Route path="contact-us" element={<ContactUsPage />} />
                <Route path="faq" element={<FaqPage />} />
                <Route path="policy" element={<TermsPage />} />
                <Route path="privacy" element={<PrivacyPolicyPage />} />

                <Route element={<ProtectedRoute />}>
                  <Route path="profile" element={<ProfileLayout user={user} />}>
                    <Route index element={<Navigate to="trips" replace />} />
                    <Route path="account" element={<MyAccountPage user={user} />} />
                    <Route path="trips" element={<MyTripsPage user={user} />} />
                    <Route path="favorites" element={<MyFavoritesPage />} />
                    <Route path="transactions" element={<p>تراکنش ها</p>} />
                    <Route path="tickets" element={<p>تیکت ها</p>} />
                  </Route>
                </Route>
              </Route>

              <Route path="reset-password" element={<ResetPassword />} />
              <Route path="login" element={<AuthPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AdminRoute />}>
                  <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<AdminOverviewPage />} />
                    <Route path="stays" element={<AdminStaysPage />} />
                    <Route path="stays/:stayId" element={<AdminStayDetailPage />} />
                    <Route path="booking-requests" element={<AdminBookingRequestsPage />} />
                    <Route path="bookings" element={<AdminBookingsPage />} />
                    <Route path="tasks" element={<AdminTasksPage />} />
                    <Route path="cities" element={<AdminCitiesPage />} />
                    <Route path="articles" element={<AdminArticlesPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>
                </Route>
                <Route path="payment/:bookingId" element={<PaymentPage />} />
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </ErrorBoundary>

          <Toaster
            position="top-center"
            containerStyle={{ margin: "8px" }}
            toastOptions={{
              success: { duration: 3000 },
              error: { duration: 5000 },
              style: {
                fontSize: "16px",
                maxWidth: "500px",
                padding: "16px 24px",
                backgroundColor: "var(--color-grey-0)",
                color: "var(--color-grey-700)",
              },
            }}
          />
        </BrowserRouter>
      </QueryClientProvider>
    </DarkModeProvider>
  );
}

export default App;
