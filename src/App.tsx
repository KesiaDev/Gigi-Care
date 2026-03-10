import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { PetsitterProvider } from "@/contexts/PetsitterContext";
import ProtectedRoute from "@/components/admin/ProtectedRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import sitterConfig from "@/config/sitter";
import NotFound from "./pages/NotFound";
import LoginRoleSelect from "./pages/LoginRoleSelect";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPetList from "./pages/admin/AdminPetList";
import AdminPetDetail from "./pages/admin/AdminPetDetail";
import AdminPetEdit from "./pages/admin/AdminPetEdit";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminPlans from "./pages/admin/AdminPlans";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminMessages from "./pages/admin/AdminMessages";
import PetPublicCard from "./pages/PetPublicCard";
import PetsitterOnboarding from "./pages/PetsitterOnboarding";
import PetsitterPublicProfile from "./pages/PetsitterPublicProfile";
import PetsittersSearch from "./pages/PetsittersSearch";
import PetsitterBooking from "./pages/PetsitterBooking";
import TutorLogin from "./pages/tutor/TutorLogin";
import TutorDashboard from "./pages/tutor/TutorDashboard";
import TutorAgenda from "./pages/tutor/TutorAgenda";
import PetStoryPublic from "./pages/PetStoryPublic";
import CertificatePublic from "./pages/CertificatePublic";
import Privacy from "./pages/Privacy";
import DeleteAccount from "./pages/DeleteAccount";
import TutorProtectedRoute from "./components/tutor/TutorProtectedRoute";
import AppLandingRedirect from "./components/AppLandingRedirect";
import AppOnboarding, { hasCompletedOnboarding } from "./components/AppOnboarding";
import { isNativeApp } from "./utils/platform";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    document.title = sitterConfig.appName ?? `${sitterConfig.fullName} - Pet Sitter`;
  }, []);

  useEffect(() => {
    if (isNativeApp()) {
      import("@capacitor/splash-screen")
        .then(({ SplashScreen }) => SplashScreen.hide())
        .catch(() => {});
    }
  }, []);

  return (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <PetsitterProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<AppLandingRedirect />} />
            <Route path="/pet/:id" element={<PetPublicCard />} />
            <Route path="/story/:token" element={<PetStoryPublic />} />
            <Route path="/certificate/:token" element={<CertificatePublic />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/delete-account" element={<DeleteAccount />} />
            <Route path="/onboarding" element={<PetsitterOnboarding />} />
            <Route path="/app-onboarding" element={<AppOnboarding />} />
            <Route path="/petsitters" element={<PetsittersSearch />} />
            <Route path="/petsitter/:slug" element={<PetsitterPublicProfile />} />
            <Route
              path="/petsitter/:slug/agendar"
              element={
                <TutorProtectedRoute>
                  <PetsitterBooking />
                </TutorProtectedRoute>
              }
            />
            <Route path="/login" element={<LoginRoleSelect />} />
            <Route path="/login/admin" element={<AdminLogin />} />
            <Route path="/login/tutor" element={<TutorLogin />} />
            <Route path="/admin/login" element={<Navigate to="/login/admin" replace />} />
            <Route path="/tutor/login" element={<Navigate to="/login/tutor" replace />} />
            <Route
              path="/tutor"
              element={
                <TutorProtectedRoute>
                  <TutorDashboard />
                </TutorProtectedRoute>
              }
            />
            <Route
              path="/tutor/dashboard"
              element={
                <TutorProtectedRoute>
                  <TutorDashboard />
                </TutorProtectedRoute>
              }
            />
            <Route
              path="/tutor/agenda"
              element={
                <TutorProtectedRoute>
                  <TutorAgenda />
                </TutorProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="pets" element={<AdminPetList />} />
              <Route path="agendamentos" element={<AdminBookings />} />
              <Route path="messages" element={<AdminMessages />} />
              <Route path="pets/:id" element={<AdminPetDetail />} />
              <Route path="pets/:id/edit" element={<AdminPetEdit />} />
              <Route path="configuracoes" element={<AdminSettings />} />
              <Route path="plans" element={<AdminPlans />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </PetsitterProvider>
    </AuthProvider>
  </QueryClientProvider>
  );
};

export default App;
