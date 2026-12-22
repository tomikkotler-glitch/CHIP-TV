import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Film, ListVideo, Megaphone, Pencil, Plus, Radio, Tags, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/tv/SignedImage";
import TitleDialog from "@/components/admin/TitleDialog";
import BroadcastDialog from "@/components/admin/BroadcastDialog";
import CategoryManagerDialog from "@/components/admin/CategoryManagerDialog";
import FeedbackInbox from "@/components/admin/FeedbackInbox";
import AnnouncementDialog from "@/components/admin/AnnouncementDialog";
import TitleRequestsPanel from "@/components/admin/TitleRequestsPanel";
import { formatDateTime } from "@/lib/tv";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "CHIP TV — ניהול תכנים" }] }),
});

function AdminPage() {
  const { user, isLoadingAuth } = useAuth();
  const isAdmin = user?.role === "admin";
  const [titles, setTitles] = useState(null);
  const [broadcasts, setBroadcasts] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [announceOpen, setAnnounceOpen] = useState(false);

  const refresh = () =>
    Promise.all([
      base44.entities.Title.filter({}, { sort: "-created_date", limit: 200 }),
      base44.entities.Broadcast.list("-starts_at", 50),
    ]).then(([titlePage, broadcastList]) => {
      setTitles(titlePage.items);
      setBroadcasts(broadcastList);
    });

  useEffect(() => {
    if (isAdmin) refresh();
  }, [isAdmin]);

  async function remove(item) {
    if (!window.confirm(`למחוק את "${item.title}"? כל העונות והפרקים שלה יימחקו גם הם.`)) return;
    await base44.entities.Episode.deleteMany({ title_id: item.id });
    await base44.entities.Season.deleteMany({ title_id: item.id });
    await base44.entities.Title.delete(item.id);
    refresh();
  }

  async function removeBroadcast(broadcast) {
    if (!window.confirm("לבטל את השידור?")) return;
    await base44.entities.Broadcast.delete(broadcast.id);
    refresh();
  }

  if (isLoadingAuth) return null;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-black text-foreground">אין הרשאה</h1>
        <p className="mt-3 text-sm text-muted-foreground">רק מנהל האתר יכול להוסיף ולערוך תכנים.</p>
        <Button asChild variant="secondary" className="mt-6">
          <Link to="/browse">חזרה לספרייה</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">ניהול תכנים</h1>
          <p className="mt-1 text-sm text-muted-foreground">מוסיפים סרטים וסדרות, מעלים קבצים ומסדרים עונות ופרקים.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" className="h-11 gap-2 font-bold" onClick={() => setBroadcastOpen(true)}>
            <Radio className="h-4 w-4" aria-hidden="true" />
            שידור חדש
          </Button>
          <Button variant="secondary" className="h-11 gap-2 font-bold" onClick={() => setCategoriesOpen(true)}>
            <Tags className="h-4 w-4" aria-hidden="true" />
            קטגוריות
          </Button>
          <Button variant="secondary" className="h-11 gap-2 font-bold" onClick={() => setAnnounceOpen(true)}>
            <Megaphone className="h-4 w-4" aria-hidden="true" />
            הודעה למשתמשים
          </Button>
          <Button
            className="h-11 gap-2 font-bold"
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
            תכנית חדשה
          </Button>
        </div>
      </div>

      <section className="mt-8 rounded-2xl border border-white/10 bg-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Radio className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-foreground">שידורים משותפים</h2>
          </div>
          <span className="text-xs text-muted-foreground">{broadcasts.length} שידורים</span>
        </div>

        {broadcasts.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            עוד לא נקבעו שידורים. "שידור חדש" קובע מועד שבו כולם צופים ביחד.
          </p>
        ) : (
          <ul className="mt-3 space-y-1.5">
            {broadcasts.map((broadcast) => {
              const parent = (titles || []).find((item) => item.id === broadcast.title_id);
              return (
                <li
                  key={broadcast.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-secondary/30 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {parent?.title || "תכנית שנמחקה"}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatDateTime(broadcast.starts_at)}</p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="ביטול שידור"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeBroadcast(broadcast)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {titles === null ? (
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : titles.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-white/15 p-12 text-center">
          <Film className="mx-auto h-10 w-10 text-muted-foreground" aria-hidden="true" />
          <p className="mt-4 font-display text-lg font-bold text-foreground">עוד אין תכנים</p>
          <p className="mt-2 text-sm text-muted-foreground">מתחילים בסרט או בסדרה הראשונה.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {titles.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-card p-3 transition hover:border-white/20"
            >
              <div className="w-12 shrink-0 overflow-hidden rounded-lg">
                <SignedImage uri={item.poster_url} className="aspect-[2/3] w-full" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {item.type === "series" ? "סדרה" : "סרט"}
                  {item.year ? ` · ${item.year}` : ""}
                  {item.type === "movie" && !item.video_uri ? " · חסר קובץ וידאו" : ""}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {item.type === "series" && (
                  <Button asChild size="sm" variant="secondary" className="gap-1.5">
                    <Link to="/admin/$titleId" params={{ titleId: item.id }}>
                      <ListVideo className="h-4 w-4" aria-hidden="true" />
                      עונות ופרקים
                    </Link>
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="עריכה"
                  onClick={() => {
                    setEditing(item);
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="מחיקה"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => remove(item)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TitleRequestsPanel />

      <FeedbackInbox />

      <TitleDialog open={dialogOpen} onOpenChange={setDialogOpen} item={editing} onSaved={refresh} />
      <BroadcastDialog
        open={broadcastOpen}
        onOpenChange={setBroadcastOpen}
        titles={titles || []}
        onSaved={refresh}
      />
      <CategoryManagerDialog open={categoriesOpen} onOpenChange={setCategoriesOpen} onChanged={refresh} />
      <AnnouncementDialog open={announceOpen} onOpenChange={setAnnounceOpen} />
    </div>
  );
}