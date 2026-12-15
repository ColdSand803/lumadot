"use strict";
const { DEFAULTS, LOOP_DURATION, LumaDot, PARAM_KEYS } = require("./index.cjs");

/**
 * Universal Svelte Action (works across Svelte 3, Svelte 4, and Svelte 5 Runes):
 * <canvas use:lumadot={{ params, chromatic: 0.85, imageSrc, revealed }} />
 */
function lumadot(canvasNode, initialOptions = {}) {
  let prevImageSrc = initialOptions.imageSrc;
  const engine = new LumaDot(canvasNode, initialOptions);

  function collectParams(opts) {
    const merged = Object.assign({}, opts.params || {});
    PARAM_KEYS.forEach((k) => {
      if (typeof opts[k] === "number" && !Number.isNaN(opts[k])) {
        merged[k] = opts[k];
      }
    });
    return merged;
  }

  return {
    engine,
    update(nextOptions = {}) {
      engine.setParams(collectParams(nextOptions));

      if (typeof nextOptions.revealDuration === "number" && nextOptions.revealDuration > 0) {
        engine.revealDuration = nextOptions.revealDuration;
      }

      if (nextOptions.imageSrc !== prevImageSrc) {
        prevImageSrc = nextOptions.imageSrc;
        if (nextOptions.imageSrc) {
          engine.setImage(nextOptions.imageSrc, nextOptions.revealed !== false);
        } else {
          engine.clearImage();
        }
      }

      if (typeof nextOptions.revealed === "boolean") {
        engine.setRevealed(nextOptions.revealed);
      }

      if (typeof nextOptions.autoplay === "boolean") {
        if (nextOptions.autoplay) engine.play();
        else engine.pause();
      }

      if (typeof nextOptions.maxFps === "number") {
        engine.setMaxFps(nextOptions.maxFps);
      }

      if (typeof nextOptions.backgroundColor === "string") {
        engine.setBackgroundColor(nextOptions.backgroundColor);
      }
    },
    destroy() {
      engine.destroy();
    },
  };
}



exports.lumadot = lumadot;
exports.LumaDot = LumaDot;
exports.DEFAULTS = DEFAULTS;
exports.LOOP_DURATION = LOOP_DURATION;
exports.default = lumadot;
Object.defineProperty(exports, "__esModule", { value: true });
