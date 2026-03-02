import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/admin/ProtectedRoute";
import AdminLayout from "@/components/admin/AdminLayout";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminPetList from "./pages/admin/AdminPetList";
import AdminPetDetail from "./pages/admin/AdminPetDetail";
import AdminPetEdit from "./pages/admin/AdminPetEdit";
import PetPublicCard from "./pages/PetPublicCard";
import TutorLogin from "./pages/tutor/TutorLogin";
import TutorDashboard from "./pages/tutor/TutorDashboard";
import TutorProtectedRoute from "./components/tutor/TutorProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/pet/:id" element={<PetPublicCard />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/tutor/login" element={<TutorLogin />} />
            <Route
              path="/tutor"
              element={
                <TutorProtectedRoute>
                  <TutorDashboard />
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
              <Route path="pets/:id" element={<AdminPetDetail />} />
              <Route path="pets/:id/edit" element={<AdminPetEdit />} />
            </Route>
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
