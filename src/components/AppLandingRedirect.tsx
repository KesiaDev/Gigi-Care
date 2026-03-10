/**
 * Redireciona para o dashboard quando o app abre na raiz (/)
 * Exibido apenas em ambiente nativo (Capacitor)
 */
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { isNativeApp } from "@/utils/platform";
import { hasCompletedOnboarding } from "./AppOnboarding";
import SplashScreen from "./SplashScreen";

const AppLandingRedirect = () => {
  const navigate = useNavigate();
  const { user, loading, isAdmin } = useAuth();

  useEffect(() => {
    if (loading) return;

    if (isNativeApp() && !hasCompletedOnboarding()) {
      navigate("/app-onboarding", { replace: true });
      return;
    }

    if (user) {
      navigate(isAdmin ? "/admin/dashboard" : "/tutor/dashboard", { replace: true });
    } else {
      navigate("/login", { replace: true });
    }
  }, [user, loading, isAdmin, navigate]);

  return <SplashScreen />;
};

export default AppLandingRedirect;
