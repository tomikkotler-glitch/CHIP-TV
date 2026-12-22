import { useState } from "react";
import { Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const EMPTY = { name: "", type: "series", note: "" };

// כפתור "בקש סדרה" - שליחת הצעה לתכנית שתוסיף לספרייה.
export default function RequestTitleDialog({ className, label = "בקש סדרה" }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("צריך שם של סדרה או סרט");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await base44.entities.TitleRequest.create({
        name: form.name.trim(),
        type: form.type,
        note: form.note.trim(),
        requested_by_name: user?.full_name || user?.email || "",
      });
      toast("הבקשה נשלחה", { description: "נעדכן כשהתכנית תעלה לספרייה." });
      setForm(EMPTY);
      setOpen(false);
    } catch {
      setError("שליחת הבקשה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "h-9 gap-2 rounded-full border-white/15 bg-white/[0.04] px-4 text-xs font-bold text-foreground hover:bg-white/10",
            className
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {label}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">בקש סדרה</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-sm text-muted-foreground">
          חסר לכם משהו בספרייה? כתבו לנו מה כדאי להוסיף.
        </p>

        <form onSubmit={submit} className="mt-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="request-name">שם הסדרה או הסרט</Label>
            <Input
              id="request-name"
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
              placeholder="למשל: הבור"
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
                <SelectItem value="series">סדרה</SelectItem>
                <SelectItem value="movie">סרט</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="request-note">הערה (לא חובה)</Label>
            <Textarea
              id="request-note"
              rows={3}
              value={form.note}
              onChange={(event) => set("note", event.target.value)}
              placeholder="למה כדאי להוסיף?"
            />
          </div>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>
              ביטול
            </Button>
            <Button type="submit" disabled={busy} className="gap-2 font-bold">
              <Send className="h-4 w-4" aria-hidden="true" />
              {busy ? "שולח…" : "שליחת בקשה"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}