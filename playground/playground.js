(function () {
  "use strict";

  const PARAM_SCHEMA = [
    // 核心参数
    {
      key: "gridDensity",
      kebab: "grid-density",
      group: "core",
      label: "网格密度 (Grid Density)",
      min: 30,
      max: 140,
      step: 1,
      decimals: 0,
      format: (v) => `${Math.round(v)}`,
    },
    {
      key: "rotation",
      kebab: "rotation",
      group: "core",
      label: "旋转角度 (Rotation)",
      min: 0,
      max: 90,
      step: 0.5,
      decimals: 1,
      format: (v) => `${Number(v).toFixed(1)}°`,
    },
    {
      key: "chromatic",
      kebab: "chromatic",
      group: "core",
      label: "色散强度 (Chromatic)",
      min: 0.0,
      max: 2.5,
      step: 0.01,
      decimals: 2,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "loopSpeed",
      kebab: "loop-speed",
      group: "core",
      label: "循环速度 (Loop Speed)",
      min: 0.25,
      max: 3.0,
      step: 0.05,
      decimals: 2,
      format: (v) => `${Number(v).toFixed(2)}x`,
    },
    {
      key: "edgeFeather",
      kebab: "edge-feather",
      group: "core",
      label: "圆角羽化 (Edge Feather)",
      min: 0.002,
      max: 0.075,
      step: 0.001,
      decimals: 3,
      format: (v) => Number(v).toFixed(3),
    },

    // 流体涌动细节
    {
      key: "liquidSwirl",
      kebab: "liquid-swirl",
      group: "fluid",
      label: "流体翻滚度 (Liquid Swirl)",
      min: 0.0,
      max: 2.5,
      step: 0.01,
      decimals: 2,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "fluidScale",
      kebab: "fluid-scale",
      group: "fluid",
      label: "液团尺度 (Fluid Scale)",
      min: 0.25,
      max: 3.0,
      step: 0.01,
      decimals: 2,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "liquidSheen",
      kebab: "liquid-sheen",
      group: "fluid",
      label: "液面高光感 (Liquid Sheen)",
      min: 0.0,
      max: 1.2,
      step: 0.01,
      decimals: 2,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "dotScale",
      kebab: "dot-scale",
      group: "fluid",
      label: "网点最大半径 (Dot Scale)",
      min: 0.15,
      max: 0.72,
      step: 0.01,
      decimals: 2,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "cornerRadius",
      kebab: "corner-radius",
      group: "fluid",
      label: "圆角半径 (Corner Radius)",
      min: 0.0,
      max: 0.5,
      step: 0.005,
      decimals: 3,
      format: (v) => Number(v).toFixed(3),
    },
    {
      key: "innerVignette",
      kebab: "inner-vignette",
      group: "fluid",
      label: "内边缘暗角 (Inner Vignette)",
      min: 0.0,
      max: 0.3,
      step: 0.005,
      decimals: 3,
      format: (v) => Number(v).toFixed(3),
    },
  ];

  const fpsBadge = document.getElementById("fpsBadge");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  const randomSeedBtn = document.getElementById("randomSeedBtn");
  const revealDemoBtn = document.getElementById("revealDemoBtn");
  const uploadImgInput = document.getElementById("uploadImgInput");
  const timeReadout = document.getElementById("timeReadout");
  const timelineScrubber = document.getElementById("timelineScrubber");
  const coreParamsGroup = document.getElementById("coreParamsGroup");
  const fluidParamsGroup = document.getElementById("fluidParamsGroup");
  const resetBtn = document.getElementById("resetBtn");
  const copyJsonBtn = document.getElementById("copyJsonBtn");
  const openCodeModalBtn = document.getElementById("openCodeModalBtn");
  const codeModal = document.getElementById("codeModal");
  const closeCodeModalBtn = document.getElementById("closeCodeModalBtn");
  const fwTabs = document.getElementById("fwTabs");
  const exportModeSwitch = document.getElementById("exportModeSwitch");
  const codePreviewText = document.getElementById("codePreviewText");
  const copyInstallBtn = document.getElementById("copyInstallBtn");
  const copySnippetBtn = document.getElementById("copySnippetBtn");
  const toastEl = document.getElementById("toast");

  let isScrubbing = false;
  let wasPlayingBeforeScrub = true;
  let uiAccum = 0;
  let lastTickTime = performance.now();

  let isRevealedState = false;
  let customImageSource = null;
  let demoArtworkCanvas = null;

  let activeFramework = "react";
  let activeExportMode = "props";

  /**
   * Generates a crisp, offline-safe 1024x1024 AI-style twilight aurora mountain lake artwork
   * so Image Reveal works identically on GitHub Pages, localhost, and file:// without CORS issues.
   */
  function getDemoArtworkCanvas() {
    if (demoArtworkCanvas) return demoArtworkCanvas;
    const size = 1024;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    // 1. Deep twilight sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, size * 0.66);
    sky.addColorStop(0.0, "#090d1f");
    sky.addColorStop(0.34, "#1a1c42");
    sky.addColorStop(0.68, "#5d3566");
    sky.addColorStop(0.9, "#d86b59");
    sky.addColorStop(1.0, "#f7b267");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, size, size);

    // 2. Crisp starfield
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 180; i++) {
      const sx = rand() * size;
      const sy = rand() * size * 0.46;
      const sr = 0.6 + rand() * 1.6;
      const alpha = 0.25 + rand() * 0.7;
      ctx.fillStyle = `rgba(255, 248, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Soft prismatic aurora ribbon
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const aurora = ctx.createLinearGradient(size * 0.1, size * 0.08, size * 0.88, size * 0.42);
    aurora.addColorStop(0, "rgba(64, 224, 208, 0)");
    aurora.addColorStop(0.3, "rgba(78, 215, 255, 0.34)");
    aurora.addColorStop(0.62, "rgba(182, 108, 255, 0.32)");
    aurora.addColorStop(1, "rgba(255, 120, 178, 0)");
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(size * 0.28, size * 0.06, size * 0.62, size * 0.42, size, size * 0.16);
    ctx.lineTo(size, size * 0.36);
    ctx.bezierCurveTo(size * 0.64, size * 0.54, size * 0.3, size * 0.22, 0, size * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 4. Glowing golden sun orb above horizon
    const sunX = size * 0.54;
    const sunY = size * 0.53;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 220);
    sunGlow.addColorStop(0, "rgba(255, 246, 214, 0.98)");
    sunGlow.addColorStop(0.24, "rgba(255, 198, 120, 0.72)");
    sunGlow.addColorStop(0.6, "rgba(240, 108, 98, 0.24)");
    sunGlow.addColorStop(1, "rgba(240, 108, 98, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 220, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff5d6";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 54, 0, Math.PI * 2);
    ctx.fill();

    // 5. Layered distant mountain silhouettes
    function drawRidge(baseY, amp, color, phaseOffset) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, size);
      for (let x = 0; x <= size; x += 16) {
        const nx = x / size;
        const y =
          baseY -
          Math.sin(nx * 5.2 + phaseOffset) * amp * 0.55 -
          Math.cos(nx * 12.4 - phaseOffset * 1.7) * amp * 0.28 -
          Math.sin(nx * 25.0 + phaseOffset * 0.8) * amp * 0.12;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(size, size);
      ctx.closePath();
      ctx.fill();
    }

    drawRidge(size * 0.61, 86, "#37264d", 0.5);
    drawRidge(size * 0.65, 68, "#211938", 2.1);
    drawRidge(size * 0.68, 42, "#121024", 3.9);

    // 6. Calm mirror lake water & sunset shimmer ripples
    const lakeTop = size * 0.685;
    const water = ctx.createLinearGradient(0, lakeTop, 0, size);
    water.addColorStop(0.0, "#2c1d3d");
    water.addColorStop(0.28, "#1b1a37");
    water.addColorStop(0.75, "#0d1226");
    water.addColorStop(1.0, "#080b17");
    ctx.fillStyle = water;
    ctx.fillRect(0, lakeTop, size, size - lakeTop);

    // Shimmering sun reflection path on lake
    for (let i = 0; i < 46; i++) {
      const t = i / 46;
      const ry = lakeTop + 8 + t * (size - lakeTop - 24);
      const spread = 18 + Math.sin(t * Math.PI) * 95 + (rand() - 0.5) * 26;
      const rx = sunX + (rand() - 0.5) * 28 * (1 + t);
      const h = 1.6 + t * 2.8;
      const alpha = (1 - t * 0.72) * 0.58;
      ctx.fillStyle = `rgba(255, ${Math.round(195 - t * 55)}, 128, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(rx - spread * 0.5, ry, spread, h, h * 0.5);
      ctx.fill();
    }

    demoArtworkCanvas = c;
    return c;
  }

  function updateRangeFill(inputEl) {
    const min = parseFloat(inputEl.min) || 0;
    const max = parseFloat(inputEl.max) || 1;
    const val = parseFloat(inputEl.value) || 0;
    const pct = Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
    inputEl.style.background = `linear-gradient(to right, #4868c8 0%, #6d96ff ${pct}%, #252936 ${pct}%, #252936 100%)`;
  }

  function syncTimelineUI(loopTime, duration) {
    const tStr = loopTime.toFixed(2).padStart(5, "0");
    timeReadout.textContent = `${tStr}s / ${duration.toFixed(2)}s`;
    timelineScrubber.value = loopTime.toFixed(2);
    updateRangeFill(timelineScrubber);
  }

  function syncRevealBtnUI() {
    if (isRevealedState) {
      revealDemoBtn.textContent = "↺ 返回流体网点态";
      revealDemoBtn.classList.add("active");
    } else {
      revealDemoBtn.textContent = "✨ 模拟出图揭晓";
      revealDemoBtn.classList.remove("active");
    }
  }

  const engine = new window.LumaDot("#glCanvas", {
    initialTime: 2.66,
    revealDuration: 1.15,
    onTick: ({ fps, loopTime, duration, revealProgress }) => {
      fpsBadge.textContent = revealProgress >= 0.999 ? "IDLE · 0% GPU" : `${fps} FPS`;
      const now = performance.now();
      uiAccum += now - lastTickTime;
      lastTickTime = now;
      if (!isScrubbing && uiAccum >= 40) {
        syncTimelineUI(loopTime, duration);
        uiAccum = 0;
      }
    },
  });

  syncTimelineUI(engine.getLoopTime(), window.LumaDot.LOOP_DURATION);

  const sliderRefs = {};
  const currentParams = engine.getParams();

  PARAM_SCHEMA.forEach((def) => {
    const wrap = document.createElement("div");
    wrap.className = "param-item";

    const topRow = document.createElement("div");
    topRow.className = "param-row-top";

    const labelEl = document.createElement("span");
    labelEl.className = "param-label";
    labelEl.textContent = def.label;

    const valEl = document.createElement("span");
    valEl.className = "param-value";
    valEl.textContent = def.format(currentParams[def.key]);

    topRow.appendChild(labelEl);
    topRow.appendChild(valEl);

    const trackWrap = document.createElement("div");
    trackWrap.className = "slider-track-wrap";

    const input = document.createElement("input");
    input.type = "range";
    input.className = "styled-range";
    input.min = String(def.min);
    input.max = String(def.max);
    input.step = String(def.step);
    input.value = String(currentParams[def.key]);
    updateRangeFill(input);

    input.addEventListener("input", () => {
      const num = parseFloat(input.value);
      engine.setParams({ [def.key]: num });
      valEl.textContent = def.format(num);
      updateRangeFill(input);
      if (isRevealedState) {
        isRevealedState = false;
        engine.setRevealed(false);
        syncRevealBtnUI();
      }
    });

    trackWrap.appendChild(input);
    wrap.appendChild(topRow);
    wrap.appendChild(trackWrap);

    if (def.group === "core") {
      coreParamsGroup.appendChild(wrap);
    } else {
      fluidParamsGroup.appendChild(wrap);
    }

    sliderRefs[def.key] = { input, valEl, def };
  });

  function updatePlayButton() {
    togglePlayBtn.textContent = engine.isPlaying ? "暂停" : "播放";
  }

  function toggleImageRevealDemo() {
    if (!isRevealedState) {
      const src = customImageSource || getDemoArtworkCanvas();
      isRevealedState = true;
      syncRevealBtnUI();
      engine.setImage(src, true);
    } else {
      isRevealedState = false;
      syncRevealBtnUI();
      engine.setRevealed(false);
    }
  }

  revealDemoBtn.addEventListener("click", toggleImageRevealDemo);

  uploadImgInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      customImageSource = String(reader.result);
      isRevealedState = true;
      syncRevealBtnUI();
      engine.setImage(customImageSource, true);
      showToast("已载入图片并触发丝滑揭晓");
    };
    reader.readAsDataURL(file);
    uploadImgInput.value = "";
  });

  togglePlayBtn.addEventListener("click", () => {
    engine.toggle();
    updatePlayButton();
  });

  randomSeedBtn.addEventListener("click", () => {
    if (isRevealedState) {
      isRevealedState = false;
      engine.setRevealed(false);
      syncRevealBtnUI();
    }
    engine.randomize();
  });

  timelineScrubber.addEventListener("pointerdown", () => {
    isScrubbing = true;
    wasPlayingBeforeScrub = engine.isPlaying;
    engine.pause();
  });

  window.addEventListener("pointerup", () => {
    if (!isScrubbing) return;
    isScrubbing = false;
    if (wasPlayingBeforeScrub) engine.play();
    updatePlayButton();
  });

  timelineScrubber.addEventListener("input", () => {
    if (isRevealedState) {
      isRevealedState = false;
      engine.setRevealed(false);
      syncRevealBtnUI();
    }
    engine.setLoopTime(parseFloat(timelineScrubber.value));
    syncTimelineUI(engine.getLoopTime(), window.LumaDot.LOOP_DURATION);
  });

  resetBtn.addEventListener("click", () => {
    engine.resetParams();
    if (isRevealedState) {
      isRevealedState = false;
      engine.setRevealed(false);
      syncRevealBtnUI();
    }
    const defaults = engine.getParams();
    PARAM_SCHEMA.forEach((def) => {
      const ref = sliderRefs[def.key];
      ref.input.value = String(defaults[def.key]);
      ref.valEl.textContent = def.format(defaults[def.key]);
      updateRangeFill(ref.input);
    });
    showToast("已恢复默认参数");
  });

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 1800);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(successMsg);
    }
  }

  function getRoundedParams() {
    const raw = engine.getParams();
    const out = {};
    PARAM_SCHEMA.forEach((def) => {
      out[def.key] = Number(Number(raw[def.key]).toFixed(def.decimals));
    });
    return out;
  }

  function getChangedEntries() {
    const rounded = getRoundedParams();
    const defaults = window.LumaDot.DEFAULTS;
    const changed = PARAM_SCHEMA.filter(
      (def) => Math.abs(rounded[def.key] - defaults[def.key]) > 1e-5
    );
    // Always display at least 3 representative props if user hasn't moved sliders yet
    if (changed.length === 0) {
      return [
        PARAM_SCHEMA[0], // gridDensity
        PARAM_SCHEMA[2], // chromatic
        PARAM_SCHEMA[3], // loopSpeed
        PARAM_SCHEMA[9], // cornerRadius
      ].map((def) => ({ def, value: rounded[def.key] }));
    }
    return changed.map((def) => ({ def, value: rounded[def.key] }));
  }

  function buildFrameworkSnippet(fw, mode) {
    const allParamsJson = JSON.stringify(getRoundedParams(), null, 2);
    const entries = getChangedEntries();

    if (fw === "react") {
      if (mode === "json") {
        return `import { LumaDot } from "lumadot/react";

const presetParams = ${allParamsJson};

export function AiImageCard({ imageUrl }: { imageUrl?: string }) {
  return (
    <LumaDot
      width={360}
      height={360}
      params={presetParams}
      imageSrc={imageUrl}
      revealed={Boolean(imageUrl)}
    />
  );
}`;
      }
      const propLines = entries
        .map(({ def, value }) => `      ${def.key}={${value}}`)
        .join("\n");
      return `import { LumaDot } from "lumadot/react";

export function AiImageCard({ imageUrl }: { imageUrl?: string }) {
  return (
    <LumaDot
      width={360}
      height={360}
${propLines}
      imageSrc={imageUrl}
      revealed={Boolean(imageUrl)}
    />
  );
}`;
    }

    if (fw === "vue") {
      if (mode === "json") {
        return `<script setup lang="ts">
import { ref } from "vue";
import { LumaDot } from "lumadot/vue";

const imageUrl = ref("");
const presetParams = ${allParamsJson};
</script>

<template>
  <LumaDot
    :width="360"
    :height="360"
    :params="presetParams"
    :image-src="imageUrl"
    :revealed="Boolean(imageUrl)"
  />
</template>`;
      }
      const vuePropLines = entries
        .map(({ def, value }) => `    :${def.kebab}="${value}"`)
        .join("\n");
      return `<script setup lang="ts">
import { ref } from "vue";
import { LumaDot } from "lumadot/vue";

const imageUrl = ref("");
</script>

<template>
  <LumaDot
    :width="360"
    :height="360"
${vuePropLines}
    :image-src="imageUrl"
    :revealed="Boolean(imageUrl)"
  />
</template>`;
    }

    if (fw === "svelte") {
      if (mode === "json") {
        return `<script lang="ts">
  import { lumadot } from "lumadot/svelte";

  export let imageUrl = "";
  const presetParams = ${allParamsJson};
</script>

<canvas
  style="width: 360px; height: 360px;"
  use:lumadot={{
    params: presetParams,
    imageSrc: imageUrl,
    revealed: Boolean(imageUrl),
  }}
/>`;
      }
      const svelteOpts = entries
        .map(({ def, value }) => `    ${def.key}: ${value},`)
        .join("\n");
      return `<script lang="ts">
  import { lumadot } from "lumadot/svelte";

  export let imageUrl = "";
</script>

<canvas
  style="width: 360px; height: 360px;"
  use:lumadot={{
${svelteOpts}
    imageSrc: imageUrl,
    revealed: Boolean(imageUrl),
  }}
/>`;
    }

    if (fw === "wc") {
      if (mode === "json") {
        const inlineJson = JSON.stringify(getRoundedParams());
        return `<!-- 适用于 Angular / Solid / Astro / Lit / 原生 HTML -->
<script type="module">
  import "lumadot/element";
</script>

<luma-dot
  style="width: 360px; height: 360px;"
  params='${inlineJson}'
  image-src=""
></luma-dot>`;
      }
      const wcAttrs = entries
        .map(({ def, value }) => `  ${def.kebab}="${value}"`)
        .join("\n");
      return `<!-- 适用于 Angular / Solid / Astro / Lit / 原生 HTML -->
<script type="module">
  import "lumadot/element";
</script>

<luma-dot
  style="width: 360px; height: 360px;"
${wcAttrs}
  image-src=""
></luma-dot>`;
    }

    // Vanilla JS
    if (mode === "json") {
      return `import { LumaDot } from "lumadot";

const loader = new LumaDot("#myCanvas", {
  params: ${allParamsJson.replace(/\n/g, "\n  ")},
});

// 当 AI 生图返回图片 URL 后，直接从流体网点丝滑溶解到真实照片：
// await loader.setImage("https://example.com/generated.png");`;
    }
    const vanillaLines = entries
      .map(({ def, value }) => `  ${def.key}: ${value},`)
      .join("\n");
    return `import { LumaDot } from "lumadot";

const loader = new LumaDot("#myCanvas", {
${vanillaLines}
});

// 当 AI 生图返回图片 URL 后，直接从流体网点丝滑溶解到真实照片：
// await loader.setImage("https://example.com/generated.png");`;
  }

  function renderCodeModal() {
    codePreviewText.textContent = buildFrameworkSnippet(activeFramework, activeExportMode);
  }

  copyJsonBtn.addEventListener("click", () => {
    const payload = JSON.stringify(getRoundedParams(), null, 2);
    copyText(payload, "已复制参数 JSON");
  });

  openCodeModalBtn.addEventListener("click", () => {
    renderCodeModal();
    codeModal.classList.add("open");
    codeModal.setAttribute("aria-hidden", "false");
  });

  function closeCodeModal() {
    codeModal.classList.remove("open");
    codeModal.setAttribute("aria-hidden", "true");
  }

  closeCodeModalBtn.addEventListener("click", closeCodeModal);
  codeModal.addEventListener("click", (e) => {
    if (e.target === codeModal) closeCodeModal();
  });

  fwTabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".fw-tab");
    if (!btn) return;
    activeFramework = btn.dataset.fw;
    fwTabs.querySelectorAll(".fw-tab").forEach((el) => el.classList.toggle("active", el === btn));
    renderCodeModal();
  });

  exportModeSwitch.addEventListener("click", (e) => {
    const btn = e.target.closest(".mode-btn");
    if (!btn) return;
    activeExportMode = btn.dataset.mode;
    exportModeSwitch
      .querySelectorAll(".mode-btn")
      .forEach((el) => el.classList.toggle("active", el === btn));
    renderCodeModal();
  });

  copyInstallBtn.addEventListener("click", () => {
    copyText("npm install lumadot", "已复制安装命令");
  });

  copySnippetBtn.addEventListener("click", () => {
    copyText(codePreviewText.textContent, "已复制组件代码");
  });

  window.addEventListener("keydown", (e) => {
    if (e.code === "Escape" && codeModal.classList.contains("open")) {
      closeCodeModal();
      return;
    }
    if (codeModal.classList.contains("open")) return;

    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      if (e.code !== "KeyR" && e.code !== "KeyI") return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      engine.toggle();
      updatePlayButton();
    } else if (e.code === "KeyR") {
      e.preventDefault();
      if (isRevealedState) {
        isRevealedState = false;
        engine.setRevealed(false);
        syncRevealBtnUI();
      }
      engine.randomize();
    } else if (e.code === "KeyI") {
      e.preventDefault();
      toggleImageRevealDemo();
    }
  });
})();
