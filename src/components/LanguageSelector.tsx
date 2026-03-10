/**
 * Seletor de idioma – permite trocar entre PT, EN e ES
 * Usado na tela de login e em Configurações
 */
import { useTranslation } from "react-i18next";
import { Globe } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LANGUAGES = [
  { code: "pt", key: "language_pt" },
  { code: "en", key: "language_en" },
  { code: "es", key: "language_es" },
] as const;

const LanguageSelector = ({ compact = false }: { compact?: boolean }) => {
  const { t, i18n } = useTranslation();
  const current = i18n.language?.split("-")[0] ?? "pt";

  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      <Select
        value={LANGUAGES.some((l) => l.code === current) ? current : "pt"}
        onValueChange={(v) => i18n.changeLanguage(v)}
      >
        <SelectTrigger className={compact ? "w-[140px] h-9" : "w-[160px]"}>
          <SelectValue placeholder={t("language")} />
        </SelectTrigger>
        <SelectContent>
          {LANGUAGES.map(({ code, key }) => (
            <SelectItem key={code} value={code}>
              {t(key)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSelector;
