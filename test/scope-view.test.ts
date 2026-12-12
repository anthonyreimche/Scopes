// TDD reference: D:\Repositories\Safelight Project\Vectorscope\.superpowers\sdd\2026-09-19-vectorscope\task-9-brief.md

import { afterEach, describe, expect, it, vi } from "vitest";
import type { Sample } from "../src/colour";
import { MODELS, MODEL_ORDER } from "../src/colour";
import type { Palette } from "../src/density";
import type { VectorFrame } from "../src/draw-vector";
import { discGeometry, drawVectorscope } from "../src/draw-vector";
import type { WaveFrame } from "../src/draw-wave";
import { drawWaveform, levelY, wavePlot } from "../src/draw-wave";
import type { Mapping } from "../src/graticule";
import { gamutOutline, hueLut, mapPoint, targets } from "../src/graticule";
import { parseTextScale, readoutBand, textScale } from "../src/canvas-text";
import { cursorReadout, vectorReadout, waveReadout } from "../src/hover";
import type { Prefs } from "../src/prefs";
import { DEFAULT_PREFS, SCALE_ORDER, ZOOM_ORDER, effectiveTrace } from "../src/prefs";
import { initRuntime } from "../src/runtime";
import type { SafelightAPI, StateCreator, StoreApi } from "../src/safelight";
import { initStore } from "../src/store";
import { englishI18n } from "./support/i18n-stub";
import {
  LEVEL_GUTTER,
  PLOT_MARGIN,
  ScopeView,
  layerKey,
  paletteFor,
  paletteForBackground,
  waveHeight,
  watchTheme,
} from "../src/ScopeView";

const DARK = {
  palette: { ink: [235, 235, 235], neutral: [200, 200, 200], lift: [255, 255, 255] },
  dark: true,
};

const LIGHT = {
  palette: { ink: [25, 25, 25], neutral: [70, 70, 70], lift: [0, 0, 0] },
  dark: false,
};

describe("plot constants", () => {
  it("are the sizes the panel lays out to", () => {
    expect(PLOT_MARGIN).toBe(10);
    expect(LEVEL_GUTTER).toBe(22);
  });
});

describe("waveHeight", () => {
  it("is 55 % of the width, rounded", () => {
    expect(waveHeight(268)).toBe(147);
    expect(waveHeight(400)).toBe(220);
  });

  it("floors at 96 px", () => {
    expect(waveHeight(100)).toBe(96);
    expect(waveHeight(0)).toBe(96);
  });
});

describe("paletteForBackground", () => {
  it("lifts ink off a dark surface", () => {
    expect(paletteForBackground(30, 30, 30)).toEqual(DARK);
  });

  it("darkens ink on a light surface", () => {
    expect(paletteForBackground(240, 240, 240)).toEqual(LIGHT);
  });

  it("switches on a mean channel of 128", () => {
    expect(paletteForBackground(127, 127, 127).dark).toBe(true);
    expect(paletteForBackground(128, 128, 128).dark).toBe(false);
  });

  it("means the three channels rather than reading one", () => {
    expect(paletteForBackground(0, 200, 0).dark).toBe(true);
    expect(paletteForBackground(255, 60, 255).dark).toBe(false);
  });
});

function canvasWithBackground(backgroundColor: string): HTMLCanvasElement {
  vi.stubGlobal("getComputedStyle", () => ({ backgroundColor }));
  return {} as unknown as HTMLCanvasElement;
}

describe("paletteFor", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the canvas's resolved background", () => {
    expect(paletteFor(canvasWithBackground("rgb(30, 30, 30)"))).toEqual(DARK);
    expect(paletteFor(canvasWithBackground("rgb(240, 240, 240)"))).toEqual(LIGHT);
  });

  it("accepts rgba() and space-separated channels", () => {
    expect(paletteFor(canvasWithBackground("rgba(240, 240, 240, 0.5)"))).toEqual(LIGHT);
    expect(paletteFor(canvasWithBackground("rgb(240 240 240 / 50%)"))).toEqual(LIGHT);
  });

  it("treats an unreadable background as dark", () => {
    expect(paletteFor(canvasWithBackground("transparent"))).toEqual(DARK);
    expect(paletteFor(canvasWithBackground(""))).toEqual(DARK);
  });

  it("inks the trace in the theme's primary text colour, resolved on the canvas", () => {
    vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "rgb(240, 236, 226)", color: "rgb(42, 38, 32)" }));
    expect(paletteFor({} as HTMLCanvasElement)).toEqual({
      palette: { ink: [42, 38, 32], neutral: [82, 78, 71], lift: [0, 0, 0] },
      dark: false,
    });

    vi.stubGlobal("getComputedStyle", () => ({ backgroundColor: "rgb(20, 20, 20)", color: "rgb(244, 244, 244)" }));
    expect(paletteFor({} as HTMLCanvasElement)).toEqual({
      palette: { ink: [244, 244, 244], neutral: [199, 199, 199], lift: [255, 255, 255] },
      dark: true,
    });
  });
});

describe("parseTextScale", () => {
  it("reads the small-text token against its 10px default", () => {
    expect(parseTextScale("10px")).toBe(1);
    expect(parseTextScale(" 12px")).toBeCloseTo(1.2, 12);
  });

  it("is 1 on a core without the token, or with anything unreadable", () => {
    expect(parseTextScale("")).toBe(1);
    expect(parseTextScale("large")).toBe(1);
    expect(parseTextScale("0px")).toBe(1);
  });
});

describe("textScale", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function stubRoot(largerText: boolean, token: string): void {
    const root = { classList: { contains: (name: string) => largerText && name === "sl-larger-text" } };
    vi.stubGlobal("document", { documentElement: root });
    vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: (name: string) => (name === "--sl-text-xs" ? token : "") }));
  }

  it("grows under Larger text on a core that sets the class but not the token (3.2.8)", () => {
    stubRoot(true, "");
    expect(textScale()).toBeCloseTo(1.2, 12);
  });

  it("is 1 with neither the token nor the class", () => {
    stubRoot(false, "");
    expect(textScale()).toBe(1);
  });

  it("follows the token when core defines it", () => {
    stubRoot(true, "14px");
    expect(textScale()).toBeCloseTo(1.4, 12);
    stubRoot(false, "10px");
    expect(textScale()).toBe(1);
  });
});

describe("readoutBand", () => {
  it("holds one line of readout text and grows with the text scale", () => {
    expect(readoutBand(1)).toBeGreaterThanOrEqual(14);
    expect(readoutBand(1.2)).toBeGreaterThan(readoutBand(1));
  });
});

