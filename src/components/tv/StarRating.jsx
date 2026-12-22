import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-6 w-6" };

// תצוגת דירוג בכוכבים (1-5).
export function Stars({ value = 0, size = "md", className }) {
  const filled = Math.round(Number(value) || 0);
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      role="img"
      aria-label={`דירוג ${filled} מתוך 5`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={cn(SIZES[size] ?? SIZES.md, n <= filled ? "fill-amber-400 text-amber-400" : "text-white/25")}
        />
      ))}
    </span>
  );
}

// בחירת דירוג בעת כתיבת ביקורת.
export function StarPicker({ value = 0, onChange, className }) {
  return (
    <div className={cn("inline-flex items-center gap-1", className)} role="group" aria-label="בחירת דירוג">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-label={`${n} כוכבים`}
          aria-pressed={value === n}
          className="rounded-md p-0.5 transition hover:scale-110 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <Star
            aria-hidden="true"
            className={cn("h-7 w-7 transition", n <= value ? "fill-amber-400 text-amber-400" : "text-white/25")}
          />
        </button>
      ))}
    </div>
  );
}