import { Star } from "lucide-react";

export function Stars({ rating, className = "size-4" }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} trên 5 sao`} className="inline-flex shrink-0 text-amber-400">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} aria-hidden className={className} strokeWidth={1.75} fill={star <= Math.round(rating) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}
