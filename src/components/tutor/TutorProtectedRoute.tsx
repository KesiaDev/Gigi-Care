import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const TutorProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/tutor/login" replace />;
  }

  return <>{children}</>;
};

export default TutorProtectedRoute;
