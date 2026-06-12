import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';
import {
  formatAirDate,
  formatCountdown,
  seasonEpisodeLabel,
} from '../utils/dates';

// One upcoming episode in the "Up Next" list view.
export default function EpisodeRow({ episode, onPress }) {
  return (
    <TouchableOpacity
      style={styles.row}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {episode.showImage ? (
        <Image source={{ uri: episode.showImage }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, styles.thumbFallback]}>
          <Ionicons name="tv-outline" size={20} color={colors.textDim} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.show} numberOfLines={1}>
          {episode.showName}
        </Text>
        <Text style={styles.ep} numberOfLines={1}>
          {seasonEpisodeLabel(episode)}
          {episode.name ? ` · ${episode.name}` : ''}
        </Text>
        <Text style={styles.date}>{formatAirDate(episode.airdate)}</Text>
      </View>

      <View style={styles.countdownWrap}>
        <Text style={styles.countdown}>
          {formatCountdown(episode.airdate)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  thumb: {
    width: 48,
    height: 68,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  thumbFallback: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: spacing.md },
  show: { color: colors.text, fontSize: 15, fontWeight: '600' },
  ep: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  date: { color: colors.primary, fontSize: 12, marginTop: 4, fontWeight: '600' },
  countdownWrap: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
  },
  countdown: { color: colors.text, fontSize: 11, fontWeight: '600' },
});