// --- Drawing ---------------------------------------------------------------------
//
// The two draw passes only ever run against a real canvas, so these record
// the calls they make: the order the brief fixes, the preference each
// element hangs off, the conic gradient's mirrored angles, and where the
// hover marks land.

interface Call {
  op: string;
  args: unknown[];
  /** The context's globalCompositeOperation when the call was made. */
  composite: string;
}

interface Recorder {
  ctx: CanvasRenderingContext2D;
  calls: Call[];
  stops: [number, string][];
  ops(): string[];
  first(op: string): number;
  last(op: string): number;
  count(op: string): number;
  texts(): string[];
}

function recorder(): Recorder {
  const calls: Call[] = [];
  const stops: [number, string][] = [];
  const record =
    (op: string) =>
    (...args: unknown[]): void => {
      calls.push({ op, args, composite: ctx.globalCompositeOperation });
    };

  const ctx: CanvasRenderingContext2D = {
    font: "",
    globalCompositeOperation: "source-over",
    save: record("save"),
    restore: record("restore"),
    beginPath: record("beginPath"),
    closePath: record("closePath"),
    moveTo: record("moveTo"),
    lineTo: record("lineTo"),
    arc: record("arc"),
    stroke: record("stroke"),
    fill: record("fill"),
    strokeRect: record("strokeRect"),
    fillText: record("fillText"),
    strokeText: record("strokeText"),
    setTransform: record("setTransform"),
    clearRect: record("clearRect"),
    setLineDash: record("setLineDash"),
    drawImage: record("drawImage"),
    measureText: (text: string): { width: number } => ({ width: text.length * MONO_ADVANCE * Number.parseFloat(ctx.font) }),
    createConicGradient: (...args: unknown[]) => {
      calls.push({ op: "createConicGradient", args, composite: ctx.globalCompositeOperation });
      return {
        addColorStop: (offset: number, colour: string): void => {
          stops.push([offset, colour]);
        },
      };
    },
  } as unknown as CanvasRenderingContext2D;

  const ops = (): string[] => calls.map((call) => call.op);
  return {
    ctx,
    calls,
    stops,
    ops,
    first: (op) => ops().indexOf(op),
    last: (op) => ops().lastIndexOf(op),
    count: (op) => ops().filter((candidate) => candidate === op).length,
    texts: () => calls.filter((call) => call.op === "fillText").map((call) => String(call.args[0])),
  };
}

function lastText(rec: Recorder): string {
  const texts = rec.texts();
  return texts[texts.length - 1];
}

function argAt(call: Call, index: number): number {
  return Number(call.args[index]);
}

function callsOf(rec: Recorder, op: string): Call[] {
  return rec.calls.filter((call) => call.op === op);
}

function lastCall(rec: Recorder, op: string): Call | undefined {
  const calls = callsOf(rec, op);
  return calls[calls.length - 1];
}

/** A monospace advance as a fraction of the font size, for measureText. */
const MONO_ADVANCE = 0.6;

const PALETTE: Palette = { ink: [235, 235, 235], neutral: [200, 200, 200], lift: [255, 255, 255] };
const MONO = "test-mono";
const LAYER = {} as HTMLCanvasElement;

const YCBCR = MODELS.ycbcr;
const UNIT = gamutOutline(YCBCR).unit;
const MAPPING: Mapping = { unit: UNIT, scale: "linear", zoom: 1 };
const HUES = hueLut(gamutOutline(YCBCR));

// 2 x 2; the hovered pixel is the top-left red one.
const SAMPLE: Sample = {
  data: new Uint8ClampedArray([200, 60, 60, 255, 60, 200, 60, 255, 60, 60, 200, 255, 128, 128, 128, 255]),
  width: 2,
  height: 2,
};
const HOVER = { x: 0.25, y: 0.25 };
const HOVER_RGB: [number, number, number] = [200 / 255, 60 / 255, 60 / 255];

const VECTOR_WIDTH = 240;

function vectorFrame(overrides: Partial<VectorFrame> = {}): VectorFrame {
  return {
    width: VECTOR_WIDTH,
    prefs: DEFAULT_PREFS,
    sample: null,
    hoverUv: null,
    cursor: null,
    hues: HUES,
    density: null,
    palette: PALETTE,
    mono: MONO,
    textScale: 1,
    scratch: null,
    ...overrides,
  };
}

const BAR_LABELS = ["R", "Yl", "G", "Cy", "B", "Mg"];
const RING_HALF_WIDTH = 1.5;

interface LabelPlacement {
  text: string;
  kind: "between" | "beside" | "inside";
  /** Clear space from the 75 % box to the label, along the radius. */
  roomIn: number;
  /** Clear space from the label to the 100 % box, along the radius. */
  roomOut: number;
  /** How far the label's farthest corner stays inside the hue ring. */
  rimClear: number;
}

function boxReach(ux: number, uy: number, w: number, h: number): number {
  return (Math.abs(ux) * w + Math.abs(uy) * h) / 2;
}

/** The clear distance between two [x, y, w, h] rectangles; 0 when they touch or overlap. */
function rectGap(a: number[], b: number[]): number {
  const dx = Math.max(0, b[0] - (a[0] + a[2]), a[0] - (b[0] + b[2]));
  const dy = Math.max(0, b[1] - (a[1] + a[3]), a[1] - (b[1] + b[3]));
  return Math.hypot(dx, dy);
}

