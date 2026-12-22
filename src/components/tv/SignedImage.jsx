import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";
import { getPlayableUrl } from "@/lib/tv";

// Catalog artwork is stored privately, so every image asks for a short-lived
// link once and reuses it for the rest of the session.
const cache = new Map();

export default function SignedImage({ uri, alt = "", className, fittingType = "fill" }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (!uri) {
      setSrc(null);
      return;
    }
    if (uri.startsWith("http")) {
      setSrc(uri);
      return;
    }
    const cached = cache.get(uri);
    if (cached) {
      setSrc(cached);
      return;
    }
    let alive = true;
    getPlayableUrl(uri).then((url) => {
      if (url) cache.set(uri, url);
      if (alive) setSrc(url);
    });
    return () => {
      alive = false;
    };
  }, [uri]);

  if (!src) return <div className={cn("bg-card", className)} aria-hidden="true" />;

  return <Image src={src} alt={alt} fittingType={fittingType} className={className} />;
}