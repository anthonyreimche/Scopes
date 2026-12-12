// The scope canvas: sizing, subscriptions, the trace cache and pointer
// handling, with the drawing itself delegated to draw-vector/draw-wave.
//
// Canvas strokes and ctx.font never resolve var(), so the canvas carries
// the theme's surface and primary text colour as its own background and
// color, and the palette is read back from their resolved values; the mono
// family and the text scale are read off the document element. All of it
// is re-read whenever the theme store changes or the document element's
// style or class does, which is how overrides such as high contrast or
// Larger text reach the canvas without changing the active theme.
//
// Rebuilding a trace costs a pass over every sampled pixel, so one painted
// layer per channel is cached against a key covering everything that can
// change it — the sample's identity, every pref the paint depends on, the
// grid size and the ink direction.

import type { PointerEvent as ReactPointerEvent, ReactElement, RefObject } from "react";
import { readoutBand, textScale } from "./canvas-text";
import type { ColourModel, ModelId, Sample } from "./colour";
import { MODELS } from "./colour";
import type { Palette, Rgb8 } from "./density";
import { accumulate, gridSize, mix, paintDensity } from "./density";
import { discGeometry, discMapping, drawVectorscope } from "./draw-vector";
import { drawWaveform, wavePlot } from "./draw-wave";
import { gamutOutline, hueLut } from "./graticule";
import type { Prefs } from "./prefs";
import { effectiveTrace } from "./prefs";
import { api, h } from "./runtime";
import type { StoreApi, ThemeStoreState } from "./safelight";
import { store } from "./store";
import { accumulateWave, paintWave, waveGridSize } from "./waveform";

export { PLOT_MARGIN } from "./draw-vector";
export { LEVEL_GUTTER } from "./draw-wave";

const WAVE_HEIGHT_RATIO = 0.55;
const WAVE_HEIGHT_MIN = 96;

/** The waveform and parade are letterboxed: 55 % of the panel width, never under 96 px. */
export function waveHeight(width: number): number {
  return Math.max(WAVE_HEIGHT_MIN, Math.round(WAVE_HEIGHT_RATIO * width));
}

// --- Palette -------------------------------------------------------------------

export interface PaletteChoice {
  palette: Palette;
  dark: boolean;
}

const DARK_SURFACE: PaletteChoice = {
  palette: { ink: [235, 235, 235], neutral: [200, 200, 200], lift: [255, 255, 255] },
  dark: true,
};

const LIGHT_SURFACE: PaletteChoice = {
  palette: { ink: [25, 25, 25], neutral: [70, 70, 70], lift: [0, 0, 0] },
  dark: false,
};

const DARK_SURFACE_MEAN = 128;

export function paletteForBackground(r: number, g: number, b: number): PaletteChoice {
  return (r + g + b) / 3 < DARK_SURFACE_MEAN ? DARK_SURFACE : LIGHT_SURFACE;
}

const RGB_CHANNELS = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/;

