import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const srcDir = path.join(rootDir, "src");
const distDir = path.join(rootDir, "dist");

fs.mkdirSync(distDir, { recursive: true });

const coreSrc = fs.readFileSync(path.join(srcDir, "core.js"), "utf8");
const reactSrc = fs.readFileSync(path.join(srcDir, "react.js"), "utf8");
const vueSrc = fs.readFileSync(path.join(srcDir, "vue.js"), "utf8");
const svelteSrc = fs.readFileSync(path.join(srcDir, "svelte.js"), "utf8");
const elementSrc = fs.readFileSync(path.join(srcDir, "element.js"), "utf8");

// Strip ESM export keywords from core.js for inlining or CJS conversion
function stripCoreExports(code) {
  return code
    .replace(/^export const /gm, "const ")
    .replace(/^export class /gm, "class ")
    .replace(/^export default LumaDot;\s*$/gm, "");
}

// 1. Core ESM (dist/index.mjs) & CJS (dist/index.cjs) & Global UMD (dist/lumadot.global.js & src/lumadot.js)
fs.writeFileSync(path.join(distDir, "index.mjs"), coreSrc, "utf8");

const coreBody = stripCoreExports(coreSrc);
const coreCjs = `"use strict";
${coreBody}
const _default = Object.assign(LumaDot, {
  LumaDot,
  DEFAULTS,
  PARAM_KEYS,
  LOOP_DURATION,
  default: LumaDot,
});
module.exports = _default;
`;
fs.writeFileSync(path.join(distDir, "index.cjs"), coreCjs, "utf8");

const coreGlobal = `/*!
 * LumaDot v0.2.0 · Browser Global / UMD Bundle
 * MIT License · https://github.com/ColdSand803/lumadot
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LumaDot = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";
${coreBody}
  return LumaDot;
});
`;
fs.writeFileSync(path.join(distDir, "lumadot.global.js"), coreGlobal, "utf8");
fs.writeFileSync(path.join(srcDir, "lumadot.js"), coreGlobal, "utf8");

// 2. React ESM (dist/react.mjs) & CJS (dist/react.cjs)
fs.writeFileSync(
  path.join(distDir, "react.mjs"),
  reactSrc.replace('./core.js', './index.mjs'),
  "utf8"
);

const reactCjsBody = reactSrc
  .replace(/^"use client";\s*/, "")
  .replace(
    /import\s*\{([^}]+)\}\s*from\s*"react";/,
    (_, names) => `const {${names}} = require("react");`
  )
  .replace(
    /import\s*\{([^}]+)\}\s*from\s*"\.\/core\.js";/,
    (_, names) => `const {${names}} = require("./index.cjs");`
  )
  .replace(/^export const LumaDotCanvas =/m, "const LumaDotCanvas =")
  .replace(/^export \{[^}]+\};\s*$/gm, "")
  .replace(/^export default LumaDotCanvas;\s*$/gm, "");

const reactCjs = `"use client";
"use strict";
${reactCjsBody}
exports.LumaDot = LumaDotCanvas;
exports.LumaDotCanvas = LumaDotCanvas;
exports.LumaDotEngine = LumaDot;
exports.default = LumaDotCanvas;
Object.defineProperty(exports, "__esModule", { value: true });
`;
fs.writeFileSync(path.join(distDir, "react.cjs"), reactCjs, "utf8");

// 3. Vue 3 ESM (dist/vue.mjs) & CJS (dist/vue.cjs)
fs.writeFileSync(
  path.join(distDir, "vue.mjs"),
  vueSrc.replace('./core.js', './index.mjs'),
  "utf8"
);

const vueCjsBody = vueSrc
  .replace(
    /import\s*\{([^}]+)\}\s*from\s*"vue";/,
    (_, names) => `const {${names}} = require("vue");`
  )
  .replace(
    /import\s*\{\s*LumaDot as LumaDotEngine,\s*PARAM_KEYS\s*\}\s*from\s*"\.\/core\.js";/,
    'const { LumaDot: LumaDotEngine, PARAM_KEYS } = require("./index.cjs");'
  )
  .replace(/^export const LumaDot =/m, "const LumaDot =")
  .replace(/^export \{[^}]+\};\s*$/gm, "")
  .replace(/^export default LumaDot;\s*$/gm, "");

const vueCjs = `"use strict";
${vueCjsBody}
exports.LumaDot = LumaDot;
exports.LumaDotEngine = LumaDotEngine;
exports.default = LumaDot;
Object.defineProperty(exports, "__esModule", { value: true });
`;
fs.writeFileSync(path.join(distDir, "vue.cjs"), vueCjs, "utf8");

// 4. Svelte ESM (dist/svelte.mjs) & CJS (dist/svelte.cjs)
fs.writeFileSync(
  path.join(distDir, "svelte.mjs"),
  svelteSrc.replace('./core.js', './index.mjs'),
  "utf8"
);

