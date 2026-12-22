import { useEffect, useState } from "react";
import { ScrollText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/AuthContext";

const RULES = [
  {
    title: "השירות למשפחה ולחברים",
    text: "CHIP TV הוא אתר פרטי. אין להעביר את פרטי הכניסה או קישורי התכנים לאף אחד מחוץ לקבוצה.",
  },
  {
    title: "שידור משותף",
    text: "בשידורים כולם צופים באותו רגע, ואין אפשרות לדלג קדימה.",
  },
  {
    title: "שפה מכבדת",
    text: "ביקורות ובקשות נכתבות בלי קללות, בלי פגיעה באחרים ובלי תוכן פוגעני.",
  },
  {
    title: "תכנים",
    text: "מעלים רק תכנים שיש לכם זכות להשתמש בהם, ואין להעלות תכנים לא חוקיים.",
  },
  {
    title: "שמירה על החשבון",
    text: "מי שעוזב את הקבוצה מודיע לאדמין, כדי שהגישה לספרייה תיחסם.",
  },
];

// כללי האתר מוצגים פעם אחת לכל משתמש חדש, לפני הכניסה לספרייה.
export default function SiteRulesDialog() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const storageKey = user?.id ? `chiptv-rules-${user.id}` : null;

  useEffect(() => {
    if (!storageKey) return;
    if (!localStorage.getItem(storageKey)) setOpen(true);
  }, [storageKey]);

  const accept = () => {
    if (storageKey) localStorage.setItem(storageKey, "1");
    setOpen(false);
  };

  if (!storageKey) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : accept())}>
      <DialogContent className="max-w-2xl gap-0 overflow-hidden border-white/10 bg-gradient-to-b from-surface-high via-card to-background p-0 sm:rounded-3xl">
        <div className="relative overflow-hidden border-b border-white/10 px-6 py-7 text-center sm:px-10">
          <div className="hero-glow pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
          <div className="relative">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 ring-1 ring-primary/40">
              <ScrollText className="h-7 w-7 text-primary" aria-hidden="true" />
            </span>
            <DialogTitle className="mt-4 font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              ברוכים הבאים ל-CHIP TV
            </DialogTitle>
            <p className="mt-2 text-sm text-muted-foreground">רגע לפני שמתחילים, אלה כללי האתר.</p>
          </div>
        </div>

        <div className="max-h-[46vh] overflow-y-auto px-6 py-5 sm:px-10">
          <ul className="space-y-3.5">
            {RULES.map((rule, index) => (
              <li key={rule.title} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/15 text-[11px] font-black text-primary">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">{rule.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{rule.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-white/10 px-6 py-5 sm:px-10">
          <Button
            onClick={accept}
            size="lg"
            className="h-12 w-full gap-2 rounded-full bg-gradient-to-l from-primary to-brand-violet text-base font-bold text-white hover:opacity-95"
          >
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            קראתי ואני מאשר/ת
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}