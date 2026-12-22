import { Link } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { countdownLabel, formatDateTime } from "@/lib/tv";

// מה מגיע לספרייה: פרק, סרט או סדרה חדשים, עם תאריך ושעה.
export default function UpcomingBoard({ items }) {
  const entries = (items || [])
    .filter((item) => item.at)
    .sort((a, b) => new Date(a.at) - new Date(b.at))
    .slice(0, 10);

  if (!entries.length) return null;

  return (
    <section>
      <div className="mb-3.5 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-400/15 ring-1 ring-amber-400/30">
            <CalendarClock className="h-4 w-4 text-amber-300" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">מה מגיע</h2>
            <p className="text-[11px] text-muted-foreground">תאריך ושעה לכל פרק, סרט או סדרה חדשים</p>
          </div>
        </div>
        <span className="hidden text-xs text-muted-foreground sm:block">{entries.length} בקרוב</span>
      </div>

      <div className="scrollbar-hide flex gap-3 overflow-x-auto px-4 pb-2 sm:px-8">
        {entries.map((entry) => (
          <Link
            key={entry.key}
            to="/title/$titleId"
            params={{ titleId: entry.titleId }}
            className="group flex w-[268px] shrink-0 items-stretch gap-3 rounded-2xl border border-white/10 bg-gradient-to-bl from-white/[0.07] to-white/[0.01] p-2.5 transition hover:border-amber-400/40"
          >
            <div className="relative h-[78px] w-[56px] shrink-0 overflow-hidden rounded-lg bg-surface-high ring-1 ring-white/10">
              {entry.poster ? (
                <SignedImage uri={entry.poster} alt={entry.name} className="h-full w-full" />
              ) : (
                <span className="grid h-full w-full place-items-center p-1 text-center text-[10px] font-bold leading-tight text-muted-foreground">
                  {entry.name}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1 py-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-300 ring-1 ring-amber-400/25">
                  {formatDateTime(entry.at)}
                </span>
                {countdownLabel(entry.at) ? (
                  <span className="text-[10px] text-muted-foreground">{countdownLabel(entry.at)}</span>
                ) : null}
              </div>
              <p className="mt-1.5 truncate text-sm font-bold text-foreground transition group-hover:text-amber-300">
                {entry.name}
              </p>
              <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{entry.meta}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}