"use client";
"use strict";
const {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} = require("react");
const { LumaDot, PARAM_KEYS } = require("./index.cjs");

const LumaDotCanvas = forwardRef(function LumaDotCanvas(props, ref) {
  const {
    params,
    gridDensity,
    rotation,
    chromatic,
    loopSpeed,
    edgeFeather,
    liquidSwirl,
    fluidScale,
    liquidSheen,
    dotScale,
    cornerRadius,
    innerVignette,
    imageSrc,
    revealed,
    revealDuration = 1.15,
    autoplay = true,
    maxFps = 0,
    maxDpr = 2.0,
    pauseOffscreen = true,
    fluidResolution = 256,
    backgroundColor = "#07080b",
    transparent = false,
    initialTime,
    seed,
    width = 320,
    height = 320,
    className,
    style,
    onReady,
    onTick,
    onRevealComplete,
    ...restCanvasProps
  } = props;

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const callbacksRef = useRef({ onReady, onTick, onRevealComplete });
  callbacksRef.current = { onReady, onTick, onRevealComplete };

  const collectMergedParams = () => {
    const merged = Object.assign({}, params || {});
    const overrides = {
      gridDensity,
      rotation,
      chromatic,
      loopSpeed,
      edgeFeather,
      liquidSwirl,
      fluidScale,
      liquidSheen,
      dotScale,
      cornerRadius,
      innerVignette,
    };
    PARAM_KEYS.forEach((k) => {
      if (typeof overrides[k] === "number" && !Number.isNaN(overrides[k])) {
        merged[k] = overrides[k];
      }
    });
    return merged;
  };

  // Mount & destroy WebGL2 context only when structural context attributes change
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const instance = new LumaDot(el, {
      params: collectMergedParams(),
      imageSrc,
      revealed,
      revealDuration,
      autoplay,
      maxFps,
      maxDpr,
      pauseOffscreen,
      fluidResolution,
      backgroundColor,
      transparent,
      initialTime,
      seed,
      onTick: (info) => {
        if (callbacksRef.current.onTick) callbacksRef.current.onTick(info);
      },
      onRevealComplete: () => {
        if (callbacksRef.current.onRevealComplete) {
          callbacksRef.current.onRevealComplete();
        }
      },
    });

    engineRef.current = instance;
    if (callbacksRef.current.onReady) callbacksRef.current.onReady(instance);

    return () => {
      instance.destroy();
      engineRef.current = null;
    };
  }, [transparent, fluidResolution, maxDpr, pauseOffscreen]);

  // Zero-flicker reactive uniform updates
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setParams(collectMergedParams());
  }, [
    params,
    gridDensity,
    rotation,
    chromatic,
    loopSpeed,
    edgeFeather,
    liquidSwirl,
    fluidScale,
    liquidSheen,
    dotScale,
    cornerRadius,
    innerVignette,
  ]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.revealDuration = revealDuration > 0 ? revealDuration : 1.15;
  }, [revealDuration]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (imageSrc) {
      engine.setImage(imageSrc, revealed !== false);
    } else {
      engine.clearImage();
    }
  }, [imageSrc]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || typeof revealed !== "boolean") return;
    engine.setRevealed(revealed);
  }, [revealed]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (autoplay) engine.play();
    else engine.pause();
  }, [autoplay]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setMaxFps(maxFps);
  }, [maxFps]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.setBackgroundColor(backgroundColor);
  }, [backgroundColor]);

  useImperativeHandle(
    ref,
    () => ({
      get engine() {
        return engineRef.current;
      },
      randomize: (immediate) => engineRef.current?.randomize(immediate),
      play: () => engineRef.current?.play(),
      pause: () => engineRef.current?.pause(),
      toggle: () => engineRef.current?.toggle(),
      resetParams: () => engineRef.current?.resetParams(),
      setImage: (src, autoReveal) => engineRef.current?.setImage(src, autoReveal),
      clearImage: () => engineRef.current?.clearImage(),
    }),
    []
  );

  const mergedStyle = Object.assign(
    {
      width: typeof width === "number" ? `${width}px` : width,
      height: typeof height === "number" ? `${height}px` : height,
      display: "block",
    },
    style || {}
  );

  return createElement("canvas", {
    ...restCanvasProps,
    ref: canvasRef,
    className,
    style: mergedStyle,
  });
});



exports.LumaDot = LumaDotCanvas;
exports.LumaDotCanvas = LumaDotCanvas;
exports.LumaDotEngine = LumaDot;
exports.default = LumaDotCanvas;
Object.defineProperty(exports, "__esModule", { value: true });
