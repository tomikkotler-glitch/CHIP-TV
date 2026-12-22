import { base44 } from "@/api/base44Client";

export const RESUME_MIN_SECONDS = 20;
const COMPLETE_RATIO = 0.95;

export function formatPosition(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

function queryFor({ titleId, episodeId, profileId }) {
  return { title_id: titleId, episode_id: episodeId || "", profile_id: profileId || "" };
}

// ההתקדמות של התכנית הזו בפרופיל הנוכחי.
export async function loadProgress(titleId, profileId) {
  const page = await base44.entities.Progress.filter(
    { title_id: titleId, profile_id: profileId || "" },
    { sort: "-updated_date", limit: 200 }
  );
  return page.items;
}

// כל מה שהתחילו לראות בפרופיל, עבור שורת "המשך לצפייה".
export async function loadProfileProgress(profileId) {
  const page = await base44.entities.Progress.filter(
    { profile_id: profileId || "" },
    { sort: "-updated_date", limit: 100 }
  );
  return page.items;
}

export function progressMap(records) {
  const map = new Map();
  (records || []).forEach((record) => {
    if (record.episode_id) map.set(record.episode_id, record);
  });
  return map;
}

export async function saveProgress({ titleId, episodeId, profileId, position, duration, completed }) {
  if (!titleId) return null;
  const query = queryFor({ titleId, episodeId, profileId });
  const existing = await base44.entities.Progress.filter(query, { limit: 1 });
  const record = existing.items[0];
  const seconds = Math.max(0, Math.round(Number(position) || 0));
  const total = Math.max(0, Math.round(Number(duration) || 0));
  const payload = {
    ...query,
    position_seconds: seconds,
    duration_seconds: total,
    completed: completed ?? (total > 0 && seconds / total >= COMPLETE_RATIO),
  };
  if (record) return base44.entities.Progress.update(record.id, payload);
  return base44.entities.Progress.create(payload);
}

export async function setWatched({ titleId, episodeId, profileId, watched, duration }) {
  if (watched) {
    return saveProgress({
      titleId,
      episodeId,
      profileId,
      position: duration || 0,
      duration: duration || 0,
      completed: true,
    });
  }
  const query = queryFor({ titleId, episodeId, profileId });
  const existing = await base44.entities.Progress.filter(query, { limit: 50 });
  await Promise.all(existing.items.map((record) => base44.entities.Progress.delete(record.id)));
  return null;
}