import { Link } from "@tanstack/react-router";
import { Check, Flame, Play, Plus, Star } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { useWatchlist } from "@/lib/WatchlistContext";
import { cn } from "@/lib/utils";

export default function TitleCard({ item, rating, className }) {
  const { has, toggle } = useWatchlist();
  const saved = has(item.id);

  return (
    <div className={cn("group relative w-[136px] shrink-0 sm:w-[164px] lg:w-[180px]", className)}>
      <Link to="/title/$titleId" params={{ titleId: item.id }} className="block">
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1.5 group-hover:ring-primary/50 group-hover:shadow-[0_28px_60px_-24px_hsl(var(--primary)/0.55)]">
          {item.poster_url ? (
            <SignedImage
              uri={item.poster_url}
              alt={item.title}
              className="h-full w-full transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-surface-high via-surface to-background p-3 text-center font-display text-sm font-bold leading-tight text-muted-foreground">
              {item.title}
            </div>
          )}

          {item.trending ? (
            <span className="absolute end-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-amber-400 to-orange-500 px-2 py-0.5 text-[10px] font-black text-black shadow-lg">
              <Flame className="h-3 w-3" aria-hidden="true" />
              טרנדי
            </span>
          ) : null}

          {rating?.count ? (
            <span className="absolute start-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              {rating.average.toFixed(1)}
            </span>
          ) : null}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 transition duration-300 group-hover:opacity-100" />

          <span className="pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 scale-75 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition duration-300 group-hover:scale-100 group-hover:opacity-100">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          </span>

          <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 pe-9 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <p className="line-clamp-2 text-xs font-bold leading-snug text-white">{item.title}</p>
            <p className="mt-0.5 text-[10px] text-white/60">
              {item.type === "series" ? "סדרה" : "סרט"}
              {item.year ? ` · ${item.year}` : ""}
            </p>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggle(item.id)}
        aria-pressed={saved}
        aria-label={saved ? `הסרת ${item.title} מהרשימה שלי` : `הוספת ${item.title} לצפייה מאוחרת`}
        className={cn(
          "absolute bottom-2 end-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-black/75 text-white ring-1 ring-white/25 backdrop-blur transition duration-200 hover:bg-primary hover:text-primary-foreground",
          saved ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        {saved ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}