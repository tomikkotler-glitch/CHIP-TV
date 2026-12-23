import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Play, Radio } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { broadcastState } from "@/lib/tv";

function watchTarget(broadcast) {
  return {
    to: "/watch/$titleId",
    params: { titleId: broadcast.title_id },
    search: {
      ep: broadcast.episode_id || undefined,
      live: broadcast.id,
    },
  };
}

function scheduleParts(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { day: "", time: "" };
  return {
    day: date.toLocaleDateString("he-IL", { day: "numeric", month: "short" }),
    time: date.toLocaleTimeString("he-IL", { hour: "2-digit", minute: "2-digit" }),
  };
}

function episodeLine(broadcast) {
  if (broadcast.episode) {
    const season = broadcast.episode.season_number ? `×¢×•× ×” ${broadcast.episode.season_number} Â· ` : "";
    return `${season}×¤×¨×§ ${broadcast.episode.episode_number}`;
  }
  return broadcast.titleItem.type === "series" ? "×¡×“×¨×”" : "×¡×¨×˜";
}

// ×œ×•×— ×”×©×™×“×•×¨×™× ×”×ž×©×•×ª×£: ×©×™×“×•×¨ ×©× ×§×‘×¢ ×œ×• ×ž×•×¢×“ ×•×ž×•×¦×’ ×œ×›×œ ×”×ž×©×ª×ž×©×™× ×‘××•×ª×• ×”×–×ž×Ÿ.
export default function BroadcastBoard({ broadcasts }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const rows = (broadcasts || []).filter((item) => item?.titleItem);
  const live = (Array.isArray(rows) ? rows : []).find((item) => broadcastState(item, now) === "live");
  const upcoming = rows
    .filter((item) => broadcastState(item, now) === "upcoming")
    .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at));

  if (!live && upcoming.length === 0) return null;

  return (
    <section>
      <div className="mb-3.5 flex items-end justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 ring-1 ring-primary/30">
            <Radio className="h-4 w-4 text-primary" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">×œ×•×— ×©×™×“×•×¨×™×</h2>
            <p className="text-[11px] text-muted-foreground">×©×™×“×•×¨ ×ž×©×•×ª×£ ×œ×›×•×œ×, ×‘××•×ª×• ×”×–×ž×Ÿ</p>
          </div>
        </div>
        {upcoming.length > 0 ? (
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold text-foreground/70">
            {upcoming.length} ×©×™×“×•×¨×™× ×‘×§×¨×•×‘
          </span>
        ) : null}
      </div>

      {live ? (
        <div className="px-4 sm:px-8">
          <Link
            {...watchTarget(live)}
            className="group relative flex min-h-[200px] overflow-hidden rounded-3xl border border-primary/40 ring-1 ring-primary/20"
          >
            <div className="absolute inset-0">
              {live.titleItem.backdrop_url || live.titleItem.poster_url ? (
                <SignedImage
                  uri={live.titleItem.backdrop_url || live.titleItem.poster_url}
                  alt={live.titleItem.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-primary/25 via-background to-background" />
              )}
              <div className="absolute inset-0 bg-gradient-to-l from-background/95 via-background/70 to-background/20" />
            </div>

            <div className="relative flex flex-1 flex-col justify-end gap-2 p-6 sm:max-w-xl sm:justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-destructive px-3 py-1 text-[11px] font-black text-destructive-foreground">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                ×ž×©×•×“×¨ ×¢×›×©×™×•
              </span>

              <h3 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                {live.titleItem.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {episodeLine(live)}
                {live.note ? ` Â· ${live.note}` : ""}
              </p>

              <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition group-hover:bg-primary/90">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                ×”×¦×˜×¨×¤×•×ª ×œ×©×™×“×•×¨
              </span>
            </div>
          </Link>
        </div>
      ) : null}

      {upcoming.length > 0 ? (
        <div className="mt-3 grid gap-3 px-4 sm:px-8 lg:grid-cols-2">
          {upcoming.map((item) => {
            const { day, time } = scheduleParts(item.starts_at);
            return (
              <Link
                key={item.id}
                to="/title/$titleId"
                params={{ titleId: item.title_id }}
                className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-l from-white/[0.07] via-white/[0.03] to-transparent p-3 transition hover:border-primary/40 hover:bg-white/[0.08]"
              >
                <div className="grid w-[74px] shrink-0 place-items-center gap-1 rounded-xl bg-primary/15 py-2 ring-1 ring-primary/25">
                  <span className="text-[11px] font-bold text-primary">{day}</span>
                  <span className="font-display text-lg font-black leading-none text-foreground">{time}</span>
                </div>

                <div className="relative h-[96px] w-16 shrink-0 overflow-hidden rounded-lg bg-surface-high ring-1 ring-white/10">
                  {item.titleItem.poster_url ? (
                    <SignedImage uri={item.titleItem.poster_url} alt={item.titleItem.title} className="h-full w-full" />
                  ) : (
                    <span className="grid h-full w-full place-items-center p-1 text-center text-[10px] font-bold text-muted-foreground">
                      {item.titleItem.title}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-bold text-foreground">{item.titleItem.title}</p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">{episodeLine(item)}</p>
                  {item.note ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.note}</p> : null}

                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {item.titleItem.maturity_rating ? (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-foreground/70">
                        {item.titleItem.maturity_rating}
                      </span>
                    ) : null}
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary">
                      ×‘×§×¨×•×‘
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
