import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import UploadField from "@/components/admin/UploadField";
import EpisodeDialog from "@/components/admin/EpisodeDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/AuthContext";
import { formatDuration } from "@/lib/tv";

export const Route = createFileRoute("/_authed/admin/$titleId")({
  component: ManageTitlePage,
  head: () => ({ meta: [{ title: "CHIP TV — עונות ופרקים" }] }),
});

function ManageTitlePage() {
  const { titleId } = Route.useParams();
  const { user, isLoadingAuth } = useAuth();
  const isAdmin = user?.role === "admin";
  const [title, setTitle] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [dialog, setDialog] = useState({ open: false, season: null, episode: null, nextNumber: 1 });

  async function load() {
    const [titleRecord, seasonPage, episodePage] = await Promise.all([
      base44.entities.Title.get(titleId),
      base44.entities.Season.filter({ title_id: titleId }, { sort: "season_number", limit: 50 }),
      base44.entities.Episode.filter({ title_id: titleId }, { sort: "episode_number", limit: 500 }),
    ]);
    setTitle(titleRecord);
    setSeasons(seasonPage.items);
    setEpisodes(episodePage.items);
  }

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin, titleId]);

  async function addSeason() {
    const next = seasons.length ? Math.max(...seasons.map((s) => s.season_number || 0)) + 1 : 1;
    await base44.entities.Season.create({ title_id: titleId, season_number: next, name: `עונה ${next}` });
    load();
  }

  async function deleteSeason(season) {
    if (!window.confirm(`למחוק את ${season.name || `עונה ${season.season_number}`} ואת כל הפרקים שבה?`)) return;
    await base44.entities.Episode.deleteMany({ season_id: season.id });
    await base44.entities.Season.delete(season.id);
    load();
  }

  async function deleteEpisode(episode) {
    if (!window.confirm(`למחוק את פרק ${episode.episode_number}?`)) return;
    await base44.entities.Episode.delete(episode.id);
    load();
  }

  async function saveMovieVideo(uri) {
    await base44.entities.Title.update(titleId, { video_uri: uri });
    setTitle((prev) => ({ ...prev, video_uri: uri }));
  }

  if (isLoadingAuth) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-black text-foreground">אין הרשאה</h1>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/browse">חזרה לספרייה</Link>
        </Button>
      </div>
    );
  }

  if (!title) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8 sm:px-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <Button asChild variant="ghost" size="sm" className="mb-4 gap-2 text-muted-foreground hover:text-foreground">
        <Link to="/admin">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          חזרה לניהול
        </Link>
      </Button>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">{title.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {title.type === "series" ? `${seasons.length} עונות · ${episodes.length} פרקים` : "סרט"}
          </p>
        </div>
        <Button asChild variant="secondary" size="sm" className="gap-2">
          <Link to="/title/$titleId" params={{ titleId }}>
            <Play className="h-4 w-4" aria-hidden="true" />
            לעמוד התכנית
          </Link>
        </Button>
      </div>

      {title.type === "movie" ? (
        <div className="mt-6 rounded-2xl border border-white/10 bg-card p-5">
          <h2 className="mb-3 font-display text-lg font-bold text-foreground">קובץ הווידאו</h2>
          <UploadField
            label="הסרט עצמו"
            kind="video"
            value={title.video_uri}
            onChange={saveMovieVideo}
            hint="MP4 או MOV מהמחשב"
          />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-foreground">עונות ופרקים</h2>
            <Button size="sm" className="gap-1.5 font-bold" onClick={addSeason}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              עונה חדשה
            </Button>
          </div>

          {seasons.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/15 p-10 text-center text-sm text-muted-foreground">
              מתחילים בעונה הראשונה.
            </p>
          ) : (
            seasons.map((season) => {
              const seasonEpisodes = episodes.filter((episode) => episode.season_id === season.id);
              const nextNumber = seasonEpisodes.length
                ? Math.max(...seasonEpisodes.map((episode) => episode.episode_number || 0)) + 1
                : 1;
              return (
                <section key={season.id} className="overflow-hidden rounded-2xl border border-white/10 bg-card">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 p-4">
                    <h3 className="font-semibold text-foreground">{season.name || `עונה ${season.season_number}`}</h3>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="gap-1.5"
                        onClick={() => setDialog({ open: true, season, episode: null, nextNumber })}
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        פרק חדש
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="מחיקת עונה"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => deleteSeason(season)}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>

                  {seasonEpisodes.length === 0 ? (
                    <p className="p-6 text-center text-sm text-muted-foreground">אין פרקים בעונה הזו עדיין.</p>
                  ) : (
                    <ul className="divide-y divide-white/5">
                      {seasonEpisodes.map((episode) => (
                        <li key={episode.id} className="flex items-center gap-3 p-3">
                          <span className="w-6 shrink-0 text-center font-mono text-sm text-muted-foreground">
                            {episode.episode_number}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-foreground">{episode.name || "ללא שם"}</p>
                            <p className="text-xs text-muted-foreground">
                              {episode.video_uri ? "קובץ וידאו הועלה" : "חסר קובץ וידאו"}
                              {formatDuration(episode.duration_minutes) ? ` · ${formatDuration(episode.duration_minutes)}` : ""}
                            </p>
                          </div>
                          <Button asChild size="icon" variant="ghost" aria-label="צפייה">
                            <Link to="/watch/$titleId" params={{ titleId }} search={{ ep: episode.id }}>
                              <Play className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="עריכת פרק"
                            onClick={() => setDialog({ open: true, season, episode, nextNumber })}
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label="מחיקת פרק"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => deleteEpisode(episode)}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })
          )}
        </div>
      )}

      <EpisodeDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((prev) => ({ ...prev, open }))}
        titleId={titleId}
        season={dialog.season}
        episode={dialog.episode}
        nextNumber={dialog.nextNumber}
        onSaved={load}
      />
    </div>
  );
}