/** Each drawn label classified against its own 75 % and 100 % boxes, recomputed from the model. */
function labelPlacements(frame: {
  model: Prefs["model"];
  scale: Prefs["scale"];
  zoom: Prefs["zoom"];
  textScale: number;
  width: number;
}): LabelPlacement[] {
  const { model, scale, zoom, textScale, width } = frame;
  const rec = recorder();
  const prefs = { ...DEFAULT_PREFS, model, scale, zoom, showSkin: false, showLocus: false, showGrid: false };
  drawVectorscope(rec.ctx, vectorFrame({ width, prefs, textScale }));
  const px = Math.round(9 * textScale);
  const disc = discGeometry(width);
  const mapping: Mapping = { unit: gamutOutline(MODELS[model]).unit, scale, zoom };
  const centreOf = (level: number, text: string): [number, number] | null => {
    const target = targets(MODELS[model]).find((candidate) => candidate.label === text && candidate.level === level);
    const mapped = target === undefined ? null : mapPoint(target.x, target.y, mapping);
    return mapped === null ? null : [disc.cx + mapped[0] * disc.r, disc.cy - mapped[1] * disc.r];
  };

  return callsOf(rec, "fillText").map((call) => {
    const text = String(call.args[0]);
    const lx = argAt(call, 1);
    const ly = argAt(call, 2);
    const w = text.length * MONO_ADVANCE * px;
    const corners = [-1, 1].flatMap((sx) =>
      [-1, 1].map((sy) => Math.hypot(lx + (sx * w) / 2 - disc.cx, ly + (sy * px) / 2 - disc.cy)),
    );
    const rimClear = disc.r - RING_HALF_WIDTH - Math.max(...corners);

    const inner = centreOf(0.75, text);
    if (inner === null) throw new Error(`${text} drawn without its 75 % box`);
    const outer = centreOf(1, text);
    const length = Math.hypot(inner[0] - disc.cx, inner[1] - disc.cy);
    const ux = (inner[0] - disc.cx) / length;
    const uy = (inner[1] - disc.cy) / length;
    const along = (lx - inner[0]) * ux + (ly - inner[1]) * uy;
    const across = Math.abs((lx - inner[0]) * uy - (ly - inner[1]) * ux);
    const label = boxReach(ux, uy, w, px);
    const roomIn = along - label - boxReach(ux, uy, 4, 4);
    const outerAlong = outer === null ? Infinity : (outer[0] - inner[0]) * ux + (outer[1] - inner[1]) * uy;
    const roomOut = outerAlong - along - label - boxReach(ux, uy, 5, 5);
    const kind: LabelPlacement["kind"] = across > 0.5 ? "beside" : along < 0 ? "inside" : "between";
    return { text, kind, roomIn, roomOut, rimClear };
  });
}

type Point = [number, number];

interface Circle {
  cx: number;
  cy: number;
  r: number;
}

/** Every path the frame stroked, rebuilt from its path calls: straight segments and full circles. */
function strokedPaths(rec: Recorder): { segments: [Point, Point][]; circles: Circle[] } {
  const segments: [Point, Point][] = [];
  const circles: Circle[] = [];
  let pathSegments: [Point, Point][] = [];
  let pathCircles: Circle[] = [];
  let at: Point | null = null;
  let start: Point | null = null;
  for (const call of rec.calls) {
    if (call.op === "beginPath") {
      pathSegments = [];
      pathCircles = [];
      at = null;
      start = null;
    } else if (call.op === "moveTo") {
      at = [argAt(call, 0), argAt(call, 1)];
      start = at;
    } else if (call.op === "lineTo") {
      const to: Point = [argAt(call, 0), argAt(call, 1)];
      if (at !== null) pathSegments.push([at, to]);
      at = to;
    } else if (call.op === "closePath") {
      if (at !== null && start !== null) pathSegments.push([at, start]);
      at = start;
    } else if (call.op === "arc") {
      pathCircles.push({ cx: argAt(call, 0), cy: argAt(call, 1), r: argAt(call, 2) });
    } else if (call.op === "stroke") {
      segments.push(...pathSegments);
      circles.push(...pathCircles);
    }
  }
  return { segments, circles };
}

/** The clear distance from point p to an [x, y, w, h] rectangle; 0 inside it. */
function pointRectGap([px, py]: Point, [x, y, w, h]: number[]): number {
  return Math.hypot(Math.max(0, x - px, px - (x + w)), Math.max(0, y - py, py - (y + h)));
}

function pointSegmentGap([px, py]: Point, [a, b]: [Point, Point]): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy;
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / length2));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

