import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import TitleCard from "@/components/tv/TitleCard";

export default function Row({ title, items, hint, ratings }) {
  const scroller = useRef(null);
  if (!items?.length) return null;

  const scroll = (delta) => scroller.current?.scrollBy({ left: delta, behavior: "smooth" });

  return (
    <section className="group/row relative">
      <div className="mb-3.5 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="h-4 w-1 rounded-full bg-gradient-to-b from-primary to-brand-violet" />
          <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">{title}</h2>
        </div>
        {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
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

        <div
          ref={scroller}
          className="scrollbar-hide flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:gap-4 sm:px-8"
        >
          {items.map((item) => (
            <TitleCard key={item.id} item={item} rating={ratings?.[item.id]} />
          ))}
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