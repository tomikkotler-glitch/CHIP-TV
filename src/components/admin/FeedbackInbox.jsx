import { useEffect, useState } from "react";
import { Bug, Check, MessageCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/tv";

// תיבת הפניות: דיווחי באגים והודעות "צור קשר" שהמשתמשים שלחו.
export default function FeedbackInbox() {
  const [items, setItems] = useState([]);

  const load = () => base44.entities.Feedback.list("-created_date", 50).then(setItems);

  useEffect(() => {
    load();
  }, []);

  const toggle = async (item) => {
    await base44.entities.Feedback.update(item.id, { status: item.status === "handled" ? "new" : "handled" });
    load();
  };

  if (items.length === 0) return null;

  return (
    <section className="mt-14">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-xl font-bold tracking-tight text-foreground">פניות ודיווחים</h2>
        <span className="text-xs text-muted-foreground">{items.filter((item) => item.status !== "handled").length} פתוחות</span>
      </div>

      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "rounded-2xl border border-white/10 bg-card p-4",
              item.status === "handled" && "opacity-60"
            )}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-lg ring-1",
                  item.kind === "bug"
                    ? "bg-destructive/15 text-destructive ring-destructive/25"
                    : "bg-primary/15 text-primary ring-primary/25"
                )}
              >
                {item.kind === "bug" ? (
                  <Bug className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="text-sm font-bold text-foreground">{item.kind === "bug" ? "דיווח באג" : "פנייה"}</span>
              <span className="text-[11px] text-muted-foreground">{formatDateTime(item.created_date)}</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => toggle(item)}
                className="ms-auto gap-1.5 text-xs"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {item.status === "handled" ? "סימון כחדש" : "סימון כטופל"}
              </Button>
            </div>

            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-foreground/80">{item.message}</p>

            <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
              {item.contact_email ? <span>{item.contact_email}</span> : null}
              {item.page_url ? <span className="font-mono">{item.page_url}</span> : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}