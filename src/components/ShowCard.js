import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';

// A show row used in search results and the watch list.
// `actionIcon` toggles between "add" (+) and "remove" (check) states.
export default function ShowCard({ show, onPress, onAction, watched }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {show.image ? (
        <Image source={{ uri: show.image }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterFallback]}>
          <Ionicons name="tv-outline" size={28} color={colors.textDim} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {show.name}
        </Text>
        {!!show.network && (
          <Text style={styles.meta} numberOfLines={1}>
            {show.network}
          </Text>
        )}
        <View style={styles.tagRow}>
          {!!show.status && (
            <Text style={styles.tag}>{show.status}</Text>
          )}
          {!!show.premiered && (
            <Text style={styles.meta}>{show.premiered.slice(0, 4)}</Text>
          )}
          {show.rating != null && (
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={12} color={colors.accent} />
              <Text style={styles.meta}>{show.rating}</Text>
            </View>
          )}
        </View>
      </View>

      {onAction && (
        <TouchableOpacity
          style={[styles.actionBtn, watched && styles.actionBtnOn]}
          onPress={onAction}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={watched ? 'checkmark' : 'add'}
            size={22}
            color={watched ? '#fff' : colors.primary}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    alignItems: 'center',
  },
  poster: {
    width: 56,
    height: 80,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
  },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: spacing.md, justifyContent: 'center' },
  title: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.textDim, fontSize: 12, marginTop: 2 },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  tag: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: colors.primaryDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  actionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  actionBtnOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
