import { base44 } from "@/api/base44Client";

export const GENRES = [
  "אקשן",
  "דרמה",
  "קומדיה",
  "מתח",
  "מדע בדיוני",
  "פנטזיה",
  "אנימציה",
  "דוקומנטרי",
  "פשע",
  "משפחה",
  "רומנטיקה",
  "ספורט",
  "מוזיקה",
];

export const MATURITY_RATINGS = ["הכל", "7+", "12+", "16+", "18+"];

export function formatDuration(minutes) {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0) return m > 0 ? `${h} ש׳ ${m} דק׳` : `${h} שעות`;
  return `${m} דק׳`;
}

// לוח השידורים: התאריך שנקבע לתכנית, ואם לא נקבע - התאריך שבו נוספה לספרייה.
export function scheduleDate(item) {
  return item?.release_date || item?.created_date || null;
}

export function isUpcoming(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
}

export function formatReleaseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("he-IL", { day: "numeric", month: "long" });
}

export function formatDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString("he-IL", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ערך לשדה datetime-local (בזמן המקומי של הדפדפן).
export function toLocalInputValue(value) {
  const date = value ? new Date(value) : new Date(Date.now() + 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function countdownLabel(value) {
  if (!value) return null;
  const diff = new Date(value).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return null;
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `בעוד ${minutes} דק׳`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `בעוד ${hours} שעות`;
  const days = Math.round(hours / 24);
  return days === 1 ? "מחר" : `בעוד ${days} ימים`;
}

// מצב השידור: ממתין, משודר עכשיו או הסתיים.
export function broadcastState(broadcast, now = Date.now()) {
  if (!broadcast?.starts_at) return "upcoming";
  const start = new Date(broadcast.starts_at).getTime();
  if (Number.isNaN(start)) return "upcoming";
  const minutes = Number(broadcast.duration_minutes) || 150;
  if (now < start) return "upcoming";
  return now <= start + minutes * 60000 ? "live" : "ended";
}

// דירוג ממוצע מתוך הביקורות של תכנית.
export function ratingSummary(reviews) {
  const list = reviews || [];
  if (!list.length) return { average: 0, count: 0 };
  const total = list.reduce((sum, review) => sum + (Number(review.rating) || 0), 0);
  return { average: Math.round((total / list.length) * 10) / 10, count: list.length };
}

export function episodeLabel(episode) {
  return `פרק ${episode.episode_number}${episode.name ? ` · ${episode.name}` : ""}`;
}

// Private video files are never exposed directly: every playback asks for a
// short-lived signed link, valid long enough for a full movie. הקישור נשמר
// בזיכרון לזמן תוקפו, כך שחזרה לאותה תכנית מתחילה מיד בלי המתנה.
const playableCache = new Map();

export async function getPlayableUrl(fileUri) {
  if (!fileUri) return null;
  if (fileUri.startsWith("http")) return fileUri;
  const cached = playableCache.get(fileUri);
  if (cached && cached.expiresAt > Date.now()) return cached.url;
  const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
    file_uri: fileUri,
    expires_in: 3600,
  });
  if (signed_url) playableCache.set(fileUri, { url: signed_url, expiresAt: Date.now() + 50 * 60 * 1000 });
  return signed_url;
}