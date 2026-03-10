import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "react-i18next";
import sitterConfig from "@/config/sitter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";

const AdminLogin = () => {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const emailTrimmed = email.trim();
      if (!emailTrimmed || !password) {
        setError("Preencha e-mail e senha.");
        return;
      }
      if (isSignup) {
        await signup(emailTrimmed, password);
        setSuccess(t("account_created"));
        setIsSignup(false);
      } else {
        await login(emailTrimmed, password);
        navigate("/admin/dashboard");
      }
    } catch (err: any) {
      setError(err?.message || t("error_processing"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-mesh flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8 animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-4 shadow-soft border border-primary/10">
            <span className="text-3xl">🐾</span>
          </div>
          <h2 className="text-2xl font-heading font-extrabold text-foreground mt-2 tracking-tight">
            {sitterConfig.brandName} <span className="gradient-text">{sitterConfig.sitterName}</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{t("admin_panel")}</p>
        </div>

        <Link
          to="/login/tutor"
          className="flex items-center justify-center gap-2 w-full mb-4 py-3 px-4 rounded-xl bg-primary/10 border-2 border-primary/30 text-primary font-heading font-bold text-sm hover:bg-primary/15 hover:border-primary/50 hover:shadow-glow-sm transition-all duration-200"
        >
          {t("login_switch_to_tutor")} →
        </Link>

        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 shadow-soft border border-border/60 space-y-4">
          {error && (
            <div className="bg-destructive/10 text-destructive text-sm rounded-lg p-3 font-body">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 text-green-700 text-sm rounded-lg p-3 font-body">
              {success}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-heading font-semibold text-foreground">{t("email")}</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={sitterConfig.adminEmailPlaceholder || "admin@exemplo.com"}
              required
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-heading font-semibold text-foreground">{t("password")}</label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="rounded-xl pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full rounded-xl font-heading font-bold">
            {loading ? (isSignup ? t("creating") : t("entering")) : (isSignup ? t("create_account") : t("login"))}
          </Button>

          <button
            type="button"
            onClick={() => { setIsSignup(!isSignup); setError(""); setSuccess(""); }}
            className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {isSignup ? t("already_have_account") : t("create_new_account")}
          </button>
        </form>

        <div className="text-center mt-6 space-y-2">
          <p className="text-xs text-muted-foreground">
            {sitterConfig.fullName} Pet Sitter © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
