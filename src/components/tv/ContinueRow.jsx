import { useRef } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { formatDuration } from "@/lib/tv";

// שורת "המשך לצפייה": כרטיס רחב עם פס התקדמות, כמו בנטפליקס ובדיסני.
export default function ContinueRow({ items }) {
  const scroller = useRef(null);
  if (!items?.length) return null;

  const scroll = (delta) => scroller.current?.scrollBy({ left: delta, behavior: "smooth" });

  return (
    <section className="group/row relative">
      <div className="mb-3.5 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-4 w-1 rounded-full bg-gradient-to-b from-primary to-brand-violet" />
          <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">המשך לצפייה</h2>
        </div>
        <span className="text-xs text-muted-foreground">{items.length} תכניות</span>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-background to-transparent sm:w-10" />
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-background to-transparent sm:w-10" />

        <button
          type="button"
          onClick={() => scroll(-720)}
          aria-label="גלילה שמאלה"
          className="absolute right-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/70 text-foreground opacity-0 backdrop-blur transition hover:border-primary hover:bg-primary hover:text-primary-foreground group-hover/row:opacity-100 md:grid"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        <div ref={scroller} className="scrollbar-hide flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 sm:px-8">
          {items.map((item) => {
            const percent = item.duration_seconds
              ? Math.min(100, Math.round((item.position_seconds / item.duration_seconds) * 100))
              : 0;
            const remaining = item.duration_seconds
              ? formatDuration(Math.max(1, Math.round((item.duration_seconds - item.position_seconds) / 60)))
              : null;

            return (
              <Link
                key={`${item.titleItem.id}-${item.episode_id || ""}`}
                to="/watch/$titleId"
                params={{ titleId: item.titleItem.id }}
                search={item.episode_id ? { ep: item.episode_id } : {}}
                className="group w-[224px] shrink-0 sm:w-[268px]"
              >
                <div className="relative aspect-video overflow-hidden rounded-xl bg-surface-high ring-1 ring-white/10">
                  <SignedImage
                    uri={item.episode?.thumbnail_url || item.titleItem.backdrop_url || item.titleItem.poster_url}
                    alt={item.titleItem.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <div className="absolute inset-x-3 bottom-3">
                    <p className="truncate text-sm font-bold text-foreground">{item.titleItem.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-foreground/65">
                      {item.episode ? `פרק ${item.episode.episode_number}` : "סרט"}
                      {remaining ? ` · נשארו ${remaining}` : ""}
                    </p>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                    <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scroll(720)}
          aria-label="גלילה ימינה"
          className="absolute left-2 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/70 text-foreground opacity-0 backdrop-blur transition hover:border-primary hover:bg-primary hover:text-primary-foreground group-hover/row:opacity-100 md:grid"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}