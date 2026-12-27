# AI Showcase: Cloud9: Reverse Sweep

Cloud9: Reverse Sweep is a browser-based, keyboard-driven booth duel built with a canvas game loop, vanilla JavaScript, and Vite. JetBrains WebStorm provided the hands-on development environment, while JetBrains Air helped turn feature ideas into focused implementation and refinement tasks.

## Building the game

The core match is implemented in `src/main.js`: two players (or one player and a CPU bot) race to push the center core across the arena. The canvas renders the match timer, player controls, overdrive meters, scores, combo badges, and match state. `index.html` holds the page shell and the keyboard guide, and `npm run build` checks the Vite production build.

WebStorm was used to navigate and edit these connected parts of the project together: game state and input handling in `src/main.js`, and the visible controls in `index.html`. Keeping the implementation close to the existing canvas and Web Audio patterns made feature changes easy to trace from input through gameplay to the HUD.

## Tuning with JetBrains Air

Air supported an iterative, code-aware workflow: describe a gameplay or presentation goal, inspect the existing implementation, make a focused change, and refine it against the surrounding behavior. That approach helped shape details such as independent hit streaks for both players, the score multiplier capped at `2.0×`, an ascending synth cue as a streak grows, and the glowing combo badges beneath the scores.

The same workflow informed the booth-audio control. All synthesized game tones share a master gain, so the `M` key can mute or restore the sound effects together without altering the individual hit, overdrive, or combo sounds. The on-screen audio state and keyboard guide make the control discoverable during play.

## Polishing the experience

- **Build:** Keep the real-time match loop and input mappings straightforward so a booth duel starts quickly and works with a keyboard.
- **Tune:** Give accurate hits a rising score reward and audible feedback, while keeping the combo ceiling predictable.
- **Polish:** Use the existing player colors and neon canvas style for score badges, and show whether booth audio is on or muted.
- **Verify:** Use WebStorm’s project workflow to review the connected source and run `npm run build` after changes; keep the resulting behavior visible in the game rather than hidden in implementation details.

Together, WebStorm’s code navigation and editing workflow and Air’s AI-assisted iteration helped keep the game small, readable, and responsive while gameplay, feedback, and booth controls were refined.