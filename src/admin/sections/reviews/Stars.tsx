export function Stars({ rating }: { rating: number }) {
  return (
    <span className="whitespace-nowrap text-[#E8772E] font-bold tracking-tight" aria-label={`${rating} out of 5 stars`}>
      {'★'.repeat(rating)}
      <span className="opacity-25">{'★'.repeat(Math.max(0, 5 - rating))}</span>
    </span>
  );
}