function parseRgb(css: string | undefined): Rgb8 | null {
  const match = RGB_CHANNELS.exec(css ?? "");
  return match === null ? null : [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** How far the neutral core of a colourized trace sits from the ink toward the surface. */
const NEUTRAL_TOWARD_SURFACE = 0.2;

function rounded(colour: Rgb8): Rgb8 {
  return [Math.round(colour[0]), Math.round(colour[1]), Math.round(colour[2])];
}

/** The theme's text colour as ink over its surface; without a readable text colour, the fixed greys. */
export function paletteForTheme(ink: Rgb8, surface: Rgb8): PaletteChoice {
  const { palette, dark } = paletteForBackground(surface[0], surface[1], surface[2]);
  return { palette: { ink, neutral: rounded(mix(ink, surface, NEUTRAL_TOWARD_SURFACE)), lift: palette.lift }, dark };
}

/** The ink for a canvas, from its resolved color over its resolved background; an unreadable background counts as dark. */
export function paletteFor(canvas: HTMLCanvasElement): PaletteChoice {
  const style = getComputedStyle(canvas);
  const surface = parseRgb(style.backgroundColor);
  if (surface === null) return DARK_SURFACE;
  const ink = parseRgb(style.color);
  return ink === null ? paletteForBackground(surface[0], surface[1], surface[2]) : paletteForTheme(ink, surface);
}

/** Calls onChange when the active theme switches or the document element's style or class changes; returns the cleanup. */
export function watchTheme(themeStore: StoreApi<ThemeStoreState>, onChange: () => void): () => void {
  const unsubscribe = themeStore.subscribe((state, previous) => {
    if (state.activeId !== previous.activeId) onChange();
  });
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  return () => {
    unsubscribe();
    observer.disconnect();
  };
}

const FALLBACK_MONO = "ui-monospace, monospace";

function monoFamily(): string {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || FALLBACK_MONO;
}

// --- Hue lookup ------------------------------------------------------------------

const hueCache = new Map<ModelId, Uint8ClampedArray>();

/** hueLut scans every outline point per degree, so it is built once per model. */
function huesFor(model: ColourModel): Uint8ClampedArray {
  const cached = hueCache.get(model.id);
  if (cached !== undefined) return cached;
  const hues = hueLut(gamutOutline(model));
  hueCache.set(model.id, hues);
  return hues;
}

// --- Trace cache -------------------------------------------------------------------

interface LayerCache {
  key: string;
  layers: HTMLCanvasElement[];
}

interface SampleIdentity {
  sample: Sample | null;
  id: number;
}

/** A counter that steps whenever capture publishes a different sample object. */
function sampleIdOf(ref: RefObject<SampleIdentity>, sample: Sample | null): number {
  if (ref.current.sample !== sample) ref.current = { sample, id: ref.current.id + 1 };
  return ref.current.id;
}

export function layerKey(id: number, prefs: Prefs, size: string, dark: boolean): string {
  return [
    id,
    prefs.scope,
    prefs.model,
    effectiveTrace(prefs),
    prefs.scale,
    prefs.zoom,
    prefs.range,
    prefs.colorize,
    prefs.intensity,
    size,
    dark,
  ].join("|");
}

function cachedLayers(cache: RefObject<LayerCache | null>, key: string, build: () => HTMLCanvasElement[]): HTMLCanvasElement[] {
  const current = cache.current;
  if (current !== null && current.key === key) return current.layers;
  const layers = build();
  cache.current = { key, layers };
  return layers;
}

function layerFrom(rgba: Uint8ClampedArray, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx !== null) {
    const image = ctx.createImageData(width, height);
    image.data.set(rgba);
    ctx.putImageData(image, 0, 0);
  }
  return canvas;
}

function vectorLayers(sample: Sample, prefs: Prefs, palette: Palette, hues: Uint8ClampedArray, size: number): HTMLCanvasElement[] {
  const grid = accumulate(sample, MODELS[prefs.model], discMapping(prefs), prefs.range, size);
  const rgba = paintDensity(grid, prefs.colorize ? hues : null, palette, prefs.intensity);
  return [layerFrom(rgba, size, size)];
}

function waveLayers(sample: Sample, prefs: Prefs, palette: Palette, width: number, height: number): HTMLCanvasElement[] {
  const grid = accumulateWave(sample, effectiveTrace(prefs), prefs.colorize, width, height);
  return paintWave(grid, palette, prefs.intensity, prefs.colorize).map((rgba) => layerFrom(rgba, width, height));
}

/** The view's spare canvas for the label cut, sized to the disc's backing square; null when there is no disc. */
function scratchFor(ref: RefObject<HTMLCanvasElement | null>, side: number): HTMLCanvasElement | null {
  if (side <= 0) return null;
  const canvas = ref.current ?? document.createElement("canvas");
  ref.current = canvas;
  if (canvas.width !== side) canvas.width = side;
  if (canvas.height !== side) canvas.height = side;
  return canvas;
}

// --- Component ---------------------------------------------------------------------

const DEFAULT_WIDTH = 240;
const CANVAS_RADIUS = 4;
const HOVER_HINT = "Hover the image to place its pixel on the scope";

const CANVAS_LABELS: Readonly<Record<Prefs["scope"], string>> = {
  vector: "Vectorscope of the open photo",
  wave: "Waveform of the open photo",
  parade: "RGB parade of the open photo",
};

export function ScopeView({ prefs }: { prefs: Prefs }): ReactElement {
  const { useEffect, useRef, useState } = api().react;
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cacheRef = useRef<LayerCache | null>(null);
  const scratchRef = useRef<HTMLCanvasElement | null>(null);
  const sampleRef = useRef<SampleIdentity>({ sample: null, id: 0 });
  const t = api().i18n.useT();

  const [width, setWidth] = useState(DEFAULT_WIDTH);
  const [themeEpoch, setThemeEpoch] = useState(0);
  const [scale, setScale] = useState(1);
  const [cursor, setCursor] = useState<[number, number] | null>(null);

  const sample = store()((s) => s.sample);
  const hoverUv = store()((s) => s.hoverUv);
  const plotHeight = prefs.scope === "vector" ? width : waveHeight(width);
  const height = plotHeight + readoutBand(scale);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (wrap === null) return;
    const observer = new ResizeObserver((entries) => {
      const measured = Math.round(entries[0].contentRect.width);
      if (measured > 0) setWidth(measured);
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setScale(textScale());
    return watchTheme(api().stores.useThemeStore, () => {
      setThemeEpoch((epoch) => epoch + 1);
      setScale(textScale());
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const ctx = canvas.getContext("2d");
    if (ctx === null) return;

    const dpr = window.devicePixelRatio || 1;
    const backingWidth = Math.round(width * dpr);
    const backingHeight = Math.round(height * dpr);
    if (canvas.width !== backingWidth) canvas.width = backingWidth;
    if (canvas.height !== backingHeight) canvas.height = backingHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const { palette, dark } = paletteFor(canvas);
    const mono = monoFamily();
    const id = sampleIdOf(sampleRef, sample);

    if (prefs.scope === "vector") {
      const disc = discGeometry(width);
      const hues = huesFor(MODELS[prefs.model]);
      const size = sample === null ? 0 : gridSize(sample.width * sample.height, Math.round(disc.r * 2 * dpr));
      const density =
        sample !== null && size > 0
          ? cachedLayers(cacheRef, layerKey(id, prefs, String(size), dark), () =>
              vectorLayers(sample, prefs, palette, hues, size),
            )[0]
          : null;
      const scratch = density === null ? null : scratchFor(scratchRef, Math.round(disc.r * 2 * dpr));
      drawVectorscope(ctx, {
        width,
        prefs,
        sample,
        hoverUv,
        cursor,
        hues,
        density,
        palette,
        mono,
        textScale: scale,
        scratch,
      });
      return;
    }

    const plot = wavePlot(width, plotHeight, prefs.scope);
    const laneWidth = Math.round(plot.lanes[0].width * dpr);
    const laneHeight = Math.round(plot.height * dpr);
    const grid = sample === null ? null : waveGridSize(sample, laneWidth, laneHeight);
    const layers =
      sample !== null && grid !== null && grid.width > 0 && grid.height > 0
        ? cachedLayers(cacheRef, layerKey(id, prefs, `${grid.width}x${grid.height}`, dark), () =>
            waveLayers(sample, prefs, palette, grid.width, grid.height),
          )
        : [];
    drawWaveform(ctx, { width, height: plotHeight, prefs, sample, hoverUv, layers, palette, dark, mono, textScale: scale });
  }, [sample, hoverUv, cursor, prefs, width, themeEpoch, scale]);

  // getBoundingClientRect and clientX arrive in the host's zoomed layout
  // units; clientWidth / box.width converts back, as hover.ts does for the
  // image overlay. offsetX/offsetY are wrong under that zoom.
  function onPointerMove(event: ReactPointerEvent<HTMLCanvasElement>): void {
    const canvas = event.currentTarget;
    const disc = discGeometry(width);
    if (prefs.scope !== "vector" || disc.r <= 0) {
      setCursor(null);
      return;
    }
    const box = canvas.getBoundingClientRect();
    if (box.width <= 0) return;
    const scale = canvas.clientWidth / box.width;
    const x = (event.clientX - box.left) * scale;
    const y = (event.clientY - box.top) * scale;
    setCursor([(x - disc.cx) / disc.r, (disc.cy - y) / disc.r]);
  }

  return h(
    "div",
    { ref: wrapRef, style: { width: "100%" } },
    h("canvas", {
      ref: canvasRef,
      title: t(HOVER_HINT),
      role: "img",
      "aria-label": t(CANVAS_LABELS[prefs.scope]),
      onPointerMove,
      onPointerLeave: () => setCursor(null),
      style: {
        width,
        height,
        display: "block",
        borderRadius: CANVAS_RADIUS,
        background: "var(--color-surface-0)",
        color: "var(--color-text-primary)",
        touchAction: "none",
      },
    }),
  );
}
