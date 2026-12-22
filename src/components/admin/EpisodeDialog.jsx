import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import UploadField from "@/components/admin/UploadField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toLocalInputValue } from "@/lib/tv";

export default function EpisodeDialog({ open, onOpenChange, titleId, season, episode, nextNumber, onSaved }) {
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setBusy(false);
    setForm(
      episode
        ? {
            episode_number: episode.episode_number ?? 1,
            name: episode.name || "",
            description: episode.description || "",
            duration_minutes: episode.duration_minutes ?? "",
            video_uri: episode.video_uri || "",
            thumbnail_url: episode.thumbnail_url || "",
            release_at: episode.release_at ? toLocalInputValue(episode.release_at) : "",
          }
        : {
            episode_number: nextNumber || 1,
            name: "",
            description: "",
            duration_minutes: "",
            video_uri: "",
            thumbnail_url: "",
            release_at: "",
          }
    );
  }, [open, episode, nextNumber]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function save() {
    if (!form.video_uri) {
      setError("צריך להעלות קובץ וידאו לפרק");
      return;
    }
    setBusy(true);
    setError("");
    const payload = {
      title_id: titleId,
      season_id: season.id,
      season_number: season.season_number,
      episode_number: Number(form.episode_number) || 1,
      name: form.name.trim(),
      description: form.description.trim(),
      duration_minutes: form.duration_minutes === "" ? null : Number(form.duration_minutes),
      video_uri: form.video_uri,
      thumbnail_url: form.thumbnail_url,
      release_at: form.release_at ? new Date(form.release_at).toISOString() : "",
    };
    try {
      if (episode) await base44.entities.Episode.update(episode.id, payload);
      else await base44.entities.Episode.create(payload);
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
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">
            {episode ? "עריכת פרק" : `פרק חדש · ${season?.name || `עונה ${season?.season_number ?? ""}`}`}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="episode-number">מספר פרק</Label>
              <Input
                id="episode-number"
                type="number"
                value={form.episode_number ?? ""}
                onChange={(event) => set("episode_number", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="episode-duration">אורך בדקות</Label>
              <Input
                id="episode-duration"
                type="number"
                value={form.duration_minutes ?? ""}
                onChange={(event) => set("duration_minutes", event.target.value)}
                placeholder="42"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-name">שם הפרק</Label>
            <Input
              id="episode-name"
              value={form.name || ""}
              onChange={(event) => set("name", event.target.value)}
              placeholder="למשל: הלילה הארוך"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="episode-description">תקציר</Label>
            <Textarea
              id="episode-description"
              rows={2}
              value={form.description || ""}
              onChange={(event) => set("description", event.target.value)}
            />
          </div>

          <UploadField
            label="קובץ הווידאו של הפרק"
            kind="video"
            value={form.video_uri || ""}
            onChange={(uri) => set("video_uri", uri)}
            hint="MP4 או MOV מהמחשב"
          />

          <UploadField
            label="תמונת הפרק (אופציונלי)"
            value={form.thumbnail_url || ""}
            onChange={(uri) => set("thumbnail_url", uri)}
            hint="תמונה לרוחב"
          />

          <div className="space-y-2">
            <Label htmlFor="episode-release">מתי הפרק מגיע (תאריך ושעה)</Label>
            <Input
              id="episode-release"
              type="datetime-local"
              value={form.release_at || ""}
              onChange={(event) => set("release_at", event.target.value)}
            />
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