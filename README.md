# Greedy Snake

A minimalist snake game with Monument Valley-inspired aesthetics, smooth animations, and synthesized sound effects. Built with vanilla HTML5 Canvas + JavaScript — zero dependencies.

## Play Online

**https://nixekgnaw.github.io/greedysnake/**

Open the link in any modern browser (desktop or mobile) and start playing.

## Controls

| Action | Desktop | Mobile |
|--------|---------|--------|
| Move | Arrow keys / WASD | Swipe |
| Choose mode | Left / Right arrow on the start screen | Tap a mode button |
| Start / Restart | Space / Enter | Tap |
| Pause / Resume | Esc / P, or the pause button | Pause button, then tap to resume |
| Mute | M | — |

## Features

- Two modes: Normal, and Endless, where biting yourself cuts the snake at the bite point instead of ending the game. After a bite, the score drops to match the new length and the speed returns to the starting speed
- Wrapping edges: the snake passes through the board edges, which are marked with a dashed border
- Smooth interpolated movement at 60fps
- Particle effects on eat and death
- Double-score power-up (gold star)
- Web Audio API synthesized sound effects
- Speed progression every 5 points
- High score saved in localStorage, separately for each mode
- Responsive canvas — works on mobile
- Pauses automatically when you switch tabs or the window loses focus

## Run Locally

No build tools needed. Just serve the 3 files:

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
