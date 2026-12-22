import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";

const WatchlistContext = createContext(null);

// רשימת הצפייה של המשתמש: נטענת פעם אחת לכל האתר כדי שכל כרטיס יידע את מצבו.
export function WatchlistProvider({ children }) {
  const [ids, setIds] = useState([]);

  useEffect(() => {
    let alive = true;
    base44.entities.Watchlist.list("-created_date", 300)
      .then((records) => {
        if (alive) setIds(records.map((record) => record.title_id).filter(Boolean));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const toggle = useCallback(
    async (titleId) => {
      const saved = ids.includes(titleId);
      setIds((prev) => (saved ? prev.filter((id) => id !== titleId) : [...prev, titleId]));
      try {
        if (saved) {
          await base44.entities.Watchlist.deleteMany({ title_id: titleId });
        } else {
          await base44.entities.Watchlist.create({ title_id: titleId });
        }
      } catch {
        setIds((prev) => (saved ? [...prev, titleId] : prev.filter((id) => id !== titleId)));
      }
    },
    [ids]
  );

  const value = useMemo(
    () => ({ ids, has: (titleId) => ids.includes(titleId), toggle }),
    [ids, toggle]
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  return useContext(WatchlistContext) || { ids: [], has: () => false, toggle: async () => {} };
}