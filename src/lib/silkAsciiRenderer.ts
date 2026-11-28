/**
 * Procedural "Silk" Canvas2D shader & Binary ASCII renderer adapted to a
 * Dark rose palette (#0A0509 -> #2A0F22 -> #BE185D -> #F472B6).
 */

export interface SilkAsciiConfig {
  cellSize: number;
  coverage: number;
  contrast: number;
  saturation: number;
  edgeEmphasis: number;
  tint: [number, number, number];
  tintOpacity: number;
  animSpeed: number;
  animIntensity: number;
  vignette: number;
  scanLines: number;
  bloom: number;
  chromatic: number;
  filmGrain: number;
  glitch: number;
}

export const NEON_NOIR_SILK_CONFIG: SilkAsciiConfig = {
  cellSize: 14,
  coverage: 96,
  contrast: 1.15,
  saturation: 1.1,
  edgeEmphasis: 0.4,
  tint: [219, 39, 119], // #DB2777 rose
  tintOpacity: 0.2,
  animSpeed: 1.0,
  animIntensity: 0.6,
  vignette: 0.38,
  scanLines: 0.2,
  bloom: 0.28,
  chromatic: 0.18,
  filmGrain: 0.22,
  glitch: 0.12,
};

type Rgb = readonly [number, number, number];

const PALETTE: readonly Rgb[] = [
  [10, 5, 9], // #0A0509 plum black base
  [42, 15, 34], // #2A0F22 deep plum
  [190, 24, 93], // #BE185D rose
  [244, 114, 182], // #F472B6 pink silk crest
];

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Deterministic [0, 1) hash for stable cell coverage and flicker patterns. */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function samplePalette(t: number): [number, number, number] {
  const scaled = clamp01(t) * (PALETTE.length - 1);
  const idx = Math.min(PALETTE.length - 2, Math.floor(scaled));
  const f = scaled - idx;
  const c0 = PALETTE[idx];
  const c1 = PALETTE[idx + 1];
  return [
    c0[0] + (c1[0] - c0[0]) * f,
    c0[1] + (c1[1] - c0[1]) * f,
    c0[2] + (c1[2] - c0[2]) * f,
  ];
}

function softLightChannel(base: number, blend: number): number {
  const a = base / 255;
  const b = blend / 255;
  const res =
    b <= 0.5
      ? a - (1 - 2 * b) * a * (1 - a)
      : a + (2 * b - 1) * (Math.sqrt(a) - a);
  return res * 255;
}

/**
 * Evaluates a smooth multi-octave domain-warped silk ribbon intensity [0..1]
 * matching the procedural `silk` shader aesthetic.
 */
function evalSilkField(nx: number, ny: number, timeSec: number): number {
  const u = nx * 2.2;
  const v = ny * 2.2;
  const t = timeSec * 0.42;

  const w1 = Math.sin(v * 2.4 + t + 0.8 * Math.sin(u * 1.7 - t * 0.7));
  const w2 = Math.cos(u * 2.1 - t * 0.85 + 0.75 * Math.cos(v * 2.6 + t * 0.6));
  const fold = Math.sin((u + v) * 1.9 + w1 * 1.35 + w2 * 1.1 + t * 0.35);

  // Fold into silky luminous ridges
  const ridge = 1 - Math.abs(fold);
  const silk = Math.pow(clamp01(ridge * 0.85 + 0.15 * (w1 * 0.5 + 0.5)), 2.1);
  const sheen = Math.pow(clamp01(0.5 + 0.5 * Math.sin(u * 3.1 - v * 2.3 + w2 * 1.6)), 3) * 0.28;

  return clamp01(silk * 0.88 + sheen);
}

/**
 * Applies contrast, saturation, and soft-light tint in pipeline order.
 */
