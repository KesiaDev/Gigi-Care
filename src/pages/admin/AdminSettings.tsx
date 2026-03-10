import { useState, useEffect } from "react";
import { useSitterSettings } from "@/hooks/useSitterSettings";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Settings, Save, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteUserAccount } from "@/services/accountDeletionService";
import { useTranslation } from "react-i18next";

const AdminSettings = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { settings, refetch } = useSitterSettings();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    whatsapp: "",
    instagramUrl: "",
    instagramHandle: "",
    fullName: "",
    brandName: "",
    sitterName: "",
    location: "",
    footerSubtitle: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        whatsapp: settings.whatsapp,
        instagramUrl: settings.instagramUrl,
        instagramHandle: settings.instagramHandle,
        fullName: settings.fullName,
        brandName: settings.brandName,
        sitterName: settings.sitterName,
        location: settings.location,
        footerSubtitle: settings.footerSubtitle ?? "",
      });
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("sitter_settings").upsert(
        {
          key: "default",
          whatsapp: form.whatsapp.replace(/\D/g, ""),
          instagram_url: form.instagramUrl || null,
          instagram_handle: form.instagramHandle || null,
          full_name: form.fullName || null,
          brand_name: form.brandName || null,
          sitter_name: form.sitterName || null,
          location: form.location || null,
          footer_subtitle: form.footerSubtitle || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
      if (error) throw error;
      await refetch();
      toast.success(t("settings_saved"));
    } catch (err: any) {
      toast.error(err.message || t("error_save"));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteUserAccount();
      toast.success(t("account_deleted"));
      window.location.href = "/";
    } catch (err: any) {
      toast.error(err.message || t("delete_failed"));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground flex items-center gap-2">
          <Settings className="w-6 h-6" />
          {t("settings_title")}
        </h1>
        <p className="text-muted-foreground mt-1">
          {t("settings_desc")}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("language")}</CardTitle>
          <CardDescription>
            {t("language_desc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LanguageSelector />
        </CardContent>
      </Card>

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle>{t("contacts_title")}</CardTitle>
            <CardDescription>
              {t("contacts_desc")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="whatsapp">{t("whatsapp_label")}</Label>
              <Input
                id="whatsapp"
                value={form.whatsapp}
                onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                placeholder={t("whatsapp_placeholder")}
                className="max-w-xs"
              />
              <p className="text-xs text-muted-foreground">{t("whatsapp_hint")}</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="instagramUrl">{t("instagram_url")}</Label>
              <Input
                id="instagramUrl"
                value={form.instagramUrl}
                onChange={(e) => setForm((f) => ({ ...f, instagramUrl: e.target.value }))}
                placeholder="https://www.instagram.com/seu_usuario/"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="instagramHandle">{t("instagram_handle")}</Label>
              <Input
                id="instagramHandle"
                value={form.instagramHandle}
                onChange={(e) => setForm((f) => ({ ...f, instagramHandle: e.target.value }))}
                placeholder="@seu_usuario"
              />
            </div>

            <div className="border-t pt-4 mt-6">
              <CardTitle className="text-base mb-2">{t("identification")}</CardTitle>
              <CardDescription className="mb-4">
                {t("identification_desc")}
              </CardDescription>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="fullName">{t("full_name")}</Label>
                  <Input
                    id="fullName"
                    value={form.fullName}
                    onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="Giovanna Trindade"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="sitterName">{t("short_name")}</Label>
                  <Input
                    id="sitterName"
                    value={form.sitterName}
                    onChange={(e) => setForm((f) => ({ ...f, sitterName: e.target.value }))}
                    placeholder="Giovanna"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="brandName">{t("brand")}</Label>
                  <Input
                    id="brandName"
                    value={form.brandName}
                    onChange={(e) => setForm((f) => ({ ...f, brandName: e.target.value }))}
                    placeholder="Gigi Care"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">{t("city_state")}</Label>
                  <Input
                    id="location"
                    value={form.location}
                    onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                    placeholder="Londrina - PR"
                  />
                </div>
              </div>
              <div className="grid gap-2 mt-4">
                <Label htmlFor="footerSubtitle">{t("footer_subtitle")}</Label>
                <Input
                  id="footerSubtitle"
                  value={form.footerSubtitle}
                  onChange={(e) => setForm((f) => ({ ...f, footerSubtitle: e.target.value }))}
                  placeholder={t("footer_subtitle_placeholder")}
                />
              </div>
            </div>

            <Button type="submit" disabled={saving} className="mt-4 gap-2">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {t("save_settings")}
            </Button>
          </CardContent>
        </Card>
      </form>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">{t("delete_account")}</CardTitle>
          <CardDescription>
            {t("delete_account_desc")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="rounded-xl gap-2 text-destructive border-destructive/50 hover:bg-destructive/10">
                <Trash2 className="w-4 h-4" /> {t("delete_account")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("are_you_sure")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("delete_account_confirm")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t("delete_account")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
