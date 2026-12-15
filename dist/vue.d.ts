import type { DefineComponent } from "vue";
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
