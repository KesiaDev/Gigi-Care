import { useState, useEffect } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { LayoutDashboard, PawPrint, LogOut, Home, Sun, Moon, Settings, CalendarDays, MessageCircle } from "lucide-react";
import { useSitterSettings } from "@/hooks/useSitterSettings";
import BottomNavigation from "@/components/BottomNavigation";
import { isNativeApp } from "@/utils/platform";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/pets", label: "Pets", icon: PawPrint },
  { to: "/admin/agendamentos", label: "Agendamentos", icon: CalendarDays },
  { to: "/admin/messages", label: "Chat", icon: MessageCircle },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

const AdminLayout = () => {
  const { logout, user } = useAuth();
  const { settings } = useSitterSettings();
  const location = useLocation();
  const [isDark, setIsDark] = useState(() => localStorage.getItem("admin-theme") === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("admin-theme", isDark ? "dark" : "light");
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [isDark]);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-b border-border h-16 flex items-center px-4 md:px-8 shadow-soft">
        <Link to="/admin/dashboard" className="font-heading font-bold text-lg text-foreground flex items-center gap-2">
          🐾 <span className="text-primary">{settings.brandName}</span> · {settings.sitterName}
        </Link>

        <nav className="hidden md:flex items-center gap-6 ml-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-2 text-sm font-heading font-semibold transition-all duration-200 rounded-xl px-3 py-1.5 ${
                  active ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-4">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors" title="Ver site">
            <Home className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setIsDark(!isDark)}
            className="text-muted-foreground hover:text-foreground transition-colors"
            title={isDark ? "Modo claro" : "Modo escuro"}
          >
            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <span className="text-xs text-muted-foreground hidden md:inline">{user?.email}</span>
          <button
            onClick={logout}
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive transition-colors font-heading font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Sair</span>
          </button>
        </div>
      </header>

      {/* Mobile / App bottom nav */}
      {isNativeApp() ? (
        <BottomNavigation variant="admin" />
      ) : (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border flex justify-around py-2 shadow-soft">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center gap-0.5 text-xs font-heading font-semibold min-h-[44px] justify-center touch-manipulation ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="w-5 h-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Content */}
      <main className="pt-20 pb-20 md:pb-8 px-4 md:px-8 max-w-7xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
