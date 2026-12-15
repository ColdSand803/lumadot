/*!
 * LumaDot <luma-dot> Web Component Global Bundle v0.2.0
 * MIT License · https://github.com/ColdSand803/lumadot
 */
(function (root) {
  "use strict";
/*!
 * LumaDot v0.2.0
 * Zero-dependency WebGL2 Halftone Liquid Wave Shader & AI Image Reveal Loader
 * MIT License · https://github.com/ColdSand803/lumadot
 */

const LOOP_DURATION = 10.0;
const DEFAULT_FLUID_RES = 256;
const DEFAULT_SEED = [1.18, -0.74, 2.06, -1.12];

const DEFAULTS = Object.freeze({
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
});

const PARAM_KEYS = Object.freeze(Object.keys(DEFAULTS));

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
uniform sampler2D u_imageTex;
uniform vec2 u_resolution;
uniform vec3 u_bgColor;
uniform float u_transparent;
uniform float u_gridDensity;
uniform float u_rotation;
uniform float u_edgeFeather;
uniform float u_dotScale;
uniform float u_cornerRadius;
uniform float u_innerVignette;
uniform float u_reveal;
uniform float u_hasImage;
uniform float u_imageAspect;

mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

// object-fit: cover UV mapping inside square card
vec2 mapCoverUV(vec2 uv, float imgAspect) {
  vec2 c = uv - 0.5;
  if (imgAspect > 1.0) {
    c.x /= imgAspect;
  } else if (imgAspect > 0.0) {
    c.y *= imgAspect;
  }
  return clamp(c + 0.5, 0.001, 0.999);
}

void main() {
  vec3 pageBg = u_bgColor;

  float minRes = min(u_resolution.x, u_resolution.y);
  vec2 centered = (gl_FragCoord.xy - 0.5 * u_resolution) / minRes;

  float rev = u_hasImage > 0.5 ? clamp(u_reveal, 0.0, 1.0) : 0.0;

  float boxHalf = 0.442;
  float rCorner = clamp(u_cornerRadius * 0.88, 0.0, boxHalf);
  float dBox = sdRoundBox(centered, vec2(boxHalf), rCorner);

  // As image finishes revealing, outer edge feathering tightens into a crisp anti-aliased card border
  float pxAA = 1.25 / max(minRes, 1.0);
  float activeFeather = mix(max(0.0015, u_edgeFeather), max(pxAA, 0.0025), smoothstep(0.35, 1.0, rev));
  float cardMask = 1.0 - smoothstep(-activeFeather * 1.15, activeFeather * 0.45, dBox);

  if (cardMask <= 0.001) {
    outColor = u_transparent > 0.5 ? vec4(0.0) : vec4(pageBg, 1.0);
    return;
  }

  float vigSpan = max(0.003, u_innerVignette * 1.85);
  float innerVig = smoothstep(0.0, vigSpan, -dBox + activeFeather * 0.3);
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

  // Organic fluid-modulated reveal wavefront: bright liquid wave crests crystallize into the image first
  float radial = length(pixelUV - 0.5) * 0.38;
  float waveLead = clamp(cellFluid.a, 0.0, 1.0) * 0.24 - radial;
  float localRev = smoothstep(0.0, 1.0, clamp(rev * 1.36 + waveLead * sin(rev * 3.14159265), 0.0, 1.0));

  vec3 imgCellLinear = vec3(0.0);
  vec3 imgPixelSrgb = vec3(0.0);
  if (u_hasImage > 0.5 && rev > 0.0005) {
    vec3 sCell = texture(u_imageTex, mapCoverUV(cellUV, u_imageAspect)).rgb;
    imgPixelSrgb = texture(u_imageTex, mapCoverUV(pixelUV, u_imageAspect)).rgb;
    imgCellLinear = pow(sCell, vec3(1.05));
  }

  float minDotR = u_dotScale * 0.40;
  float maxDotR = min(0.485, u_dotScale * 1.08);
  float baseDotRadius = mix(minDotR, maxDotR, pow(clamp(energy, 0.0, 1.0), 0.78));
  baseDotRadius *= mix(0.55, 1.0, cardMask);

  // Dots swell & coalesce together during reveal
  float dotRadius = mix(baseDotRadius, 0.76, smoothstep(0.18, 0.86, localRev));

  float dist = length(cellLocal);
  float edgeSoft = max(fwidth(dist) * 1.35, 0.048);
  float dotMask = 1.0 - smoothstep(dotRadius - edgeSoft, dotRadius + edgeSoft * 0.75, dist);
  float dotCore = 1.0 - smoothstep(0.0, max(dotRadius, 0.001), dist);

  vec3 darkMeshDot = vec3(0.145, 0.152, 0.188);
  float darkKeep = 1.0 - smoothstep(0.0, 0.55, energy);
  vec3 halftoneDotCol = darkMeshDot * darkKeep + liquidCol * (0.90 + 0.24 * dotCore);

  // Subtle prismatic shimmer along the reveal transition crest
  float frontCrest = sin(localRev * 3.14159265);
  vec3 dotTargetCol = imgCellLinear + liquidCol * frontCrest * 0.28;
  vec3 activeDotCol = mix(halftoneDotCol, dotTargetCol, smoothstep(0.05, 0.68, localRev));

  vec3 underBloom = ambientFluid * pow(clamp(energy, 0.0, 1.15), 1.65) * 0.24 * (1.0 - localRev);

  vec3 cardBg = vec3(0.043, 0.045, 0.056);
  vec3 cardPixel = cardBg * (1.0 - localRev * 0.8) + underBloom + activeDotCol * dotMask;
  cardPixel *= mix(mix(0.46, 1.0, innerVig), 1.0, smoothstep(0.25, 0.95, localRev));

  // Tone-map the halftone shader state
  vec3 mappedHalftone = cardPixel / (1.0 + cardPixel * 0.18);
  mappedHalftone = pow(max(mappedHalftone, vec3(0.0)), vec3(0.95));

  // Dissolve cleanly into the true, un-altered sRGB photograph at full reveal
  vec3 finalCardRgb = mix(mappedHalftone, imgPixelSrgb, smoothstep(0.38, 0.98, localRev));

  if (u_transparent > 0.5) {
    outColor = vec4(finalCardRgb * cardMask, cardMask);
  } else {
    vec3 finalCol = mix(pageBg, finalCardRgb, cardMask);
    outColor = vec4(finalCol, 1.0);
  }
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
      throw new Error("[LumaDot] Target must be a valid <canvas> element or CSS selector.");
    }

    const transparent = Boolean(options.transparent);
    const gl = canvas.getContext("webgl2", {
      alpha: transparent,
      premultipliedAlpha: true,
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
    this.transparent = transparent;
    this.fluidRes = options.fluidResolution || DEFAULT_FLUID_RES;
    this.bgColor = parseHexColor(options.backgroundColor || "#07080b");
    this.maxDpr = options.maxDpr || 2.0;
    this.maxFps = typeof options.maxFps === "number" && options.maxFps > 0 ? options.maxFps : 0;
    this.pauseOffscreen = options.pauseOffscreen !== false;

    this.params = Object.assign({}, DEFAULTS, options.params || {});
    PARAM_KEYS.forEach((k) => {
      if (typeof options[k] === "number" && !Number.isNaN(options[k])) {
        this.params[k] = options[k];
      }
    });

    this.isPlaying = options.autoplay !== false;
    this.loopTime = typeof options.initialTime === "number" ? options.initialTime : 2.66;
    this.seedCurrent = (options.seed || DEFAULT_SEED).slice(0, 4);
    this.seedTarget = this.seedCurrent.slice();

    // Image reveal state
    this.revealDuration =
      typeof options.revealDuration === "number" && options.revealDuration > 0
        ? options.revealDuration
        : 1.15;
    this._hasImage = false;
    this._imageAspect = 1.0;
    this._imageLoadToken = 0;
    this._explicitRevealed =
      typeof options.revealed === "boolean" ? options.revealed : null;
    this._revealProgress = 0.0;
    this._revealTarget = 0.0;
    this._revealCompletedNotified = false;
    this._needsStaticRender = true;

    this.onTickCallback = typeof options.onTick === "function" ? options.onTick : null;
    this.onRevealComplete =
      typeof options.onRevealComplete === "function" ? options.onRevealComplete : null;

    this._destroyed = false;
    this._inViewport = true;
    this._docVisible = typeof document !== "undefined" ? !document.hidden : true;
    this._rafId = 0;
    this._fps = 60;

    this._initGL();
    this._bindResize();
    this._bindVisibility();

    if (options.imageSrc) {
      this.setImage(options.imageSrc, this._explicitRevealed !== false);
    }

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

    // Offscreen 256x256 fluid texture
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

    // 1x1 fallback placeholder image texture
    this.imageTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.imageTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 255])
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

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
      imageTex: gl.getUniformLocation(this.halftoneProg, "u_imageTex"),
      resolution: gl.getUniformLocation(this.halftoneProg, "u_resolution"),
      bgColor: gl.getUniformLocation(this.halftoneProg, "u_bgColor"),
      transparent: gl.getUniformLocation(this.halftoneProg, "u_transparent"),
      gridDensity: gl.getUniformLocation(this.halftoneProg, "u_gridDensity"),
      rotation: gl.getUniformLocation(this.halftoneProg, "u_rotation"),
      edgeFeather: gl.getUniformLocation(this.halftoneProg, "u_edgeFeather"),
      dotScale: gl.getUniformLocation(this.halftoneProg, "u_dotScale"),
      cornerRadius: gl.getUniformLocation(this.halftoneProg, "u_cornerRadius"),
      innerVignette: gl.getUniformLocation(this.halftoneProg, "u_innerVignette"),
      reveal: gl.getUniformLocation(this.halftoneProg, "u_reveal"),
      hasImage: gl.getUniformLocation(this.halftoneProg, "u_hasImage"),
      imageAspect: gl.getUniformLocation(this.halftoneProg, "u_imageAspect"),
    };
  }

  _bindResize() {
    this._onResize = () => {
      this.resize();
      this._needsStaticRender = true;
      this._ensureLoopRunning();
    };
    window.addEventListener("resize", this._onResize);
    if (typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver(this._onResize);
      this._ro.observe(this.canvas);
    }
    this.resize();
  }

  _bindVisibility() {
    this._onVisChange = () => {
      this._docVisible = !document.hidden;
      if (this._docVisible) this._ensureLoopRunning();
    };
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this._onVisChange);
    }

    if (this.pauseOffscreen && typeof IntersectionObserver !== "undefined") {
      this._io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === this.canvas) {
              this._inViewport = entry.isIntersecting;
              if (this._inViewport) this._ensureLoopRunning();
            }
          }
        },
        { threshold: 0.01 }
      );
      this._io.observe(this.canvas);
    }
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
      this._needsStaticRender = true;
    }
  }

  _shouldAnimate() {
    if (this._destroyed || !this._docVisible) return false;
    if (this.pauseOffscreen && !this._inViewport) return false;
    const revealAnimating = Math.abs(this._revealProgress - this._revealTarget) > 0.0005;
    if (revealAnimating || this._needsStaticRender) return true;
    // Once image is 100% revealed, rest at 0% GPU load until state changes
    if (this._hasImage && this._revealTarget === 1 && this._revealProgress >= 0.9995) {
      return false;
    }
    return this.isPlaying;
  }

  _ensureLoopRunning() {
    if (!this._destroyed && !this._rafId && this._shouldAnimate()) {
      this._lastFrameTime = performance.now();
      this._rafId = requestAnimationFrame(this._tickBound);
    }
  }

  _startLoop() {
    this._lastFrameTime = performance.now();
    let lastDrawTime = this._lastFrameTime;
    let fpsFrames = 0;
    let fpsTimer = this._lastFrameTime;

    this._tickBound = (now) => {
      this._rafId = 0;
      if (this._destroyed) return;

      if (!this._shouldAnimate()) {
        return;
      }

      // Optional maxFps frame rate cap (with 1.5ms VSync jitter tolerance)
      if (this.maxFps > 0 && !this._needsStaticRender) {
        const minInterval = 1000 / this.maxFps - 1.5;
        if (now - lastDrawTime < minInterval) {
          this._rafId = requestAnimationFrame(this._tickBound);
          return;
        }
      }

      const rawDt = (now - lastDrawTime) / 1000;
      const dt = Math.min(0.1, Math.max(0.0, rawDt));
      lastDrawTime = now;

      if (this.isPlaying && !(this._hasImage && this._revealProgress >= 0.9995 && this._revealTarget === 1)) {
        this.loopTime = (this.loopTime + dt * this.params.loopSpeed) % LOOP_DURATION;
      }

      // Smooth seed interpolation
      const lerpFactor = 1.0 - Math.exp(-dt * 5.0);
      for (let i = 0; i < 4; i++) {
        this.seedCurrent[i] += (this.seedTarget[i] - this.seedCurrent[i]) * lerpFactor;
      }

      // Smooth image reveal / unreveal progression
      if (Math.abs(this._revealProgress - this._revealTarget) > 0.0005) {
        const step = dt / Math.max(0.12, this.revealDuration);
        if (this._revealProgress < this._revealTarget) {
          this._revealProgress = Math.min(1.0, this._revealProgress + step);
          if (this._revealProgress >= 0.9995) {
            this._revealProgress = 1.0;
            if (!this._revealCompletedNotified) {
              this._revealCompletedNotified = true;
              if (this.onRevealComplete) this.onRevealComplete();
            }
          }
        } else {
          this._revealProgress = Math.max(0.0, this._revealProgress - step * 1.25);
          if (this._revealProgress <= 0.0005) this._revealProgress = 0.0;
        }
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

      this._needsStaticRender = false;
      this.renderFrame();

      if (this.onTickCallback) {
        this.onTickCallback({
          fps: this._fps,
          loopTime: this.loopTime,
          duration: LOOP_DURATION,
          isPlaying: this.isPlaying,
          revealProgress: this._revealProgress,
        });
      }

      if (this._shouldAnimate()) {
        this._rafId = requestAnimationFrame(this._tickBound);
      }
    };

    this._rafId = requestAnimationFrame(this._tickBound);
  }

  _easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  renderFrame() {
    if (this._destroyed) return;
    const gl = this.gl;
    const p = this.params;
    const phase = (this.loopTime / LOOP_DURATION) * Math.PI * 2.0;
    const easedReveal = this._easeInOutCubic(this._revealProgress);

    gl.bindVertexArray(this.vao);

    // Pass 1: Fluid field (skip when image is 100% revealed to save GPU)
    if (easedReveal < 0.999) {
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
    }

    // Pass 2: Main canvas halftone & image reveal
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.halftoneProg);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.fluidTex);
    gl.uniform1i(this.uHalftone.fluidTex, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.imageTex);
    gl.uniform1i(this.uHalftone.imageTex, 1);

    gl.uniform2f(this.uHalftone.resolution, this.canvas.width, this.canvas.height);
    gl.uniform3f(this.uHalftone.bgColor, this.bgColor[0], this.bgColor[1], this.bgColor[2]);
    gl.uniform1f(this.uHalftone.transparent, this.transparent ? 1.0 : 0.0);
    gl.uniform1f(this.uHalftone.gridDensity, p.gridDensity);
    gl.uniform1f(this.uHalftone.rotation, p.rotation);
    gl.uniform1f(this.uHalftone.edgeFeather, p.edgeFeather);
    gl.uniform1f(this.uHalftone.dotScale, p.dotScale);
    gl.uniform1f(this.uHalftone.cornerRadius, p.cornerRadius);
    gl.uniform1f(this.uHalftone.innerVignette, p.innerVignette);
    gl.uniform1f(this.uHalftone.reveal, easedReveal);
    gl.uniform1f(this.uHalftone.hasImage, this._hasImage ? 1.0 : 0.0);
    gl.uniform1f(this.uHalftone.imageAspect, this._imageAspect);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  _uploadImageSource(source, width, height) {
    if (this._destroyed) return;
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.imageTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this._imageAspect = width > 0 && height > 0 ? width / height : 1.0;
    this._hasImage = true;
    this._needsStaticRender = true;
  }

  /**
   * Loads an image URL, HTMLImageElement, HTMLCanvasElement, or ImageBitmap
   * and optionally triggers the smooth halftone-to-photo reveal transition.
   */
  setImage(source, autoReveal = true) {
    if (this._destroyed) return Promise.resolve(this);
    const token = ++this._imageLoadToken;

    if (!source) {
      this.clearImage();
      return Promise.resolve(this);
    }

    if (
      (typeof HTMLCanvasElement !== "undefined" && source instanceof HTMLCanvasElement) ||
      (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap)
    ) {
      this._uploadImageSource(source, source.width, source.height);
      this._revealCompletedNotified = false;
      if (autoReveal && this._explicitRevealed !== false) {
        this._revealTarget = 1.0;
      }
      this._ensureLoopRunning();
      return Promise.resolve(this);
    }

    if (typeof HTMLImageElement !== "undefined" && source instanceof HTMLImageElement) {
      if (source.complete && source.naturalWidth > 0) {
        this._uploadImageSource(source, source.naturalWidth, source.naturalHeight);
        this._revealCompletedNotified = false;
        if (autoReveal && this._explicitRevealed !== false) {
          this._revealTarget = 1.0;
        }
        this._ensureLoopRunning();
        return Promise.resolve(this);
      }
    }

    const url = typeof source === "string" ? source : source.src;
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (!/^data:|^blob:/i.test(url)) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => {
        if (this._destroyed || token !== this._imageLoadToken) return resolve(this);
        this._uploadImageSource(img, img.naturalWidth, img.naturalHeight);
        this._revealCompletedNotified = false;
        if (autoReveal && this._explicitRevealed !== false) {
          this._revealTarget = 1.0;
        }
        this._ensureLoopRunning();
        resolve(this);
      };
      img.onerror = (err) => reject(err);
      img.src = url;
    });
  }

  setRevealed(revealed) {
    this._explicitRevealed = typeof revealed === "boolean" ? revealed : null;
    const nextTarget = Boolean(revealed) && this._hasImage ? 1.0 : 0.0;
    if (nextTarget === 1.0 && this._revealTarget < 1.0) {
      this._revealCompletedNotified = false;
    }
    this._revealTarget = nextTarget;
    this._needsStaticRender = true;
    this._ensureLoopRunning();
    return this;
  }

  clearImage() {
    this._imageLoadToken++;
    this._revealTarget = 0.0;
    this._revealProgress = 0.0;
    this._hasImage = false;
    this._revealCompletedNotified = false;
    this._needsStaticRender = true;
    this._ensureLoopRunning();
    return this;
  }

  setMaxFps(fps) {
    this.maxFps = typeof fps === "number" && fps > 0 ? fps : 0;
    return this;
  }

  setBackgroundColor(hex) {
    this.bgColor = parseHexColor(hex);
    this._needsStaticRender = true;
    this._ensureLoopRunning();
    return this;
  }

  setParams(partial) {
    if (!partial || typeof partial !== "object") return this;
    let changed = false;
    Object.keys(partial).forEach((k) => {
      if (k in DEFAULTS && typeof partial[k] === "number" && !Number.isNaN(partial[k])) {
        if (this.params[k] !== partial[k]) {
          this.params[k] = partial[k];
          changed = true;
        }
      }
    });
    if (changed) {
      this._needsStaticRender = true;
      this._ensureLoopRunning();
    }
    return this;
  }

  getParams() {
    return Object.assign({}, this.params);
  }

  resetParams() {
    this.params = Object.assign({}, DEFAULTS);
    this._needsStaticRender = true;
    this._ensureLoopRunning();
    return this;
  }

  play() {
    this.isPlaying = true;
    this._ensureLoopRunning();
    return this;
  }

  pause() {
    this.isPlaying = false;
    return this;
  }

  toggle() {
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) this._ensureLoopRunning();
    return this.isPlaying;
  }

  setLoopTime(seconds) {
    const s = Number(seconds) || 0;
    this.loopTime = ((s % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
    this._needsStaticRender = true;
    this.renderFrame();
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
    this._needsStaticRender = true;
    this._ensureLoopRunning();
    return this;
  }

  destroy() {
    if (this._destroyed) return;
    this._destroyed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    window.removeEventListener("resize", this._onResize);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this._onVisChange);
    }
    if (this._ro) this._ro.disconnect();
    if (this._io) this._io.disconnect();
    const gl = this.gl;
    gl.deleteTexture(this.fluidTex);
    gl.deleteTexture(this.imageTex);
    gl.deleteFramebuffer(this.fluidFbo);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.fluidProg);
    gl.deleteProgram(this.halftoneProg);
  }
}

LumaDot.DEFAULTS = DEFAULTS;
LumaDot.PARAM_KEYS = PARAM_KEYS;
LumaDot.LOOP_DURATION = LOOP_DURATION;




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



  root.LumaDot = LumaDot;
  root.LumaDotElement = LumaDotElement;
  root.registerLumaDotElement = registerLumaDotElement;
})(typeof globalThis !== "undefined" ? globalThis : window);
