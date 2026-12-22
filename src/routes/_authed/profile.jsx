import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Bookmark, Check, Loader2, Star } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";
import { useWatchlist } from "@/lib/WatchlistContext";

export const Route = createFileRoute("/_authed/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "CHIP TV — פרופיל" }] }),
});

function ProfilePage() {
  const { user, refresh } = useAuth();
  const { ids } = useWatchlist();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reviewCount, setReviewCount] = useState(null);

  useEffect(() => {
    setName(user?.full_name || "");
  }, [user?.full_name]);

  useEffect(() => {
    if (!user?.id) return;
    base44.entities.Review.count({ created_by_id: user.id })
      .then(setReviewCount)
      .catch(() => setReviewCount(0));
  }, [user?.id]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await base44.auth.updateMe({ full_name: name.trim() });
      if (refresh) await refresh();
      setSaved(true);
    } finally {
      setSaving(false);
    }
  };

  const initial = (user?.full_name || user?.email || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-8">
      <p className="eyebrow">הפרופיל שלי</p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">פרופיל</h1>

      <div className="mt-7 flex items-center gap-4 rounded-3xl border border-white/10 bg-gradient-to-l from-white/[0.07] to-transparent p-5">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/30 to-brand-violet/30 text-xl font-black text-foreground ring-1 ring-white/15">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold text-foreground">{user?.full_name || "ללא שם"}</p>
          <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            {user?.role === "admin" ? "אדמין" : "צופה"}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Link
          to="/my-list"
          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-primary/40 hover:bg-white/[0.06]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
            <Bookmark className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">צפייה מאוחרת</p>
            <p className="text-xs text-muted-foreground">{ids.length} תכניות שמורות</p>
          </div>
        </Link>

        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
            <Star className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">ביקורות</p>
            <p className="text-xs text-muted-foreground">
              {reviewCount === null ? "טוען…" : `${reviewCount} ביקורות שכתבתם`}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={save} className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
        <Label htmlFor="profile-name">שם לתצוגה</Label>
        <p className="mt-1 text-xs text-muted-foreground">השם הזה מופיע ליד הביקורות שתכתבו.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input
            id="profile-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
            placeholder="השם שלכם"
            className="h-11"
          />
          <Button type="submit" disabled={saving} className="h-11 gap-2 rounded-full px-6 font-bold">
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : saved ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : null}
            {saved ? "נשמר" : "שמירה"}
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        רוצים לשנות סיסמה או אימות דו-שלבי?{" "}
        <Link to="/settings" className="font-semibold text-primary hover:underline">
          להגדרות
        </Link>
      </p>
    </div>
  );
}