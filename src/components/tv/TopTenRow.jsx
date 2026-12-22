import { Link } from "@tanstack/react-router";
import { Trophy } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { Stars } from "@/components/tv/StarRating";

// עשר התכניות המדורגות ביותר, בעיצוב של מספרי ענק מאחורי הפוסטר.
export default function TopTenRow({ items, ratings }) {
  const list = (items || []).slice(0, 10);
  if (!list.length) return null;

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400/15 ring-1 ring-amber-400/30">
            <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
              TOP 10
            </h2>
            <p className="text-[11px] text-muted-foreground">הסרטים והסדרות המדורגים ביותר</p>
          </div>
        </div>
      </div>

      <div className="scrollbar-hide flex items-end gap-1 overflow-x-auto px-4 pb-3 sm:px-8">
        {list.map((item, index) => {
          const rating = ratings?.[item.id];
          return (
            <Link
              key={item.id}
              to="/title/$titleId"
              params={{ titleId: item.id }}
              className="group flex shrink-0 items-end"
            >
              <span
                aria-hidden="true"
                className="rank-numeral select-none font-display text-[92px] font-black leading-[0.72] sm:text-[118px]"
              >
                {index + 1}
              </span>

              <div className="-ms-5 w-[116px] shrink-0 sm:-ms-6 sm:w-[136px]">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-surface ring-1 ring-white/10 transition duration-300 group-hover:ring-primary/60 group-hover:shadow-[0_26px_50px_-22px_hsl(var(--primary)/0.6)]">
                  {item.poster_url ? (
                    <SignedImage uri={item.poster_url} alt={item.title} className="h-full w-full" />
                  ) : (
                    <span className="grid h-full w-full place-items-center p-2 text-center text-xs font-bold text-muted-foreground">
                      {item.title}
                    </span>
                  )}
                </div>

                <div className="mt-2 px-0.5">
                  <p className="truncate text-xs font-bold text-foreground">{item.title}</p>
                  {rating?.count ? (
                    <span className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Stars value={rating.average} size="sm" />
                      <span className="font-mono text-amber-300">{rating.average.toFixed(1)}</span>
                    </span>
                  ) : (
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {item.type === "series" ? "סדרה" : "סרט"}
                      {item.year ? ` · ${item.year}` : ""}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}