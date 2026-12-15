export interface LumaDotParams {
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
