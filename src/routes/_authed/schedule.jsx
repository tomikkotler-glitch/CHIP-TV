import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import BroadcastBoard from "@/components/tv/BroadcastBoard";
import { Skeleton } from "@/components/ui/skeleton";
import { broadcastState, formatDateTime } from "@/lib/tv";

export const Route = createFileRoute("/_authed/schedule")({
  component: SchedulePage,
  head: () => ({ meta: [{ title: "CHIP TV — לוח שידורים" }] }),
});

function SchedulePage() {
  const [broadcasts, setBroadcasts] = useState(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      base44.entities.Broadcast.list("-starts_at", 100),
      base44.entities.Title.filter({}, { sort: "-created_date", limit: 200 }),
      base44.entities.Episode.filter({}, { sort: "episode_number", limit: 500 }),
    ]).then(([broadcastList, titlePage, episodePage]) => {
      if (!alive) return;
      const titles = new Map(titlePage.items.map((item) => [item.id, item]));
      const episodes = new Map(episodePage.items.map((item) => [item.id, item]));
      setBroadcasts(
        broadcastList
          .map((broadcast) => {
            const titleItem = titles.get(broadcast.title_id);
            const episode = broadcast.episode_id ? episodes.get(broadcast.episode_id) : null;
            return {
              ...broadcast,
              titleItem,
              episode,
              duration_minutes: episode?.duration_minutes || titleItem?.duration_minutes,
            };
          })
          .filter((broadcast) => broadcast.titleItem)
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const past = (broadcasts || [])
    .filter((item) => broadcastState(item) === "ended")
    .sort((a, b) => new Date(b.starts_at) - new Date(a.starts_at))
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-[1440px] pb-24 pt-10">
      <div className="mb-6 px-4 sm:px-8">
        <p className="eyebrow">לוח שידורים</p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">מה משודר ומתי</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          כל השידורים מתחילים בשעה שנקבעה, וכל המשפחה צופה בהם ביחד.
        </p>
      </div>

      {broadcasts === null ? (
        <div className="space-y-3 px-4 sm:px-8">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          <BroadcastBoard broadcasts={broadcasts} />

          {broadcasts.filter((item) => broadcastState(item) !== "ended").length === 0 ? (
            <div className="mx-4 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center sm:mx-8">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/30">
                <CalendarClock className="h-6 w-6 text-primary" aria-hidden="true" />
              </span>
              <p className="font-display text-lg font-bold text-foreground">אין שידורים מתוכננים</p>
              <p className="max-w-sm text-sm text-muted-foreground">
                האדמין קובע את השידורים הבאים מדף הניהול.
              </p>
            </div>
          ) : null}

          {past.length > 0 ? (
            <div className="mt-10 px-4 sm:px-8">
              <h2 className="font-display text-lg font-bold tracking-tight text-foreground">שידורים שהסתיימו</h2>
              <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10">
                {past.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <span className="truncate font-semibold text-foreground/80">{item.titleItem.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(item.starts_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}