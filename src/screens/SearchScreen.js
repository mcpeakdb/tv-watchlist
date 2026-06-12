import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { searchShows } from '../api/tvmaze';
import { useWatchList } from '../context/WatchListContext';
import ShowCard from '../components/ShowCard';
import { colors, spacing } from '../theme';

export default function SearchScreen({ navigation }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searched, setSearched] = useState(false);
  const { isWatched, toggle } = useWatchList();
  const debounceRef = useRef(null);

  const runSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const shows = await searchShows(q);
      setResults(shows);
      setSearched(true);
    } catch (e) {
      setError(e.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce so we don't fire a request on every keystroke.
  const onChange = useCallback(
    (text) => {
      setQuery(text);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => runSearch(text), 400);
    },
    [runSearch]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>Discover</Text>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textDim} />
        <TextInput
          style={styles.input}
          placeholder="Search TV shows…"
          placeholderTextColor={colors.textDim}
          value={query}
          onChangeText={onChange}
          returnKeyType="search"
          onSubmitEditing={() => runSearch(query)}
          autoCorrect={false}
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => onChange('')}>
            <Ionicons name="close-circle" size={18} color={colors.textDim} />
          </TouchableOpacity>
        )}
      </View>

      {loading && (
        <ActivityIndicator
          color={colors.primary}
          style={{ marginTop: spacing.lg }}
        />
      )}

      {!!error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={results}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <ShowCard
            show={item}
            watched={isWatched(item.id)}
            onAction={() => toggle(item)}
            onPress={() =>
              navigation.navigate('ShowDetail', {
                showId: item.id,
                showName: item.name,
              })
            }
          />
        )}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <Ionicons
                name={searched ? 'sad-outline' : 'tv-outline'}
                size={48}
                color={colors.textDim}
              />
              <Text style={styles.emptyText}>
                {searched
                  ? 'No shows found. Try another title.'
                  : 'Search for a show to add it to your watch list.'}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    color: colors.text,
    fontSize: 16,
    paddingVertical: spacing.md,
  },
  list: { paddingTop: spacing.lg, paddingBottom: spacing.xl },
  error: { color: colors.danger, marginTop: spacing.md },
  empty: { alignItems: 'center', marginTop: spacing.xl * 2, gap: spacing.md },
  emptyText: {
    color: colors.textDim,
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
