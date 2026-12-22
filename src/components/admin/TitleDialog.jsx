import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import UploadField from "@/components/admin/UploadField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { notifyNewTitle } from "@/lib/notify";
import { GENRES, MATURITY_RATINGS, toLocalInputValue } from "@/lib/tv";
import { cn } from "@/lib/utils";

const EMPTY = {
  title: "",
  type: "movie",
  description: "",
  year: "",
  maturity_rating: "",
  genres: [],
  poster_url: "",
  backdrop_url: "",
  video_uri: "",
  duration_minutes: "",
  trailer_url: "",
  release_at: "",
  category_ids: [],
  featured: false,
  trending: false,
};

export default function TitleDialog({ open, onOpenChange, item, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setBusy(false);
    base44.entities.Category.list("sort_order", 100).then(setCategories);
    setForm(
      item
        ? {
            ...EMPTY,
            ...item,
            genres: item.genres || [],
            year: item.year ?? "",
            duration_minutes: item.duration_minutes ?? "",
            release_at: item.release_at ? toLocalInputValue(item.release_at) : "",
            trailer_url: item.trailer_url || "",
            category_ids: item.category_ids || [],
            maturity_rating: item.maturity_rating || "",
          }
        : EMPTY
    );
  }, [open, item]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function save() {
    if (!form.title.trim()) {
      setError("צריך שם לתכנית");
      return;
    }
    setBusy(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      type: form.type,
      description: form.description.trim(),
      year: form.year === "" ? null : Number(form.year),
      maturity_rating: form.maturity_rating,
      genres: form.genres,
      poster_url: form.poster_url,
      backdrop_url: form.backdrop_url,
      video_uri: form.type === "movie" ? form.video_uri : "",
      duration_minutes: form.duration_minutes === "" ? null : Number(form.duration_minutes),
      release_at: form.release_at ? new Date(form.release_at).toISOString() : "",
      trailer_url: form.trailer_url,
      category_ids: form.category_ids,
      featured: form.featured,
      trending: form.trending,
    };
    try {
      if (item) {
        await base44.entities.Title.update(item.id, payload);
      } else {
        const created = await base44.entities.Title.create(payload);
        // עדכון במייל לכל מי שביקש לדעת על תכנים חדשים.
        notifyNewTitle({ data: { titleId: created.id } }).catch(() => {});
      }
      onOpenChange(false);
      onSaved();
    } catch {
      setError("השמירה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">
            {item ? "עריכת תכנית" : "תכנית חדשה"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title-name">שם</Label>
              <Input
                id="title-name"
                value={form.title}
                onChange={(event) => set("title", event.target.value)}
                placeholder="למשל: המסע הביתה"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label>סוג</Label>
              <Select value={form.type} onValueChange={(value) => set("type", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="movie">סרט</SelectItem>
                  <SelectItem value="series">סדרה</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title-year">שנה</Label>
              <Input
                id="title-year"
                type="number"
                value={form.year}
                onChange={(event) => set("year", event.target.value)}
                placeholder="2024"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="title-release">מתי זה מגיע (תאריך ושעה)</Label>
              <Input
                id="title-release"
                type="datetime-local"
                value={form.release_at}
                onChange={(event) => set("release_at", event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>דירוג גיל</Label>
              <Select
                value={form.maturity_rating || "none"}
                onValueChange={(value) => set("maturity_rating", value === "none" ? "" : value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">ללא</SelectItem>
                  {MATURITY_RATINGS.map((rating) => (
                    <SelectItem key={rating} value={rating}>
                      {rating}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {form.type === "movie" && (
              <div className="space-y-2">
                <Label htmlFor="title-duration">אורך בדקות</Label>
                <Input
                  id="title-duration"
                  type="number"
                  value={form.duration_minutes}
                  onChange={(event) => set("duration_minutes", event.target.value)}
                  placeholder="105"
                />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="title-description">תקציר</Label>
            <Textarea
              id="title-description"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="על מה זה?"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>ז׳אנרים</Label>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.map((genre) => {
                const active = form.genres.includes(genre);
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() =>
                      set("genres", active ? form.genres.filter((g) => g !== genre) : [...form.genres, genre])
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition",
                      active
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-white/10 text-muted-foreground hover:border-white/30 hover:text-foreground"
                    )}
                  >
                    {genre}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label>קטגוריות</Label>
            {categories.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                עוד אין קטגוריות. יוצרים אותן בכפתור "קטגוריות" שבמסך ניהול התכנים.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((category) => {
                  const active = form.category_ids.includes(category.id);
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        set(
                          "category_ids",
                          active
                            ? form.category_ids.filter((id) => id !== category.id)
                            : [...form.category_ids, category.id]
                        )
                      }
                      className={cn(
                        "rounded-full border px-3 py-1 text-xs transition",
                        active
                          ? "border-brand-violet bg-brand-violet/20 text-foreground"
                          : "border-white/10 text-muted-foreground hover:border-white/30 hover:text-foreground"
                      )}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <UploadField label="פוסטר (אנכי)" value={form.poster_url} onChange={(uri) => set("poster_url", uri)} hint="תמונה אנכית 2:3" />
            <UploadField label="תמונת רקע (רחבה)" value={form.backdrop_url} onChange={(uri) => set("backdrop_url", uri)} hint="תמונה רחבה לראש העמוד" />
          </div>

          {form.type === "movie" && (
            <UploadField
              label="קובץ הווידאו של הסרט"
              kind="video"
              value={form.video_uri}
              onChange={(uri) => set("video_uri", uri)}
              hint="MP4 או MOV מהמחשב"
            />
          )}

          <UploadField
            label="טריילר (לא חובה)"
            kind="video"
            value={form.trailer_url}
            onChange={(uri) => set("trailer_url", uri)}
            hint="סרטון קצר שמציג את התכנית"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-secondary/30 p-3">
              <div>
                <p className="text-sm font-semibold text-foreground">להציג בראש העמוד</p>
                <p className="text-xs text-muted-foreground">הבאנר הגדול בדף הבית.</p>
              </div>
              <Switch checked={form.featured} onCheckedChange={(checked) => set("featured", checked)} />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-secondary/30 p-3">
              <div>
                <p className="text-sm font-semibold text-foreground">תווית טרנדי</p>
                <p className="text-xs text-muted-foreground">תו כתום על הפוסטר.</p>
              </div>
              <Switch checked={form.trending} onCheckedChange={(checked) => set("trending", checked)} />
            </div>
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            ביטול
          </Button>
          <Button onClick={save} disabled={busy} className="font-bold">
            {busy ? "שומר…" : "שמירה"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}