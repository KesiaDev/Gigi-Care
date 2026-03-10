/**
 * DeleteAccount – Página web para solicitar exclusão de conta
 * Exigida pelo Google Play: link acessível fora do app
 */
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useSitterSettings } from "@/hooks/useSitterSettings";

const DeleteAccount = () => {
  const { t } = useTranslation();
  const { settings } = useSitterSettings();
  const whatsappLink = settings.whatsapp
    ? `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Olá, gostaria de solicitar a exclusão da minha conta e de todos os meus dados do aplicativo.")}`
    : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="ghost" size="icon" className="rounded-xl">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-heading font-bold text-foreground text-lg">
            Excluir conta
          </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6 text-foreground">
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-muted/50 border border-border">
          <Trash2 className="w-8 h-8 text-destructive flex-shrink-0" />
          <p className="text-sm text-muted-foreground">
            Você tem direito a excluir sua conta e todos os dados associados a qualquer momento.
          </p>
        </div>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">No aplicativo</h2>
          <p className="text-sm text-muted-foreground mb-2">
            Abra o app, faça login e acesse:
          </p>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            <li><strong className="text-foreground">Pet sitter:</strong> Configurações → Excluir conta</li>
            <li><strong className="text-foreground">Tutor:</strong> No portal do tutor, toque no ícone de perfil → Excluir conta</li>
          </ul>
        </section>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">Fora do aplicativo</h2>
          <p className="text-sm text-muted-foreground mb-3">
            Se não conseguir acessar o app, entre em contato para solicitar a exclusão:
          </p>
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-green-600 text-white px-4 py-2 text-sm font-heading font-semibold hover:bg-green-700 transition-colors"
            >
              Solicitar exclusão via WhatsApp
            </a>
          )}
          {settings.fullName && (
            <p className="text-sm text-muted-foreground mt-3">
              Ou envie um e-mail para a {settings.fullName} com o assunto &quot;Solicitação de exclusão de conta&quot;.
            </p>
          )}
        </section>

        <p className="text-xs text-muted-foreground">
          Após a exclusão, removemos permanentemente seu e-mail, pets, visitas, fotos, mensagens e todos os dados relacionados. Esta ação não pode ser desfeita.
        </p>

        <div className="pt-6 flex gap-3">
          <Link to="/privacy">
            <Button variant="outline" className="rounded-xl gap-2">
              Ver política de privacidade
            </Button>
          </Link>
          <Link to="/">
            <Button className="rounded-xl gap-2">
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default DeleteAccount;
