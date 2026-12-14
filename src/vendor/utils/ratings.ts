import type { VendorReview } from '../insightTypes';

export interface RatingBucket {
  stars: number;
  count: number;
  share: number;
}

export function ratingDistribution(reviews: VendorReview[]): RatingBucket[] {
  const visible = reviews.filter((review) => !review.hidden);
  const total = Math.max(1, visible.length);
  return [5, 4, 3, 2, 1].map((stars) => {
    const count = visible.filter((review) => review.rating === stars).length;
    return { stars, count, share: count / total };
  });
}

export function formatRating(average: number, count: number): string {
  return count > 0 ? average.toFixed(1) : '–';
}
