import { useEffect, useState } from "react";
import { CornerDownRight, MessageSquare, Send } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { StarPicker, Stars } from "@/components/tv/StarRating";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";
import { ratingSummary } from "@/lib/tv";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "long", year: "numeric" });
}

// ביקורות, דירוג בכוכבים ותגובות לביקורות.
export default function ReviewsSection({ titleId, reviews, onChange }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [replies, setReplies] = useState({});
  const [replyingTo, setReplyingTo] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);

  const list = reviews || [];
  const summary = ratingSummary(list);
  const mine = list.find((review) => review.created_by_id === user?.id);
  const myName = user?.role === "admin" ? "מנהל" : user?.full_name || user?.email || "אורח";

  useEffect(() => {
    setRating(mine?.rating || 0);
    setComment(mine?.comment || "");
  }, [mine?.id]);

  useEffect(() => {
    let alive = true;
    base44.entities.ReviewReply
      .filter({ title_id: titleId }, { sort: "created_date", limit: 500 })
      .then((page) => {
        if (!alive) return;
        const grouped = {};
        page.items.forEach((reply) => {
          grouped[reply.review_id] = [...(grouped[reply.review_id] || []), reply];
        });
        setReplies(grouped);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [titleId]);

  async function submit(event) {
    event.preventDefault();
    if (!rating) {
      setError("בחרו דירוג בכוכבים");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const payload = { title_id: titleId, rating, comment: comment.trim() };
      if (mine) await base44.entities.Review.update(mine.id, payload);
      else await base44.entities.Review.create({ ...payload, author_name: myName });

      const page = await base44.entities.Review.filter(
        { title_id: titleId },
        { sort: "-created_date", limit: 100 }
      );
      onChange?.(page.items);
      toast(mine ? "הביקורת עודכנה" : "תודה על הביקורת");
    } catch {
      setError("שמירת הביקורת נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  async function sendReply(review) {
    const text = replyText.trim();
    if (!text) return;
    setReplyBusy(true);
    try {
      const reply = await base44.entities.ReviewReply.create({
        review_id: review.id,
        title_id: titleId,
        message: text,
        author_name: myName,
      });
      setReplies((prev) => ({ ...prev, [review.id]: [...(prev[review.id] || []), reply] }));
      setReplyText("");
      setReplyingTo("");
    } catch {
      toast.error("שליחת התגובה נכשלה");
    } finally {
      setReplyBusy(false);
    }
  }

  const authorLabel = (record) =>
    record.created_by_id === user?.id && user?.role === "admin" ? "מנהל" : record.author_name || "אורח";

  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.06] ring-1 ring-white/10">
            <MessageSquare className="h-4 w-4 text-foreground/80" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              ביקורות ודירוגים
            </h2>
            <p className="text-[11px] text-muted-foreground">מה חשבו על זה</p>
          </div>
        </div>

        {summary.count > 0 && (
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5">
            <Stars value={summary.average} size="sm" />
            <span className="font-mono text-sm font-bold text-amber-300">{summary.average.toFixed(1)}</span>
            <span className="text-xs text-muted-foreground">({summary.count})</span>
          </div>
        )}
      </div>

      <form
        onSubmit={submit}
        className="mt-5 rounded-2xl border border-white/10 bg-gradient-to-bl from-white/[0.06] to-white/[0.01] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-foreground">{mine ? "הביקורת שלכם" : "כתבו ביקורת"}</p>
          <StarPicker value={rating} onChange={setRating} />
        </div>

        <Textarea
          className="mt-3"
          rows={3}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder="כמה מילים על התכנית (לא חובה)"
        />

        {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {rating ? `דירוג: ${rating} מתוך 5` : "בחרו דירוג בכוכבים"}
          </p>
          <Button type="submit" disabled={busy} className="rounded-full px-5 font-bold">
            {busy ? "שומר…" : mine ? "עדכון הביקורת" : "פרסום ביקורת"}
          </Button>
        </div>
      </form>

      {list.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-white/12 p-8 text-center text-sm text-muted-foreground">
          עוד אין ביקורות. תהיו הראשונים לדרג.
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {list.map((review) => {
            const reviewReplies = replies[review.id] || [];
            return (
              <article key={review.id} className="rounded-2xl border border-white/10 bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-primary/25 to-brand-violet/25 text-xs font-bold text-foreground ring-1 ring-white/15">
                    {authorLabel(review).trim().charAt(0).toUpperCase()}
                  </span>
                  <p className="text-sm font-bold text-foreground">{authorLabel(review)}</p>
                  {authorLabel(review) === "מנהל" ? (
                    <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-black text-primary ring-1 ring-primary/30">
                      מנהל
                    </span>
                  ) : null}
                  <Stars value={review.rating} size="sm" />
                  <span className="ms-auto text-[11px] text-muted-foreground">{formatDate(review.created_date)}</span>
                </div>
                {review.comment ? (
                  <p className="mt-2.5 text-sm leading-relaxed text-foreground/75">{review.comment}</p>
                ) : null}

                {reviewReplies.length > 0 ? (
                  <ul className="mt-3 space-y-1.5 border-s-2 border-white/10 ps-3">
                    {reviewReplies.map((reply) => (
                      <li key={reply.id} className="rounded-xl bg-white/[0.03] px-3 py-2">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-foreground/70">
                          <CornerDownRight className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                          {authorLabel(reply)}
                          {authorLabel(reply) === "מנהל" ? (
                            <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[9px] font-black text-primary">
                              מנהל
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-1 text-[13px] leading-relaxed text-foreground/75">{reply.message}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {replyingTo === review.id ? (
                  <div className="mt-3 flex items-center gap-2">
                    <Input
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="כתבו תגובה…"
                      className="h-9 flex-1"
                      autoFocus
                      onKeyDown={(event) => {
                        if (event.key === "Enter") sendReply(review);
                      }}
                    />
                    <Button
                      size="icon"
                      className="h-9 w-9 shrink-0 rounded-full"
                      aria-label="שליחת תגובה"
                      disabled={replyBusy}
                      onClick={() => sendReply(review)}
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="shrink-0 text-muted-foreground"
                      onClick={() => {
                        setReplyingTo("");
                        setReplyText("");
                      }}
                    >
                      ביטול
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(review.id);
                      setReplyText("");
                    }}
                    className="mt-2.5 text-xs font-bold text-primary transition hover:underline"
                  >
                    הגיבו לביקורת
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}