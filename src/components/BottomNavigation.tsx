/**
 * Bottom Navigation – exibido em app nativo ou mobile
 * Mantém estilo do design system
 */
import { Link, useLocation } from "react-router-dom";
import { Home, PawPrint, CalendarDays, User, MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isNativeApp } from "@/utils/platform";

interface BottomNavigationProps {
  variant: "admin" | "tutor";
}

const BottomNavigation = ({ variant }: BottomNavigationProps) => {
  const { t } = useTranslation();
  const location = useLocation();

  const adminItems = [
    { to: "/admin/dashboard", label: t("home"), icon: Home },
    { to: "/admin/pets", label: t("pets"), icon: PawPrint },
    { to: "/admin/agendamentos", label: t("agenda"), icon: CalendarDays },
    { to: "/admin/messages", label: t("chat"), icon: MessageCircle },
    { to: "/admin/configuracoes", label: t("profile"), icon: User },
  ];

  const tutorItems = [
    { to: "/tutor", label: t("home"), icon: Home },
    { to: "/tutor", label: t("pets"), icon: PawPrint },
    { to: "/tutor/agenda", label: t("agenda"), icon: CalendarDays },
    { to: "/tutor", label: t("profile"), icon: User },
  ];

  const items = variant === "admin" ? adminItems : tutorItems;

  const showNav = isNativeApp() || window.innerWidth < 768;

  if (!showNav) return null;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border flex justify-around py-2 safe-area-pb"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          variant === "tutor" && item.to === "/tutor/agenda"
            ? location.pathname === "/tutor/agenda"
            : location.pathname.startsWith(item.to) && !(item.to === "/tutor" && location.pathname.startsWith("/tutor/agenda"));
        return (
          <Link
            key={item.to + item.label}
            to={item.to}
            className="flex flex-col items-center gap-0.5 py-2 px-4 min-w-[44px] min-h-[44px] justify-center touch-manipulation"
          >
            <Icon
              className={`w-6 h-6 ${active ? "text-primary" : "text-muted-foreground"}`}
            />
            <span
              className={`text-[10px] font-heading font-semibold ${
                active ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export default BottomNavigation;
