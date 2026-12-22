import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toLocalInputValue } from "@/lib/tv";

// קביעת שידור משותף: תכנית, פרק אם צריך, ותאריך ושעה.
export default function BroadcastDialog({ open, onOpenChange, titles, onSaved }) {
  const [titleId, setTitleId] = useState("");
  const [episodes, setEpisodes] = useState([]);
  const [episodeId, setEpisodeId] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitleId("");
    setEpisodeId("");
    setEpisodes([]);
    setStartsAt(toLocalInputValue());
    setError("");
    setBusy(false);
  }, [open]);

  const selected = (titles || []).find((item) => item.id === titleId);
  const isSeries = selected?.type === "series";

  useEffect(() => {
    if (!isSeries) {
      setEpisodes([]);
      setEpisodeId("");
      return;
    }
    let alive = true;
    base44.entities.Episode.filter({ title_id: selected.id }, { sort: "episode_number", limit: 200 }).then((page) => {
      if (alive) setEpisodes(page.items);
    });
    return () => {
      alive = false;
    };
  }, [isSeries, selected?.id]);

  async function save() {
    if (!titleId) {
      setError("בוחרים תכנית לשידור");
      return;
    }
    if (!startsAt) {
      setError("בוחרים תאריך ושעה");
      return;
    }
    if (isSeries && !episodeId) {
      setError("בוחרים איזה פרק משודר");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await base44.entities.Broadcast.create({
        title_id: titleId,
        episode_id: isSeries ? episodeId : "",
        starts_at: new Date(startsAt).toISOString(),
      });
      onOpenChange(false);
      onSaved();
    } catch {
      setError("יצירת השידור נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">שידור חדש</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-sm text-muted-foreground">
          כולם יראו את התכנית ביחד, מהנקודה שבה השידור התחיל.
        </p>

        <div className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label>תכנית</Label>
            <Select value={titleId} onValueChange={setTitleId}>
              <SelectTrigger>
                <SelectValue placeholder="בוחרים סרט או סדרה" />
              </SelectTrigger>
              <SelectContent>
                {(titles || []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isSeries ? (
            <div className="space-y-2">
              <Label>פרק</Label>
              <Select value={episodeId} onValueChange={setEpisodeId}>
                <SelectTrigger>
                  <SelectValue placeholder="בוחרים פרק" />
                </SelectTrigger>
                <SelectContent>
                  {episodes.map((episode) => (
                    <SelectItem key={episode.id} value={episode.id}>
                      פרק {episode.episode_number}
                      {episode.name ? ` · ${episode.name}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="broadcast-start">תאריך ושעת השידור</Label>
            <Input
              id="broadcast-start"
              type="datetime-local"
              value={startsAt}
              onChange={(event) => setStartsAt(event.target.value)}
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            ביטול
          </Button>
          <Button onClick={save} disabled={busy} className="font-bold">
            {busy ? "יוצר…" : "קביעת שידור"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}