import { useCallback, useEffect, useState } from 'react';
import { getEpisodes } from '../api/tvmaze';
import { isUpcoming } from '../utils/dates';
import { useWatchList } from '../context/WatchListContext';

// Fetches every watched show's episodes, keeps only upcoming ones, and
// returns them sorted by air date. Shared by the list + calendar views.
export default function useUpcomingEpisodes() {
  const { shows } = useWatchList();
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (shows.length === 0) {
      setEpisodes([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const perShow = await Promise.all(
        shows.map((show) =>
          getEpisodes(show.id, show).catch(() => []) // tolerate a single failure
        )
      );
      const upcoming = perShow
        .flat()
        .filter(isUpcoming)
        .sort((a, b) => a.airstamp?.localeCompare(b.airstamp) || 0);
      setEpisodes(upcoming);
    } catch (e) {
      setError(e.message || 'Failed to load episodes');
    } finally {
      setLoading(false);
    }
  }, [shows]);

  useEffect(() => {
    load();
  }, [load]);

  return { episodes, loading, error, reload: load };
}
