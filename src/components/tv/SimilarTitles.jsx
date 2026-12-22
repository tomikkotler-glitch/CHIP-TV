import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import Row from "@/components/tv/Row";

// כותרים דומים לתכנית הנוכחית, לפי חפיפת ז'אנרים ואותו סוג תוכן.
export default function SimilarTitles({ current }) {
  const [items, setItems] = useState([]);

  useEffect(() => {
    let alive = true;
    const genres = new Set(current.genres || []);
    base44.entities.Title
      .filter({}, { sort: "-created_date", limit: 200 })
      .then((page) => {
        if (!alive) return;
        setItems(
          page.items
            .filter((item) => item.id !== current.id)
            .map((item) => ({
              item,
              score:
                (item.genres || []).filter((genre) => genres.has(genre)).length * 2 +
                (item.type === current.type ? 1 : 0),
            }))
            .sort((a, b) => b.score - a.score)
            .slice(0, 14)
            .map((entry) => entry.item)
        );
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [current.id]);

  return <Row title="כותרים דומים" items={items} />;
}