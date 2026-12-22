import { useState } from "react";
import { Bug, Loader2, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";

// דיווח על באג או יצירת קשר. נשמר כפנייה שהאדמין רואה בדף הניהול.
export default function FeedbackDialog({ kind = "bug", open, onOpenChange }) {
  const { user } = useAuth();
  const isBug = kind === "bug";
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    try {
      await base44.entities.Feedback.create({
        kind,
        message: message.trim(),
        contact_email: (email || user?.email || "").trim(),
        page_url: window.location.pathname + window.location.search,
      });
      toast(isBug ? "הדיווח נשלח. תודה שעוזרים לנו להשתפר" : "ההודעה נשלחה. נחזור אליכם בהקדם");
      setMessage("");
      setEmail("");
      onOpenChange?.(false);
    } catch {
      toast.error("השליחה נכשלה, נסו שוב");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary ring-1 ring-primary/25">
              {isBug ? (
                <Bug className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <div>
              <DialogTitle>{isBug ? "דיווח על באג" : "יצירת קשר"}</DialogTitle>
              <DialogDescription>
                {isBug ? "משהו לא עובד? ספרו לנו ונתקן." : "שאלה, בקשה או פידבק? כתבו לנו."}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="feedback-message">{isBug ? "מה קרה?" : "ההודעה שלכם"}</Label>
            <Textarea
              id="feedback-message"
              rows={5}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder={
                isBug ? "לדוגמה: הסרטון נעצר באמצע הפרק השני" : "לדוגמה: אשמח שתוסיפו את הסדרה..."
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="feedback-email">אימייל לחזרה (לא חובה)</Label>
            <Input
              id="feedback-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={user?.email || "you@example.com"}
            />
          </div>

          <Button type="submit" disabled={busy} className="h-11 w-full gap-2 rounded-full font-bold">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
            {isBug ? "שליחת הדיווח" : "שליחת ההודעה"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}