function segmentsCross([a, b]: [Point, Point], [c, d]: [Point, Point]): boolean {
  const side = (p: Point, q: Point, r: Point): number => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

/** The clear distance between a segment and an [x, y, w, h] rectangle; 0 when the segment touches or crosses it. */
function segmentRectGap(segment: [Point, Point], rect: number[]): number {
  const [x, y, w, h] = rect;
  const corners: Point[] = [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const edges = corners.map((corner, i): [Point, Point] => [corner, corners[(i + 1) % 4]]);
  if (pointRectGap(segment[0], rect) === 0 || edges.some((edge) => segmentsCross(segment, edge))) return 0;
  return Math.min(
    pointRectGap(segment[0], rect),
    pointRectGap(segment[1], rect),
    ...corners.map((corner) => pointSegmentGap(corner, segment)),
  );
}

/** The clear distance between a circle's line and an [x, y, w, h] rectangle; 0 when the circle runs through it. */
function circleRectGap({ cx, cy, r }: Circle, rect: number[]): number {
  const [x, y, w, h] = rect;
  const nearest = pointRectGap([cx, cy], rect);
  const farthest = Math.max(...[x, x + w].flatMap((px) => [y, y + h].map((py) => Math.hypot(px - cx, py - cy))));
  if (r < nearest) return nearest - r;
  if (r > farthest) return r - farthest;
  return 0;
}

/** The six bar labels a frame inked, each as its text and [x, y, w, h] box at `px`. */
function inkedLabels(rec: Recorder, px: number): { text: string; rect: number[] }[] {
  return callsOf(rec, "fillText")
    .filter((call) => BAR_LABELS.includes(String(call.args[0])))
    .map((call) => {
      const text = String(call.args[0]);
      const w = text.length * MONO_ADVANCE * px;
      return { text, rect: [argAt(call, 1) - w / 2, argAt(call, 2) - px / 2, w, px] };
    });
}

/** Every model, scale and zoom at both text sizes, across the dock widths the panel meets. */
function labelCases(widths: readonly number[]): { model: Prefs["model"]; scale: Prefs["scale"]; zoom: Prefs["zoom"]; textScale: number; width: number }[] {
  return MODEL_ORDER.flatMap((model) =>
    SCALE_ORDER.flatMap((scale) =>
      ZOOM_ORDER.flatMap((zoom) =>
        [1, 1.2].flatMap((textScale) => widths.map((width) => ({ model, scale, zoom, textScale, width }))),
      ),
    ),
  );
}

function hueNeighbours(a: string, b: string): boolean {
  const apart = Math.abs(BAR_LABELS.indexOf(a) - BAR_LABELS.indexOf(b));
  return apart === 1 || apart === BAR_LABELS.length - 1;
}

/** Clear space between a label's box and any graticule hairline, in CSS pixels. */
const LINE_CLEAR = 1.5;

/**
 * Canvas widths from the narrowest dock the real-app check measured to the
 * widest. Narrower still, with Larger text, the rings, axes and gamut edges
 * leave no clear cell beside some pairs; the label then takes the spot that
 * crosses least, and the box rules above still hold.
 */
const CLEAR_WIDTHS = [189, 205, 230, 245, 269, 300, 350, 405, 429];

describe("drawVectorscope", () => {
  it("draws graticule, trace, ring and readout in the brief's order", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame({ prefs: { ...DEFAULT_PREFS, model: "uv" }, density: LAYER, cursor: [0.3, 0.2] }));

    expect(rec.first("arc")).toBeLessThan(rec.first("closePath"));
    expect(rec.first("closePath")).toBeLessThan(rec.first("strokeRect"));
    expect(rec.first("strokeRect")).toBeLessThan(rec.first("setLineDash"));
    expect(rec.first("setLineDash")).toBeLessThan(rec.first("drawImage"));
    expect(rec.first("drawImage")).toBeLessThan(rec.first("createConicGradient"));
    expect(rec.first("createConicGradient")).toBeLessThan(rec.last("fillText"));
  });

  it("scales the cached trace across the disc", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame({ density: LAYER }));
    const disc = discGeometry(VECTOR_WIDTH);
    const [call] = callsOf(rec, "drawImage");
    expect([argAt(call, 1), argAt(call, 2), argAt(call, 3), argAt(call, 4)]).toEqual([
      disc.cx - disc.r,
      disc.cy - disc.r,
      disc.r * 2,
      disc.r * 2,
    ]);
  });

  it("draws the Planckian locus in CIE u′v′ only", () => {
    const shown = recorder();
    drawVectorscope(shown.ctx, vectorFrame({ prefs: { ...DEFAULT_PREFS, model: "uv" } }));
    const hidden = recorder();
    drawVectorscope(hidden.ctx, vectorFrame({ prefs: { ...DEFAULT_PREFS, model: "uv", showLocus: false } }));
    const ycbcr = recorder();
    drawVectorscope(ycbcr.ctx, vectorFrame());

    expect(shown.count("stroke")).toBeGreaterThan(hidden.count("stroke"));
    expect(ycbcr.count("stroke")).toBe(hidden.count("stroke"));
  });

  it("drops every graticule element its preference turns off", () => {
    const rec = recorder();
    drawVectorscope(
      rec.ctx,
      vectorFrame({
        prefs: {
          ...DEFAULT_PREFS,
          showGrid: false,
          showGamut: false,
          showTargets: false,
          showSkin: false,
          showLocus: false,
          showRing: false,
        },
      }),
    );

    for (const op of ["arc", "closePath", "strokeRect", "setLineDash", "createConicGradient"]) {
      expect(rec.ops()).not.toContain(op);
    }
    expect(rec.texts()).toEqual([]);
  });

  it("labels the six 75 % targets", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame());
    expect(rec.count("strokeRect")).toBe(12);
    expect(rec.texts()).toEqual(["R", "Yl", "G", "Cy", "B", "Mg"]);
  });

  // A narrow dock squeezes the 75 % and 100 % boxes together, and Larger text
  // grows the labels, so a fixed offset put R and Cy on their 100 % boxes and
  // wedged Yl and B between two. Every label box must clear every target box.
  it("keeps each target label clear of every target box, at any dock width, zoom and text size", () => {
    const clearance = 1;
    const cases = MODEL_ORDER.flatMap((model) =>
      SCALE_ORDER.flatMap((scale) =>
        ZOOM_ORDER.flatMap((zoom) =>
          [1, 1.2].flatMap((textScale) =>
            [150, 165, 181, 200, 245].map((width) => ({ model, scale, zoom, textScale, width })),
          ),
        ),
      ),
    );

    for (const { model, scale, zoom, textScale, width } of cases) {
      const rec = recorder();
      const prefs = { ...DEFAULT_PREFS, model, scale, zoom, showSkin: false, showLocus: false, showGrid: false };
      drawVectorscope(rec.ctx, vectorFrame({ width, prefs, textScale }));
      const px = Math.round(9 * textScale);
      const boxes = callsOf(rec, "strokeRect").map((call) => call.args.map(Number));
      const labels = callsOf(rec, "fillText").map((call) => {
        const text = String(call.args[0]);
        const w = text.length * MONO_ADVANCE * px;
        return { text, box: [argAt(call, 1) - w / 2, argAt(call, 2) - px / 2, w, px] };
      });
      if (zoom === 1) expect(labels).toHaveLength(6);

      for (const { text, box } of labels) {
        const [lx, ly, lw, lh] = box;
        for (const [bx, by, bw, bh] of boxes) {
          const overlaps =
            lx < bx + bw + clearance && bx < lx + lw + clearance && ly < by + bh + clearance && by < ly + lh + clearance;
          expect(overlaps, `${text} on a box: ${model} ${scale} ${zoom}× ${width}px ×${textScale}`).toBe(false);
        }
      }
    }
  });

  // Labels under the trace were lost in CIE u′v′, where Cy and Yl sit in the
  // neutral core, so each label is cut out of the trace. Cutting the composed
  // frame also broke the gamut outline, rings and axes under the labels: the
  // cut belongs in a copy of the trace layer alone, never the frame.
  it("cuts each label out of a copy of the trace alone, leaving the graticule under it whole", () => {
    const rec = recorder();
    const cut = recorder();
    const scratch = { width: 460, height: 460, getContext: () => cut.ctx } as unknown as HTMLCanvasElement;
    const width = 245;
    drawVectorscope(rec.ctx, vectorFrame({ width, prefs: { ...DEFAULT_PREFS, model: "uv" }, density: LAYER, scratch }));

    expect(rec.calls.filter((call) => call.composite !== "source-over")).toEqual([]);
    const disc = discGeometry(width);
    const traces = callsOf(rec, "drawImage");
    expect(traces).toHaveLength(1);
    expect(traces[0].args).toEqual([scratch, disc.cx - disc.r, disc.cy - disc.r, disc.r * 2, disc.r * 2]);

    const copied = cut.first("drawImage");
    expect(callsOf(cut, "drawImage")[0].args).toEqual([LAYER, 0, 0, 460, 460]);
    expect(callsOf(cut, "drawImage")[0].composite).toBe("source-over");
    const k = 460 / (disc.r * 2);
    const transform = lastCall(cut, "setTransform");
    expect(transform?.args).toEqual([k, 0, 0, k, -(disc.cx - disc.r) * k, -(disc.cy - disc.r) * k]);

    const inked = callsOf(rec, "fillText").filter((call) => BAR_LABELS.includes(String(call.args[0])));
    expect(inked).toHaveLength(6);
    for (const label of inked) expect(rec.calls.indexOf(label)).toBeGreaterThan(rec.calls.indexOf(traces[0]));
    for (const op of ["strokeText", "fillText"]) {
      const cuts = callsOf(cut, op);
      expect(cuts.map((call) => call.composite)).toEqual(Array(6).fill("destination-out"));
      expect(cuts.map((call) => [call.args[0], call.args[1], call.args[2]])).toEqual(
        inked.map((call) => [call.args[0], call.args[1], call.args[2]]),
      );
      for (const call of cuts) expect(cut.calls.indexOf(call)).toBeGreaterThan(copied);
    }
  });

  // Deciding per label left one disc with some labels squeezed between their
  // boxes and others on the centre side of the 75 % box. One disc takes one
  // placement: between the boxes only when every label has room there, else
  // beside every pair, off its radius, so none is pushed toward the neutral core.
  it("places every label in a disc the same way, with room between the boxes or beside them, inside the rim", () => {
    const cases = MODEL_ORDER.flatMap((model) =>
      SCALE_ORDER.flatMap((scale) =>
        ZOOM_ORDER.flatMap((zoom) =>
          [1, 1.2].flatMap((textScale) =>
            [150, 189, 205, 230, 245, 269, 320].map((width) => ({ model, scale, zoom, textScale, width })),
          ),
        ),
      ),
    );

    for (const { model, scale, zoom, textScale, width } of cases) {
      const where = `${model} ${scale} ${zoom}× ${width}px ×${textScale}`;
      const placements = labelPlacements({ model, scale, zoom, textScale, width });
      const kinds = new Set(placements.map((placement) => placement.kind));
      expect(kinds.size, `mixed placements: ${where}`).toBeLessThanOrEqual(1);
      expect(kinds.has("inside"), `a label on the centre side: ${where}`).toBe(false);

      const px = Math.round(9 * textScale);
      for (const placement of placements) {
        if (placement.kind === "between") {
          expect(placement.roomIn, `${placement.text} squeezed: ${where}`).toBeGreaterThanOrEqual(px / 2 - 1e-9);
          expect(placement.roomOut, `${placement.text} squeezed: ${where}`).toBeGreaterThanOrEqual(px / 2 - 1e-9);
        }
        expect(placement.rimClear, `${placement.text} on the rim: ${where}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  // The app's default 269 px dock gives a 245 px canvas, where the labels
  // already go beside; between needs a canvas of about 300 px.
  it("keeps the labels between their boxes on a canvas with room for them", () => {
    const placements = labelPlacements({ model: "ycbcr", scale: "linear", zoom: 1, textScale: 1, width: 300 });
    expect(placements.map((placement) => placement.kind)).toEqual(Array(6).fill("between"));
  });

  it("moves every label beside its boxes where one would be squeezed: a narrow dock, Larger text, or CIE u′v′", () => {
    for (const frame of [
      { model: "ycbcr", width: 205, textScale: 1 },
      { model: "ycbcr", width: 230, textScale: 1 },
      { model: "ycbcr", width: 245, textScale: 1 },
      { model: "ycbcr", width: 269, textScale: 1.2 },
      { model: "uv", width: 189, textScale: 1 },
    ] as const) {
      const placements = labelPlacements({ ...frame, scale: "linear", zoom: 1 });
      expect(
        placements.map((placement) => placement.kind),
        `${frame.model} ${frame.width}px`,
      ).toEqual(Array(6).fill("beside"));
    }
  });

  // Beside placement only kept 2 px off any box, so in CIE u′v′ Yl sat wedged
  // between the G box and its own ('□Yl□'), and in CIELAB B sat among the Mg
  // and B boxes. A label beside its pair keeps the between rule's clear space,
  // half its font size, from every box, and sits that much nearer its own
  // boxes than any other pair's, so it reads as theirs.
  it("keeps every label beside its pair clear of every box, plainly nearest its own", () => {
    const cases = MODEL_ORDER.flatMap((model) =>
      SCALE_ORDER.flatMap((scale) =>
        ZOOM_ORDER.flatMap((zoom) =>
          [1, 1.2].flatMap((textScale) =>
            [150, 189, 205, 230, 245, 269, 320].map((width) => ({ model, scale, zoom, textScale, width })),
          ),
        ),
      ),
    );

    for (const { model, scale, zoom, textScale, width } of cases) {
      const where = `${model} ${scale} ${zoom}× ${width}px ×${textScale}`;
      const rec = recorder();
      const prefs = { ...DEFAULT_PREFS, model, scale, zoom, showSkin: false, showLocus: false, showGrid: false };
      drawVectorscope(rec.ctx, vectorFrame({ width, prefs, textScale }));
      const px = Math.round(9 * textScale);
      const disc = discGeometry(width);
      const mapping: Mapping = { unit: gamutOutline(MODELS[model]).unit, scale, zoom };
      const boxes = targets(MODELS[model]).flatMap((target) => {
        const mapped = mapPoint(target.x, target.y, mapping);
        if (mapped === null) return [];
        const size = target.level === 1 ? 5 : 4;
        const [x, y] = [disc.cx + mapped[0] * disc.r, disc.cy - mapped[1] * disc.r];
        return [{ label: target.label, rect: [x - size / 2, y - size / 2, size, size] }];
      });
      const placements = labelPlacements({ model, scale, zoom, textScale, width });

      for (const [i, call] of callsOf(rec, "fillText").entries()) {
        if (placements[i].kind !== "beside") continue;
        const text = String(call.args[0]);
        const w = text.length * MONO_ADVANCE * px;
        const label = [argAt(call, 1) - w / 2, argAt(call, 2) - px / 2, w, px];
        const gaps = boxes.map((box) => ({ own: box.label === text, gap: rectGap(label, box.rect) }));
        const nearestOwn = Math.min(...gaps.filter((g) => g.own).map((g) => g.gap));
        for (const { own, gap } of gaps) {
          expect(gap, `${text} crowds a box: ${where}`).toBeGreaterThanOrEqual(px / 2 - 1e-9);
          if (!own) expect(gap, `${text} as near another pair: ${where}`).toBeGreaterThanOrEqual(nearestOwn + px / 2 - 1e-9);
        }
      }
    }
  });

  // The side rule took the first side with room, so from a 245 px canvas up
  // Yl in CIE u′v′ sat 5 px from its own box and 11 px from G's, on the line
  // between them: '□ Yl □'. A label never sits on the line from its own boxes
  // to a hue neighbour's. Bars further round sit across the disc, so a line
  // to one runs through the centre rather than between two neighbouring bars.
  it("keeps every label off the line from its own boxes to a neighbouring bar's", () => {
    for (const { model, scale, zoom, textScale, width } of labelCases(CLEAR_WIDTHS)) {
      const where = `${model} ${scale} ${zoom}× ${width}px ×${textScale}`;
      const rec = recorder();
      drawVectorscope(rec.ctx, vectorFrame({ width, prefs: { ...DEFAULT_PREFS, model, scale, zoom }, textScale }));
      const disc = discGeometry(width);
      const mapping: Mapping = { unit: gamutOutline(MODELS[model]).unit, scale, zoom };
      const boxes = targets(MODELS[model]).flatMap((target) => {
        const mapped = mapPoint(target.x, target.y, mapping);
        if (mapped === null) return [];
        const at: Point = [disc.cx + mapped[0] * disc.r, disc.cy - mapped[1] * disc.r];
        return [{ label: target.label, at }];
      });

      for (const { text, rect } of inkedLabels(rec, Math.round(9 * textScale))) {
        for (const own of boxes.filter((box) => box.label === text)) {
          for (const other of boxes.filter((box) => hueNeighbours(box.label, text))) {
            const gap = segmentRectGap([own.at, other.at], rect);
            expect(gap, `${text} between its box and ${other.label}'s: ${where}`).toBeGreaterThanOrEqual(LINE_CLEAR);
          }
        }
      }
    }
  });

  // Labels were placed against the target boxes alone, so the gamut outline,
  // grid rings, axes, skin-tone line and locus ran through the letters in
  // every model at the default dock. A label sits in clear space, off every
  // hairline under it; the hue ring has its own rule.
  it("keeps every target label off the graticule's hairlines", () => {
    for (const { model, scale, zoom, textScale, width } of labelCases(CLEAR_WIDTHS)) {
      const where = `${model} ${scale} ${zoom}× ${width}px ×${textScale}`;
      const rec = recorder();
      drawVectorscope(rec.ctx, vectorFrame({ width, prefs: { ...DEFAULT_PREFS, model, scale, zoom }, textScale }));
      const disc = discGeometry(width);
      const { segments, circles } = strokedPaths(rec);
      const inner = circles.filter((circle) => circle.r < disc.r - 1e-6);

      for (const { text, rect } of inkedLabels(rec, Math.round(9 * textScale))) {
        for (const segment of segments) {
          expect(segmentRectGap(segment, rect), `${text} on a line: ${where}`).toBeGreaterThanOrEqual(LINE_CLEAR);
        }
        for (const circle of inner) {
          expect(circleRectGap(circle, rect), `${text} on a ring: ${where}`).toBeGreaterThanOrEqual(LINE_CLEAR);
        }
      }
    }
  });

  it("mirrors the hue ring: a stop at f carries plot angle 360 − 360·f", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame());

    expect(rec.stops).toHaveLength(73);
    expect(rec.stops.map((stop) => stop[0])).toEqual(Array.from({ length: 73 }, (_, i) => i / 72));
    expect(rec.stops[72][1]).toBe(rec.stops[0][1]);
    expect(rec.stops[18][0]).toBeCloseTo(0.25, 12);
    expect(rec.stops[18][1]).toBe(`rgb(${HUES[270 * 3]}, ${HUES[270 * 3 + 1]}, ${HUES[270 * 3 + 2]})`);
  });

  it("rings the hovered pixel where the model projects it, ahead of the cursor", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame({ sample: SAMPLE, hoverUv: HOVER, cursor: [0.3, 0.2] }));

    const readout = vectorReadout(YCBCR, HOVER_RGB, UNIT);
    const mapped = mapPoint(readout.x, readout.y, MAPPING);
    expect(mapped).not.toBeNull();
    if (mapped === null) return;

    const disc = discGeometry(VECTOR_WIDTH);
    const arcs = callsOf(rec, "arc");
    for (const marker of arcs.slice(-2)) {
      expect(argAt(marker, 0)).toBeCloseTo(disc.cx + mapped[0] * disc.r, 9);
      expect(argAt(marker, 1)).toBeCloseTo(disc.cy - mapped[1] * disc.r, 9);
    }
    expect(lastText(rec)).toBe(readout.text);
  });

  it("reads out the cursor inside the rim, and nothing outside it", () => {
    const inside = recorder();
    drawVectorscope(inside.ctx, vectorFrame({ cursor: [0.3, 0.2] }));
    expect(lastText(inside)).toBe(cursorReadout(YCBCR, 0.3, 0.2, MAPPING));

    const outside = recorder();
    drawVectorscope(outside.ctx, vectorFrame({ cursor: [0.9, 0.9] }));
    expect(outside.texts()).toEqual(["R", "Yl", "G", "Cy", "B", "Mg"]);
  });

  it("prints no model name while idle: the Select under the plot already names it", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame());
    expect(rec.texts()).not.toContain(YCBCR.label);
  });

  it("prints the readout in the band under the disc, clear of the ring and the axes", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame({ sample: SAMPLE, hoverUv: HOVER }));
    const readout = lastCall(rec, "fillText");
    expect(readout).toBeDefined();
    if (readout === undefined) return;
    const disc = discGeometry(VECTOR_WIDTH);
    expect(argAt(readout, 2)).toBeGreaterThan(disc.cy + disc.r + 2);
    expect(argAt(readout, 2)).toBeGreaterThanOrEqual(VECTOR_WIDTH);
    expect(argAt(readout, 2)).toBeLessThanOrEqual(VECTOR_WIDTH + readoutBand(1));
    expect(argAt(readout, 1)).toBe(disc.cx - disc.r);
  });

  it("sizes its text from the text scale, as Larger text grows the controls", () => {
    const rec = recorder();
    drawVectorscope(rec.ctx, vectorFrame({ cursor: [0.3, 0.2], textScale: 1.2 }));
    expect(rec.ctx.font).toBe(`12px ${MONO}`);
    const readout = lastCall(rec, "fillText");
    if (readout === undefined) throw new Error("no readout");
    expect(argAt(readout, 2)).toBeLessThanOrEqual(VECTOR_WIDTH + readoutBand(1.2));
    expect(argAt(readout, 2)).toBeGreaterThan(VECTOR_WIDTH + readoutBand(1) / 2);
  });
});

