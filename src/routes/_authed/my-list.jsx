import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Bookmark, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TitleCard from "@/components/tv/TitleCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useWatchlist } from "@/lib/WatchlistContext";

export const Route = createFileRoute("/_authed/my-list")({
  component: MyListPage,
  head: () => ({ meta: [{ title: "CHIP TV — צפייה מאוחרת" }] }),
});

function MyListPage() {
  const { ids } = useWatchlist();
  const [titles, setTitles] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.entities.Title.filter({}, { sort: "-created_date", limit: 200 }).then((page) => {
      if (alive) setTitles(page.items);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (titles === null) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
        <Skeleton className="h-9 w-52" />
        <div className="mt-8 flex gap-4">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="aspect-[2/3] w-[136px] shrink-0 rounded-xl sm:w-[164px] lg:w-[180px]" />
          ))}
        </div>
      </div>
    );
  }

  const saved = titles.filter((item) => ids.includes(item.id));

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-10 sm:px-8">
      <p className="eyebrow">הרשימה שלי</p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">צפייה מאוחרת</h1>
      <p className="mt-2 text-sm text-muted-foreground">כל מה שסימנתם, במקום אחד.</p>

      {saved.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-white/15 px-6 py-16 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/30">
            <Bookmark className="h-6 w-6 text-primary" aria-hidden="true" />
          </span>
          <p className="font-display text-lg font-bold text-foreground">הרשימה ריקה</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            לוחצים על הפלוס שעל כרטיס תכנית כדי לשמור אותה לכאן.
          </p>
          <Button asChild className="mt-2 h-11 gap-2 rounded-full px-6 font-bold">
            <Link to="/browse">
              <Search className="h-4 w-4" aria-hidden="true" />
              לספרייה
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 flex flex-wrap gap-4">
          {saved.map((item) => (
            <TitleCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}