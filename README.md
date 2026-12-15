<div align="center">

# LumaDot

**Zero-dependency WebGL2 Halftone Liquid Wave Shader & AI Image Generation Reveal Component**

*React · Vue 3 · Svelte · Web Components (`<luma-dot>`) · Vanilla JS / TypeScript*

[![npm version](https://img.shields.io/npm/v/lumadot?color=4e7aff&label=npm)](https://www.npmjs.com/package/lumadot)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

[English](./README.md) · [简体中文](./README.zh-CN.md)

<br />

<img src="./assets/preview.png" alt="LumaDot Playground Preview" width="860" />

</div>

---

## Overview

**LumaDot** recreates the tactile, prismatic halftone liquid-wave loading aesthetic seen in modern AI image generation interfaces (such as the Google Gemini App) — complete with **GPU-accelerated halftone-to-photo Image Reveal**, **zero-flicker reactive uniform updates**, and **multi-framework wrappers**.

Built with **pure WebGL2 (`#version 300 es`) and zero runtime dependencies**, it pairs a real-time interactive **11-parameter Studio Playground** with first-class packages for **React**, **Vue 3**, **Svelte**, **Web Components** (Angular / Solid / Astro / Lit / HTML), and **Vanilla JS/TS**.

## Highlights

- **Seamless 10s Periodic Loop** — Samples a closed circle in the $(z, w)$ plane of **4D Simplex Noise**, guaranteeing mathematically seamless looping with zero jump or crossfade.
- **Double Domain Warping & Coaxial Dispersion** — Two cascaded low-frequency 4D warp passes fold space into molten liquid billows while refracting `R / G / B` along the local wave normal.
- **Smooth GPU Image Reveal (`imageSrc` + `revealed`)** — When your AI image finishes generating, halftone dots organically swell and crystallize into the target photograph (`object-fit: cover`), then automatically halt `requestAnimationFrame` at **0% idle GPU usage**.
- **2-Pass FBO Architecture (Locked 60 / 120 FPS)** — Evaluates the continuous chromatic fluid field once per frame into a linear-filtered `256×256` offscreen FBO (`RGBA16F` with `RGBA8` fallback), cutting fragment cost by **~96%**, with built-in `IntersectionObserver` offscreen auto-sleep (`pauseOffscreen: true`).
- **Multi-Framework + Full TypeScript Types** — Tree-shakeable ESM & CJS entrypoints (`lumadot`, `lumadot/react`, `lumadot/vue`, `lumadot/svelte`, `lumadot/element`) with `.d.ts` declarations and optional peer dependencies.

---

## Installation

```bash
npm install lumadot
# or
pnpm add lumadot
# or
yarn add lumadot
```

---

## Multi-Framework Usage

### 1. React / Next.js (`lumadot/react`)

Includes `"use client"` directive out of the box. Changing props updates GPU uniforms in-place without recreating the WebGL context.

```tsx
import { LumaDot } from "lumadot/react";

export function AiImageCard({ imageUrl, isGenerating }: { imageUrl?: string; isGenerating: boolean }) {
  return (
    <LumaDot
      width={360}
      height={360}
      gridDensity={95}
      chromatic={isGenerating ? 0.85 : 0.25}
      loopSpeed={isGenerating ? 0.65 : 0.35}
      cornerRadius={0.18}
      imageSrc={imageUrl}
      revealed={Boolean(imageUrl)}
    />
  );
}
```

> **Tip:** You can also pass a full JSON preset exported from the Playground directly via `<LumaDot params={copiedJson} />`.

### 2. Vue 3 / Nuxt 3 (`lumadot/vue`)

```vue
<script setup lang="ts">
import { ref } from "vue";
import { LumaDot } from "lumadot/vue";

const imageUrl = ref("");
</script>

<template>
  <LumaDot
    :width="360"
    :height="360"
    :grid-density="95"
    :chromatic="0.85"
    :corner-radius="0.18"
    :image-src="imageUrl"
    :revealed="Boolean(imageUrl)"
  />
</template>
```

### 3. Svelte 4 & Svelte 5 (`lumadot/svelte`)

```svelte
<script lang="ts">
  import { lumadot } from "lumadot/svelte";
  export let imageUrl = "";
</script>

<canvas
  style="width: 360px; height: 360px;"
  use:lumadot={{
    gridDensity: 95,
    chromatic: 0.85,
    cornerRadius: 0.18,
    imageSrc: imageUrl,
    revealed: Boolean(imageUrl),
  }}
/>
```

### 4. Web Component (`lumadot/element`) — Angular / Solid / Astro / HTML / CDN

```html
<script type="module">
  import "lumadot/element";
  // Or via CDN without bundler:
  // <script src="https://unpkg.com/lumadot/dist/element.global.js"></script>
</script>

<luma-dot
  style="width: 360px; height: 360px;"
  grid-density="95"
  chromatic="0.85"
  corner-radius="0.18"
  image-src="https://example.com/generated.png"
  revealed
></luma-dot>
```

### 5. Vanilla JS / TypeScript (`lumadot`)

```ts
import { LumaDot } from "lumadot";

const loader = new LumaDot("#ai-loader", {
  gridDensity: 95,
  chromatic: 0.85,
  loopSpeed: 0.5,
});

// Dissolve smoothly into the generated photograph when ready:
await loader.setImage("https://example.com/generated.png");
```

---

## Interactive Studio Playground

Open `index.html` directly in any browser (or visit GitHub Pages), adjust all **11 parameters** in real time, preview the **GPU Image Reveal** (`I` key), and click **Export Component Code** to copy ready-to-paste snippets for React, Vue 3, Svelte, Web Component, or Vanilla JS.

```bash
npm run preview
# or
python -m http.server 8765
```

---

## Parameters & Options Reference

### Shader Parameters (11 reactive props)

| Prop (`camelCase` / `kebab-case`) | Default | Range | Description |
| :--- | :---: | :---: | :--- |
| `gridDensity` / `grid-density` | `95` | `30 – 140` | Number of halftone cells across the card span |
| `rotation` | `10.0` | `0° – 90°` | Screen-angle rotation of the halftone dot matrix |
| `chromatic` | `0.85` | `0.00 – 2.50` | Coaxial R/G/B refractive dispersion spread (`0` = monochrome) |
| `loopSpeed` / `loop-speed` | `0.50` | `0.25x – 3.00x` | Playback speed multiplier of the 10.00s seamless loop |
| `edgeFeather` / `edge-feather` | `0.048` | `0.002 – 0.075` | Soft SDF outer alpha feathering of the rounded square |
| `liquidSwirl` / `liquid-swirl` | `0.38` | `0.00 – 2.50` | Rotational curl and folding strength of the 2nd domain warp |
| `fluidScale` / `fluid-scale` | `0.60` | `0.25 – 3.00` | Macro spatial scale of the liquid billows |
| `liquidSheen` / `liquid-sheen` | `0.55` | `0.00 – 1.20` | Specular champagne highlight intensity on wave crests |
| `dotScale` / `dot-scale` | `0.43` | `0.15 – 0.72` | Maximum dot radius ratio within each halftone cell |
| `cornerRadius` / `corner-radius` | `0.180` | `0.000 – 0.500` | Rounded-box SDF corner radius |
| `innerVignette` / `inner-vignette` | `0.110` | `0.000 – 0.300` | Inner perimeter darkening and peripheral dot tapering |

### Lifecycle, Reveal & Performance Props

| Option | Default | Description |
| :--- | :---: | :--- |
| `params` | `undefined` | Object containing any subset (or full JSON export) of the 11 shader parameters |
| `imageSrc` | `undefined` | Target image URL, `HTMLImageElement`, `HTMLCanvasElement`, or `ImageBitmap` |
| `revealed` | `Boolean(imageSrc)` | Controls smooth forward (`true`) or reverse (`false`) halftone-to-image transition |
| `revealDuration` | `1.15` | Reveal transition duration in seconds |
| `pauseOffscreen` | `true` | Automatically sleeps WebGL rendering when scrolled offscreen or tab is hidden |
| `maxFps` | `0` | Optional frame rate cap (e.g. `30` or `60`); `0` follows display native VSync |
| `transparent` | `false` | Renders transparent alpha outside the rounded card instead of `backgroundColor` |
| `backgroundColor` | `"#07080b"` | Background hex color outside the card when `transparent` is `false` |

## License

Released under the [MIT License](./LICENSE).
