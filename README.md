# On Deck — TV episode tracker

Search for TV shows, add them to a watch list, and see when the next episode
of each one airs — as a list and on a calendar. One JavaScript codebase that
runs on **iOS and Android** via Expo (React Native).

## Features

- **Discover** — full-text search of TV shows, add/remove with one tap.
- **Watch List** — "Up Next" list of upcoming episodes across all your shows,
  sorted by air date with a countdown.
- **Calendar** — month view with dots on days that have episodes; tap a day to
  see what airs.
- **Show detail** — synopsis, next episode, and an upcoming-episodes list.
- Watch list is **persisted on-device** (AsyncStorage) — no account needed.

## Data source

[TVmaze API](https://www.tvmaze.com/api) — free, public, **no API key
required**. Endpoints used: `/search/shows`, `/shows/:id?embed=nextepisode`,
`/shows/:id/episodes`.

## Running it

```bash
npm install
npm start            # opens Expo Dev Tools; scan the QR with Expo Go
# or target a platform directly:
npm run ios          # iOS simulator (requires macOS + Xcode)
npm run android      # Android emulator / device
```

The fastest way to try it on a real phone: install **Expo Go** (App
Store / Play Store), run `npm start`, and scan the QR code.

## Project layout

```
App.js                       Navigation: bottom tabs + detail stack, dark theme
src/
  api/tvmaze.js              TVmaze client + response normalizers
  context/WatchListContext.js  Watch list state, persisted via AsyncStorage
  hooks/useUpcomingEpisodes.js Aggregates upcoming episodes across saved shows
  screens/
    SearchScreen.js          Discover / search
    WatchListScreen.js       "Up Next" list
    CalendarScreen.js        Month calendar + per-day episodes
    ShowDetailScreen.js      Single show details
  components/                ShowCard, EpisodeRow
  utils/dates.js             Air-date formatting / countdown helpers
  theme.js                   Colors + spacing tokens
```

## Tech

Expo SDK 56 · React Native 0.85 · React Navigation 7 · react-native-calendars ·
AsyncStorage.

## Ideas / next steps

- Local push notifications the day an episode airs (`expo-notifications`).
- "Mark as watched" / episode progress tracking.
- Filter the calendar to a single show; week view.
- Cache episode data so the lists load instantly offline.
