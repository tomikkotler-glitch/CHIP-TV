import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// שיתוף התכנית: שיתוף מקורי של המכשיר, ואם אין - העתקת קישור.
export default function ShareButton({ titleId, title }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${window.location.origin}/title/${titleId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} · CHIP TV`, url });
        return;
      } catch {
        // המשתמש ביטל את השיתוף - ממשיכים להעתקה.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("הקישור הועתק");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("לא הצלחנו להעתיק את הקישור");
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      onClick={share}
      className="h-12 gap-2 rounded-full border border-white/15 px-5 font-bold text-foreground/85 hover:bg-white/10 hover:text-foreground"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
      {copied ? "הועתק" : "שיתוף"}
    </Button>
  );
}