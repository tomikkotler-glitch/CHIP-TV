import { useEffect, useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { UploadCloud } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Hero from "@/components/tv/Hero";
import Row from "@/components/tv/Row";
import BroadcastBoard from "@/components/tv/BroadcastBoard";
import UpcomingBoard from "@/components/tv/UpcomingBoard";
import TopTenRow from "@/components/tv/TopTenRow";
import ContinueRow from "@/components/tv/ContinueRow";
import RequestTitleDialog from "@/components/tv/RequestTitleDialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/AuthContext";
import { ratingSummary } from "@/lib/tv";
import { loadProfileProgress } from "@/lib/progress";
import { useProfile } from "@/lib/ProfileContext";
import { useWatchlist } from "@/lib/WatchlistContext";

export const Route = createFileRoute("/_authed/browse")({
  component: BrowsePage,
  head: () => ({ meta: [{ title: "CHIP TV — הספרייה" }] }),
});

function BrowsePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [titles, setTitles] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [progress, setProgress] = useState([]);
  const { ids: watchlistIds } = useWatchlist();
  const { activeProfileId } = useProfile();

  // ההמשך צפייה נטען לפי הפרופיל הפעיל, ומתעדכן כשמחליפים פרופיל.
  useEffect(() => {
    let alive = true;
    loadProfileProgress(activeProfileId)
      .then((records) => {
        if (alive) setProgress(records);
      })
      .catch(() => {
        if (alive) setProgress([]);
      });
    return () => {
      alive = false;
    };
  }, [activeProfileId]);

  useEffect(() => {
    let alive = true;
    Promise.all([
      base44.entities.Title.filter({}, { sort: "-created_date", limit: 200 }),
      base44.entities.Review.list("-created_date", 500),
      base44.entities.Broadcast.list("-starts_at", 50),
      base44.entities.Category.list("sort_order", 100),
      base44.entities.Episode.filter({}, { sort: "-created_date", limit: 500 }),
    ]).then(([titlePage, reviewList, broadcastList, categoryList, episodePage]) => {
      if (!alive) return;
      setTitles(titlePage.items);
      setReviews(reviewList);
      setBroadcasts(broadcastList);
      setCategories(categoryList);
      setEpisodes(episodePage.items);
    });
    return () => {
      alive = false;
    };
  }, []);

  const titlesById = useMemo(() => {
    const map = new Map();
    (titles || []).forEach((item) => map.set(item.id, item));
    return map;
  }, [titles]);

  const episodesById = useMemo(() => {
    const map = new Map();
    (episodes || []).forEach((item) => map.set(item.id, item));
    return map;
  }, [episodes]);

  // דירוג ממוצע לכל תכנית, מתוך הביקורות.
  const ratings = useMemo(() => {
    const byTitle = new Map();
    (reviews || []).forEach((review) => {
      if (!review.title_id) return;
      if (!byTitle.has(review.title_id)) byTitle.set(review.title_id, []);
      byTitle.get(review.title_id).push(review);
    });
    const result = {};
    byTitle.forEach((list, id) => {
      result[id] = ratingSummary(list);
    });
    return result;
  }, [reviews]);

  const myList = useMemo(
    () => (titles || []).filter((item) => watchlistIds.includes(item.id)),
    [titles, watchlistIds]
  );

  const continueItems = useMemo(
    () =>
      (progress || [])
        .filter((record) => !record.completed && record.position_seconds > 20)
        .map((record) => {
          const titleItem = titlesById.get(record.title_id);
          if (!titleItem) return null;
          return {
            ...record,
            titleItem,
            episode: record.episode_id ? episodesById.get(record.episode_id) : null,
          };
        })
        .filter(Boolean)
        .slice(0, 12),
    [progress, titlesById, episodesById]
  );

  const scheduled = useMemo(
    () =>
      (broadcasts || [])
        .map((broadcast) => {
          const titleItem = titlesById.get(broadcast.title_id);
          const episode = broadcast.episode_id ? episodesById.get(broadcast.episode_id) : null;
          return {
            ...broadcast,
            titleItem,
            episode,
            duration_minutes: episode?.duration_minutes || titleItem?.duration_minutes,
          };
        })
        .filter((broadcast) => broadcast.titleItem),
    [broadcasts, titlesById, episodesById]
  );

  const upcoming = useMemo(() => {
    const now = Date.now();
    const fromTitles = (titles || [])
      .filter((item) => item.release_at && new Date(item.release_at).getTime() > now)
      .map((item) => ({
        key: `title-${item.id}`,
        titleId: item.id,
        name: item.title,
        meta: item.type === "series" ? "סדרה חדשה" : "סרט חדש",
        poster: item.poster_url,
        at: item.release_at,
      }));

    const fromEpisodes = (episodes || [])
      .filter((episode) => episode.release_at && new Date(episode.release_at).getTime() > now)
      .map((episode) => {
        const parent = titlesById.get(episode.title_id);
        return {
          key: `episode-${episode.id}`,
          titleId: episode.title_id,
          name: `פרק ${episode.episode_number}${episode.name ? ` · ${episode.name}` : ""}`,
          meta: parent ? `פרק חדש · ${parent.title}` : "פרק חדש",
          poster: episode.thumbnail_url || parent?.poster_url,
          at: episode.release_at,
        };
      });

    return [...fromTitles, ...fromEpisodes];
  }, [titles, episodes, titlesById]);

  const { heroItems, movies, series, trending, topTen, categoryRows, genreRows } = useMemo(() => {
    const list = titles || [];

    const byGenre = new Map();
    list.forEach((item) => {
      (item.genres || []).forEach((genre) => {
        if (!byGenre.has(genre)) byGenre.set(genre, []);
        byGenre.get(genre).push(item);
      });
    });

    const ranked = [...list].sort((a, b) => {
      const ra = ratings[a.id]?.average || 0;
      const rb = ratings[b.id]?.average || 0;
      if (rb !== ra) return rb - ra;
      const ca = ratings[a.id]?.count || 0;
      const cb = ratings[b.id]?.count || 0;
      if (cb !== ca) return cb - ca;
      return new Date(b.created_date) - new Date(a.created_date);
    });

    const featured = list.find((item) => item.featured) || list[0] || null;
    const trending = list.filter((item) => item.trending);
    const topTen = ranked.slice(0, 10);

    const heroSeen = new Set();
    const heroItems = [];
    [featured, ...trending, ...topTen].filter(Boolean).forEach((entry) => {
      if (heroItems.length >= 5 || heroSeen.has(entry.id)) return;
      heroSeen.add(entry.id);
      heroItems.push(entry);
    });

    return {
      heroItems,
      movies: list.filter((item) => item.type === "movie"),
      series: list.filter((item) => item.type === "series"),
      trending,
      topTen,
      categoryRows: (categories || [])
        .map((category) => ({
          category,
          items: list.filter((item) => (item.category_ids || []).includes(category.id)),
        }))
        .filter((row) => row.items.length > 0),
      genreRows: [...byGenre.entries()]
        .sort((a, b) => b[1].length - a[1].length)
        .slice(0, 4)
        .map(([genre, items]) => ({ genre, items })),
    };
  }, [titles, categories, ratings]);

  if (titles === null) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-8">
        <Skeleton className="h-[52vh] w-full rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-40" />
          <div className="flex gap-4">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-[2/3] w-[136px] shrink-0 rounded-xl sm:w-[164px] lg:w-[180px]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (titles.length === 0) {
    return (
      <div className="mx-auto flex min-h-[76vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <span className="mb-6 grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/30">
          <UploadCloud className="h-7 w-7 text-primary" aria-hidden="true" />
        </span>
        <p className="eyebrow">הספרייה</p>
        <h1 className="mt-3 font-display text-3xl font-black tracking-tight text-foreground">עוד אין כאן תכנים</h1>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {isAdmin
            ? "מעלים את הסרט או הסדרה הראשונים, וזה יופיע כאן לכל המשפחה."
            : "עוד לא הועלו תכנים. בקרוב יהיה כאן מה לראות."}
        </p>
        {isAdmin ? (
          <Button asChild size="lg" className="mt-7 h-12 gap-2 rounded-full px-7 font-bold ring-glow">
            <Link to="/admin">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
              להעלאת תכנים
            </Link>
          </Button>
        ) : (
          <RequestTitleDialog className="mt-7 h-11 px-6 text-sm" />
        )}
      </div>
    );
  }

  return (
    <div className="pb-24">
      <Hero items={heroItems} ratings={ratings} />

      <div className="relative z-10 mx-auto max-w-[1440px] space-y-10 pt-8">
        <ContinueRow items={continueItems} />

        <BroadcastBoard broadcasts={scheduled} />

        <UpcomingBoard items={upcoming} />

        <TopTenRow items={topTen} ratings={ratings} />

        {myList.length > 0 && (
          <Row title="הרשימה שלי" items={myList} hint={`${myList.length} תכניות`} ratings={ratings} />
        )}

        {trending.length > 0 && (
          <Row title="טרנדי עכשיו" items={trending} ratings={ratings} hint={`${trending.length} תכניות`} />
        )}

        <Row title="חדש באתר" items={titles.slice(0, 20)} ratings={ratings} />

        {series.length > 0 && <Row title="סדרות" items={series} hint={`${series.length} סדרות`} ratings={ratings} />}
        {movies.length > 0 && <Row title="סרטים" items={movies} hint={`${movies.length} סרטים`} ratings={ratings} />}

        {categoryRows.length > 0
          ? categoryRows.map((row) => (
              <Row key={row.category.id} title={row.category.name} items={row.items} ratings={ratings} />
            ))
          : genreRows.map((row) => (
              <Row key={row.genre} title={row.genre} items={row.items} ratings={ratings} />
            ))}

        <div className="px-4 sm:px-8">
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-transparent px-6 py-10 text-center">
            <p className="font-display text-xl font-bold text-foreground">לא מצאתם מה לראות?</p>
            <p className="max-w-md text-sm text-muted-foreground">
              בקשו סדרה או סרט, ואם הוא קיים נוסיף אותו לספרייה.
            </p>
            <RequestTitleDialog className="mt-1 h-11 px-6 text-sm" />
          </div>
        </div>
      </div>
    </div>
  );
}