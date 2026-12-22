import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Flame, Play } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/tv/SignedImage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration, ratingSummary } from "@/lib/tv";
import { formatPosition, loadProgress, progressMap, RESUME_MIN_SECONDS, setWatched } from "@/lib/progress";
import { useProfile } from "@/lib/ProfileContext";
import { Stars } from "@/components/tv/StarRating";
import ReviewsSection from "@/components/tv/ReviewsSection";
import TrailerDialog from "@/components/tv/TrailerDialog";
import WatchlistButton from "@/components/tv/WatchlistButton";
import ShareButton from "@/components/tv/ShareButton";
import EpisodeList from "@/components/tv/EpisodeList";
import SimilarTitles from "@/components/tv/SimilarTitles";

export const Route = createFileRoute("/_authed/title/$titleId")({
  component: TitlePage,
  head: () => ({ meta: [{ title: "CHIP TV — תכנית" }] }),
});

function TitlePage() {
  const { titleId } = Route.useParams();
  const { activeProfileId } = useProfile();
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [progress, setProgress] = useState([]);
  const [pendingId, setPendingId] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const title = await base44.entities.Title.get(titleId);
      const isSeries = title.type === "series";
      const [seasonPage, episodePage, reviewPage, progressRecords] = await Promise.all([
        isSeries
          ? base44.entities.Season.filter({ title_id: titleId }, { sort: "season_number", limit: 50 })
          : Promise.resolve({ items: [] }),
        isSeries
          ? base44.entities.Episode.filter({ title_id: titleId }, { sort: "episode_number", limit: 500 })
          : Promise.resolve({ items: [] }),
        base44.entities.Review.filter({ title_id: titleId }, { sort: "-created_date", limit: 100 }),
        loadProgress(titleId, activeProfileId).catch(() => []),
      ]);
      if (!alive) return;
      setReviews(reviewPage.items);
      setProgress(progressRecords);
      setData({ title, seasons: seasonPage.items, episodes: episodePage.items });
    })();
    return () => {
      alive = false;
    };
  }, [titleId, activeProfileId]);

  if (!data) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-8 sm:px-8">
        <Skeleton className="h-[42vh] w-full rounded-3xl" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const { title, seasons, episodes } = data;
  const summary = ratingSummary(reviews);
  const isSeries = title.type === "series";
  const firstEpisode = episodes[0];

  // מקום העצירה האחרון בפרופיל הנוכחי - ממשיכים בדיוק משם.
  const resume =
    [...progress]
      .filter((record) => !record.completed && record.position_seconds > RESUME_MIN_SECONDS)
      .sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date))[0] || null;
  const resumeEpisode = resume?.episode_id ? episodes.find((item) => item.id === resume.episode_id) : null;

  const playTarget = resume
    ? { to: "/watch/$titleId", params: { titleId: title.id }, search: resume.episode_id ? { ep: resume.episode_id } : {} }
    : isSeries
      ? { to: "/watch/$titleId", params: { titleId: title.id }, search: firstEpisode ? { ep: firstEpisode.id } : {} }
      : { to: "/watch/$titleId", params: { titleId: title.id }, search: {} };

  const playLabel = resume
    ? resumeEpisode
      ? `המשך לצפייה · פרק ${resumeEpisode.episode_number}`
      : `המשך לצפייה · ${formatPosition(resume.position_seconds)}`
    : isSeries
      ? firstEpisode
        ? "נגן פרק ראשון"
        : "אין פרקים עדיין"
      : "נגן";

  const watchedByEpisode = progressMap(progress);

  const toggleWatched = async (episode, watched) => {
    setPendingId(episode.id);
    try {
      await setWatched({
        titleId: title.id,
        episodeId: episode.id,
        profileId: activeProfileId,
        watched,
        duration: (episode.duration_minutes || 0) * 60,
      });
      setProgress(await loadProgress(title.id, activeProfileId));
    } finally {
      setPendingId(null);
    }
  };

  const meta = [
    isSeries ? "סדרה" : "סרט",
    title.year ? String(title.year) : null,
    !isSeries ? formatDuration(title.duration_minutes) : null,
    isSeries ? `${seasons.length} עונות · ${episodes.length} פרקים` : null,
  ].filter(Boolean);

  return (
    <div className="pb-24">
      <div className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10">
          {title.backdrop_url ? (
            <SignedImage uri={title.backdrop_url} className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-brand-violet/20 via-background to-background" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/30" />
          <div className="absolute inset-0 bg-gradient-to-l from-background/90 via-background/30 to-transparent" />
        </div>

        <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-8">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="gap-2 rounded-full border border-white/10 bg-black/30 text-foreground/80 backdrop-blur hover:bg-black/60 hover:text-foreground"
          >
            <Link to="/browse">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              חזרה לספרייה
            </Link>
          </Button>
        </div>

        <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-4 pb-14 pt-14 sm:flex-row sm:items-end sm:px-8 sm:pt-24">
          <div className="w-36 shrink-0 overflow-hidden rounded-2xl shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] ring-1 ring-white/15 sm:w-52">
            {title.poster_url ? (
              <SignedImage uri={title.poster_url} alt={title.title} className="aspect-[2/3] w-full" />
            ) : (
              <div className="flex aspect-[2/3] w-full items-center justify-center bg-surface p-3 text-center font-display text-sm font-bold text-muted-foreground">
                {title.title}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 pb-1">
            <p className="eyebrow">{isSeries ? "סדרה" : "סרט"}</p>

            <h1 className="mt-2.5 font-display text-[clamp(2rem,4.4vw,3.6rem)] font-black leading-[1.03] tracking-[-0.035em] text-foreground">
              {title.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {title.trending ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-l from-amber-400 to-orange-500 px-2.5 py-1 text-[11px] font-black text-black">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                  טרנדי
                </span>
              ) : null}
              {summary.count > 0 ? (
                <span className="inline-flex items-center gap-1.5">
                  <Stars value={summary.average} size="sm" />
                  <span className="text-sm font-bold text-amber-300">{summary.average.toFixed(1)}</span>
                  <span className="text-xs text-muted-foreground">({summary.count} ביקורות)</span>
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-medium text-foreground/70">
              {meta.map((value) => (
                <span key={value} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  {value}
                </span>
              ))}
              {title.maturity_rating ? (
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[11px] text-foreground/80">
                  {title.maturity_rating}
                </span>
              ) : null}
            </div>

            {(title.genres || []).length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {title.genres.map((genre) => (
                  <span key={genre} className="text-xs text-muted-foreground">
                    {genre}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 gap-2 rounded-full px-7 text-base font-bold ring-glow">
                <Link {...playTarget}>
                  <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                  {playLabel}
                </Link>
              </Button>

              {title.trailer_url ? <TrailerDialog trailerUri={title.trailer_url} title={title.title} /> : null}

              <WatchlistButton titleId={title.id} />

              <ShareButton titleId={title.id} title={title.title} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
        {title.description ? (
          <p className="max-w-3xl border-s-2 border-primary/40 ps-5 text-sm leading-relaxed text-foreground/75 sm:text-base">
            {title.description}
          </p>
        ) : null}

        {isSeries ? (
          <EpisodeList
            title={title}
            seasons={seasons}
            episodes={episodes}
            progressMap={watchedByEpisode}
            onToggleWatched={toggleWatched}
            pendingId={pendingId}
          />
        ) : null}

        <ReviewsSection titleId={title.id} reviews={reviews} onChange={setReviews} />
      </div>

      <div className="mt-16">
        <SimilarTitles current={title} />
      </div>
    </div>
  );
}