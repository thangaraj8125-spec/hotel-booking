import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/src/context/AuthContext';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { ProtectedRoute } from '@/src/routes/ProtectedRoute';
import { OwnerRoute } from '@/src/routes/OwnerRoute';

import { HomePage } from '@/src/pages/Home/HomePage';
import { HotelsPage } from '@/src/pages/Hotels/HotelsPage';
import { HotelDetailsPage } from '@/src/pages/HotelDetails/HotelDetailsPage';
import { AboutPage } from '@/src/pages/About/AboutPage';
import { ContactPage } from '@/src/pages/Contact/ContactPage';
import { NotFoundPage } from '@/src/pages/NotFound/NotFoundPage';

import { LoginPage } from '@/src/pages/Authentication/LoginPage';
import { RegisterPage } from '@/src/pages/Authentication/RegisterPage';
import { ForgotPasswordPage } from '@/src/pages/Authentication/ForgotPasswordPage';

import { BookingCheckoutPage } from '@/src/pages/Booking/BookingCheckoutPage';
import { BookingConfirmationPage } from '@/src/pages/Booking/BookingConfirmationPage';

import { CustomerOverviewPage } from '@/src/pages/CustomerDashboard/CustomerOverviewPage';
import { CustomerBookingsPage } from '@/src/pages/CustomerDashboard/CustomerBookingsPage';
import { CustomerBookingDetailPage } from '@/src/pages/CustomerDashboard/CustomerBookingDetailPage';
import { CustomerFavouritesPage } from '@/src/pages/CustomerDashboard/CustomerFavouritesPage';
import { CustomerProfilePage } from '@/src/pages/CustomerDashboard/CustomerProfilePage';

import { OwnerOverviewPage } from '@/src/pages/OwnerDashboard/OwnerOverviewPage';
import { OwnerPropertiesPage } from '@/src/pages/OwnerDashboard/OwnerPropertiesPage';
import { OwnerPropertyFormPage } from '@/src/pages/OwnerDashboard/OwnerPropertyFormPage';
import { OwnerRoomsPage } from '@/src/pages/OwnerDashboard/OwnerRoomsPage';
import { OwnerBookingsPage } from '@/src/pages/OwnerDashboard/OwnerBookingsPage';
import { OwnerAvailabilityPage } from '@/src/pages/OwnerDashboard/OwnerAvailabilityPage';
import { OwnerEarningsPage } from '@/src/pages/OwnerDashboard/OwnerEarningsPage';
import { OwnerProfilePage } from '@/src/pages/OwnerDashboard/OwnerProfilePage';
import { OwnerSettingsPage } from '@/src/pages/OwnerDashboard/OwnerSettingsPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Toaster position="top-right" richColors />
          <Routes>
            {/* Public Layout Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/hotels" element={<HotelsPage />} />
              <Route path="/hotels/:hotelId" element={<HotelDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Booking Routes (authenticated) */}
              <Route
                path="/booking/:hotelId"
                element={
                  <ProtectedRoute>
                    <BookingCheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking/confirmation/:bookingId"
                element={
                  <ProtectedRoute>
                    <BookingConfirmationPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Customer Dashboard Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <CustomerOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/bookings"
              element={
                <ProtectedRoute>
                  <CustomerBookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/bookings/:bookingId"
              element={
                <ProtectedRoute>
                  <CustomerBookingDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/favourites"
              element={
                <ProtectedRoute>
                  <CustomerFavouritesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute>
                  <CustomerProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Owner Dashboard Routes (Role-Guarded) */}
            <Route
              path="/owner/dashboard"
              element={
                <OwnerRoute>
                  <OwnerOverviewPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/properties"
              element={
                <OwnerRoute>
                  <OwnerPropertiesPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/properties/add"
              element={
                <OwnerRoute>
                  <OwnerPropertyFormPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/properties/:hotelId/edit"
              element={
                <OwnerRoute>
                  <OwnerPropertyFormPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/rooms"
              element={
                <OwnerRoute>
                  <OwnerRoomsPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/bookings"
              element={
                <OwnerRoute>
                  <OwnerBookingsPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/availability"
              element={
                <OwnerRoute>
                  <OwnerAvailabilityPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/earnings"
              element={
                <OwnerRoute>
                  <OwnerEarningsPage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/profile"
              element={
                <OwnerRoute>
                  <OwnerProfilePage />
                </OwnerRoute>
              }
            />
            <Route
              path="/owner/settings"
              element={
                <OwnerRoute>
                  <OwnerSettingsPage />
                </OwnerRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ErrorBoundary>
  );
}
