import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWatchlist } from "@/lib/WatchlistContext";
import { cn } from "@/lib/utils";

// כפתור שמירה לצפייה מאוחרת.
export default function WatchlistButton({ titleId, className }) {
  const { has, toggle } = useWatchlist();
  const saved = has(titleId);

  return (
    <Button
      type="button"
      variant="ghost"
      size="lg"
      onClick={() => toggle(titleId)}
      aria-pressed={saved}
      className={cn(
        "h-12 gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-base font-semibold text-foreground backdrop-blur hover:bg-white/15",
        className
      )}
    >
      {saved ? <Check className="h-5 w-5" aria-hidden="true" /> : <Plus className="h-5 w-5" aria-hidden="true" />}
      {saved ? "ברשימה שלי" : "צפייה מאוחרת"}
    </Button>
  );
}