const WAVE_WIDTH = 268;
const WAVE_HEIGHT = waveHeight(WAVE_WIDTH);

function waveFrame(overrides: Partial<WaveFrame> = {}): WaveFrame {
  return {
    width: WAVE_WIDTH,
    height: WAVE_HEIGHT,
    prefs: { ...DEFAULT_PREFS, scope: "wave" },
    sample: null,
    hoverUv: null,
    layers: [],
    palette: PALETTE,
    dark: true,
    mono: MONO,
    textScale: 1,
    ...overrides,
  };
}

const RGB_LAYERS = [LAYER, LAYER, LAYER];

describe("effectiveTrace", () => {
  it("forces a parade to three channels", () => {
    expect(effectiveTrace({ ...DEFAULT_PREFS, scope: "parade", trace: "luma" })).toBe("rgb");
    expect(effectiveTrace({ ...DEFAULT_PREFS, scope: "parade", trace: "rgb" })).toBe("rgb");
  });

  it("leaves every other scope's trace alone", () => {
    expect(effectiveTrace({ ...DEFAULT_PREFS, scope: "wave", trace: "luma" })).toBe("luma");
    expect(effectiveTrace({ ...DEFAULT_PREFS, scope: "wave", trace: "rgb" })).toBe("rgb");
    expect(effectiveTrace({ ...DEFAULT_PREFS, scope: "vector", trace: "luma" })).toBe("luma");
  });
});

