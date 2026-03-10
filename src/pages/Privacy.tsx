/**
 * Privacy Policy – public page required for Play Store compliance
 */
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import sitterConfig from "@/config/sitter";

const Privacy = () => {
  const { t } = useTranslation();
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
            {t("privacy_policy")}
          </h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-6 text-foreground">
        <p className="text-sm text-muted-foreground">
          {t("last_updated")}: {new Date().toLocaleDateString()}
        </p>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">{t("privacy_data_collect")}</h2>
          <p className="text-sm text-muted-foreground mb-2">
            {sitterConfig.brandName} {t("privacy_data_intro")}
          </p>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            <li><strong className="text-foreground">{t("privacy_email")}</strong></li>
            <li><strong className="text-foreground">{t("privacy_photos")}</strong></li>
            <li><strong className="text-foreground">{t("privacy_gps")}</strong></li>
            <li><strong className="text-foreground">{t("privacy_messages")}</strong></li>
            <li><strong className="text-foreground">{t("privacy_pet_info")}</strong></li>
          </ul>
        </section>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">{t("privacy_how_use")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("privacy_how_use_text")}
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">{t("privacy_storage")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("privacy_storage_text")}
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">{t("privacy_deletion")}</h2>
          <p className="text-sm text-muted-foreground mb-2">
            {t("privacy_deletion_intro")}
          </p>
          <ol className="list-decimal list-inside text-sm text-muted-foreground space-y-1">
            <li>{t("privacy_deletion_step1")}</li>
            <li>{t("privacy_deletion_step2")}</li>
            <li>{t("privacy_deletion_step3")}</li>
          </ol>
          <p className="text-sm text-muted-foreground mt-2">
            {t("privacy_deletion_text")}
          </p>
          <p className="text-sm text-muted-foreground mt-3">
            <Link to="/delete-account" className="text-primary font-heading font-semibold underline hover:no-underline">
              Solicitar exclusão fora do app
            </Link>
          </p>
        </section>

        <section>
          <h2 className="font-heading font-bold text-lg mb-2">{t("privacy_contact")}</h2>
          <p className="text-sm text-muted-foreground">
            {t("privacy_contact_text")}
          </p>
        </section>

        <div className="pt-6">
          <Link to="/">
            <Button variant="outline" className="rounded-xl gap-2">
              <ArrowLeft className="w-4 h-4" /> {t("back_to_home")}
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Privacy;