function adjustColor(
  r: number,
  g: number,
  b: number,
  cfg: SilkAsciiConfig,
): [number, number, number] {
  // Contrast around midpoint 128
  let cr = (r - 128) * cfg.contrast + 128;
  let cg = (g - 128) * cfg.contrast + 128;
  let cb = (b - 128) * cfg.contrast + 128;

  // Saturation
  const lum = 0.299 * cr + 0.587 * cg + 0.114 * cb;
  cr = lum + (cr - lum) * cfg.saturation;
  cg = lum + (cg - lum) * cfg.saturation;
  cb = lum + (cb - lum) * cfg.saturation;

  // Soft-light tint
  const tr = softLightChannel(clampByte(cr), cfg.tint[0]);
  const tg = softLightChannel(clampByte(cg), cfg.tint[1]);
  const tb = softLightChannel(clampByte(cb), cfg.tint[2]);

  const to = cfg.tintOpacity;
  return [
    clampByte(cr * (1 - to) + tr * to),
    clampByte(cg * (1 - to) + tg * to),
    clampByte(cb * (1 - to) + tb * to),
  ];
}

/** Pre-generates a small tileable film grain pattern once. */
export function createGrainPattern(
  ctx: CanvasRenderingContext2D,
): CanvasPattern | null {
  const tile = document.createElement("canvas");
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  const img = tctx.createImageData(128, 128);
  const data = img.data;
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = 28;
  }
  tctx.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

export interface SilkRenderBuffers {
  field: Float32Array;
  bloomCanvas: HTMLCanvasElement;
  bloomCtx: CanvasRenderingContext2D | null;
  grainPattern: CanvasPattern | null;
}

export function createRenderBuffers(
  ctx: CanvasRenderingContext2D,
): SilkRenderBuffers {
  const bloomCanvas = document.createElement("canvas");
  const bloomCtx = bloomCanvas.getContext("2d");
  return {
    field: new Float32Array(0),
    bloomCanvas,
    bloomCtx,
    grainPattern: createGrainPattern(ctx),
  };
}

/**
 * Renders one complete Neon Noir Silk Terminal ASCII frame onto `ctx`.
 */
