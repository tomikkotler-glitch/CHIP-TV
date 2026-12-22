import { useEffect, useState } from "react";
import { Check, Inbox, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/tv";

const STATUS_LABEL = { new: "ממתין", added: "נוסף לספרייה", declined: "נדחה" };

// פניות של משתמשים להוספת סדרה או סרט - המנהל רואה ומסמן מה נוסף.
export default function TitleRequestsPanel() {
  const [requests, setRequests] = useState(null);

  const load = () =>
    base44.entities.TitleRequest
      .list("-created_date", 100)
      .then(setRequests)
      .catch(() => setRequests([]));

  useEffect(() => {
    load();
  }, []);

  async function setStatus(request, status) {
    await base44.entities.TitleRequest.update(request.id, { status });
    toast(status === "added" ? "סומן כנוסף לספרייה" : "הבקשה נדחתה");
    load();
  }

  async function remove(request) {
    await base44.entities.TitleRequest.delete(request.id);
    load();
  }

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Inbox className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="font-display text-base font-bold text-foreground">בקשות סדרה וסרט</h2>
        </div>
        <span className="text-xs text-muted-foreground">{requests?.length ?? 0} בקשות</span>
      </div>

      {requests === null ? null : requests.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">עוד לא התקבלו בקשות מהמשתמשים.</p>
      ) : (
        <ul className="mt-3 space-y-1.5">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-secondary/30 px-3 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {request.name}
                  <span className="ms-2 text-[11px] font-medium text-muted-foreground">
                    {request.type === "series" ? "סדרה" : "סרט"}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground">
                  {request.requested_by_name ? `${request.requested_by_name} · ` : ""}
                  {formatDateTime(request.created_date)}
                  {request.note ? ` · ${request.note}` : ""}
                </p>
              </div>

              <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-bold text-foreground/70">
                {STATUS_LABEL[request.status] || "ממתין"}
              </span>

              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="סימון כנוסף"
                  className="h-8 w-8 text-muted-foreground hover:text-emerald-400"
                  onClick={() => setStatus(request, "added")}
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="דחייה"
                  className="h-8 w-8 text-muted-foreground hover:text-amber-400"
                  onClick={() => setStatus(request, "declined")}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="מחיקה"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(request)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}