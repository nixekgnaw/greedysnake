# Changelog

Every change to the game is listed here, newest first. Changes collect under
"Unreleased" during the week and move under a version number at the weekly release.

## Unreleased

Nothing yet.

## 1.2.0 (released 2026-12-21)

### 2026-12-21

- Fixed the game over screen on small phones. Its text ran past the board and covered the score line at the top. The screen now scales down to fit inside the board, and the score, the best score and the run statistics take fewer lines.
- Added a "Send feedback" link to the start and game over screens. It opens a feedback form on the GitHub issues page and fills in whether the player uses the Android app, an installed web app or a browser.
- Checked the start screen, the three mode buttons and the game over screen at phone sizes from 320 to 412 pixels wide, in portrait and landscape, with real taps in a mobile browser.

### 2026-12-20

- The game is now an installable web app. A web app manifest, app icons and a service worker let players add it to a phone home screen and play offline after the first visit. This is roadmap item 5 of Phase 1.
- Added a privacy policy page in English and Chinese.
- Prepared the Google Play release: the Android app settings for Bubblewrap, the store texts in English and Chinese, a store icon, feature graphics and phone screenshots, and a publishing guide in docs/GOOGLE_PLAY.md.

## 1.1.0 (released 2026-12-20)

### 2026-12-20

- Added the Daily Challenge, a third mode next to Normal and Endless. Every player gets the same run on the same day: the board is picked by the date, the rival and the monsters are always on, and the food, power-ups, rocks and monsters come from a sequence seeded by the date.
- The Daily Challenge keeps today's best score and a streak of days in a row with a finished run. The start screen shows today's board and the streak, and the game over screen shows the streak.
- The left and right keys now step through all three modes on the start screen.
- Gameplay randomness now goes through one random source, so a run can be replayed from a seed. Visual effects still use plain randomness.
- Added automated tests that run in Node with no packages. An autopilot plays every mode on every board for two minutes of game time, and other tests check the Daily Challenge rules. GitHub Actions runs them on every pull request.
- Added this changelog and a development roadmap in docs/ROADMAP.md.

## Before 2026-12-20

The game already had Normal and Endless modes, four boards with portals, nine kinds of food, combo chains, rocks, nine power-ups, four monsters, a rival snake, boost, Endless perks, sound effects and mobile controls. See the closed pull requests 1 to 14 for the history.
