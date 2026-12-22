import { useEffect, useState } from "react";
import { Megaphone, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

// הודעה שהמנהל שולח וכל המשתמשים רואים בראש האתר.
export default function AnnouncementBanner() {
  const [item, setItem] = useState(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    base44.entities.Announcement
      .filter({ active: true }, { sort: "-created_date", limit: 1 })
      .then((page) => {
        const latest = page.items[0];
        if (!latest) return;
        if (window.localStorage.getItem(`chip-announcement-${latest.id}`)) return;
        setItem(latest);
      })
      .catch(() => {});
  }, []);

  if (!item || closed) return null;

  const dismiss = () => {
    window.localStorage.setItem(`chip-announcement-${item.id}`, "1");
    setClosed(true);
  };

  return (
    <div className="border-b border-primary/25 bg-gradient-to-l from-primary/15 via-brand-violet/10 to-transparent">
      <div className="mx-auto flex max-w-[1440px] items-start gap-3 px-4 py-2.5 sm:px-8">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          {item.title ? <p className="text-sm font-bold text-foreground">{item.title}</p> : null}
          <p className="text-[13px] leading-relaxed text-foreground/75">{item.message}</p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="סגירת ההודעה"
          className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-foreground/50 transition hover:bg-white/10 hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}