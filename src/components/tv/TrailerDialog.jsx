import { useEffect, useState } from "react";
import { Film, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { getPlayableUrl } from "@/lib/tv";

// כפתור טריילר עם נגן בחלון קופץ.
export default function TrailerDialog({ trailerUri, title }) {
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || src) return;
    let alive = true;
    getPlayableUrl(trailerUri)
      .then((url) => {
        if (alive) setSrc(url);
      })
      .catch(() => {
        if (alive) setError("לא הצלחנו לטעון את הטריילר.");
      });
    return () => {
      alive = false;
    };
  }, [open, src, trailerUri]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="lg"
          variant="outline"
          className="h-12 gap-2 rounded-full border-white/20 bg-white/5 px-6 text-base font-bold text-foreground hover:bg-white/10"
        >
          <Film className="h-5 w-5" aria-hidden="true" />
          טריילר
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="font-display text-lg font-black">{title} · טריילר</DialogTitle>
        </DialogHeader>

        {error ? (
          <p className="rounded-xl border border-dashed border-white/15 px-4 py-8 text-center text-sm text-muted-foreground">
            {error}
          </p>
        ) : src ? (
          <video src={src} controls autoPlay playsInline className="w-full rounded-xl bg-black ring-1 ring-white/10" />
        ) : (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            טוען את הטריילר…
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}