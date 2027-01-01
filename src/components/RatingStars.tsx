import { Star } from "lucide-react";

export default function RatingStars({
  value = 4.7,
  size = 13,
}: {
  value?: number;
  size?: number;
}) {
  const rounded = Math.round(value);
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rounded
              ? "fill-green-500 text-green-500"
              : "fill-slate-200 text-slate-200"
          }
        />
      ))}
    </div>
  );
}