const svelteCjsBody = svelteSrc
  .replace(
    /import\s*\{([^}]+)\}\s*from\s*"\.\/core\.js";/,
    (_, names) => `const {${names}} = require("./index.cjs");`
  )
  .replace(/^export function lumadot/m, "function lumadot")
  .replace(/^export \{[^}]+\};\s*$/gm, "")
  .replace(/^export default lumadot;\s*$/gm, "");

const svelteCjs = `"use strict";
${svelteCjsBody}
exports.lumadot = lumadot;
exports.LumaDot = LumaDot;
exports.DEFAULTS = DEFAULTS;
exports.LOOP_DURATION = LOOP_DURATION;
exports.default = lumadot;
Object.defineProperty(exports, "__esModule", { value: true });
`;
fs.writeFileSync(path.join(distDir, "svelte.cjs"), svelteCjs, "utf8");

// 5. Web Component ESM (dist/element.mjs), CJS (dist/element.cjs) & Global CDN (dist/element.global.js)
fs.writeFileSync(
  path.join(distDir, "element.mjs"),
  elementSrc.replace('./core.js', './index.mjs'),
  "utf8"
);

const elementBodyOnly = elementSrc
  .replace(/import\s*\{[^}]+\}\s*from\s*"\.\/core\.js";/, "")
  .replace(/^export class LumaDotElement/m, "class LumaDotElement")
  .replace(/^export function registerLumaDotElement/m, "function registerLumaDotElement")
  .replace(/^export \{[^}]+\};\s*$/gm, "")
  .replace(/^export default LumaDotElement;\s*$/gm, "");

const elementCjs = `"use strict";
const { DEFAULTS, LumaDot, PARAM_KEYS } = require("./index.cjs");
${elementBodyOnly}
exports.LumaDotElement = LumaDotElement;
exports.registerLumaDotElement = registerLumaDotElement;
exports.LumaDot = LumaDot;
exports.PARAM_KEYS = PARAM_KEYS;
exports.default = LumaDotElement;
Object.defineProperty(exports, "__esModule", { value: true });
`;
fs.writeFileSync(path.join(distDir, "element.cjs"), elementCjs, "utf8");

const elementGlobal = `/*!
 * LumaDot <luma-dot> Web Component Global Bundle v0.2.0
 * MIT License · https://github.com/ColdSand803/lumadot
 */
(function (root) {
  "use strict";
${coreBody}
${elementBodyOnly}
  root.LumaDot = LumaDot;
  root.LumaDotElement = LumaDotElement;
  root.registerLumaDotElement = registerLumaDotElement;
})(typeof globalThis !== "undefined" ? globalThis : window);
`;
fs.writeFileSync(path.join(distDir, "element.global.js"), elementGlobal, "utf8");

// 6. TypeScript Declarations (.d.ts) for all 5 entrypoints
const indexDts = `export interface LumaDotParams {
  gridDensity: number;
  rotation: number;
  chromatic: number;
  loopSpeed: number;
  edgeFeather: number;
  liquidSwirl: number;
  fluidScale: number;
  liquidSheen: number;
  dotScale: number;
  cornerRadius: number;
  innerVignette: number;
}

export interface LumaDotTickInfo {
  fps: number;
  loopTime: number;
  duration: number;
  isPlaying: boolean;
  revealProgress: number;
}

export type LumaDotImageSource =
  | string
  | HTMLImageElement
  | HTMLCanvasElement
  | ImageBitmap;

export interface LumaDotOptions extends Partial<LumaDotParams> {
  params?: Partial<LumaDotParams>;
  imageSrc?: LumaDotImageSource;
  revealed?: boolean;
  revealDuration?: number;
  autoplay?: boolean;
  maxFps?: number;
  maxDpr?: number;
  pauseOffscreen?: boolean;
  fluidResolution?: number;
  backgroundColor?: string;
  transparent?: boolean;
  initialTime?: number;
  seed?: [number, number, number, number];
  onTick?: (info: LumaDotTickInfo) => void;
  onRevealComplete?: () => void;
}

export declare const DEFAULTS: Readonly<LumaDotParams>;
export declare const PARAM_KEYS: ReadonlyArray<keyof LumaDotParams>;
export declare const LOOP_DURATION: number;

export declare class LumaDot {
  static readonly DEFAULTS: Readonly<LumaDotParams>;
  static readonly PARAM_KEYS: ReadonlyArray<keyof LumaDotParams>;
  static readonly LOOP_DURATION: number;

  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  params: LumaDotParams;
  isPlaying: boolean;
  loopTime: number;
  revealDuration: number;

  constructor(target: HTMLCanvasElement | string, options?: LumaDotOptions);

  resize(): void;
  renderFrame(): void;
  setParams(partial: Partial<LumaDotParams>): this;
  getParams(): LumaDotParams;
  resetParams(): this;
  setImage(source: LumaDotImageSource | null, autoReveal?: boolean): Promise<this>;
  setRevealed(revealed: boolean): this;
  clearImage(): this;
  setMaxFps(fps: number): this;
  setBackgroundColor(hex: string): this;
  play(): this;
  pause(): this;
  toggle(): boolean;
  setLoopTime(seconds: number): this;
  getLoopTime(): number;
  randomize(immediate?: boolean): this;
  destroy(): void;
}

export default LumaDot;
`;
fs.writeFileSync(path.join(distDir, "index.d.ts"), indexDts, "utf8");

