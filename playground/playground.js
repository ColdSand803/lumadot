(function () {
  "use strict";

  const PARAM_SCHEMA = [
    // 核心参数
    {
      key: "gridDensity",
      group: "core",
      label: "网格密度 (Grid Density)",
      min: 30,
      max: 140,
      step: 1,
      format: (v) => `${Math.round(v)}`,
    },
    {
      key: "rotation",
      group: "core",
      label: "旋转角度 (Rotation)",
      min: 0,
      max: 90,
      step: 0.5,
      format: (v) => `${Number(v).toFixed(1)}°`,
    },
    {
      key: "chromatic",
      group: "core",
      label: "色散强度 (Chromatic)",
      min: 0.0,
      max: 2.5,
      step: 0.01,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "loopSpeed",
      group: "core",
      label: "循环速度 (Loop Speed)",
      min: 0.25,
      max: 3.0,
      step: 0.05,
      format: (v) => `${Number(v).toFixed(2)}x`,
    },
    {
      key: "edgeFeather",
      group: "core",
      label: "圆角羽化 (Edge Feather)",
      min: 0.002,
      max: 0.075,
      step: 0.001,
      format: (v) => Number(v).toFixed(3),
    },

    // 流体涌动细节
    {
      key: "liquidSwirl",
      group: "fluid",
      label: "流体翻滚度 (Liquid Swirl)",
      min: 0.0,
      max: 2.5,
      step: 0.01,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "fluidScale",
      group: "fluid",
      label: "液团尺度 (Fluid Scale)",
      min: 0.25,
      max: 3.0,
      step: 0.01,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "liquidSheen",
      group: "fluid",
      label: "液面高光感 (Liquid Sheen)",
      min: 0.0,
      max: 1.2,
      step: 0.01,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "dotScale",
      group: "fluid",
      label: "网点最大半径 (Dot Scale)",
      min: 0.15,
      max: 0.72,
      step: 0.01,
      format: (v) => Number(v).toFixed(2),
    },
    {
      key: "cornerRadius",
      group: "fluid",
      label: "圆角半径 (Corner Radius)",
      min: 0.0,
      max: 0.5,
      step: 0.005,
      format: (v) => Number(v).toFixed(3),
    },
    {
      key: "innerVignette",
      group: "fluid",
      label: "内边缘暗角 (Inner Vignette)",
      min: 0.0,
      max: 0.3,
      step: 0.005,
      format: (v) => Number(v).toFixed(3),
    },
  ];

  const fpsBadge = document.getElementById("fpsBadge");
  const togglePlayBtn = document.getElementById("togglePlayBtn");
  const randomSeedBtn = document.getElementById("randomSeedBtn");
  const timeReadout = document.getElementById("timeReadout");
  const timelineScrubber = document.getElementById("timelineScrubber");
  const coreParamsGroup = document.getElementById("coreParamsGroup");
  const fluidParamsGroup = document.getElementById("fluidParamsGroup");
  const resetBtn = document.getElementById("resetBtn");
  const copyJsonBtn = document.getElementById("copyJsonBtn");
  const toastEl = document.getElementById("toast");

  let isScrubbing = false;
  let wasPlayingBeforeScrub = true;
  let uiAccum = 0;
  let lastTickTime = performance.now();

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

  const engine = new window.LumaDot("#glCanvas", {
    initialTime: 2.66,
    onTick: ({ fps, loopTime, duration }) => {
      fpsBadge.textContent = `${fps} FPS`;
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

  togglePlayBtn.addEventListener("click", () => {
    engine.toggle();
    updatePlayButton();
  });

  randomSeedBtn.addEventListener("click", () => {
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
    engine.setLoopTime(parseFloat(timelineScrubber.value));
    syncTimelineUI(engine.getLoopTime(), window.LumaDot.LOOP_DURATION);
  });

  resetBtn.addEventListener("click", () => {
    engine.resetParams();
    const defaults = engine.getParams();
    PARAM_SCHEMA.forEach((def) => {
      const ref = sliderRefs[def.key];
      ref.input.value = String(defaults[def.key]);
      ref.valEl.textContent = def.format(defaults[def.key]);
      updateRangeFill(ref.input);
    });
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

  copyJsonBtn.addEventListener("click", async () => {
    const payload = JSON.stringify(engine.getParams(), null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      showToast("已复制参数 JSON");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = payload;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showToast("已复制参数 JSON");
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) {
      if (e.code !== "KeyR") return;
    }
    if (e.code === "Space") {
      e.preventDefault();
      engine.toggle();
      updatePlayButton();
    } else if (e.code === "KeyR") {
      e.preventDefault();
      engine.randomize();
    }
  });
})();