describe("drawWaveform", () => {
  it("spreads a parade across its lanes and stacks a waveform in one", () => {
    const parade = recorder();
    drawWaveform(
      parade.ctx,
      waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "parade", trace: "rgb" }, layers: RGB_LAYERS }),
    );
    const spread = wavePlot(WAVE_WIDTH, WAVE_HEIGHT, "parade");
    expect(callsOf(parade, "drawImage").map((call) => argAt(call, 1))).toEqual(
      spread.lanes.map((lane) => spread.x0 + lane.x0),
    );

    const stacked = recorder();
    drawWaveform(stacked.ctx, waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "wave", trace: "rgb" }, layers: RGB_LAYERS }));
    const single = wavePlot(WAVE_WIDTH, WAVE_HEIGHT, "wave");
    expect(callsOf(stacked, "drawImage").map((call) => argAt(call, 1))).toEqual([single.x0, single.x0, single.x0]);
  });

  it("adds overlapping channel layers only on a dark surface", () => {
    const dark = recorder();
    drawWaveform(dark.ctx, waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "wave", trace: "rgb" }, layers: RGB_LAYERS }));
    expect(dark.ctx.globalCompositeOperation).toBe("lighter");

    const light = recorder();
    drawWaveform(
      light.ctx,
      waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "wave", trace: "rgb" }, layers: RGB_LAYERS, dark: false }),
    );
    expect(light.ctx.globalCompositeOperation).toBe("source-over");

    const luma = recorder();
    drawWaveform(luma.ctx, waveFrame({ layers: [LAYER] }));
    expect(luma.ctx.globalCompositeOperation).toBe("source-over");
  });

  it("labels the level lines under showLevels", () => {
    const shown = recorder();
    drawWaveform(shown.ctx, waveFrame());
    expect(shown.texts()).toEqual(["0", "25", "50", "75", "100"]);

    const hidden = recorder();
    drawWaveform(hidden.ctx, waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "wave", showLevels: false } }));
    expect(hidden.texts()).toEqual([]);
  });

  it("dots every channel at its level and prints the hovered pixel", () => {
    const rec = recorder();
    drawWaveform(
      rec.ctx,
      waveFrame({
        prefs: { ...DEFAULT_PREFS, scope: "parade", trace: "rgb" },
        layers: RGB_LAYERS,
        sample: SAMPLE,
        hoverUv: HOVER,
      }),
    );

    const plot = wavePlot(WAVE_WIDTH, WAVE_HEIGHT, "parade");
    expect(rec.count("fill")).toBe(3);
    expect(callsOf(rec, "arc").map((call) => argAt(call, 1))).toEqual(
      HOVER_RGB.map((level) => levelY(plot, level)),
    );
    expect(callsOf(rec, "arc").map((call) => argAt(call, 0))).toEqual(
      plot.lanes.map((lane) => plot.x0 + lane.x0 + HOVER.x * lane.width),
    );
    expect(lastText(rec)).toBe(waveReadout("rgb", HOVER_RGB));
  });

  it("stays three-channel in parade mode whatever the trace pref says", () => {
    const rec = recorder();
    drawWaveform(
      rec.ctx,
      waveFrame({
        prefs: { ...DEFAULT_PREFS, scope: "parade", trace: "luma" },
        layers: RGB_LAYERS,
        sample: SAMPLE,
        hoverUv: HOVER,
      }),
    );

    const plot = wavePlot(WAVE_WIDTH, WAVE_HEIGHT, "parade");
    expect(callsOf(rec, "drawImage").map((call) => argAt(call, 1))).toEqual(
      plot.lanes.map((lane) => plot.x0 + lane.x0),
    );
    expect(rec.count("fill")).toBe(3);
    expect(lastText(rec)).toBe(waveReadout("rgb", HOVER_RGB));
  });

  it("dots a luma trace once", () => {
    const rec = recorder();
    drawWaveform(rec.ctx, waveFrame({ layers: [LAYER], sample: SAMPLE, hoverUv: HOVER }));
    expect(rec.count("fill")).toBe(1);
    expect(lastText(rec)).toBe(waveReadout("luma", HOVER_RGB));
  });

  it("prints the readout in the band under the plot, clear of the level labels and the 0 % line", () => {
    const rec = recorder();
    drawWaveform(
      rec.ctx,
      waveFrame({ prefs: { ...DEFAULT_PREFS, scope: "parade" }, layers: RGB_LAYERS, sample: SAMPLE, hoverUv: HOVER }),
    );
    const readout = lastCall(rec, "fillText");
    if (readout === undefined) throw new Error("no readout");
    const plot = wavePlot(WAVE_WIDTH, WAVE_HEIGHT, "parade");
    expect(argAt(readout, 2)).toBeGreaterThan(plot.y0 + plot.height);
    expect(argAt(readout, 2)).toBeGreaterThan(levelY(plot, 0) + 6);
    expect(argAt(readout, 2)).toBeLessThanOrEqual(WAVE_HEIGHT + readoutBand(1));
    expect(argAt(readout, 1)).toBe(plot.x0);
  });
});

