# Cloud9: Reverse Sweep

A 45-second, convention-floor 1v1 rhythm tug-of-war arcade game inspired by Cloud9's legendary **"Reverse Sweep"** comeback spirit—built for **Category 3 (Event Mini Game)** of the **Cloud9 x JetBrains: Sky's The Limit Hackathon 2026**.

## Live Demo
Play directly in your browser (no installation required):  
[https://christianlloydcasicas-lab.github.io/cloud9-reverse-sweep/](https://christianlloydcasicas-lab.github.io/cloud9-reverse-sweep/)

## Key Features
- **1v1 Local Booth Duel & Solo CPU Bot Mode (`B` key):** Two players share one keyboard (`A / S / D` vs. `J / K / L`) in a 45-second tug-of-war battle, or toggle CPU Bot mode for solo play.
- **Converging Rhythm Beat Rings:** Shrinking timing rings surround each player's key prompt—striking on the golden beat triggers a **PERFECT 1.5x** knockback burst.
- **Reverse Sweep Comeback Overdrive (`W` / `I`):** Trailing players charge Overdrive 2.2x faster; activating at 100% unleashes a **2.5x knockback surge**, screen shake, gold particle bursts, and Web Audio synth chords.
- **Convention-Floor Booth Polish:** Includes an automated **Attract Mode** when idle and a persistent **Top-5 Booth Leaderboard** (`localStorage`) with 3-letter arcade tag entry (`C9X`).
- **100% Original Procedural Assets:** Zero third-party sprites or audio files—rendered purely via HTML5 Canvas and the Web Audio API.

## Controls

| Player / System | Action Keys | Overdrive Key |
| :--- | :--- | :--- |
| **Player 1 (Left — Cloud9 Blue)** | `A`, `S`, `D` | `W` |
| **Player 2 (Right)** | `J`, `K`, `L` | `I` |
| **System / Booth Controls** | `SPACE` (Start / Reset) | `B` (1v1 / Bot) | `M` (Mute Audio) |

## Built With
- **JetBrains WebStorm 2026.3.2 & JetBrains Air** (see `AI_SHOWCASE.md` for our AI-powered workflow story)
- **Vite + Vanilla JavaScript** (HTML5 Canvas & Web Audio API)

## Run Locally
```bash
npm install
npm run dev
```
