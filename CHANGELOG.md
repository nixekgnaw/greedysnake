# Changelog

Every change to the game is listed here, newest first. Changes collect under
"Unreleased" during the week and move under a version number at the weekly release.
At each release, also set `versionName` in `android-app/app/build.gradle` to the new
version number. A test fails if they differ. Raise `versionCode` by one only when a new
bundle is uploaded to Google Play.

## Unreleased

### 2026-12-26 (Friday run)

- On phones in portrait, the pause button now sits in the lower left corner of the arrow pad, within reach of the thumbs, in place of the score line at the top. It pauses and resumes the game, and it shows the play icon while the game is paused.
- Added two tests. This finishes roadmap item 6 of Phase 1.

### 2026-12-25 (Thursday run)

- The Board button now opens a board picker: all five boards show as buttons in place of the settings row, and one tap picks a board. Before, the button stepped through the boards one at a time. The Up and Down keys still step through them.
- Fixed a test that failed now and then on the Crossroads board. The test player planned its path without portals, so it could walk into a portal, turn back and meet the same portal again forever. It now steps around portals. The game itself was not affected.
- Added two tests. This is the second part of roadmap item 6 of Phase 1.

### 2026-12-24 (Wednesday run)

- New board: Crossroads. It has four corner walls and three portal pairs, so it is the first board where all three portal symbols appear. Pick it with the Board button.
- On a short screen in landscape, the achievements on the Progress screen sit in two columns, so most of them show without scrolling.
- Added two tests, and the two-minute autopilot test now also plays the new board.

### 2026-12-23 (phone test of the week's work)

The week's branch was played in a browser at phone sizes (360 by 800 and 412 by 915 pixels), through every screen and mode. The test found these problems, and they are fixed:

- The Progress screen was shrunk to fit inside the board, so its text was about 8 pixels high at 360 pixels wide, the list had to be scrolled, and the Back button was 30 pixels high. On a phone the screen now also covers the arrow pad and the boost button, which have no use there. The text keeps its full size, all 13 achievements show without scrolling at both sizes, and the Back button is 48 pixels high. On other screens the list scrolls inside the board.
- The statistics on the Progress screen are a table of six numbers with their labels, instead of one long line that wrapped in the middle.
- Locked achievements were drawn at about half strength and were hard to read. They now use the full text color. An unlocked achievement has a filled star and a tinted background.
- The Android back button on the Progress screen closed the app when no game had been played yet. The Progress screen now adds its own history entry, so the back button returns to the start screen. The Back button and the Escape key remove that entry again.
- The Progress button read "Progress:0 of 13" without a space, and it sat 6 pixels lower than the "Send feedback" link next to it. Both are fixed.
- The portal symbols were about 5 pixels wide on a phone and had the same color as the ring around them, so a dot and a triangle looked alike. The symbols are now a third larger and use the dark text color.
- Added six tests and updated one, for the Progress screen layout, the back button and the portal symbols. The test harness can now stand in for the browser history.

### 2026-12-23 (Tuesday run)

- Each portal pair now has its own symbol in the middle: a dot, a triangle or a square. Players who cannot tell the portal colors apart can still see which two portals belong together.
- The game follows the system setting for reduced motion. When it is on, the board does not shake, explosions and bursts use a third of the particles, the portals stop spinning, and the screen animations are turned off.
- Added four tests. This finishes roadmap item 1 of Phase 1.

### 2026-12-22 (Monday run)

- Added lifetime statistics and achievements. The game now counts, over every game on the device, the games played, foods and monsters eaten, rocks crushed, the best combo, the longest snake and the best score.
- Thirteen achievements unlock from those numbers, for example "Hungry" (eat 100 foods), "Monster Hunter" (eat 50 monsters), "Long Snake" (grow to 20 segments) and "Full Week" (finish the Daily Challenge 7 days in a row). Each new achievement is announced once with a line on the board. One that is earned at game over is announced at the start of the next game.
- A new "Progress" button next to "Send feedback" opens a progress screen with the statistics and the list of achievements. Back, Escape or the Android back button returns to the start screen.
- Added eight tests for the statistics, the achievements and the progress screen. This is roadmap item 3 of Phase 1.