describe("layerKey", () => {
  const ID = 1;
  const SIZE = "240";

  function withOverride<K extends keyof Prefs>(key: K, value: Prefs[K]): Prefs {
    return { ...DEFAULT_PREFS, [key]: value };
  }

  function keyFor(prefs: Prefs, id: number = ID, size: string = SIZE, dark = true): string {
    return layerKey(id, prefs, size, dark);
  }

  const BASE = keyFor(DEFAULT_PREFS);

  it("changing scope changes the key", () => {
    expect(keyFor(withOverride("scope", "wave"))).not.toBe(BASE);
  });

  it("changing model changes the key", () => {
    expect(keyFor(withOverride("model", "lab"))).not.toBe(BASE);
  });

  it("changing trace changes the key", () => {
    expect(keyFor(withOverride("trace", "rgb"))).not.toBe(BASE);
  });

  it("changing scale changes the key", () => {
    expect(keyFor(withOverride("scale", "log"))).not.toBe(BASE);
  });

  it("changing zoom changes the key", () => {
    expect(keyFor(withOverride("zoom", 4))).not.toBe(BASE);
  });

  it("changing range changes the key", () => {
    expect(keyFor(withOverride("range", "mids"))).not.toBe(BASE);
  });

  it("changing colourize changes the key", () => {
    expect(keyFor(withOverride("colorize", false))).not.toBe(BASE);
  });

  it("changing intensity changes the key", () => {
    expect(keyFor(withOverride("intensity", 2))).not.toBe(BASE);
  });

  const SHOW_KEYS = ["showRing", "showTargets", "showSkin", "showGamut", "showGrid", "showLocus", "showLevels"] as const;

  it.each(SHOW_KEYS)("toggling %s leaves the key unchanged", (field) => {
    expect(keyFor(withOverride(field, !DEFAULT_PREFS[field]))).toBe(BASE);
  });

  it("a different sample id changes the key", () => {
    expect(keyFor(DEFAULT_PREFS, 2)).not.toBe(keyFor(DEFAULT_PREFS, ID));
  });

  it("a flipped dark flag changes the key", () => {
    expect(keyFor(DEFAULT_PREFS, ID, SIZE, false)).not.toBe(keyFor(DEFAULT_PREFS, ID, SIZE, true));
  });
});

