import type { LumaDot, LumaDotOptions, DEFAULTS, LOOP_DURATION } from "./index";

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
