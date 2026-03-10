/**
 * CertificatePublic – Página pública do certificado de passeio
 * Acessível via /certificate/:token sem autenticação
 */
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Share2, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { certificateService } from "@/services/certificateService";
import { useToast } from "@/hooks/use-toast";

export default function CertificatePublic() {
  const { t } = useTranslation();
  const { token } = useParams<{ token: string }>();
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!token) {
      setError(t("invalid_link"));
      setLoading(false);
      return;
    }
    certificateService
      .getByShareToken(token)
      .then(setCert)
      .catch(() => setError(t("certificate_not_found")))
      .finally(() => setLoading(false));
  }, [token]);

  const handleShare = () => {
    const url = `${window.location.origin}/certificate/${token}`;
    navigator.clipboard.writeText(url);
    toast({ title: t("link_copied"), description: t("share_with_family") });
  };

  const handleWhatsApp = () => {
    const url = `${window.location.origin}/certificate/${token}`;
    const text = encodeURIComponent(`Confira o certificado de passeio do meu pet! 🐾 ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const handleDownload = () => {
    if (!cert?.certificate_image_url) return;
    const a = document.createElement("a");
    a.href = cert.certificate_image_url;
    a.download = `certificado-passeio-${cert.pet_name || "pet"}.png`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast({ title: t("download_started") });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !cert) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <span className="text-5xl mb-4">🐾</span>
        <h1 className="font-heading font-bold text-foreground text-xl text-center">{error || t("certificate_not_found")}</h1>
        <p className="text-sm text-muted-foreground mt-2 text-center">{t("link_expired")}</p>
        <Link to="/" className="mt-6">
          <Button variant="outline" className="rounded-xl gap-2">
            <ArrowLeft className="w-4 h-4" /> {t("back_to_home")}
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/tutor" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-heading font-bold text-foreground text-sm">{t("walk_certificate")}</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" className="rounded-xl" onClick={handleShare}>
              <Share2 className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-xl" onClick={handleDownload}>
              <Download className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-sm">
          <img
            src={cert.certificate_image_url}
            alt={`Certificado de passeio - ${cert.pet_name}`}
            className="w-full h-auto"
          />
        </div>
        <div className="flex flex-wrap gap-3 mt-6 justify-center">
          <Button variant="outline" className="rounded-xl gap-2" onClick={handleDownload}>
            <Download className="w-4 h-4" /> {t("download_image")}
          </Button>
          <Button variant="outline" className="rounded-xl gap-2" onClick={handleShare}>
            <Share2 className="w-4 h-4" /> {t("copy_link")}
          </Button>
          <Button className="rounded-xl gap-2" onClick={handleWhatsApp}>
            {t("share_whatsapp")}
          </Button>
        </div>
      </main>
    </div>
  );
}
