/**
 * Computes Engagement Rate (%) = ((Likes + Comments + Shares) / Views) * 100.
 * Safely guards against division by zero when views <= 0.
 */
export function calculateEngagementRate(
  views: number,
  likes: number,
  comments: number,
  shares: number
): number {
  if (views <= 0) {
    return 0;
  }
  const interactions = likes + comments + shares;
  return Number(((interactions / views) * 100).toFixed(2));
}
