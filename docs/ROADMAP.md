# Roadmap

This roadmap turns Greedy Snake into a polished game that players come back to.
Work happens in small pull requests during the week, and the weekly release merges
them into `main`, which updates the live page. Items near the top come first.

## State of the game on 2026-12-20

- Platform: a static web page on GitHub Pages. HTML5 Canvas, plain JavaScript, Web Audio. No build step and no packages.
- Code: one 3,300-line file, `game.js`, wrapped in one function. Rendering, input, sound and rules live side by side.
- What works: Normal, Endless and (new) Daily modes, four boards, food, combos, rocks, nine power-ups, four monsters, boost, Endless perks, mobile swipe controls, auto-pause and per-mode best scores.
- Gaps found in the review:
  - A phone has no way to mute the sound. Mute is only the M key.
  - A new player meets about fifteen systems at once with no explanation inside the game.
  - Nothing carries over between games except the best score, so there is little reason to come back.
  - The page does not work offline and cannot be added to a home screen as an app.
  - The single large file makes changes slow and risky. Tests now exist, but they test only through the page.
  - Colour is the only way to tell portal pairs and monster kinds apart.

## Phase 1: Retention and first impressions (next 4 weeks)

1. Settings panel with a mute button for phones, a sound volume slider, a reduced-motion switch (no screen shake and fewer particles) and a colour-blind friendly marking for portals. Done: the mute button (1.3.0), and reduced motion and portal symbols (December 23).
2. How to play: a short first-run guide, then a "New!" card the first time each power-up, monster or rock appears. The first-time tips are built (December 20). A short how-to-play page on the start screen is still to do.
3. Lifetime statistics and achievements, for example "Eat 100 monsters", "Eat 50 golden apples" or "Reach a 7-day daily streak". Shown on a new Progress screen. Built on December 22, with 13 achievements and a progress screen.
4. Unlockable snake skins and board themes earned through achievements and play. This is the base for any later cosmetic store.
5. Progressive Web App: a web manifest, an icon and a service worker, so the game works offline and can be installed on a phone home screen. Done in the `play-store` pull request, together with the Google Play preparation.

6. Phone layout follow-ups from the December 21 phone test: move the pause button closer to the thumbs, and let the player pick a board from a list instead of tapping through four boards one by one. The board picker is built (December 25), and the pause button is in the arrow pad (December 26).

## Phase 2: Depth (weeks 5 to 8)

1. Campaign: 30 hand-made levels with a goal each (for example "eat 15 food without using a portal"), one to three stars per level, unlocked in order.
2. Daily Challenge modifiers: one twist per day, such as double rocks, fast monsters or ghost start, with a share-your-score text that players can copy.
3. Difficulty settings for speed and for the monsters.
4. Balance pass with data from the autopilot: average score and game length per mode and board.

## Phase 3: Code health (alongside the phases above)

1. Split `game.js` into ES modules (rules, renderer, input, sound, UI) with no build step.
2. Unit tests for the rules modules, on top of the current autopilot tests.
3. A performance check on low-end phones: steady 60 frames per second with the most monsters and particles.

## Phase 4: Reach and revenue (only with Kexin's yes)

These are ideas only. Each one needs her approval before any work starts, because they involve accounts, money, user data or publishing.

- Online leaderboards for the Daily Challenge. This needs a small server or a hosted database, and an account with a provider.
- Publishing to web game portals such as itch.io, CrazyGames or Poki. Portals share ad revenue but need an account and their own SDK.
- Packaging as an Android or iOS app (for example with Capacitor). This needs developer accounts, which cost money.
- Cosmetic purchases (skins, board themes) or a one-time "supporter pack". No paid power-ups, so the Daily Challenge stays fair.
- Rewarded ads, such as "watch an ad to continue once". This needs an ad SDK that collects user data.
- Privacy-friendly analytics to see where players stop. This collects user data.
