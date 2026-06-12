import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import useUpcomingEpisodes from '../hooks/useUpcomingEpisodes';
import EpisodeRow from '../components/EpisodeRow';
import { todayKey } from '../utils/dates';
import { colors, spacing, radius } from '../theme';

const calendarTheme = {
  backgroundColor: colors.bg,
  calendarBackground: colors.surface,
  textSectionTitleColor: colors.textDim,
  monthTextColor: colors.text,
  dayTextColor: colors.text,
  textDisabledColor: colors.border,
  todayTextColor: colors.accent,
  selectedDayBackgroundColor: colors.primary,
  selectedDayTextColor: '#fff',
  arrowColor: colors.primary,
  dotColor: colors.primary,
  selectedDotColor: '#fff',
};

export default function CalendarScreen({ navigation }) {
  const { episodes, loading } = useUpcomingEpisodes();
  const [selected, setSelected] = useState(todayKey());
  // Pad the scroll content so the last row clears the bottom tab bar.
  const tabBarHeight = useBottomTabBarHeight();

  // Group upcoming episodes by air date for both the dots and the day list.
  const byDate = useMemo(() => {
    const map = {};
    for (const ep of episodes) {
      if (!ep.airdate) continue;
      (map[ep.airdate] ||= []).push(ep);
    }
    return map;
  }, [episodes]);

  const marked = useMemo(() => {
    const m = {};
    for (const date of Object.keys(byDate)) {
      m[date] = { marked: true, dotColor: colors.primary };
    }
    m[selected] = {
      ...(m[selected] || {}),
      selected: true,
      selectedColor: colors.primary,
    };
    return m;
  }, [byDate, selected]);

  const dayEpisodes = byDate[selected] || [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* The whole page scrolls as one — calendar included. */}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: tabBarHeight + spacing.lg },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Calendar</Text>

        <Calendar
          theme={calendarTheme}
          style={styles.calendar}
          markedDates={marked}
          onDayPress={(day) => setSelected(day.dateString)}
          enableSwipeMonths
        />

        {loading && (
          <ActivityIndicator
            color={colors.primary}
            style={{ marginTop: spacing.md }}
          />
        )}

        <Text style={styles.dayHeading}>{prettyDate(selected)}</Text>

        {dayEpisodes.length > 0 ? (
          dayEpisodes.map((item) => (
            <EpisodeRow
              key={item.id}
              episode={item}
              onPress={() =>
                navigation.navigate('ShowDetail', {
                  showId: item.showId,
                  showName: item.showName,
                })
              }
            />
          ))
        ) : (
          !loading && (
            <View style={styles.empty}>
              <Ionicons
                name="calendar-clear-outline"
                size={36}
                color={colors.textDim}
              />
              <Text style={styles.emptyText}>
                No episodes airing on this day.
              </Text>
            </View>
          )
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function prettyDate(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.lg },
  content: { flexGrow: 1 },
  heading: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  calendar: {
    borderRadius: radius.md,
    overflow: 'hidden',
    paddingBottom: spacing.sm,
  },
  dayHeading: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '600',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  empty: { alignItems: 'center', marginTop: spacing.lg, gap: spacing.sm },
  emptyText: { color: colors.textDim, fontSize: 14 },
});
