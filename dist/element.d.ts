import type { LumaDot, LumaDotImageSource, LumaDotParams } from "./index";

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
