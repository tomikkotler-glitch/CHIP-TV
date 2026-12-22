import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AnnouncementDialog({ open, onOpenChange, onSent }) {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setMessage("");
    setError("");
    setBusy(false);
  }, [open]);

  async function send() {
    if (!message.trim()) {
      setError("צריך לכתוב הודעה");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await base44.entities.Announcement.create({
        title: title.trim(),
        message: message.trim(),
        active: true,
      });
      toast("ההודעה נשלחה לכל המשתמשים");
      onOpenChange(false);
      onSent?.();
    } catch {
      setError("שליחת ההודעה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">הודעה לכל המשתמשים</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="announcement-title">כותרת (לא חובה)</Label>
            <Input
              id="announcement-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="למשל: עונה חדשה עלתה עכשיו"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="announcement-message">תוכן ההודעה</Label>
            <Textarea
              id="announcement-message"
              rows={4}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="מה תרצו לספר לכל הצופים?"
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            ביטול
          </Button>
          <Button onClick={send} disabled={busy} className="font-bold">
            {busy ? "שולח…" : "שליחה"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}