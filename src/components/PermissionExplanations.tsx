/**
 * PermissionExplanations – In-app permission rationale for Play Store
 * Location, Camera
 */
import { useTranslation } from "react-i18next";

export function PermissionExplanations() {
  const { t } = useTranslation();
  return (
    <div className="text-sm text-muted-foreground space-y-2 px-4 py-2">
      <p><strong>{t("permission_location_rationale")}</strong></p>
      <p><strong>{t("permission_camera_rationale")}</strong></p>
    </div>
  );
}
