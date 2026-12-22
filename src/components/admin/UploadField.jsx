import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/tv/SignedImage";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export default function UploadField({ label, kind = "image", value, onChange, accept, hint }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange(file_uri);
    } catch {
      setError("ההעלאה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>

      <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-secondary/40 p-2.5">
        {kind === "image" && value ? (
          <SignedImage uri={value} className="h-12 w-12 rounded-lg object-cover" />
        ) : (
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/5 text-muted-foreground">
            <Upload className="h-5 w-5" aria-hidden="true" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-foreground/80">
            {busy
              ? "מעלה קובץ…"
              : value
                ? kind === "video"
                  ? "קובץ וידאו הועלה"
                  : "תמונה הועלתה"
                : hint || "לא נבחר קובץ"}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-7 px-2 text-xs"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : value ? "החלפה" : "בחירת קובץ"}
            </Button>
            {value && !busy && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 gap-1 px-2 text-xs text-muted-foreground hover:text-destructive"
                onClick={() => onChange("")}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                הסרה
              </Button>
            )}
          </div>
        </div>
      </div>

      {error ? <p className="text-xs text-destructive">{error}</p> : null}

      <input
        ref={inputRef}
        type="file"
        accept={accept || (kind === "video" ? "video/*" : "image/*")}
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}