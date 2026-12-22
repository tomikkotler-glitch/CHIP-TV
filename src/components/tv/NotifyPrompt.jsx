import { useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";

const KEY = "chip-notify-asked";

// שואל פעם אחת אם המשתמש רוצה לקבל מייל כשנוספת תכנית חדשה.
export default function NotifyPrompt() {
  const { user, refresh } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!user?.id) return;
    if (user.notify_new_titles !== undefined && user.notify_new_titles !== null) return;
    if (window.localStorage.getItem(KEY)) return;

    // מחכים שכללי האתר ייסגרו, כדי שלא ייפתחו שני חלונות יחד.
    const rulesKey = `chiptv-rules-${user.id}`;
    const timer = setInterval(() => {
      if (!window.localStorage.getItem(rulesKey)) return;
      clearInterval(timer);
      if (!window.localStorage.getItem(KEY)) setOpen(true);
    }, 1500);
    return () => clearInterval(timer);
  }, [user?.id, user?.notify_new_titles]);

  const answer = async (value) => {
    window.localStorage.setItem(KEY, "1");
    setOpen(false);
    await base44.auth.updateMe({ notify_new_titles: value }).catch(() => {});
    refresh?.();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : answer(false))}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 ring-1 ring-primary/30">
            <BellRing className="h-5 w-5 text-primary" aria-hidden="true" />
          </span>
          <DialogTitle className="mt-2 font-display text-xl font-black">לקבל עדכון במייל?</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            כשנוסיף סרט או סדרה חדשים לקטלוג, נשלח לכם מייל קצר. אפשר לשנות את זה בכל רגע בהגדרות.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={() => answer(true)} className="h-11 flex-1 rounded-full font-bold">
            כן, שלחו לי עדכונים
          </Button>
          <Button
            variant="ghost"
            onClick={() => answer(false)}
            className="h-11 flex-1 rounded-full border border-white/10 font-bold"
          >
            לא תודה
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}