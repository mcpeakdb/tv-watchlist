// Thin client for the TVmaze public API (https://www.tvmaze.com/api).
// No API key required. We only use read-only endpoints.
const BASE = 'https://api.tvmaze.com';

async function get(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    throw new Error(`TVmaze request failed (${res.status}) for ${path}`);
  }
  return res.json();
}

// Strip the HTML tags TVmaze includes in show/episode summaries.
export function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').trim();
}

// Normalize a raw TVmaze show into the shape our app stores/renders.
export function normalizeShow(show) {
  if (!show) return null;
  return {
    id: show.id,
    name: show.name,
    image: show.image?.medium || show.image?.original || null,
    imageLarge: show.image?.original || show.image?.medium || null,
    status: show.status,
    genres: show.genres || [],
    network: show.network?.name || show.webChannel?.name || null,
    premiered: show.premiered || null,
    rating: show.rating?.average || null,
    summary: stripHtml(show.summary),
    language: show.language || null,
  };
}

// Full-text search. Returns an array of normalized shows.
export async function searchShows(query) {
  const q = query.trim();
  if (!q) return [];
  const results = await get(`/search/shows?q=${encodeURIComponent(q)}`);
  return results.map((r) => normalizeShow(r.show)).filter(Boolean);
}

// Fetch a single show, embedding its next scheduled episode when one exists.
export async function getShow(id) {
  const data = await get(`/shows/${id}?embed=nextepisode`);
  const show = normalizeShow(data);
  show.nextEpisode = data._embedded?.nextepisode
    ? normalizeEpisode(data._embedded.nextepisode, show)
    : null;
  return show;
}

// Normalize a raw TVmaze episode. `show` is optional context for display.
export function normalizeEpisode(ep, show) {
  if (!ep) return null;
  return {
    id: ep.id,
    showId: show?.id ?? null,
    showName: show?.name ?? null,
    showImage: show?.image ?? null,
    name: ep.name,
    season: ep.season,
    number: ep.number,
    airdate: ep.airdate || null, // 'YYYY-MM-DD'
    airstamp: ep.airstamp || null, // ISO datetime
    runtime: ep.runtime || null,
    summary: stripHtml(ep.summary),
  };
}

// Every episode for a show, normalized.
export async function getEpisodes(showId, show) {
  const eps = await get(`/shows/${showId}/episodes`);
  return eps.map((ep) => normalizeEpisode(ep, show)).filter(Boolean);
}
