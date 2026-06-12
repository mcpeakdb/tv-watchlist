import React from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useWatchList } from '../context/WatchListContext';
import { colors, spacing, radius } from '../theme';

const NUM_COLUMNS = 3;
const GUTTER = spacing.sm;
const H_PADDING = spacing.lg;
const POSTER_WIDTH =
  (Dimensions.get('window').width - H_PADDING * 2 - GUTTER * (NUM_COLUMNS - 1)) /
  NUM_COLUMNS;

// Grid of every show on the watch list. Tap a poster to open it,
// tap the × badge to remove it.
export default function MyShowsScreen({ navigation }) {
  const { shows, remove } = useWatchList();

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      activeOpacity={0.8}
      onPress={() =>
        navigation.navigate('ShowDetail', {
          showId: item.id,
          showName: item.name,
        })
      }
    >
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterFallback]}>
          <Ionicons name="tv-outline" size={28} color={colors.textDim} />
        </View>
      )}

      <TouchableOpacity
        style={styles.removeBadge}
        onPress={() => remove(item.id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name="close" size={14} color="#fff" />
      </TouchableOpacity>

      <Text style={styles.title} numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <Text style={styles.heading}>My Shows</Text>
      <Text style={styles.sub}>
        {shows.length} show{shows.length === 1 ? '' : 's'}
      </Text>

      <FlatList
        data={shows}
        keyExtractor={(item) => String(item.id)}
        numColumns={NUM_COLUMNS}
        renderItem={renderItem}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name="albums-outline"
              size={48}
              color={colors.textDim}
            />
            <Text style={styles.emptyText}>
              You haven't added any shows yet. Find some in Discover.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: H_PADDING },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  sub: { color: colors.textDim, fontSize: 14, marginBottom: spacing.md },
  list: { paddingBottom: spacing.xl, flexGrow: 1 },
  row: { gap: GUTTER, marginBottom: spacing.lg },
  item: { width: POSTER_WIDTH },
  poster: {
    width: POSTER_WIDTH,
    height: POSTER_WIDTH * 1.45,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  posterFallback: { alignItems: 'center', justifyContent: 'center' },
  removeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(14,17,22,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '500',
    marginTop: spacing.xs,
  },
  empty: { alignItems: 'center', marginTop: spacing.xl * 2, gap: spacing.md },
  emptyText: {
    color: colors.textDim,
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
