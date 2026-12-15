import type { CanvasHTMLAttributes, CSSProperties, ForwardRefExoticComponent, RefAttributes } from "react";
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