### 2026-12-21 (phone test fixes)

A test on a phone-sized touch screen (360 by 800 and 412 by 915 pixels) found these problems, and they are fixed:

- The Board and Monsters buttons and the "Send feedback" link are now at least 44 pixels high on touch screens, so they are easy to tap.
- The Board and Monsters buttons, and the daily line, now sit above the mode buttons. A tap on a mode starts the game at once, so the settings come first.
- The mode buttons never shrink so far that "Normal" or "Endless" touches the border. Their hints are 12 pixels instead of 11, with shorter words.
- The arrow pad also shrinks with the screen width, so the left arrow and the boost button keep about 12 pixels from the screen edges on narrow phones.
- The game over screen no longer repeats the best score, which is already on the score line above the board. The title is "Game Over" in every mode, the daily line reads "Daily streak: 3 days", and the message says "Tap a mode to play again".
- The daily line on the start screen is shorter ("Today's board: Ring · Streak: 3 days"), and the number of days never ends up alone on a second line.
- First-time tips use slightly bigger text on small boards, stay hidden behind the pause screen, and a new tip explains Boost once the snake is long enough to use it.
- Added six tests.

### 2026-12-21

- Google Play uploads are now automatic. When a release changes the version number, GitHub builds and signs the Android app, uploads it to the closed test and sends it to Google review.
- The Android app is now a regular Android app with the game files inside it, in place of the web-based build. It works offline from the first launch, opens "Send feedback" in the browser, and keeps the same package name and upload key. Version code 2.

## 1.4.0 (released 2026-12-21)

### 2026-12-21

- The game over screen leaves out statistics that are zero. A longest combo shows only when there was a combo, and monsters eaten shows only when the snake ate one. When nothing is left, the statistics line is gone.
- After a Daily Challenge, the streak now shows once. The line with today's board and the streak under the mode buttons is hidden on that game over screen, because the score area already shows the streak. "A new challenge starts at midnight" is now "Next challenge at midnight".
- Checked the start, Daily, pause and game over screens in a desktop browser 500 pixels wide. The phone layout with the arrow pad needs a touch screen, which this check could not copy.
- Added three tests for the game over screen.

### 2026-12-20 (night)

- Added first-time tips. The first time a player meets something new, a short line on the board explains it: how to steer at the start of the first game, walls and portals, the first rock, the first combo, each of the nine power-ups and each of the four monsters. The game keeps running while a tip shows, each tip shows for four seconds, and each one shows only once per device. The tip sits in the half of the board away from the snake's head, so it never hides what is right in front of the snake. Endless mode words the wall and rock tips for its own rules. This is the first part of roadmap item 2 of Phase 1.
- Added five tests for the tips.

## 1.3.0 (released 2026-12-21)

### 2026-12-21 (evening)

- Removed the rival snake, the computer-controlled snake that raced the player for food. Its on and off button, its R key, its sounds and its "Rivals trapped" statistic are gone, and the saved setting is cleared. The Daily Challenge now has only the monsters switched on.
- Phones in portrait: the board now fills the width of the screen, the score line sits just above it, and a new arrow pad with the boost button sits just below it. The arrow pad grows on taller phones, so there are no large empty bands above and below. A swipe anywhere on the screen also steers.
- The pause screen now shows only "Paused" with Resume, Restart and Menu buttons. Menu leaves the game and returns to the start screen.
- The game over screen shows the score first, then "Play again" and the mode buttons, without the mode descriptions.
- Added a sound on and off button next to the pause button, so phone players can mute the game. The "MUTE" label on the board is gone.
- The Android back button, and the browser back button, now pause a running game instead of closing the app. Back on the pause or game over screen goes to the menu.
- Bigger touch targets for the score line buttons, the option buttons and the feedback link. The page keeps clear of notches and the gesture bar.
- App icon: the Android launcher icon artwork is larger, and it was checked in circle and rounded square shapes. Added a one-color icon to the web app manifest. The Android navigation bar no longer shows a dark divider line.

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
