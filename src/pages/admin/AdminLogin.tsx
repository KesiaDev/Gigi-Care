import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";

const AdminLogin = () => {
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
      if (isSignup) {
        await signup(email, password);
        setSuccess("Conta criada com sucesso! Agora faça login.");
        setIsSignup(false);
      } else {
        await login(email, password);
        navigate("/admin/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Erro ao processar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground">🐾</h1>
          <h2 className="text-xl font-heading font-bold text-foreground mt-2">
            Gigi Care <span className="text-primary">Admin</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Acesse o painel de gestão</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 shadow-sm space-y-4">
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
            <label className="text-sm font-heading font-semibold text-foreground">E-mail</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@gigipetsitter.com.br"
              required
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-heading font-semibold text-foreground">Senha</label>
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
            {loading ? (isSignup ? "Criando..." : "Entrando...") : (isSignup ? "Criar conta" : "Entrar")}
          </Button>

          <button
            type="button"
            onClick={() => { setIsSignup(!isSignup); setError(""); setSuccess(""); }}
            className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            {isSignup ? "Já tem conta? Faça login" : "Criar nova conta"}
          </button>
        </form>

        <div className="text-center mt-6 space-y-2">
          <a href="/" className="text-sm text-primary font-heading font-semibold hover:underline block">
            ← Voltar ao site
          </a>
          <p className="text-xs text-muted-foreground">
            Giovanna Pet Sitter © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
