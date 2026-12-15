/*!
 * LumaDot v0.1.0
 * Zero-dependency WebGL2 Halftone Liquid Wave Shader (4D Simplex Double Domain-Warped Chromatic Dispersion)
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

  const LOOP_DURATION = 10.0;
  const DEFAULT_FLUID_RES = 256;
  const DEFAULT_SEED = [1.18, -0.74, 2.06, -1.12];

  const DEFAULTS = {
    gridDensity: 95,
    rotation: 10.0,
    chromatic: 0.85,
    loopSpeed: 0.5,
    edgeFeather: 0.048,
    liquidSwirl: 0.38,
    fluidScale: 0.6,
    liquidSheen: 0.55,
    dotScale: 0.43,
    cornerRadius: 0.18,
    innerVignette: 0.11,
  };

  const VERT_SRC = `#version 300 es
  precision highp float;
  const vec2 POS[3] = vec2[3](
    vec2(-1.0, -1.0),
    vec2( 3.0, -1.0),
    vec2(-1.0,  3.0)
  );
  out vec2 v_uv;
  void main() {
    vec2 p = POS[gl_VertexID];
    v_uv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
  }
  `;

  const FLUID_FRAG_SRC = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outFluid;

  uniform float u_phase;
  uniform vec4 u_seed;
  uniform float u_chromatic;
  uniform float u_liquidSwirl;
  uniform float u_fluidScale;
  uniform float u_liquidSheen;

  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  float mod289(float x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 10.0) * x); }
  float permute(float x) { return mod289(((x * 34.0) + 10.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
  float taylorInvSqrt(float r) { return 1.79284291400159 - 0.85373472095314 * r; }

  vec4 grad4(float j, vec4 ip) {
    const vec4 ones = vec4(1.0, 1.0, 1.0, -1.0);
    vec4 p, s;
    p.xyz = floor(fract(vec3(j) * ip.xyz) * 7.0) * ip.z - 1.0;
    p.w = 1.5 - dot(abs(p.xyz), ones.xyz);
    s = vec4(lessThan(p, vec4(0.0)));
    p.xyz = p.xyz + (s.xyz * 2.0 - 1.0) * s.www;
    return p;
  }

  float snoise(vec4 v) {
    const vec4 C = vec4(
      0.138196601125011,
      0.276393202250021,
      0.414589803375032,
     -0.447213595499958
    );
    const float F4 = 0.309016994374947451;

    vec4 i  = floor(v + dot(v, vec4(F4)));
    vec4 x0 = v - i + dot(i, C.xxxx);

    vec4 i0;
    vec3 isX = step(x0.yzw, x0.xxx);
    vec3 isYZ = step(x0.zww, x0.yyz);
    i0.x = isX.x + isX.y + isX.z;
    i0.yzw = 1.0 - isX;
    i0.y += isYZ.x + isYZ.y;
    i0.zw += 1.0 - isYZ.xy;
    i0.z += isYZ.z;
    i0.w += 1.0 - isYZ.z;

    vec4 i3 = clamp(i0, 0.0, 1.0);
    vec4 i2 = clamp(i0 - 1.0, 0.0, 1.0);
    vec4 i1 = clamp(i0 - 2.0, 0.0, 1.0);

    vec4 x1 = x0 - i1 + C.xxxx;
    vec4 x2 = x0 - i2 + C.yyyy;
    vec4 x3 = x0 - i3 + C.zzzz;
    vec4 x4 = x0 + C.wwww;

    i = mod289(i);
    float j0 = permute(permute(permute(permute(i.w) + i.z) + i.y) + i.x);
    vec4 j1 = permute(permute(permute(permute(
              i.w + vec4(i1.w, i2.w, i3.w, 1.0))
            + i.z + vec4(i1.z, i2.z, i3.z, 1.0))
            + i.y + vec4(i1.y, i2.y, i3.y, 1.0))
            + i.x + vec4(i1.x, i2.x, i3.x, 1.0));

    vec4 ip = vec4(1.0 / 294.0, 1.0 / 49.0, 1.0 / 7.0, 0.0);

    vec4 p0 = grad4(j0, ip);
    vec4 p1 = grad4(j1.x, ip);
    vec4 p2 = grad4(j1.y, ip);
    vec4 p3 = grad4(j1.z, ip);
    vec4 p4 = grad4(j1.w, ip);

    vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;
    p4 *= taylorInvSqrt(dot(p4, p4));

    vec3 m0 = max(0.6 - vec3(dot(x0, x0), dot(x1, x1), dot(x2, x2)), 0.0);
    vec2 m1 = max(0.6 - vec2(dot(x3, x3), dot(x4, x4)), 0.0);
    m0 = m0 * m0;
    m1 = m1 * m1;
    return 49.0 * (
      dot(m0 * m0, vec3(dot(p0, x0), dot(p1, x1), dot(p2, x2))) +
      dot(m1 * m1, vec2(dot(p3, x3), dot(p4, x4)))
    );
  }

  mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float smoothLiquidSwell(vec2 pos, vec2 loopZW) {
    float nMain = snoise(vec4(pos, loopZW));
    float nSoft = snoise(vec4(pos * 0.62 + vec2(2.3, -1.6), loopZW + vec2(0.8, -0.5)));
    float combined = nMain * 0.70 + nSoft * 0.38;
    float w = smoothstep(-0.18, 0.72, combined);
    float gamma = mix(1.88, 1.16, clamp(u_liquidSheen, 0.0, 1.0));
    return pow(w, gamma);
  }

  void main() {
    float macroScale = max(0.20, u_fluidScale) * 0.96;
    vec2 p = (v_uv - 0.5) / macroScale;

    vec2 loopZW = vec2(cos(u_phase), sin(u_phase)) * 0.82;

    vec2 q = vec2(
      snoise(vec4(p * 0.88 + u_seed.xy, loopZW + u_seed.zw)),
      snoise(vec4(p * 0.88 + u_seed.yx + vec2(4.7, 2.1), loopZW - u_seed.wz + vec2(1.9, -1.3)))
    );

    float swirl = 0.28 + u_liquidSwirl * 1.25;
    vec2 qRot = rot2(0.52 * u_liquidSwirl) * q;
    vec2 r = vec2(
      snoise(vec4(p + swirl * qRot + vec2(1.8, 6.4) + u_seed.xy * 0.5, loopZW + u_seed.zw + vec2(0.7, 1.1))),
      snoise(vec4(p + swirl * qRot + vec2(7.1, 2.9) - u_seed.yx * 0.5, loopZW + u_seed.zw + vec2(-1.1, 0.5)))
    );

    vec2 wp = p + (0.32 + swirl * 0.92) * r;

    vec2 flowAxis = r * 0.85 + vec2(-q.y, q.x) * 0.52 + (v_uv - 0.5) * 0.25;
    float axisLen = length(flowAxis);
    vec2 dir = axisLen > 1e-4 ? (flowAxis / axisLen) : vec2(0.7071, 0.7071);

    float disp = u_chromatic * 0.165;

    float wR = smoothLiquidSwell(wp - dir * (disp * 1.08), loopZW);
    float wG = smoothLiquidSwell(wp - dir * (disp * 0.28), loopZW);
    float wB = smoothLiquidSwell(wp + dir * (disp * 0.88), loopZW);

    float coolHaze = smoothstep(-0.08, 0.82, snoise(vec4(wp * 0.78 + vec2(-2.4, 2.7), loopZW)));
    coolHaze = pow(coolHaze, 1.95) * 0.30;

    float chromaWeight = clamp(u_chromatic, 0.0, 1.35);
    vec3 warmSpectrum = vec3(
      wR * (1.08 + 0.14 * chromaWeight) + coolHaze * 0.22,
      wG * 0.92 + wR * 0.09 + coolHaze * 0.32,
      wB * (0.82 + 0.12 * chromaWeight) + wG * 0.12 + coolHaze * (0.55 + 0.35 * chromaWeight)
    );

    vec3 baseMono = vec3(wG);
    vec3 col = mix(baseMono, warmSpectrum, clamp(u_chromatic / 0.65, 0.0, 1.0));

    float coreOverlap = pow(clamp((wR * 0.48 + wG * 0.52), 0.0, 1.0), 1.9);
    col += vec3(1.0, 0.95, 0.86) * coreOverlap * (0.16 + 0.78 * u_liquidSheen);

    float energy = clamp(max(col.r * 0.92, max(col.g * 0.95, col.b * 0.90)), 0.0, 1.25);
    outFluid = vec4(col, energy);
  }
  `;

  const HALFTONE_FRAG_SRC = `#version 300 es
  precision highp float;

  in vec2 v_uv;
  out vec4 outColor;

  uniform sampler2D u_fluidTex;
  uniform vec2 u_resolution;
  uniform vec3 u_bgColor;
  uniform float u_gridDensity;
  uniform float u_rotation;
  uniform float u_edgeFeather;
  uniform float u_dotScale;
  uniform float u_cornerRadius;
  uniform float u_innerVignette;

  mat2 rot2(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  float sdRoundBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec3 pageBg = u_bgColor;

    float minRes = min(u_resolution.x, u_resolution.y);
    vec2 centered = (gl_FragCoord.xy - 0.5 * u_resolution) / minRes;

    float boxHalf = 0.442;
    float rCorner = clamp(u_cornerRadius * 0.88, 0.0, boxHalf);
    float dBox = sdRoundBox(centered, vec2(boxHalf), rCorner);

    float feather = max(0.0015, u_edgeFeather);
    float cardMask = 1.0 - smoothstep(-feather * 1.15, feather * 0.45, dBox);

    if (cardMask <= 0.001) {
      outColor = vec4(pageBg, 1.0);
      return;
    }

    float vigSpan = max(0.003, u_innerVignette * 1.85);
    float innerVig = smoothstep(0.0, vigSpan, -dBox + feather * 0.3);
    innerVig = mix(1.0, innerVig, clamp(u_innerVignette * 6.0, 0.0, 1.0));

    float rad = radians(u_rotation);
    mat2 R = rot2(rad);
    mat2 Rinv = rot2(-rad);

    float cardSpan = boxHalf * 2.0;
    vec2 rotP = R * centered;
    vec2 gridSpace = (rotP / cardSpan) * u_gridDensity;

    vec2 cellIdx = floor(gridSpace);
    vec2 cellLocal = fract(gridSpace) - 0.5;

    vec2 cellCenterCentered = Rinv * (((cellIdx + 0.5) / u_gridDensity) * cardSpan);
    vec2 cellUV = clamp((cellCenterCentered / cardSpan) + 0.5, 0.002, 0.998);
    vec2 pixelUV = clamp((centered / cardSpan) + 0.5, 0.002, 0.998);

    vec4 cellFluid = texture(u_fluidTex, cellUV);
    vec3 ambientFluid = texture(u_fluidTex, pixelUV).rgb;

    vec3 liquidCol = cellFluid.rgb;
    float energy = cellFluid.a * mix(0.42, 1.0, innerVig);

    float minDotR = u_dotScale * 0.40;
    float maxDotR = min(0.485, u_dotScale * 1.08);
    float dotRadius = mix(minDotR, maxDotR, pow(clamp(energy, 0.0, 1.0), 0.78));
    dotRadius *= mix(0.55, 1.0, cardMask);

    float dist = length(cellLocal);
    float edgeSoft = max(fwidth(dist) * 1.35, 0.048);
    float dotMask = 1.0 - smoothstep(dotRadius - edgeSoft, dotRadius + edgeSoft * 0.75, dist);
    float dotCore = 1.0 - smoothstep(0.0, max(dotRadius, 0.001), dist);

    vec3 darkMeshDot = vec3(0.145, 0.152, 0.188);
    float darkKeep = 1.0 - smoothstep(0.0, 0.55, energy);
    vec3 dotCol = darkMeshDot * darkKeep + liquidCol * (0.90 + 0.24 * dotCore);

    vec3 underBloom = ambientFluid * pow(clamp(energy, 0.0, 1.15), 1.65) * 0.24;

    vec3 cardBg = vec3(0.043, 0.045, 0.056);
    vec3 cardPixel = cardBg + underBloom + dotCol * dotMask;

    cardPixel *= mix(0.46, 1.0, innerVig);
    vec3 finalCol = mix(pageBg, cardPixel, cardMask);

    finalCol = finalCol / (1.0 + finalCol * 0.18);
    finalCol = pow(max(finalCol, vec3(0.0)), vec3(0.95));

    outColor = vec4(finalCol, 1.0);
  }
  `;

  function parseHexColor(hex) {
    const clean = String(hex || "#07080b").replace("#", "");
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16) / 255,
        parseInt(clean.slice(2, 4), 16) / 255,
        parseInt(clean.slice(4, 6), 16) / 255,
      ];
    }
    return [0.0275, 0.0314, 0.0431];
  }

  class LumaDot {
    constructor(target, options = {}) {
      const canvas =
        typeof target === "string" ? document.querySelector(target) : target;
      if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
        throw new Error("[LumaDot] Target must be a valid <canvas> element or selector.");
      }

      const gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      });

      if (!gl) {
        throw new Error("[LumaDot] WebGL2 is not supported in this browser.");
      }

      this.canvas = canvas;
      this.gl = gl;
      this.fluidRes = options.fluidResolution || DEFAULT_FLUID_RES;
      this.bgColor = parseHexColor(options.backgroundColor || "#07080b");
      this.maxDpr = options.maxDpr || 2.0;

      this.params = Object.assign({}, DEFAULTS, options.params || {});
      Object.keys(DEFAULTS).forEach((k) => {
        if (options[k] !== undefined) this.params[k] = options[k];
      });

      this.isPlaying = options.autoplay !== false;
      this.loopTime =
        typeof options.initialTime === "number" ? options.initialTime : 2.4;
      this.seedCurrent = (options.seed || DEFAULT_SEED).slice(0, 4);
      this.seedTarget = this.seedCurrent.slice();
      this.onTickCallback = typeof options.onTick === "function" ? options.onTick : null;

      this._destroyed = false;
      this._rafId = 0;
      this._fps = 60;

      this._initGL();
      this._bindResize();
      this._startLoop();
    }

    _compile(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const info = gl.getShaderInfoLog(sh);
        gl.deleteShader(sh);
        throw new Error(`[LumaDot] Shader compile error:\n${info}`);
      }
      return sh;
    }

    _createProgram(vsSrc, fsSrc) {
      const gl = this.gl;
      const p = gl.createProgram();
      const vs = this._compile(gl.VERTEX_SHADER, vsSrc);
      const fs = this._compile(gl.FRAGMENT_SHADER, fsSrc);
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(p);
        gl.deleteProgram(p);
        throw new Error(`[LumaDot] Program link error:\n${info}`);
      }
      return p;
    }

    _initGL() {
      const gl = this.gl;
      const extFloat = gl.getExtension("EXT_color_buffer_float");
      gl.getExtension("OES_texture_float_linear");

      this.fluidProg = this._createProgram(VERT_SRC, FLUID_FRAG_SRC);
      this.halftoneProg = this._createProgram(VERT_SRC, HALFTONE_FRAG_SRC);

      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);

      this.fluidTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.fluidTex);
      const internalFormat = extFloat ? gl.RGBA16F : gl.RGBA8;
      const texType = extFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        internalFormat,
        this.fluidRes,
        this.fluidRes,
        0,
        gl.RGBA,
        texType,
        null
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      this.fluidFbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fluidFbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        this.fluidTex,
        0
      );
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.bindTexture(gl.TEXTURE_2D, this.fluidTex);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA8,
          this.fluidRes,
          this.fluidRes,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          null
        );
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      this.uFluid = {
        phase: gl.getUniformLocation(this.fluidProg, "u_phase"),
        seed: gl.getUniformLocation(this.fluidProg, "u_seed"),
        chromatic: gl.getUniformLocation(this.fluidProg, "u_chromatic"),
        liquidSwirl: gl.getUniformLocation(this.fluidProg, "u_liquidSwirl"),
        fluidScale: gl.getUniformLocation(this.fluidProg, "u_fluidScale"),
        liquidSheen: gl.getUniformLocation(this.fluidProg, "u_liquidSheen"),
      };

      this.uHalftone = {
        fluidTex: gl.getUniformLocation(this.halftoneProg, "u_fluidTex"),
        resolution: gl.getUniformLocation(this.halftoneProg, "u_resolution"),
        bgColor: gl.getUniformLocation(this.halftoneProg, "u_bgColor"),
        gridDensity: gl.getUniformLocation(this.halftoneProg, "u_gridDensity"),
        rotation: gl.getUniformLocation(this.halftoneProg, "u_rotation"),
        edgeFeather: gl.getUniformLocation(this.halftoneProg, "u_edgeFeather"),
        dotScale: gl.getUniformLocation(this.halftoneProg, "u_dotScale"),
        cornerRadius: gl.getUniformLocation(this.halftoneProg, "u_cornerRadius"),
        innerVignette: gl.getUniformLocation(this.halftoneProg, "u_innerVignette"),
      };
    }

    _bindResize() {
      this._onResize = () => this.resize();
      window.addEventListener("resize", this._onResize);
      if (typeof ResizeObserver !== "undefined") {
        this._ro = new ResizeObserver(() => this.resize());
        this._ro.observe(this.canvas);
      }
      this.resize();
    }

    resize() {
      if (this._destroyed) return;
      const dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr);
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
    }

    _startLoop() {
      let lastNow = performance.now();
      let fpsFrames = 0;
      let fpsTimer = lastNow;

      const tick = (now) => {
        if (this._destroyed) return;
        const rawDt = (now - lastNow) / 1000;
        const dt = Math.min(0.1, Math.max(0.0, rawDt));
        lastNow = now;

        if (this.isPlaying) {
          this.loopTime = (this.loopTime + dt * this.params.loopSpeed) % LOOP_DURATION;
        }

        const lerpFactor = 1.0 - Math.exp(-dt * 5.0);
        for (let i = 0; i < 4; i++) {
          this.seedCurrent[i] += (this.seedTarget[i] - this.seedCurrent[i]) * lerpFactor;
        }

        if (rawDt < 0.25) {
          fpsFrames++;
          if (now - fpsTimer >= 500) {
            this._fps = Math.min(
              240,
              Math.max(1, Math.round((fpsFrames * 1000) / (now - fpsTimer)))
            );
            fpsFrames = 0;
            fpsTimer = now;
          }
        } else {
          fpsFrames = 0;
          fpsTimer = now;
        }

        this.renderFrame();

        if (this.onTickCallback) {
          this.onTickCallback({
            fps: this._fps,
            loopTime: this.loopTime,
            duration: LOOP_DURATION,
            isPlaying: this.isPlaying,
          });
        }

        this._rafId = requestAnimationFrame(tick);
      };

      this._rafId = requestAnimationFrame(tick);
    }

    renderFrame() {
      if (this._destroyed) return;
      const gl = this.gl;
      const p = this.params;
      const phase = (this.loopTime / LOOP_DURATION) * Math.PI * 2.0;

      gl.bindVertexArray(this.vao);

      // Pass 1: Low-frequency smooth chromatic fluid field
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fluidFbo);
      gl.viewport(0, 0, this.fluidRes, this.fluidRes);
      gl.useProgram(this.fluidProg);
      gl.uniform1f(this.uFluid.phase, phase);
      gl.uniform4f(
        this.uFluid.seed,
        this.seedCurrent[0],
        this.seedCurrent[1],
        this.seedCurrent[2],
        this.seedCurrent[3]
      );
      gl.uniform1f(this.uFluid.chromatic, p.chromatic);
      gl.uniform1f(this.uFluid.liquidSwirl, p.liquidSwirl);
      gl.uniform1f(this.uFluid.fluidScale, p.fluidScale);
      gl.uniform1f(this.uFluid.liquidSheen, p.liquidSheen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: Full-resolution rotated halftone dot matrix & rounded SDF card
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.useProgram(this.halftoneProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.fluidTex);
      gl.uniform1i(this.uHalftone.fluidTex, 0);
      gl.uniform2f(this.uHalftone.resolution, this.canvas.width, this.canvas.height);
      gl.uniform3f(this.uHalftone.bgColor, this.bgColor[0], this.bgColor[1], this.bgColor[2]);
      gl.uniform1f(this.uHalftone.gridDensity, p.gridDensity);
      gl.uniform1f(this.uHalftone.rotation, p.rotation);
      gl.uniform1f(this.uHalftone.edgeFeather, p.edgeFeather);
      gl.uniform1f(this.uHalftone.dotScale, p.dotScale);
      gl.uniform1f(this.uHalftone.cornerRadius, p.cornerRadius);
      gl.uniform1f(this.uHalftone.innerVignette, p.innerVignette);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    setParams(partial) {
      if (!partial || typeof partial !== "object") return this;
      Object.keys(partial).forEach((k) => {
        if (k in DEFAULTS && typeof partial[k] === "number" && !Number.isNaN(partial[k])) {
          this.params[k] = partial[k];
        }
      });
      return this;
    }

    getParams() {
      return Object.assign({}, this.params);
    }

    resetParams() {
      this.params = Object.assign({}, DEFAULTS);
      return this;
    }

    play() {
      this.isPlaying = true;
      return this;
    }

    pause() {
      this.isPlaying = false;
      return this;
    }

    toggle() {
      this.isPlaying = !this.isPlaying;
      return this.isPlaying;
    }

    setLoopTime(seconds) {
      const s = Number(seconds) || 0;
      this.loopTime = ((s % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
      return this;
    }

    getLoopTime() {
      return this.loopTime;
    }

    randomize(immediate = false) {
      for (let i = 0; i < 4; i++) {
        this.seedTarget[i] = (Math.random() - 0.5) * 16.0;
        if (immediate) this.seedCurrent[i] = this.seedTarget[i];
      }
      return this;
    }

    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      cancelAnimationFrame(this._rafId);
      window.removeEventListener("resize", this._onResize);
      if (this._ro) this._ro.disconnect();
      const gl = this.gl;
      gl.deleteTexture(this.fluidTex);
      gl.deleteFramebuffer(this.fluidFbo);
      gl.deleteVertexArray(this.vao);
      gl.deleteProgram(this.fluidProg);
      gl.deleteProgram(this.halftoneProg);
    }
  }

  LumaDot.DEFAULTS = Object.freeze(Object.assign({}, DEFAULTS));
  LumaDot.LOOP_DURATION = LOOP_DURATION;

  return LumaDot;
});
