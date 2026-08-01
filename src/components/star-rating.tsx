import { Star } from "lucide-react";

export function StarRating({
  value,
  size = 16,
  className = "",
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-0.5 ${className}`}
      aria-label={`${value} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = value >= i - 0.25;
        return (
          <Star
            key={i}
            width={size}
            height={size}
            aria-hidden="true"
            className={filled ? "fill-accent text-accent" : "text-muted-foreground/40"}
          />
        );
      })}
    </span>
  );
}

export function StarInput({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Calificación">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          role="radio"
          aria-checked={value === i}
          aria-label={`${i} estrella${i > 1 ? "s" : ""}`}
          onClick={() => onChange(i)}
          className="rounded p-0.5 transition hover:scale-110"
        >
          <Star
            className={
              value >= i ? "h-6 w-6 fill-accent text-accent" : "h-6 w-6 text-muted-foreground/50"
            }
          />
        </button>
      ))}
    </div>
  );
}
