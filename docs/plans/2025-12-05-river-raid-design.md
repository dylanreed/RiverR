# River Raid Recreation - Design Document

## Overview

A faithful recreation of the classic 1982 Atari 2600 game River Raid, built with vanilla JavaScript and Canvas for deployment on dylan.blog.

## Goals

- Match the original Atari 2600 look and feel
- No external dependencies or sprite files
- Responsive scaling with crisp pixels
- Keyboard controls only
- Synthesized retro sound effects

## Core Gameplay

The player pilots a jet fighter flying north over a river, viewed from above. The river scrolls continuously downward, creating the illusion of forward movement.

### Mechanics

- **Movement**: Left/right arrow keys move the jet horizontally, up/down arrows control speed
- **Shooting**: Spacebar fires bullets straight ahead
- **Fuel**: Depletes constantly; refill by flying over fuel depots (don't shoot them!)
- **Collision = death**: Hitting riverbanks, enemies, or bridges destroys the player
- **Lives**: Start with 3 lives, game over when all lost

### Enemies

| Enemy | Behavior | Location |
|-------|----------|----------|
| Helicopter | Slow, weaves side-to-side | Over river |
| Jet | Fast, flies straight | Over river |
| Ship | Slow, moves in water | In river |
| Tank | Stationary | On riverbanks |

### Bridges

Span the river at regular intervals. Must be destroyed to pass through.

### Scoring

Points for destroying enemies. Bonus for fuel depots NOT destroyed. Higher scores at higher speeds.

## Technical Architecture

### File Structure

```
RiverR/
├── index.html        # Single HTML page with canvas
├── css/
│   └── style.css     # Minimal styling, pixelated scaling
├── js/
│   ├── game.js       # Main game loop, state management
│   ├── player.js     # Player jet controls and rendering
│   ├── enemies.js    # Enemy types and behaviors
│   ├── terrain.js    # River/bank generation and scrolling
│   ├── collision.js  # Hit detection
│   ├── audio.js      # Web Audio API sound synthesis
│   └── input.js      # Keyboard handling
└── docs/
    └── plans/        # Design documents
```

### Rendering

- Internal canvas: 160x192 pixels (original Atari resolution)
- CSS scales to viewport with `image-rendering: pixelated`
- All graphics drawn with `fillRect()` - colored rectangles only
- Fixed 60fps game loop using `requestAnimationFrame`
- Atari 2600 NTSC color palette

### Terrain Generation

- River procedurally generated as player progresses
- Width varies: wide (easy) to narrow (challenging)
- Banks generated in segments with smooth transitions
- Bridges at regular intervals (~500 points of progress)
- Fuel depots placed strategically, sparser as difficulty increases
- Seed-based generation for consistent layouts

## Audio

Synthesized using Web Audio API - no external files.

| Sound | Technique |
|-------|-----------|
| Shoot | Short white noise burst, quick decay (~50ms) |
| Explosion | Longer noise burst, low-pass filter, slow decay (~200ms) |
| Fuel pickup | Rising tone sweep (ascending frequency) |
| Player death | Descending tone + noise (~500ms) |

Audio context created on first user interaction. Mute toggle with 'M' key.

## Game States

1. **Title screen** - "RIVER RAID" text, "Press SPACE to start", high score
2. **Playing** - Active gameplay
3. **Paused** - Press 'P' to pause/resume
4. **Game over** - Final score, "Press SPACE to restart"

## HUD

- **Score**: Top left, blocky numbers
- **Lives**: Top right, small jet icons
- **Fuel gauge**: Bottom, horizontal bar (green → yellow → red)

## Controls

| Key | Action |
|-----|--------|
| ← → | Move left/right |
| ↑ ↓ | Speed up/slow down |
| Space | Fire / Start game |
| P | Pause |
| M | Mute audio |

## Deployment

Static files served on dylan.blog. No build step required.
