/**
 * LoginRoleSelect – Choose between Pet Sitter and Pet Owner login
 */
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { PawPrint, User, Briefcase } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LanguageSelector from "@/components/LanguageSelector";
import sitterConfig from "@/config/sitter";

const LOGIN_TYPE_KEY = "gigicare_last_login_type";

export const setLastLoginType = (type: "admin" | "tutor") => {
  try {
    localStorage.setItem(LOGIN_TYPE_KEY, type);
  } catch {
    // ignore
  }
};

export const getLastLoginType = (): "admin" | "tutor" | null => {
  try {
    const v = localStorage.getItem(LOGIN_TYPE_KEY);
    return v === "admin" || v === "tutor" ? v : null;
  } catch {
    return null;
  }
};

const LoginRoleSelect = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const lastType = getLastLoginType();

  const handleSelect = (type: "admin" | "tutor") => {
    setLastLoginType(type);
    navigate(type === "admin" ? "/login/admin" : "/login/tutor", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-mesh flex flex-col items-center justify-center px-4 py-8 relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10">
        <LanguageSelector compact />
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-20 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      <div className="relative w-full max-w-md space-y-8">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-5 shadow-soft border border-primary/10">
            <PawPrint className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-heading font-extrabold text-foreground tracking-tight">
            {sitterConfig.brandName}
          </h1>
          <p className="text-sm text-muted-foreground mt-3">
            {t("login_choose_role")}
          </p>
        </div>

        <div className="grid gap-5 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <Card
            className="cursor-pointer transition-all duration-300 hover:border-primary/40 hover:shadow-glow-sm hover:scale-[1.02] rounded-2xl shadow-soft"
            onClick={() => handleSelect("admin")}
          >
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{t("login_pet_sitter")}</CardTitle>
                <CardDescription>{t("login_pet_sitter_desc")}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full rounded-xl" onClick={(e) => { e.stopPropagation(); handleSelect("admin"); }}>
                {t("login")}
              </Button>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer transition-all duration-300 hover:border-primary/40 hover:shadow-glow-sm hover:scale-[1.02] rounded-2xl shadow-soft"
            onClick={() => handleSelect("tutor")}
          >
            <CardHeader className="flex flex-row items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{t("login_pet_owner")}</CardTitle>
                <CardDescription>{t("login_pet_owner_desc")}</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Button className="w-full rounded-xl" onClick={(e) => { e.stopPropagation(); handleSelect("tutor"); }}>
                {t("login")}
              </Button>
            </CardContent>
          </Card>

          {lastType && (
            <p className="text-xs text-muted-foreground text-center">
              {lastType === "admin" ? t("login_last_pet_sitter") : t("login_last_pet_owner")}
            </p>
          )}
        </div>

      </div>
    </div>
  );
};

export default LoginRoleSelect;
