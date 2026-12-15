"use strict";
const { DEFAULTS, LumaDot, PARAM_KEYS } = require("./index.cjs");


const ATTR_TO_PARAM = {
  "grid-density": "gridDensity",
  rotation: "rotation",
  chromatic: "chromatic",
  "loop-speed": "loopSpeed",
  "edge-feather": "edgeFeather",
  "liquid-swirl": "liquidSwirl",
  "fluid-scale": "fluidScale",
  "liquid-sheen": "liquidSheen",
  "dot-scale": "dotScale",
  "corner-radius": "cornerRadius",
  "inner-vignette": "innerVignette",
};

const BaseHTMLElement =
  typeof HTMLElement !== "undefined" ? HTMLElement : class {};

class LumaDotElement extends BaseHTMLElement {
  static get observedAttributes() {
    return [
      ...Object.keys(ATTR_TO_PARAM),
      "params",
      "image-src",
      "revealed",
      "reveal-duration",
      "autoplay",
      "max-fps",
      "background-color",
      "transparent",
    ];
  }

  constructor() {
    super();
    this._engine = null;
    this._paramsObj = null;
    if (typeof this.attachShadow === "function") {
      const shadow = this.attachShadow({ mode: "open" });
      const style = document.createElement("style");
      style.textContent = `
        :host {
          display: inline-block;
          width: 320px;
          height: 320px;
        }
        canvas {
          width: 100%;
          height: 100%;
          display: block;
        }
      `;
      this._canvas = document.createElement("canvas");
      shadow.appendChild(style);
      shadow.appendChild(this._canvas);
    }
  }

  get engine() {
    return this._engine;
  }

  get params() {
    return this._engine ? this._engine.getParams() : Object.assign({}, DEFAULTS, this._paramsObj || {});
  }

  set params(val) {
    this._paramsObj = val && typeof val === "object" ? Object.assign({}, val) : null;
    if (this._engine && this._paramsObj) {
      this._engine.setParams(this._collectParams());
    }
  }

  _collectParams() {
    const merged = Object.assign({}, this._paramsObj || {});
    const jsonAttr = this.getAttribute("params");
    if (jsonAttr) {
      try {
        const parsed = JSON.parse(jsonAttr);
        if (parsed && typeof parsed === "object") Object.assign(merged, parsed);
      } catch (_) {}
    }
    Object.keys(ATTR_TO_PARAM).forEach((attr) => {
      if (this.hasAttribute(attr)) {
        const num = parseFloat(this.getAttribute(attr));
        if (!Number.isNaN(num)) merged[ATTR_TO_PARAM[attr]] = num;
      }
    });
    return merged;
  }

  _parseBoolAttr(name, defaultVal) {
    if (!this.hasAttribute(name)) return defaultVal;
    const v = this.getAttribute(name);
    return v === "" || v === "true" || v === "1" || v === name;
  }

  connectedCallback() {
    if (!this._canvas || this._engine) return;

    const hasRevealedAttr = this.hasAttribute("revealed");
    const revealedVal = hasRevealedAttr ? this._parseBoolAttr("revealed", true) : undefined;

    this._engine = new LumaDot(this._canvas, {
      params: this._collectParams(),
      imageSrc: this.getAttribute("image-src") || undefined,
      revealed: revealedVal,
      revealDuration: parseFloat(this.getAttribute("reveal-duration")) || 1.15,
      autoplay: this._parseBoolAttr("autoplay", true),
      maxFps: parseFloat(this.getAttribute("max-fps")) || 0,
      pauseOffscreen: this._parseBoolAttr("pause-offscreen", true),
      backgroundColor: this.getAttribute("background-color") || "#07080b",
      transparent: this._parseBoolAttr("transparent", false),
      onRevealComplete: () => {
        this.dispatchEvent(new CustomEvent("lumadot-reveal-complete", { bubbles: true }));
      },
    });

    this.dispatchEvent(
      new CustomEvent("lumadot-ready", { detail: { engine: this._engine }, bubbles: true })
    );
  }

  disconnectedCallback() {
    if (this._engine) {
      this._engine.destroy();
      this._engine = null;
    }
  }

  attributeChangedCallback(name, oldVal, newVal) {
    if (oldVal === newVal || !this._engine) return;

    if (name in ATTR_TO_PARAM || name === "params") {
      this._engine.setParams(this._collectParams());
      return;
    }

    switch (name) {
      case "image-src":
        if (newVal) {
          const rev = this.hasAttribute("revealed") ? this._parseBoolAttr("revealed", true) : true;
          this._engine.setImage(newVal, rev);
        } else {
          this._engine.clearImage();
        }
        break;
      case "revealed":
        this._engine.setRevealed(this._parseBoolAttr("revealed", false));
        break;
      case "reveal-duration": {
        const d = parseFloat(newVal);
        if (d > 0) this._engine.revealDuration = d;
        break;
      }
      case "autoplay":
        if (this._parseBoolAttr("autoplay", true)) this._engine.play();
        else this._engine.pause();
        break;
      case "max-fps":
        this._engine.setMaxFps(parseFloat(newVal) || 0);
        break;
      case "background-color":
        this._engine.setBackgroundColor(newVal || "#07080b");
        break;
    }
  }

  randomize(immediate = false) {
    this._engine?.randomize(immediate);
  }

  play() {
    this._engine?.play();
  }

  pause() {
    this._engine?.pause();
  }

  resetParams() {
    this._paramsObj = null;
    this._engine?.resetParams();
  }

  setParams(partial) {
    this._engine?.setParams(partial);
  }

  setImage(src, autoReveal = true) {
    return this._engine?.setImage(src, autoReveal);
  }

  clearImage() {
    this._engine?.clearImage();
  }
}

function registerLumaDotElement(tagName = "luma-dot") {
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    customElements.define(tagName, LumaDotElement);
  }
}

registerLumaDotElement();



exports.LumaDotElement = LumaDotElement;
exports.registerLumaDotElement = registerLumaDotElement;
exports.LumaDot = LumaDot;
exports.PARAM_KEYS = PARAM_KEYS;
exports.default = LumaDotElement;
Object.defineProperty(exports, "__esModule", { value: true });