describe("watchTheme", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function rig(): {
    observed: Array<{ target: unknown; options: unknown }>;
    disconnects: number;
    fire(): void;
    themeListeners: Array<(state: { activeId: string }, prev: { activeId: string }) => void>;
    unsubscribed: number;
    root: object;
    api: Parameters<typeof watchTheme>[0];
  } {
    const state = {
      observed: [] as Array<{ target: unknown; options: unknown }>,
      disconnects: 0,
      callback: null as (() => void) | null,
      themeListeners: [] as Array<(state: { activeId: string }, prev: { activeId: string }) => void>,
      unsubscribed: 0,
    };
    const root = {};
    vi.stubGlobal("document", { documentElement: root });
    vi.stubGlobal(
      "MutationObserver",
      class {
        constructor(callback: () => void) {
          state.callback = callback;
        }
        observe(target: unknown, options: unknown): void {
          state.observed.push({ target, options });
        }
        disconnect(): void {
          state.disconnects++;
        }
      },
    );
    const api = {
      subscribe(listener: (state: { activeId: string }, prev: { activeId: string }) => void): () => void {
        state.themeListeners.push(listener);
        return () => {
          state.unsubscribed++;
        };
      },
    } as unknown as Parameters<typeof watchTheme>[0];
    return {
      get observed() {
        return state.observed;
      },
      get disconnects() {
        return state.disconnects;
      },
      fire: () => state.callback?.(),
      themeListeners: state.themeListeners,
      get unsubscribed() {
        return state.unsubscribed;
      },
      root,
      api,
    };
  }

  it("re-derives when the root element's style or class changes, as the accessibility overrides do", () => {
    const r = rig();
    const onChange = vi.fn();
    watchTheme(r.api, onChange);

    expect(r.observed).toHaveLength(1);
    expect(r.observed[0].target).toBe(r.root);
    expect(r.observed[0].options).toEqual({ attributes: true, attributeFilter: ["style", "class"] });

    r.fire();
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("still re-derives on a theme switch, but not on an unchanged theme", () => {
    const r = rig();
    const onChange = vi.fn();
    watchTheme(r.api, onChange);

    r.themeListeners[0]({ activeId: "b" }, { activeId: "a" });
    expect(onChange).toHaveBeenCalledTimes(1);
    r.themeListeners[0]({ activeId: "b" }, { activeId: "b" });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("stops observing and unsubscribes on cleanup", () => {
    const r = rig();
    const stop = watchTheme(r.api, () => {});
    stop();
    expect(r.disconnects).toBe(1);
    expect(r.unsubscribed).toBe(1);
  });
});

function createStaticStore<T extends object>(init: StateCreator<T>): StoreApi<T> {
  const state = init(() => {}, () => state);
  function fakeStore(): T;
  function fakeStore<U>(selector: (s: T) => U): U;
  function fakeStore<U>(selector?: (s: T) => U): T | U {
    return selector ? selector(state) : state;
  }
  fakeStore.getState = (): T => state;
  fakeStore.setState = (): void => {};
  fakeStore.subscribe = (): (() => void) => () => {};
  return fakeStore;
}

describe("ScopeView canvas", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function canvasProps(scope: Prefs["scope"]): Record<string, unknown> {
    const created: Array<{ type: unknown; props: Record<string, unknown> }> = [];
    initRuntime({
      react: {
        useRef: (initial: unknown) => ({ current: initial }),
        useState: (initial: unknown) => [initial, () => {}],
        useEffect: () => {},
        createElement: (type: unknown, props: Record<string, unknown>) => {
          created.push({ type, props });
          return null;
        },
      },
      i18n: englishI18n,
      stores: { create: createStaticStore },
    } as unknown as SafelightAPI);
    initStore();
    ScopeView({ prefs: { ...DEFAULT_PREFS, scope } });
    const canvas = created.find((entry) => entry.type === "canvas");
    if (canvas === undefined) throw new Error("no canvas created");
    return canvas.props;
  }

  it("leaves a readout band under the plot", () => {
    expect(canvasProps("vector").style).toMatchObject({ width: 240, height: 240 + readoutBand(1) });
    expect(canvasProps("wave").style).toMatchObject({ width: 240, height: waveHeight(240) + readoutBand(1) });
  });

  it("resolves the theme's text colour on the canvas for the ink", () => {
    expect(canvasProps("vector").style).toMatchObject({ color: "var(--color-text-primary)" });
  });

  it("is an image with a label naming the scope", () => {
    expect(canvasProps("vector").role).toBe("img");
    expect(canvasProps("vector")["aria-label"]).toBe("Vectorscope of the open photo");
    expect(canvasProps("wave")["aria-label"]).toBe("Waveform of the open photo");
    expect(canvasProps("parade")["aria-label"]).toBe("RGB parade of the open photo");
  });
});
