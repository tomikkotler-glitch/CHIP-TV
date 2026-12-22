import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Info, Play, Star } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import TrailerDialog from "@/components/tv/TrailerDialog";
import WatchlistButton from "@/components/tv/WatchlistButton";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/tv";
import { cn } from "@/lib/utils";

const CHIP_TONES = [
  "bg-orange-500/20 text-orange-200 ring-orange-400/40",
  "bg-violet-500/20 text-violet-200 ring-violet-400/40",
  "bg-sky-500/20 text-sky-200 ring-sky-400/40",
  "bg-pink-500/20 text-pink-200 ring-pink-400/40",
  "bg-emerald-500/20 text-emerald-200 ring-emerald-400/40",
];

// הירו גדול וצבעוני עם מספר תכניות מומלצות ונקודות מעבר.
export default function Hero({ items, item, ratings }) {
  const list = (items?.length ? items : item ? [item] : []).slice(0, 5);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index > list.length - 1) setIndex(0);
  }, [index, list.length]);

  // התכנית המוצגת מתחלפת מעצמה כל כמה שניות.
  useEffect(() => {
    if (list.length < 2) return undefined;
    const timer = setInterval(() => setIndex((value) => (value + 1) % list.length), 7000);
    return () => clearInterval(timer);
  }, [index, list.length]);

  if (!list.length) return null;

  const current = list[Math.min(index, list.length - 1)];
  const rating = ratings?.[current.id];
  const isSeries = current.type === "series";

  const meta = [
    isSeries ? "סדרה" : "סרט",
    !isSeries ? formatDuration(current.duration_minutes) : null,
  ].filter(Boolean);

  return (
    <section className="relative isolate flex min-h-[84vh] w-full items-center overflow-hidden">
      <div className="absolute inset-0 -z-20">
        {current.backdrop_url ? (
          <SignedImage uri={current.backdrop_url} alt={current.title} className="h-full w-full object-cover" />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-violet-700 via-background to-background" />
        )}
      </div>
      <div className="hero-glow absolute inset-0 -z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-background/55 to-background/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-background/95 via-background/45 to-transparent" />

      <div className="mx-auto w-full max-w-[1440px] px-4 pb-10 pt-28 sm:px-8">
        <div className="flex items-end gap-8">
          <div key={current.id} className="min-w-0 flex-1 animate-fade-up">
            <div className="flex flex-wrap items-center gap-2">
              {(current.genres || []).slice(0, 3).map((genre, chipIndex) => (
                <span
                  key={genre}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-bold ring-1",
                    CHIP_TONES[chipIndex % CHIP_TONES.length]
                  )}
                >
                  {genre}
                </span>
              ))}
              {current.year ? (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-foreground/80 ring-1 ring-white/15">
                  {current.year}
                </span>
              ) : null}
              {current.maturity_rating ? (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-foreground/80 ring-1 ring-white/15">
                  {current.maturity_rating}
                </span>
              ) : null}
              {rating?.count ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-bold text-amber-200 ring-1 ring-amber-400/30">
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                  {rating.average.toFixed(1)}/5
                </span>
              ) : null}
            </div>

            <h1 className="mt-4 font-display text-[clamp(2.2rem,5vw,4.2rem)] font-black leading-[1.02] tracking-[-0.035em] text-foreground text-glow">
              {current.title}
            </h1>

            {meta.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-foreground/70">
                {meta.map((value) => (
                  <span key={value} className="flex items-center gap-3">
                    {value}
                    <span className="h-1 w-1 rounded-full bg-white/25" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ) : null}

            {current.description ? (
              <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-base">
                {current.description}
              </p>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="h-12 gap-2 rounded-full bg-gradient-to-l from-primary to-brand-violet px-7 text-base font-bold text-white shadow-[0_18px_40px_-18px_hsl(var(--brand-violet)/0.9)] hover:opacity-95"
              >
                <Link to="/watch/$titleId" params={{ titleId: current.id }}>
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  נגן עכשיו
                </Link>
              </Button>

              {current.trailer_url ? <TrailerDialog trailerUri={current.trailer_url} title={current.title} /> : null}

              <Button
                asChild
                size="lg"
                variant="ghost"
                className="h-12 gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-base font-semibold text-foreground backdrop-blur hover:bg-white/15"
              >
                <Link to="/title/$titleId" params={{ titleId: current.id }}>
                  <Info className="h-5 w-5" aria-hidden="true" />
                  פרטים
                </Link>
              </Button>

              <WatchlistButton titleId={current.id} />
            </div>
          </div>

          <div className="hidden w-40 shrink-0 lg:block xl:w-48">
            <div
              key={current.id}
              className="animate-fade-up overflow-hidden rounded-2xl shadow-[0_30px_70px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/25"
            >
              {current.poster_url ? (
                <SignedImage uri={current.poster_url} alt={current.title} className="aspect-[2/3] w-full" />
              ) : null}
            </div>
          </div>
        </div>

        {list.length > 1 ? (
          <div className="mt-9 flex items-center justify-center gap-2">
            {list.map((entry, dotIndex) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setIndex(dotIndex)}
                aria-label={`הצגת ${entry.title}`}
                aria-current={dotIndex === index}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  dotIndex === index ? "w-8 bg-primary" : "w-1.5 bg-white/25 hover:bg-white/50"
                )}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}