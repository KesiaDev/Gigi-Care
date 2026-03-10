/**
 * VisitTimeline – Timeline de eventos da visita
 * checkin, photo, feeding, walk, note, checkout
 */
import { Clock, Camera, Utensils, Footprints, FileText, MapPin, CheckCircle2 } from "lucide-react";
import { useTranslation } from "react-i18next";

interface VisitTimelineProps {
  events: any[];
  readOnly?: boolean;
}

export default function VisitTimeline({ events, readOnly = false }: VisitTimelineProps) {
  const { t } = useTranslation();
  const eventConfig: Record<string, { icon: any; label: string; color: string }> = {
    checkin: { icon: MapPin, label: t("checkin"), color: "bg-blue-100 text-blue-800" },
    photo: { icon: Camera, label: t("photo"), color: "bg-purple-100 text-purple-800" },
    feeding: { icon: Utensils, label: t("feeding"), color: "bg-amber-100 text-amber-800" },
    walk: { icon: Footprints, label: t("walk"), color: "bg-green-100 text-green-800" },
    walk_start: { icon: Footprints, label: t("walk_started"), color: "bg-green-100 text-green-800" },
    walk_end: { icon: Footprints, label: t("walk_ended"), color: "bg-emerald-100 text-emerald-800" },
    note: { icon: FileText, label: t("note"), color: "bg-slate-100 text-slate-800" },
    checkout: { icon: CheckCircle2, label: t("checkout"), color: "bg-emerald-100 text-emerald-800" },
  };

  if (events.length === 0) return null;

  const sorted = [...events].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  );

  return (
    <div className="space-y-0">
      {sorted.map((evt, i) => {
        const config = eventConfig[evt.event_type] || {
          icon: Clock,
          label: evt.event_type,
          color: "bg-muted text-muted-foreground",
        };
        const Icon = config.icon;
        const time = new Date(evt.created_at).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });
        return (
          <div key={evt.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${config.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              {i < sorted.length - 1 && <div className="w-px flex-1 min-h-[20px] bg-border my-0.5" />}
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-heading font-bold text-muted-foreground">{time}</span>
                <span className="text-sm font-heading font-semibold text-foreground">{config.label}</span>
              </div>
              {evt.description && evt.event_type !== "checkin" && evt.event_type !== "checkout" && (
                <p className="text-xs text-muted-foreground mt-0.5">{evt.description}</p>
              )}
              {evt.photo_url && (
                <div className="mt-2 rounded-xl overflow-hidden border border-border max-w-[120px]">
                  <img src={evt.photo_url} alt="" className="w-full aspect-square object-cover" />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
