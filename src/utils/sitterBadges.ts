/**
 * sitterBadges – Pet sitter reputation badges
 * Top Sitter, 100 Walks Completed, 5 Star Rating
 */
export interface SitterBadge {
  id: string;
  label: string;
  icon: string;
  earned: boolean;
}

export function getSitterBadges(
  completedVisits: number,
  avgRating: number | null,
  totalReviews: number
): SitterBadge[] {
  const badges: SitterBadge[] = [
    {
      id: "top_sitter",
      label: "Top Sitter",
      icon: "🏆",
      earned: completedVisits >= 50 && (avgRating ?? 0) >= 4.5,
    },
    {
      id: "100_walks",
      label: "100 Walks Completed",
      icon: "🚶",
      earned: completedVisits >= 100,
    },
    {
      id: "5_star",
      label: "5 Star Rating",
      icon: "⭐",
      earned: (avgRating ?? 0) >= 4.9 && totalReviews >= 5,
    },
  ];
  return badges;
}
