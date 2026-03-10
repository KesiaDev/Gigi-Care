import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PawPrint, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TutorLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSignup, setIsSignup] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [showSetPassword, setShowSetPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, signup, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/tutor/dashboard";
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash.includes("type=recovery")) {
      setShowSetPassword(true);
    }
  }, []);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await resetPassword(email.trim());
      toast({
        title: "E-mail enviado!",
        description: "Verifique sua caixa de entrada e siga o link para redefinir sua senha.",
      });
      setShowForgot(false);
      setEmail("");
    } catch (err: any) {
      toast({ title: "Erro", description: err?.message || "Não foi possível enviar o e-mail.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 6) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      toast({ title: "Senha alterada!", description: "Sua senha foi atualizada com sucesso." });
      window.location.hash = "";
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      toast({ title: "Erro", description: err?.message || "Não foi possível alterar a senha.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const emailTrimmed = email.trim();
      if (!emailTrimmed || !password) {
        toast({ title: "Erro", description: "Preencha e-mail e senha.", variant: "destructive" });
        return;
      }
      if (isSignup) {
        await signup(emailTrimmed, password);
        toast({
          title: "Conta criada!",
          description: "Verifique seu e-mail para confirmar o cadastro.",
        });
      } else {
        await login(emailTrimmed, password);
        navigate(redirectTo, { replace: true });
      }
    } catch (error: any) {
      const msg = error?.message || "Não foi possível processar sua solicitação.";
      toast({
        title: "Erro no login",
        description: msg,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (showSetPassword) {
    return (
      <div className="min-h-screen bg-gradient-mesh flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute top-20 right-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
        <div className="relative w-full max-w-sm space-y-6">
          <div className="text-center">
            <PawPrint className="w-14 h-14 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-heading font-bold text-foreground">Definir nova senha</h1>
            <p className="text-sm text-muted-foreground mt-2">Digite sua nova senha abaixo.</p>
          </div>
          <form onSubmit={handleSetNewPassword} className="space-y-4">
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Nova senha (mín. 6 caracteres)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 rounded-xl h-12"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button type="submit" className="w-full h-12 rounded-xl font-heading font-bold" disabled={loading}>
              {loading ? "Salvando..." : "Alterar senha"}
            </Button>
          </form>
          <Link to="/login/tutor" className="block text-center text-sm text-muted-foreground hover:underline">
            ← Voltar ao login
          </Link>
        </div>
      </div>
    );
  }

  if (showForgot) {
    return (
      <div className="min-h-screen bg-gradient-mesh flex items-center justify-center px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="absolute top-20 right-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
        <div className="relative w-full max-w-sm space-y-6">
          <div className="text-center">
            <PawPrint className="w-14 h-14 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-heading font-bold text-foreground">Esqueci minha senha</h1>
            <p className="text-sm text-muted-foreground mt-2">Informe seu e-mail para receber o link de redefinição.</p>
          </div>
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Seu e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 rounded-xl h-12"
                required
              />
            </div>
            <Button type="submit" className="w-full h-12 rounded-xl font-heading font-bold" disabled={loading}>
              {loading ? "Enviando..." : "Enviar link"}
            </Button>
          </form>
          <button
            onClick={() => setShowForgot(false)}
            className="block w-full text-center text-sm text-primary font-heading font-semibold hover:underline"
          >
            ← Voltar ao login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-mesh flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute top-20 right-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
      <div className="relative w-full max-w-sm space-y-8">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mx-auto mb-5 shadow-soft border border-primary/10">
            <PawPrint className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-heading font-extrabold text-foreground tracking-tight">
            Portal do Tutor
          </h1>
          <p className="text-sm text-muted-foreground mt-2">
            {isSignup
              ? "Crie sua conta para acompanhar seu pet"
              : "Acesse para ver os dados do seu pet"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Seu e-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 rounded-xl h-12"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 rounded-xl h-12"
              required
              minLength={6}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          <Button
            type="submit"
            className="w-full h-12 rounded-xl font-heading font-bold text-sm"
            disabled={loading}
          >
            {loading ? "Processando..." : isSignup ? "Criar conta" : "Entrar"}
          </Button>
        </form>

        <div className="text-center space-y-3">
          {!isSignup && (
            <button
              onClick={() => setShowForgot(true)}
              className="block w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Esqueci minha senha
            </button>
          )}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-sm text-primary font-heading font-semibold hover:underline"
          >
            {isSignup ? "Já tenho conta → Entrar" : "Não tenho conta → Criar"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorLogin;