const reactDts = `import type { CanvasHTMLAttributes, CSSProperties, ForwardRefExoticComponent, RefAttributes } from "react";
import type { LumaDot as LumaDotEngine, LumaDotImageSource, LumaDotOptions, LumaDotParams, LumaDotTickInfo } from "./index";

export interface LumaDotProps extends Omit<CanvasHTMLAttributes<HTMLCanvasElement>, "width" | "height">, Partial<LumaDotParams> {
  params?: Partial<LumaDotParams>;
  imageSrc?: LumaDotImageSource;
  revealed?: boolean;
  revealDuration?: number;
  autoplay?: boolean;
  maxFps?: number;
  maxDpr?: number;
  pauseOffscreen?: boolean;
  fluidResolution?: number;
  backgroundColor?: string;
  transparent?: boolean;
  initialTime?: number;
  seed?: [number, number, number, number];
  width?: number | string;
  height?: number | string;
  className?: string;
  style?: CSSProperties;
  onReady?: (engine: LumaDotEngine) => void;
  onTick?: (info: LumaDotTickInfo) => void;
  onRevealComplete?: () => void;
}

export interface LumaDotRef {
  readonly engine: LumaDotEngine | null;
  randomize: (immediate?: boolean) => void;
  play: () => void;
  pause: () => void;
  toggle: () => boolean | undefined;
  resetParams: () => void;
  setImage: (source: LumaDotImageSource | null, autoReveal?: boolean) => Promise<LumaDotEngine> | undefined;
  clearImage: () => void;
}

export declare const LumaDot: ForwardRefExoticComponent<LumaDotProps & RefAttributes<LumaDotRef>>;
export declare const LumaDotCanvas: typeof LumaDot;
export { LumaDotEngine };
export default LumaDot;
`;
fs.writeFileSync(path.join(distDir, "react.d.ts"), reactDts, "utf8");

const vueDts = `import type { DefineComponent } from "vue";
import type { LumaDot as LumaDotEngine, LumaDotParams, LumaDotTickInfo } from "./index";

export interface LumaDotVueProps extends Partial<LumaDotParams> {
  params?: Partial<LumaDotParams> | null;
  imageSrc?: string;
  revealed?: boolean;
  revealDuration?: number;
  autoplay?: boolean;
  maxFps?: number;
  maxDpr?: number;
  pauseOffscreen?: boolean;
  fluidResolution?: number;
  backgroundColor?: string;
  transparent?: boolean;
  initialTime?: number;
  seed?: number[];
  width?: number | string;
  height?: number | string;
}

export declare const LumaDot: DefineComponent<
  LumaDotVueProps,
  {
    getEngine: () => LumaDotEngine | null;
    randomize: (immediate?: boolean) => void;
    play: () => void;
    pause: () => void;
    toggle: () => boolean | undefined;
    resetParams: () => void;
    setImage: (src: string | null, autoReveal?: boolean) => Promise<LumaDotEngine> | undefined;
    clearImage: () => void;
  },
  unknown,
  {},
  {},
  {},
  {},
  {
    ready: (engine: LumaDotEngine) => void;
    tick: (info: LumaDotTickInfo) => void;
    "reveal-complete": () => void;
  }
>;

export { LumaDotEngine };
export default LumaDot;
`;
fs.writeFileSync(path.join(distDir, "vue.d.ts"), vueDts, "utf8");

const svelteDts = `import type { LumaDot, LumaDotOptions, DEFAULTS, LOOP_DURATION } from "./index";

export interface LumaDotActionReturn {
  engine: LumaDot;
  update: (nextOptions?: LumaDotOptions) => void;
  destroy: () => void;
}

export declare function lumadot(
  canvasNode: HTMLCanvasElement,
  options?: LumaDotOptions
): LumaDotActionReturn;

export { LumaDot, DEFAULTS, LOOP_DURATION };
export default lumadot;
`;
fs.writeFileSync(path.join(distDir, "svelte.d.ts"), svelteDts, "utf8");

const elementDts = `import type { LumaDot, LumaDotImageSource, LumaDotParams } from "./index";

export declare class LumaDotElement extends HTMLElement {
  readonly engine: LumaDot | null;
  params: Partial<LumaDotParams>;
  randomize(immediate?: boolean): void;
  play(): void;
  pause(): void;
  resetParams(): void;
  setParams(partial: Partial<LumaDotParams>): void;
  setImage(src: LumaDotImageSource | null, autoReveal?: boolean): Promise<LumaDot> | undefined;
  clearImage(): void;
}

export declare function registerLumaDotElement(tagName?: string): void;
export { LumaDot };
export default LumaDotElement;
`;
fs.writeFileSync(path.join(distDir, "element.d.ts"), elementDts, "utf8");

const builtFiles = fs.readdirSync(distDir);
console.log(`Built ${builtFiles.length} distribution files in dist/:`, builtFiles.join(", "));
