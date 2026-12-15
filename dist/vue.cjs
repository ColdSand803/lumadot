"use strict";
const {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} = require("vue");
const { LumaDot: LumaDotEngine, PARAM_KEYS } = require("./index.cjs");

const LumaDot = defineComponent({
  name: "LumaDot",
  props: {
    params: { type: Object, default: null },
    gridDensity: { type: Number, default: undefined },
    rotation: { type: Number, default: undefined },
    chromatic: { type: Number, default: undefined },
    loopSpeed: { type: Number, default: undefined },
    edgeFeather: { type: Number, default: undefined },
    liquidSwirl: { type: Number, default: undefined },
    fluidScale: { type: Number, default: undefined },
    liquidSheen: { type: Number, default: undefined },
    dotScale: { type: Number, default: undefined },
    cornerRadius: { type: Number, default: undefined },
    innerVignette: { type: Number, default: undefined },
    imageSrc: { type: String, default: "" },
    revealed: { type: Boolean, default: undefined },
    revealDuration: { type: Number, default: 1.15 },
    autoplay: { type: Boolean, default: true },
    maxFps: { type: Number, default: 0 },
    maxDpr: { type: Number, default: 2.0 },
    pauseOffscreen: { type: Boolean, default: true },
    fluidResolution: { type: Number, default: 256 },
    backgroundColor: { type: String, default: "#07080b" },
    transparent: { type: Boolean, default: false },
    initialTime: { type: Number, default: undefined },
    seed: { type: Array, default: undefined },
    width: { type: [Number, String], default: 320 },
    height: { type: [Number, String], default: 320 },
  },
  emits: ["ready", "tick", "reveal-complete"],
  setup(props, { emit, expose }) {
    const canvasRef = ref(null);
    let engine = null;

    const collectMergedParams = () => {
      const merged = Object.assign({}, props.params || {});
      PARAM_KEYS.forEach((k) => {
        if (typeof props[k] === "number" && !Number.isNaN(props[k])) {
          merged[k] = props[k];
        }
      });
      return merged;
    };

    const mountEngine = () => {
      if (!canvasRef.value) return;
      if (engine) {
        engine.destroy();
        engine = null;
      }
      engine = new LumaDotEngine(canvasRef.value, {
        params: collectMergedParams(),
        imageSrc: props.imageSrc || undefined,
        revealed: props.revealed,
        revealDuration: props.revealDuration,
        autoplay: props.autoplay,
        maxFps: props.maxFps,
        maxDpr: props.maxDpr,
        pauseOffscreen: props.pauseOffscreen,
        fluidResolution: props.fluidResolution,
        backgroundColor: props.backgroundColor,
        transparent: props.transparent,
        initialTime: props.initialTime,
        seed: props.seed,
        onTick: (info) => emit("tick", info),
        onRevealComplete: () => emit("reveal-complete"),
      });
      emit("ready", engine);
    };

    onMounted(mountEngine);

    onBeforeUnmount(() => {
      if (engine) {
        engine.destroy();
        engine = null;
      }
    });

    watch(
      () => [
        props.params,
        props.gridDensity,
        props.rotation,
        props.chromatic,
        props.loopSpeed,
        props.edgeFeather,
        props.liquidSwirl,
        props.fluidScale,
        props.liquidSheen,
        props.dotScale,
        props.cornerRadius,
        props.innerVignette,
      ],
      () => {
        if (engine) engine.setParams(collectMergedParams());
      },
      { deep: true }
    );

    watch(
      () => props.imageSrc,
      (src) => {
        if (!engine) return;
        if (src) engine.setImage(src, props.revealed !== false);
        else engine.clearImage();
      }
    );

    watch(
      () => props.revealed,
      (rev) => {
        if (engine && typeof rev === "boolean") engine.setRevealed(rev);
      }
    );

    watch(
      () => props.revealDuration,
      (dur) => {
        if (engine && dur > 0) engine.revealDuration = dur;
      }
    );

    watch(
      () => props.autoplay,
      (play) => {
        if (!engine) return;
        if (play) engine.play();
        else engine.pause();
      }
    );

    watch(
      () => props.maxFps,
      (fps) => {
        if (engine) engine.setMaxFps(fps);
      }
    );

    watch(
      () => props.backgroundColor,
      (bg) => {
        if (engine) engine.setBackgroundColor(bg);
      }
    );

    expose({
      getEngine: () => engine,
      randomize: (immediate) => engine?.randomize(immediate),
      play: () => engine?.play(),
      pause: () => engine?.pause(),
      toggle: () => engine?.toggle(),
      resetParams: () => engine?.resetParams(),
      setImage: (src, autoReveal) => engine?.setImage(src, autoReveal),
      clearImage: () => engine?.clearImage(),
    });

    return () => {
      const w = typeof props.width === "number" ? `${props.width}px` : props.width;
      const hVal =
        typeof props.height === "number" ? `${props.height}px` : props.height;
      return h("canvas", {
        ref: canvasRef,
        style: {
          width: w,
          height: hVal,
          display: "block",
        },
      });
    };
  },
});



exports.LumaDot = LumaDot;
exports.LumaDotEngine = LumaDotEngine;
exports.default = LumaDot;
Object.defineProperty(exports, "__esModule", { value: true });
