# Greedy Snake

A minimalist snake game with Monument Valley-inspired aesthetics, smooth animations, and synthesized sound effects. Built with vanilla HTML5 Canvas + JavaScript — zero dependencies.

## Play Online

**https://nixekgnaw.github.io/greedysnake/**

Open the link in any modern browser (desktop or mobile) and start playing.

## Controls

| Action | Desktop | Mobile |
|--------|---------|--------|
| Move | Arrow keys / WASD | Swipe anywhere, or the arrow pad under the board |
| Choose mode | Left / Right arrow on the start screen | Tap a mode button |
| Start / Restart | Space / Enter | Tap |
| Boost | Space, Shift or B | Boost button under the board |
| Choose a board (Normal and Endless) | Up / Down on the start screen | Board button, then tap a board |
| Monsters on or off | K on the start screen | Monsters button |
| Pick a perk (Endless) | 1, 2, 3, or arrows and Enter | Tap a perk |
| Pause / Resume | Esc / P, or the pause button | Pause button in the lower left corner of the arrow pad, or the Android back button. The pause screen has Resume, Restart and Menu |
| Mute | M, or the sound button | Sound button next to the pause button |

## Features

- Three modes: Normal, Endless and Daily
  - Normal: any crash ends the game
  - Endless: biting yourself cuts the snake at the bite point instead of ending the game. After a bite, the score drops to match the new length and the speed returns to the starting speed
  - Daily Challenge: one run with Normal rules that is the same for every player on the same day. The board changes every day, and the monsters are always on. The food, power-ups, rocks and monsters come from a sequence seeded by the date. The game keeps today's best score and a streak of days in a row with a finished Daily Challenge
- Wrapping edges: the snake passes through the board edges, which are marked with a dashed border
- Smooth interpolated movement at 60fps
- Particle effects on eat and death
- Nine kinds of food: apple, cherries, grapes, watermelon, orange, strawberry, donut, cupcake and a rare sparkling golden apple worth 3 points. Each food pops in and bobs gently
- Combo chains: eat the next food before the combo bar at the bottom runs out to raise the combo. Each food in a chain gives up to 3 extra points. The combo does not make the snake faster
- Rocks: after 8 foods, a new rock appears every 4 foods, up to 14 rocks. A rock never appears near the head or in its straight path. In Normal mode a rock ends the game. In Endless mode the rock breaks and the snake loses its back half
- Nine power-ups. Timed ones: the brown hammer turns on crush mode, where the snake grows stone teeth and eats rocks for 2 points each with a crunch, until the timer runs out. It appears only when there are at least 3 rocks. Other timed ones: the gold star doubles the score, the blue clock slows the snake down, the purple ghost passes through rocks and the body, the red magnet pulls nearby food and berries toward the head, and the snowflake freezes every monster. Instant ones: the bomb breaks rocks and monsters near the head and shakes the board, the berries scatter 5 bonus berries worth 1 point each, and the scissors trim up to 4 tail segments. A power-up blinks before it disappears from the board
- Monsters: from 4 foods on, monsters appear away from the head, up to 4 at once. Each one leaves after a while. Every monster can be eaten, gives more points than food and adds one segment. Whenever the head and a monster meet, the snake eats it. Two of them are prey that run away or wander, and two are hunters that move toward you or bounce around
  - Jelly (green) hops around slowly. It is worth 5 points
  - Nibbler (tan) runs for the food and steals it if it gets there first, and it runs away when the head comes close. It is worth 8 points
  - Spiker (red) bounces diagonally across the board and off obstacles. It is worth 10 points
  - Watcher (violet) slowly drifts toward the head, and its eye follows you. It is worth 12 points
  - Monsters can be turned off on the start screen
- Five boards: Open, Twin Walls, Ring, Fortress and Crossroads. The hand-made boards have walls and colored portals. A snake that enters a portal comes out of the portal with the same color and keeps its direction. The two portals of a pair also share a symbol: a dot, a triangle or a square. Walls never break. A wall ends a Normal game. In Endless mode the snake loses its back half and turns around
- Boost: give up your last segment for 8 moves at double speed
- Endless perks: after every 10 foods in Endless mode, the game pauses and offers three perks. A perk lasts for the rest of the game. The perks are Shield (ignore one bite or rock crash), Long Charge, Rock Breaker, Long Fuse, Lucky Charm, Sweet Tooth and Easy Pace. Pick one with a tap, or with the 1, 2 and 3 keys
- Floating "+points" text, a "New best!" message and the longest combo on the game over screen
- Lifetime statistics and 13 achievements, shown on the Progress screen. A new achievement is announced once on the board
- First-time tips: the first time you meet a power-up, a monster, a rock, a combo or a board with walls, a short line on the board explains it. Each tip shows once
- Web Audio API synthesized sound effects
- Speed progression every 5 points
- High score saved in localStorage, separately for each mode
- Responsive canvas — works on mobile
- Pauses automatically when you switch tabs or the window loses focus
- A "Send feedback" link on the start and game over screens opens a feedback form on the GitHub issues page
- Installable web app: works offline after the first visit and can be added to a phone home screen

## Run Locally

No build tools needed. Just serve the folder:

```bash
# Option 1: Python
python3 -m http.server 8080

# Option 2: Node
npx serve .

# Option 3: Just open index.html directly in your browser
```

Then open `http://localhost:8080` in your browser.

## Tech Stack

- HTML5 Canvas 2D
- Vanilla JavaScript (ES6+)
- Web Audio API
- CSS3
- No frameworks, no npm, no build step

## Tests

The tests run the game in Node with a small fake browser, so they need no packages:

```bash
node --test test/*.test.mjs
```

They check every mode on every board with an autopilot, and they check the Daily Challenge rules. GitHub Actions runs them on every push and pull request.

## Android app

The Android app for Google Play is a regular Android app in `android-app/` that carries the game files inside it, so it works offline. See [docs/GOOGLE_PLAY.md](docs/GOOGLE_PLAY.md) for how to build and publish it, and [store/LISTING.md](store/LISTING.md) for the store texts. The privacy policy is [privacy.html](privacy.html).

## Changes and plans

- [CHANGELOG.md](CHANGELOG.md) lists what changed in each release
- [docs/ROADMAP.md](docs/ROADMAP.md) lists what comes next
