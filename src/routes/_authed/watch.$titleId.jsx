import { useCallback, useEffect, useRef, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Loader2, SkipForward, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SimilarTitles from "@/components/tv/SimilarTitles";
import { formatDateTime, getPlayableUrl, isUpcoming } from "@/lib/tv";
import { formatPosition, loadProgress, saveProgress } from "@/lib/progress";
import { useProfile } from "@/lib/ProfileContext";

export const Route = createFileRoute("/_authed/watch/$titleId")({
  validateSearch: (search) => ({
    ep: typeof search.ep === "string" && search.ep ? search.ep : undefined,
    live: typeof search.live === "string" && search.live ? search.live : undefined,
  }),
  component: WatchPage,
  head: () => ({ meta: [{ title: "CHIP TV — נגן" }] }),
});

function WatchPage() {
  const { titleId } = Route.useParams();
  const { ep, live } = Route.useSearch();
  const { activeProfileId } = useProfile();
  const videoRef = useRef(null);
  const resumeRef = useRef(0);
  const nearEndRef = useRef(false);
  const lastRef = useRef({ position: 0, duration: 0 });
  const [title, setTitle] = useState(null);
  const [nextEp, setNextEp] = useState(null);
  const [nearEnd, setNearEnd] = useState(false);
  const [src, setSrc] = useState(null);
  const [label, setLabel] = useState("");
  const [message, setMessage] = useState("");
  const [offset, setOffset] = useState(0);
  const [liveStart, setLiveStart] = useState(null);
  const [resumedFrom, setResumedFrom] = useState(0);

  useEffect(() => {
    let alive = true;
    setSrc(null);
    setMessage("");
    setOffset(0);
    setLiveStart(null);
    setResumedFrom(0);
    setNextEp(null);
    setNearEnd(false);
    nearEndRef.current = false;
    resumeRef.current = 0;
    lastRef.current = { position: 0, duration: 0 };

    (async () => {
      const titleRecord = await base44.entities.Title.get(titleId);
      if (!alive) return;
      setTitle(titleRecord);

      let uri = titleRecord.video_uri;
      let name = titleRecord.title;
      let episode = null;
      let upcoming = null;

      if (ep) {
        const page = await base44.entities.Episode.filter(
          { title_id: titleId },
          { sort: "episode_number", limit: 500 }
        );
        const ordered = [...page.items].sort(
          (a, b) =>
            (a.season_number || 1) - (b.season_number || 1) ||
            (a.episode_number || 0) - (b.episode_number || 0)
        );
        episode = ordered.find((item) => item.id === ep) || (await base44.entities.Episode.get(ep));
        const index = ordered.findIndex((item) => item.id === ep);
        const candidate = index >= 0 ? ordered[index + 1] : null;
        upcoming = candidate && !isUpcoming(candidate.release_at) ? candidate : null;
        if (alive) setNextEp(upcoming);
        uri = episode.video_uri;
        name = `${titleRecord.title} · פרק ${episode.episode_number}${episode.name ? ` · ${episode.name}` : ""}`;
      }
      if (!alive) return;
      setLabel(name);

      // פרק שטרם יצא לא ניתן לצפייה.
      if (episode && isUpcoming(episode.release_at)) {
        setMessage(`הפרק הזה יוצא ב־${formatDateTime(episode.release_at)}`);
        return;
      }

      if (!uri) {
        setMessage("עוד לא הועלה קובץ וידאו לתכנית הזו.");
        return;
      }

      // מבקשים את הקישור לנגן מיד, ובמקביל את נתוני השידור או מקום העצירה.
      const playablePromise = getPlayableUrl(uri);

      if (live) {
        const broadcast = await base44.entities.Broadcast.get(live).catch(() => null);
        const start = broadcast ? new Date(broadcast.starts_at).getTime() : NaN;
        if (alive && !Number.isNaN(start)) {
          setLiveStart(start);
          setOffset(Math.max(0, (Date.now() - start) / 1000));
        }
      } else {
        const records = await loadProgress(titleId, activeProfileId).catch(() => []);
        const record = records.find((item) => (item.episode_id || "") === (ep || ""));
        if (record && !record.completed && record.position_seconds > 20) {
          resumeRef.current = record.position_seconds;
          if (alive) setResumedFrom(record.position_seconds);
        }
      }

      const playable = await playablePromise;
      if (alive) setSrc(playable);
    })();

    return () => {
      alive = false;
    };
  }, [titleId, ep, live, activeProfileId]);

  // שמירת מקום העצירה - גם אם התכנית לא סומנה לרשימה.
  const persist = useCallback(
    (completed) => {
      if (live) return;
      const { position, duration } = lastRef.current;
      if (!position || position < 5) return;
      saveProgress({
        titleId,
        episodeId: ep,
        profileId: activeProfileId,
        position,
        duration,
        completed,
      }).catch(() => {});
    },
    [titleId, ep, live, activeProfileId]
  );

  useEffect(() => {
    if (live) return;
    const timer = setInterval(() => persist(false), 15000);
    return () => {
      clearInterval(timer);
      persist(false);
    };
  }, [persist, live]);

  // בשידור משותף אי אפשר לדלג קדימה: כל ניסיון כזה מחזיר לרגע השידור הנוכחי.
  const clampToLive = (player) => {
    if (!liveStart) return;
    const allowed = (Date.now() - liveStart) / 1000;
    if (player.currentTime > allowed + 1) player.currentTime = Math.max(0, allowed);
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-black">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
        <Button asChild variant="ghost" size="sm" className="gap-2 text-foreground/80 hover:bg-white/10 hover:text-foreground">
          <Link to="/title/$titleId" params={{ titleId }}>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            חזרה לתכנית
          </Link>
        </Button>
        <p className="truncate text-sm font-semibold text-foreground/80">{label}</p>
        {live ? (
          <span className="ms-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-destructive px-2.5 py-1 text-[11px] font-black text-destructive-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
            שידור משותף
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 items-center justify-center px-2 pb-6 sm:px-6">
        {message ? (
          <p className="rounded-xl border border-dashed border-white/15 px-6 py-10 text-center text-sm text-muted-foreground">
            {message}
          </p>
        ) : src ? (
          <div className="w-full max-w-6xl">
            <video
              ref={videoRef}
              key={src}
              src={src}
              controls
              autoPlay
              playsInline
              preload="auto"
              onLoadedMetadata={(event) => {
                const player = event.currentTarget;
                const target = live ? offset : resumeRef.current;
                if (target > 0 && Math.abs(player.currentTime - target) > 2) player.currentTime = target;
              }}
              onSeeking={(event) => clampToLive(event.currentTarget)}
              onTimeUpdate={(event) => {
                const player = event.currentTarget;
                lastRef.current = { position: player.currentTime, duration: player.duration || 0 };
                const duration = player.duration || 0;
                if (!nearEndRef.current && !liveStart && duration > 0 && duration - player.currentTime <= 35) {
                  nearEndRef.current = true;
                  setNearEnd(true);
                }
                if (!liveStart) return;
                const allowed = (Date.now() - liveStart) / 1000;
                if (player.currentTime > allowed + 2) clampToLive(player);
              }}
              onPause={() => persist(false)}
              onEnded={() => {
                persist(true);
                setNearEnd(true);
              }}
              className="max-h-[80vh] w-full rounded-xl bg-black ring-1 ring-white/10"
            />

            {nextEp && nearEnd ? (
              <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-white/15 bg-white/[0.05] p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-primary">הפרק הבא</p>
                  <p className="truncate text-sm font-bold text-foreground">
                    פרק {nextEp.episode_number}
                    {nextEp.name ? ` · ${nextEp.name}` : ""}
                  </p>
                </div>
                <Button asChild className="gap-2 rounded-full font-bold">
                  <Link to="/watch/$titleId" params={{ titleId }} search={{ ep: nextEp.id }}>
                    <SkipForward className="h-4 w-4" aria-hidden="true" />
                    נגן את הפרק הבא
                  </Link>
                </Button>
                <button
                  type="button"
                  onClick={() => setNearEnd(false)}
                  aria-label="סגירה"
                  className="grid h-8 w-8 place-items-center rounded-full text-foreground/50 transition hover:bg-white/10 hover:text-foreground"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {live ? (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                שידור משותף: כולם צופים באותו רגע, ואין אפשרות לדלג קדימה.
              </p>
            ) : resumedFrom > 0 ? (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                ממשיכים מהמקום שעצרתם · {formatPosition(resumedFrom)}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            טוען את הסרטון…
          </div>
        )}
      </div>

      {title ? (
        <div className="mt-6 pb-12">
          <SimilarTitles current={title} />
        </div>
      ) : null}
    </div>
  );
}