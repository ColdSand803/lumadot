<div align="center">

# LumaDot

**Zero-dependency WebGL2 Halftone Liquid Wave Shader & AI Image Generation Loader**

*4D Simplex Periodic Loop · Double Domain Warping · Coaxial Chromatic Dispersion · Rotated Halftone Matrix*

[English](./README.md) · [简体中文](./README.zh-CN.md)

<br />

<img src="./assets/preview.png" alt="LumaDot Playground Preview" width="860" />

</div>

---

## Overview

**LumaDot** recreates the tactile, prismatic halftone liquid-wave loading aesthetic seen in modern AI image generation interfaces (such as the Google Gemini App).

Built with **pure WebGL2 (`#version 300 es`) and zero external dependencies**, it pairs a real-time interactive **11-parameter Studio Playground** with a standalone `<10 KB` drop-in JavaScript engine (`src/lumadot.js`) that runs at a locked **60 / 120 FPS**.

## Highlights

- **Seamless 10s Periodic Loop** — Samples a closed circle in the $(z, w)$ plane of **4D Simplex Noise**, guaranteeing mathematically seamless looping with zero jump or crossfade.
- **Double Domain Warping** — Two cascaded low-frequency 4D warp passes fold space into silky, molten liquid billows while keeping ~50% of the canvas in calm obsidian valleys.
- **Coaxial Prismatic Dispersion** — Samples `R`, `G`, and `B` along the local fluid normal so wave crests glow champagne-white at the core, warm amber-coral on the leading slope, and dusty sapphire-periwinkle on the trailing slope.
- **2-Pass FBO Architecture** — Evaluates the continuous chromatic fluid field once per frame into a linear-filtered `256×256` offscreen framebuffer (`RGBA16F` with automatic `RGBA8` fallback), cutting fragment cost by **~96%** while providing natural sub-dot OLED bloom behind razor-sharp Retina halftone dots.
- **Zero Build Required** — Works out of the box via GitHub Pages, any static server, or even double-clicking `index.html` locally (`file://`).

---

## Quick Start

### 1. Run the Interactive Playground

Open `index.html` directly in any modern browser, or start a local static server:

```bash
npx serve . -l 8765
# or
python -m http.server 8765
```

**Keyboard Shortcuts in Playground:**
- `R` — Smoothly morph to a new random 4D fluid seed
- `Space` — Pause / Resume the 10-second loop

### 2. Embed in Your Own App

Copy [`src/lumadot.js`](./src/lumadot.js) into your project (see [`examples/minimal-card.html`](./examples/minimal-card.html)):

```html
<canvas id="ai-loader" style="width: 360px; height: 360px;"></canvas>

<script src="./src/lumadot.js"></script>
<script>
  const loader = new LumaDot("#ai-loader", {
    gridDensity: 95,
    rotation: 10.0,
    chromatic: 0.85,
    loopSpeed: 0.5,
  });

  // Update parameters dynamically at runtime:
  // loader.setParams({ chromatic: 1.2, liquidSwirl: 0.65 });

  // Smoothly morph to a new wave pattern:
  // loader.randomize();

  // Clean up WebGL resources on component unmount:
  // loader.destroy();
</script>
```

---

## Parameters Reference

| Key | Label | Default | Recommended Range | Description |
| :--- | :--- | :---: | :---: | :--- |
| `gridDensity` | Grid Density | `95` | `30 – 140` | Number of halftone cells across the card span |
| `rotation` | Rotation | `10.0` | `0° – 90°` | Screen-angle rotation of the halftone dot matrix |
| `chromatic` | Chromatic | `0.85` | `0.00 – 2.50` | Coaxial R/G/B refractive dispersion spread (`0` = monochrome) |
| `loopSpeed` | Loop Speed | `0.50` | `0.25x – 3.00x` | Playback speed multiplier of the 10.00s seamless loop |
| `edgeFeather` | Edge Feather | `0.048` | `0.002 – 0.075` | Soft SDF outer alpha feathering of the rounded square |
| `liquidSwirl` | Liquid Swirl | `0.38` | `0.00 – 2.50` | Rotational curl and folding strength of the 2nd domain warp |
| `fluidScale` | Fluid Scale | `0.60` | `0.25 – 3.00` | Macro spatial scale of the liquid billows |
| `liquidSheen` | Liquid Sheen | `0.55` | `0.00 – 1.20` | Specular champagne highlight intensity on wave crests |
| `dotScale` | Dot Scale | `0.43` | `0.15 – 0.72` | Maximum dot radius ratio within each halftone cell |
| `cornerRadius` | Corner Radius | `0.180` | `0.000 – 0.500` | Rounded-box SDF corner radius |
| `innerVignette` | Inner Vignette | `0.110` | `0.000 – 0.300` | Inner perimeter darkening and peripheral dot tapering |

---

## API Methods

| Method | Description |
| :--- | :--- |
| `new LumaDot(target, options)` | Mounts the WebGL2 renderer onto a `<canvas>` element or CSS selector |
| `loader.setParams(partial)` | Updates one or more shader parameters immediately |
| `loader.getParams()` | Returns a snapshot object of all 11 active parameters |
| `loader.resetParams()` | Restores all parameters to `LumaDot.DEFAULTS` |
| `loader.play()` / `loader.pause()` | Resumes or pauses loop playback |
| `loader.toggle()` | Toggles playback state and returns the new `isPlaying` boolean |
| `loader.setLoopTime(seconds)` | Scrubs directly to a timestamp within `[0, 10)` seconds |
| `loader.randomize(immediate?)` | Smoothly interpolates (or snaps if `true`) to a fresh 4D seed |
| `loader.destroy()` | Cancels `requestAnimationFrame`, disconnects observers, and frees GPU buffers |

---

## Project Structure

```text
lumadot/
├── index.html                 # Zero-build Interactive Studio (GitHub Pages & file:// ready)
├── src/
│   └── lumadot.js             # Standalone zero-dependency WebGL2 LumaDot engine
├── playground/
│   ├── playground.css         # Dark studio control panel styling
│   └── playground.js          # 11-parameter real-time UI controller & JSON exporter
├── examples/
│   └── minimal-card.html      # Minimal drop-in AI image loading card example
├── assets/
│   └── preview.png            # Studio preview screenshot
└── LICENSE                    # MIT License
```

## License

Released under the [MIT License](./LICENSE).
