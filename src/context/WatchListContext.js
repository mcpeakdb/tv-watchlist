import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@tv_watchlist/shows';
const WatchListContext = createContext(null);

// Holds the user's saved shows and persists them to the device.
export function WatchListProvider({ children }) {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load saved shows once on startup.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setShows(JSON.parse(raw));
      } catch (e) {
        console.warn('Failed to load watch list', e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Persist whenever the list changes (after the initial load).
  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(shows)).catch((e) =>
      console.warn('Failed to save watch list', e)
    );
  }, [shows, loading]);

  const isWatched = useCallback(
    (id) => shows.some((s) => s.id === id),
    [shows]
  );

  const add = useCallback((show) => {
    setShows((prev) =>
      prev.some((s) => s.id === show.id) ? prev : [...prev, show]
    );
  }, []);

  const remove = useCallback((id) => {
    setShows((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const toggle = useCallback((show) => {
    setShows((prev) =>
      prev.some((s) => s.id === show.id)
        ? prev.filter((s) => s.id !== show.id)
        : [...prev, show]
    );
  }, []);

  const value = useMemo(
    () => ({ shows, loading, isWatched, add, remove, toggle }),
    [shows, loading, isWatched, add, remove, toggle]
  );

  return (
    <WatchListContext.Provider value={value}>
      {children}
    </WatchListContext.Provider>
  );
}

export function useWatchList() {
  const ctx = useContext(WatchListContext);
  if (!ctx) {
    throw new Error('useWatchList must be used within a WatchListProvider');
  }
  return ctx;
}
