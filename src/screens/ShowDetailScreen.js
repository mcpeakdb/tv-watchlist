import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getShow, getEpisodes } from '../api/tvmaze';
import { useWatchList } from '../context/WatchListContext';
import {
  formatAirDate,
  formatCountdown,
  isUpcoming,
  seasonEpisodeLabel,
  toDateKey,
  todayKey,
} from '../utils/dates';
import { colors, spacing, radius } from '../theme';

export default function ShowDetailScreen({ route }) {
  const { showId } = route.params;
  const { isWatched, toggle } = useWatchList();
  const [show, setShow] = useState(null);
  const [upcoming, setUpcoming] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const s = await getShow(showId);
        if (!active) return;
        setShow(s);
        const eps = await getEpisodes(showId, s);
        if (!active) return;
        setUpcoming(eps.filter(isUpcoming).slice(0, 12));
        // Episodes that aired within the last month, newest first.
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        const cutoff = toDateKey(oneMonthAgo);
        const today = todayKey();
        setRecent(
          eps
            .filter(
              (ep) => ep.airdate && ep.airdate < today && ep.airdate >= cutoff
            )
            .sort((a, b) => b.airdate.localeCompare(a.airdate))
        );
      } catch (e) {
        if (active) setError(e.message || 'Failed to load show');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [showId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (error || !show) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || 'Show not found.'}</Text>
      </View>
    );
  }

  const watched = isWatched(show.id);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          {show.imageLarge ? (
            <Image source={{ uri: show.imageLarge }} style={styles.poster} />
          ) : (
            <View style={[styles.poster, styles.posterFallback]}>
              <Ionicons name="tv-outline" size={40} color={colors.textDim} />
            </View>
          )}
          <View style={styles.headerInfo}>
            <Text style={styles.title}>{show.name}</Text>
            {!!show.network && (
              <Text style={styles.meta}>{show.network}</Text>
            )}
            <View style={styles.metaRow}>
              {!!show.status && (
                <Text style={styles.badge}>{show.status}</Text>
              )}
              {show.rating != null && (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={13} color={colors.accent} />
                  <Text style={styles.meta}>{show.rating}</Text>
                </View>
              )}
            </View>
            {!!show.genres?.length && (
              <Text style={styles.meta}>{show.genres.join(' · ')}</Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          style={[styles.watchBtn, watched && styles.watchBtnOn]}
          onPress={() => toggle(show)}
        >
          <Ionicons
            name={watched ? 'checkmark' : 'add'}
            size={20}
            color="#fff"
          />
          <Text style={styles.watchBtnText}>
            {watched ? 'On Watch List' : 'Add to Watch List'}
          </Text>
        </TouchableOpacity>

        {!!show.nextEpisode && (
          <View style={styles.nextCard}>
            <Text style={styles.nextLabel}>NEXT EPISODE</Text>
            <Text style={styles.nextTitle}>
              {seasonEpisodeLabel(show.nextEpisode)}
              {show.nextEpisode.name ? ` · ${show.nextEpisode.name}` : ''}
            </Text>
            <Text style={styles.nextDate}>
              {formatAirDate(show.nextEpisode.airdate)} ·{' '}
              {formatCountdown(show.nextEpisode.airdate)}
            </Text>
          </View>
        )}

        {!!show.summary && (
          <>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.summary}>{show.summary}</Text>
          </>
        )}

        <Text style={styles.sectionTitle}>Upcoming Episodes</Text>
        {upcoming.length === 0 ? (
          <Text style={styles.meta}>No upcoming episodes scheduled.</Text>
        ) : (
          upcoming.map((ep) => (
            <View key={ep.id} style={styles.epRow}>
              <View style={styles.epLeft}>
                <Text style={styles.epCode}>{seasonEpisodeLabel(ep)}</Text>
                <Text style={styles.epName} numberOfLines={1}>
                  {ep.name || 'TBA'}
                </Text>
              </View>
              <Text style={styles.epDate}>{formatAirDate(ep.airdate)}</Text>
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>Recent Episodes</Text>
        {recent.length === 0 ? (
          <Text style={styles.meta}>No episodes aired in the last month.</Text>
        ) : (
          recent.map((ep) => (
            <View key={ep.id} style={styles.epRow}>
              <View style={styles.epLeft}>
                <Text style={styles.epCode}>{seasonEpisodeLabel(ep)}</Text>
                <Text style={styles.epName} numberOfLines={1}>
                  {ep.name || 'TBA'}
                </Text>
              </View>
              <Text style={styles.epDate}>{formatAirDate(ep.airdate)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  header: { flexDirection: 'row', gap: spacing.md },
  poster: {
    width: 110,
    height: 156,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, justifyContent: 'center', gap: spacing.xs },
  title: { color: colors.text, fontSize: 22, fontWeight: '700' },
  meta: { color: colors.textDim, fontSize: 13 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  badge: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  watchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryDim,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
  watchBtnOn: { backgroundColor: colors.success },
  watchBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  nextCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  nextLabel: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  nextTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '600',
    marginTop: spacing.xs,
  },
  nextDate: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  summary: { color: colors.textDim, fontSize: 14, lineHeight: 21 },
  epRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  epLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  epCode: { color: colors.primary, fontSize: 13, fontWeight: '700', width: 56 },
  epName: { color: colors.text, fontSize: 14, flex: 1 },
  epDate: { color: colors.textDim, fontSize: 13, marginLeft: spacing.sm },
});
