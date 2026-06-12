import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWatchList } from '../context/WatchListContext';
import useUpcomingEpisodes from '../hooks/useUpcomingEpisodes';
import EpisodeRow from '../components/EpisodeRow';
import { colors, spacing } from '../theme';

export default function WatchListScreen({ navigation }) {
  const { shows } = useWatchList();
  const { episodes, loading, error, reload } = useUpcomingEpisodes();

  const goToShow = (ep) =>
    navigation.navigate('ShowDetail', {
      showId: ep.showId,
      showName: ep.showName,
    });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>Up Next</Text>
      <Text style={styles.sub}>
        {shows.length} show{shows.length === 1 ? '' : 's'} on your watch list
      </Text>

      {!!error && <Text style={styles.error}>{error}</Text>}

      <FlatList
        data={episodes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={reload}
            tintColor={colors.primary}
          />
        }
        renderItem={({ item }) => (
          <EpisodeRow episode={item} onPress={() => goToShow(item)} />
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ marginTop: spacing.xl }}
            />
          ) : (
            <View style={styles.empty}>
              <Ionicons
                name={shows.length ? 'checkmark-done-outline' : 'add-circle-outline'}
                size={48}
                color={colors.textDim}
              />
              <Text style={styles.emptyText}>
                {shows.length
                  ? 'No upcoming episodes for your shows right now. Pull to refresh.'
                  : 'Your watch list is empty. Head to Discover to add some shows.'}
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
  },
  sub: { color: colors.textDim, fontSize: 14, marginBottom: spacing.md },
  list: { paddingTop: spacing.md, paddingBottom: spacing.xl, flexGrow: 1 },
  error: { color: colors.danger, marginTop: spacing.sm },
  empty: { alignItems: 'center', marginTop: spacing.xl * 2, gap: spacing.md },
  emptyText: {
    color: colors.textDim,
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
