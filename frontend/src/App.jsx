import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { LandingPage } from "@/pages/public/LandingPage";
import { LoginPage } from "@/pages/public/LoginPage";
import { RegisterPage } from "@/pages/public/RegisterPage";
import { CustomerDashboard } from "@/pages/customer/CustomerDashboard";
import { GaragePage } from "@/pages/customer/GaragePage";
import { BookingsPage } from "@/pages/customer/BookingsPage";
import { BookingDetailPage } from "@/pages/customer/BookingDetailPage";
import { ServiceAdvisorPage } from "@/pages/customer/ServiceAdvisorPage";
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { AdminBookingsPage } from "@/pages/admin/AdminBookingsPage";
import { AdminStaffPage } from "@/pages/admin/AdminStaffPage";
import { AdminServicesPage } from "@/pages/admin/AdminServicesPage";
import { AdminAssistantPage } from "@/pages/admin/AdminAssistantPage";
import { ReceptionistDashboard } from "@/pages/receptionist/ReceptionistDashboard";
import { ReceptionistBookingsPage } from "@/pages/receptionist/ReceptionistBookingsPage";
import { MechanicDashboard } from "@/pages/mechanic/MechanicDashboard";
import { MechanicJobsPage } from "@/pages/mechanic/MechanicJobsPage";
import { ProfilePage } from "@/pages/shared/ProfilePage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <Toaster position="top-right" richColors closeButton />
            <Routes>
              {/* Public */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Customer */}
              <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
                <Route path="/customer" element={<CustomerDashboard />} />
                <Route path="/customer/garage" element={<GaragePage />} />
                <Route path="/customer/bookings" element={<BookingsPage />} />
                <Route
                  path="/customer/bookings/:id"
                  element={<BookingDetailPage />}
                />
                <Route path="/customer/advisor" element={<ServiceAdvisorPage />} />
                <Route path="/customer/profile" element={<ProfilePage />} />
              </Route>

              {/* Admin */}
              <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/bookings" element={<AdminBookingsPage />} />
                <Route path="/admin/services" element={<AdminServicesPage />} />
                <Route path="/admin/staff" element={<AdminStaffPage />} />
                <Route path="/admin/assistant" element={<AdminAssistantPage />} />
                <Route path="/admin/profile" element={<ProfilePage />} />
              </Route>

              {/* Receptionist */}
              <Route element={<ProtectedRoute allowedRoles={["receptionist"]} />}>
                <Route
                  path="/receptionist"
                  element={<ReceptionistDashboard />}
                />
                <Route
                  path="/receptionist/bookings"
                  element={<ReceptionistBookingsPage />}
                />
                <Route path="/receptionist/profile" element={<ProfilePage />} />
              </Route>

              {/* Mechanic */}
              <Route element={<ProtectedRoute allowedRoles={["mechanic"]} />}>
                <Route path="/mechanic" element={<MechanicDashboard />} />
                <Route path="/mechanic/jobs" element={<MechanicJobsPage />} />
                <Route path="/mechanic/profile" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
