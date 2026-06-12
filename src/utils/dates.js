// Date helpers shared across the list + calendar views.

// Local 'YYYY-MM-DD' for a Date (used as calendar keys).
export function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

// True when an episode airs today or later (i.e. still upcoming).
export function isUpcoming(episode) {
  if (!episode?.airdate) return false;
  return episode.airdate >= todayKey();
}

// Human-friendly air date, e.g. "Mon, Jun 15" or "Today".
export function formatAirDate(airdate) {
  if (!airdate) return 'TBA';
  if (airdate === todayKey()) return 'Today';
  // Parse as local date to avoid timezone drift from the bare date string.
  const [y, m, d] = airdate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

// Days until an episode airs (negative if it already aired).
export function daysUntil(airdate) {
  if (!airdate) return null;
  const [y, m, d] = airdate.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - start) / 86400000);
}

export function formatCountdown(airdate) {
  const days = daysUntil(airdate);
  if (days === null) return '';
  if (days === 0) return 'Airs today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  return 'Aired';
}

export function seasonEpisodeLabel(ep) {
  if (ep?.season == null || ep?.number == null) return '';
  const s = String(ep.season).padStart(2, '0');
  const n = String(ep.number).padStart(2, '0');
  return `S${s}E${n}`;
}
