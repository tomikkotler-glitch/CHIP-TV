import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, CheckCircle2, Loader2, Lock, Play } from "lucide-react";
import SignedImage from "@/components/tv/SignedImage";
import { cn } from "@/lib/utils";
import { episodeLabel, formatDateTime, formatDuration, isUpcoming } from "@/lib/tv";

// רשימת הפרקים של הסדרה: בחירת עונה, סימון פרקים כנצפו,
// ופרקים שטרם יצאו נעולים עד תאריך היציאה.
export default function EpisodeList({ title, seasons, episodes, progressMap, onToggleWatched, pendingId }) {
  const [activeSeason, setActiveSeason] = useState(seasons[0]?.id ?? null);

  useEffect(() => {
    setActiveSeason(seasons[0]?.id ?? null);
  }, [seasons]);

  const seasonEpisodes = episodes.filter((episode) => episode.season_id === activeSeason);

  return (
    <div className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">פרקים</h2>
        <span className="text-xs text-muted-foreground">{episodes.length} פרקים</span>
      </div>

      {seasons.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-muted-foreground">
          עוד לא נוספו עונות לסדרה הזו.
        </p>
      ) : (
        <>
          <div className="scrollbar-hide mt-5 flex gap-2 overflow-x-auto pb-1">
            {seasons.map((season) => (
              <button
                key={season.id}
                type="button"
                onClick={() => setActiveSeason(season.id)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition",
                  activeSeason === season.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-white/10 bg-white/5 text-foreground/65 hover:border-white/25 hover:text-foreground"
                )}
              >
                {season.name || `עונה ${season.season_number}`}
              </button>
            ))}
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-surface">
            {seasonEpisodes.length === 0 ? (
              <p className="p-8 text-center text-sm text-muted-foreground">אין פרקים בעונה הזו.</p>
            ) : (
              seasonEpisodes.map((episode, index) => {
                const record = progressMap?.get(episode.id);
                const watched = Boolean(record?.completed);
                const locked = isUpcoming(episode.release_at);
                const percent =
                  record && !watched && record.duration_seconds
                    ? Math.min(100, Math.round((record.position_seconds / record.duration_seconds) * 100))
                    : 0;

                return (
                  <div
                    key={episode.id}
                    className={cn(
                      "flex items-center gap-3 p-3.5 transition",
                      index > 0 && "border-t border-white/5",
                      watched ? "bg-white/[0.02]" : "hover:bg-white/[0.06]"
                    )}
                  >
                    {locked ? (
                      <div className="flex min-w-0 flex-1 items-center gap-4 opacity-70">
                        <span className="w-6 shrink-0 text-center font-mono text-sm text-muted-foreground">
                          {String(episode.episode_number).padStart(2, "0")}
                        </span>
                        <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-surface-high ring-1 ring-white/10 sm:w-44">
                          {episode.thumbnail_url ? (
                            <SignedImage uri={episode.thumbnail_url} className="h-full w-full object-cover" />
                          ) : null}
                          <span className="absolute inset-0 grid place-items-center bg-black/60">
                            <Lock className="h-5 w-5 text-foreground/80" aria-hidden="true" />
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-foreground">{episodeLabel(episode)}</p>
                          <p className="mt-1 text-xs font-semibold text-primary">
                            יוצא ב־{formatDateTime(episode.release_at)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <Link
                        to="/watch/$titleId"
                        params={{ titleId: title.id }}
                        search={{ ep: episode.id }}
                        className="group flex min-w-0 flex-1 items-center gap-4"
                      >
                        <span className="w-6 shrink-0 text-center font-mono text-sm text-muted-foreground transition group-hover:text-primary">
                          {String(episode.episode_number).padStart(2, "0")}
                        </span>

                        <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-surface-high ring-1 ring-white/10 sm:w-44">
                          {episode.thumbnail_url ? (
                            <SignedImage uri={episode.thumbnail_url} className="h-full w-full object-cover" />
                          ) : (
                            <div className="grid h-full w-full place-items-center">
                              <Play className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                            </div>
                          )}
                          <span className="absolute inset-0 grid place-items-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground">
                              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                            </span>
                          </span>
                          {percent > 0 ? (
                            <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                              <span className="block h-full bg-primary" style={{ width: `${percent}%` }} />
                            </span>
                          ) : null}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-foreground">{episodeLabel(episode)}</p>
                          {episode.description ? (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {episode.description}
                            </p>
                          ) : null}
                          {watched ? (
                            <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              נצפה
                            </p>
                          ) : null}
                        </div>

                        {formatDuration(episode.duration_minutes) ? (
                          <span className="hidden shrink-0 font-mono text-xs text-muted-foreground sm:block">
                            {formatDuration(episode.duration_minutes)}
                          </span>
                        ) : null}
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => onToggleWatched?.(episode, !watched)}
                      disabled={pendingId === episode.id}
                      aria-label={watched ? "ביטול סימון כנצפה" : "סימון כנצפה"}
                      title={watched ? "ביטול סימון כנצפה" : "סימון כנצפה"}
                      className={cn(
                        "grid h-9 w-9 shrink-0 place-items-center rounded-full border transition",
                        watched
                          ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-400"
                          : "border-white/15 text-foreground/45 hover:border-white/35 hover:text-foreground"
                      )}
                    >
                      {pendingId === episode.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}