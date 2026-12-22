import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import TitleCard from "@/components/tv/TitleCard";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/_authed/search")({
  component: SearchPage,
  head: () => ({ meta: [{ title: "CHIP TV — חיפוש" }] }),
});

function SearchPage() {
  const [titles, setTitles] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let alive = true;
    base44.entities.Title.filter({}, { sort: "-created_date", limit: 200 }).then((page) => {
      if (alive) setTitles(page.items);
    });
    return () => {
      alive = false;
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return titles;
    return titles.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        (item.genres || []).some((genre) => genre.toLowerCase().includes(q))
    );
  }, [titles, query]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <h1 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">חיפוש</h1>

      <div className="relative mt-4 max-w-xl">
        <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="שם של סרט, סדרה או ז׳אנר"
          className="h-12 bg-card pe-10 text-base"
          aria-label="חיפוש תכנים"
        />
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        {results.length === 0 ? "לא נמצאו תכנים מתאימים." : `${results.length} תכנים`}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {results.map((item) => (
          <TitleCard key={item.id} item={item} className="w-full" />
        ))}
      </div>
    </div>
  );
}