export function renderSilkAsciiFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeSec: number,
  buffers: SilkRenderBuffers,
  cfg: SilkAsciiConfig = NEON_NOIR_SILK_CONFIG,
): void {
  const cell = cfg.cellSize;
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const needed = cols * rows;

  if (buffers.field.length < needed) {
    buffers.field = new Float32Array(needed);
  }

  // 1. Sample procedural silk shader into grid cells (normalized with aspect)
  const aspect = width / Math.max(1, height);
  const field = buffers.field;
  for (let r = 0; r < rows; r += 1) {
    const ny = (r + 0.5) / rows - 0.5;
    for (let c = 0; c < cols; c += 1) {
      const nx = ((c + 0.5) / cols - 0.5) * aspect;
      field[r * cols + c] = evalSilkField(nx, ny, timeSec);
    }
  }

  // Clear to deep #05060A base
  ctx.fillStyle = "#0a0509";
  ctx.fillRect(0, 0, width, height);

  // Subtle blurred silk wash behind the ASCII characters (bgMode: solid, bgOpacity: 90)
  ctx.save();
  for (let r = 0; r < rows; r += 2) {
    for (let c = 0; c < cols; c += 2) {
      const val = field[r * cols + c];
      if (val < 0.12) continue;
      const [sr, sg, sb] = samplePalette(val);
      ctx.fillStyle = `rgba(${Math.round(sr)}, ${Math.round(sg)}, ${Math.round(sb)}, ${(val * 0.14).toFixed(3)})`;
      ctx.fillRect(c * cell, r * cell, cell * 2, cell * 2);
    }
  }
  ctx.restore();

  // 2 & 3. Draw binary ASCII glyphs with edgeEmphasis + flicker animation
  ctx.save();
  ctx.font = `500 ${Math.max(9, cell - 3)}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const flickerBucket = Math.floor(timeSec * 12 * cfg.animSpeed);
  const glitchSeed = Math.floor(timeSec * 3.5);
  const glitchBandRow =
    cfg.glitch > 0 && hash2d(glitchSeed, 7) > 0.86
      ? Math.floor(hash2d(glitchSeed, 19) * rows)
      : -1;

  for (let r = 0; r < rows; r += 1) {
    const rowShift =
      r === glitchBandRow || r === glitchBandRow + 1
        ? (hash2d(r, glitchSeed) - 0.5) * cell * 1.4
        : 0;

    for (let c = 0; c < cols; c += 1) {
      // Respect coverage (%)
      if (hash2d(c, r) * 100 > cfg.coverage) continue;

      const idx = r * cols + c;
      const baseVal = field[idx];

      // Neighbor gradient for edgeEmphasis
      const rightVal = c + 1 < cols ? field[idx + 1] : baseVal;
      const downVal = r + 1 < rows ? field[idx + cols] : baseVal;
      const edge = Math.min(
        1,
        (Math.abs(baseVal - rightVal) + Math.abs(baseVal - downVal)) * 2.4,
      );
      const lum = clamp01(baseVal + edge * cfg.edgeEmphasis * 0.65);

      if (lum < 0.08) continue;

      // Flicker animation (subtle bit flip + opacity pulse)
      const cellFlicker = hash2d(c + flickerBucket * 0.37, r + flickerBucket * 0.19);
      const flickerMod =
        1 - cfg.animIntensity * 0.45 * (cellFlicker > 0.82 ? cellFlicker : 0);
      const alpha = clamp01((0.14 + lum * 0.72) * flickerMod);
      if (alpha < 0.05) continue;

      const [pr, pg, pb] = samplePalette(lum);
      const [ar, ag, ab] = adjustColor(pr, pg, pb, cfg);

      const x = c * cell + cell * 0.5 + rowShift;
      const y = r * cell + cell * 0.5;
      const bit =
        (lum + (cellFlicker - 0.5) * 0.25 * cfg.animIntensity > 0.48)
          ? "1"
          : "0";

      // Subtle chromatic edge on crest cells
      if (cfg.chromatic > 0 && lum > 0.62) {
        const offset = 1.2 * (cfg.chromatic / 0.18);
        ctx.fillStyle = `rgba(244, 114, 182, ${(alpha * 0.32).toFixed(3)})`;
        ctx.fillText(bit, x + offset, y);
        ctx.fillStyle = `rgba(192, 132, 252, ${(alpha * 0.26).toFixed(3)})`;
        ctx.fillText(bit, x - offset, y);
      }

      ctx.fillStyle = `rgba(${ar}, ${ag}, ${ab}, ${alpha.toFixed(3)})`;
      ctx.fillText(bit, x, y);
    }
  }
  ctx.restore();

  // 5a. Bloom (downscaled offscreen blur pass)
  if (cfg.bloom > 0 && buffers.bloomCtx) {
    const bw = Math.max(64, Math.floor(width / 4));
    const bh = Math.max(64, Math.floor(height / 4));
    if (buffers.bloomCanvas.width !== bw || buffers.bloomCanvas.height !== bh) {
      buffers.bloomCanvas.width = bw;
      buffers.bloomCanvas.height = bh;
    }
    const bctx = buffers.bloomCtx;
    bctx.clearRect(0, 0, bw, bh);
    bctx.drawImage(ctx.canvas, 0, 0, bw, bh);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = cfg.bloom * 0.55;
    ctx.filter = "blur(10px)";
    ctx.drawImage(buffers.bloomCanvas, 0, 0, width, height);
    ctx.restore();
  }

  // 5b. Faint scanLines
  if (cfg.scanLines > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(0, 0, 0, ${(cfg.scanLines * 0.45).toFixed(3)})`;
    for (let y = 0; y < height; y += 4) {
      ctx.fillRect(0, y, width, 1);
    }
    ctx.restore();
  }

  // 5c. Film grain
  if (cfg.filmGrain > 0 && buffers.grainPattern) {
    ctx.save();
    ctx.globalAlpha = cfg.filmGrain * 0.45;
    ctx.fillStyle = buffers.grainPattern;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 5d. Outer vignette blending seamlessly into #05060A
  if (cfg.vignette > 0) {
    const maxR = Math.hypot(width * 0.5, height * 0.5);
    const vig = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      maxR * 0.25,
      width * 0.5,
      height * 0.5,
      maxR,
    );
    vig.addColorStop(0, "rgba(10, 5, 9, 0)");
    vig.addColorStop(1, `rgba(10, 5, 9, ${(0.55 + cfg.vignette * 0.95).toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, height);
  }
}
