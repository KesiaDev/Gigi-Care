/**
 * LoyaltyWidget – Gold/Black plans: visits this month, progress to reward
 */
import { useEffect, useState } from "react";
import { Gift, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { getLoyaltyProgress } from "@/services/loyaltyService";
import { canUseLoyaltyProgram } from "@/utils/planAccess";
import { usePetsitter } from "@/contexts/PetsitterContext";

export default function LoyaltyWidget() {
  const { petsitter, petsitterId } = usePetsitter();
  const [progress, setProgress] = useState<{
    visitsThisMonth: number;
    progress: number;
    remainingToReward: number;
    rewardAvailable: boolean;
  } | null>(null);

  useEffect(() => {
    if (!petsitterId || !canUseLoyaltyProgram(petsitter?.plans || null)) return;
    getLoyaltyProgress(petsitterId).then(setProgress).catch(() => setProgress(null));
  }, [petsitterId, petsitter?.plans]);

  if (!petsitterId || !canUseLoyaltyProgram(petsitter?.plans || null)) return null;
  if (progress === null) return null;

  return (
    <div className="bg-card rounded-2xl p-5 shadow-sm border border-border">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <Gift className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-heading font-bold text-foreground text-sm">Loyalty Program</h3>
          <p className="text-xs text-muted-foreground">
            {progress.visitsThisMonth} / 15 visits this month
          </p>
        </div>
      </div>
      <Progress value={progress.progress} className="h-2 mb-2" />
      <p className="text-xs text-muted-foreground">
        {progress.rewardAvailable
          ? "🎉 1 free visit reward unlocked!"
          : `${progress.remainingToReward} visits to unlock 1 free visit`}
      </p>
    </div>
  );
}
