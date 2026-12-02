// The vectorscope's drawing pass over a plain frame the view assembles:
// graticule, cached trace layer, target labels, hue ring, hover marker, in
// that order, so the trace sits over the reference marks and under the rim,
// the cursor and the labels, which would otherwise be lost in the neutral core.
// Each label is cut out of a copy of the trace before it is inked, so the
// trace stays off the letters while the graticule under them stays whole.
// The readout goes in the band below the square, never over the disc.
// Canvas strokes cannot resolve CSS variables, so every colour comes from
// the palette the view derived from the canvas's own background. The hue
// ring's conic gradient runs clockwise from +x with y pointing down, the
// opposite sense to the plot's angles, so a stop at fraction f carries the
// hue of plot angle (360 − 360·f) mod 360.

import { READOUT_PX, fontPx, readoutBand } from "./canvas-text";
import type { LabelBox, Point, Segment } from "./clear-space";
import { ringGap, segmentGap } from "./clear-space";
import type { ColourModel, Sample } from "./colour";
import { MODELS } from "./colour";
import type { Palette, Rgb8 } from "./density";
import type { Locus, Mapping, Outline } from "./graticule";
import { BAR_ORDER, GRID_RINGS, gamutOutline, mapPoint, planckianLocus, radial, skinDirection, targets } from "./graticule";
import { cursorReadout, samplePixel, vectorReadout } from "./hover";
import type { Prefs } from "./prefs";
import type { Uv } from "./store";

export const PLOT_MARGIN = 10;

export interface VectorFrame {
  /** Plot size in CSS pixels; the vectorscope is square. */
  width: number;
  prefs: Prefs;
  sample: Sample | null;
  hoverUv: Uv | null;
  /** The pointer in disc coordinates, or null while it is away. */
  cursor: [number, number] | null;
  /** The current model's 360 x 3 hue lookup, as hueLut builds it. */
  hues: Uint8ClampedArray;
  /** The cached trace layer, or null before the first sample. */
  density: HTMLCanvasElement | null;
  palette: Palette;
  /** The resolved --font-mono family, for ctx.font. */
  mono: string;
  /** Core's small-text size over its default, for every size drawn here. */
  textScale: number;
  /** A spare square canvas at the disc's backing resolution for the label cut; null draws the trace uncut. */
  scratch: HTMLCanvasElement | null;
}

export interface Disc {
  cx: number;
  cy: number;
  r: number;
}

export function discGeometry(width: number): Disc {
  const half = width / 2;
  return { cx: half, cy: half, r: half - PLOT_MARGIN };
}

/** The projection the graticule and the trace must share, or the two drift apart. */
export function discMapping(prefs: Prefs): Mapping {
  return { unit: gamutOutline(MODELS[prefs.model]).unit, scale: prefs.scale, zoom: prefs.zoom };
}

const TAU = Math.PI * 2;
const FULL_TURN_DEG = 360;
const HAIRLINE = 1;

const GRID_ALPHA = 0.18;
const OUTLINE_ALPHA = 0.45;
const GUIDE_ALPHA = 0.6;
const RING_ALPHA = 0.85;
const HALO_ALPHA = 0.5;

const TARGET_SIZE_100 = 5;
const TARGET_SIZE_75 = 4;
const TARGET_LABEL_PX = 9;
const TARGET_LABEL_GAP = 2;
/** Clear space between a label and any target box, as a fraction of its font size; less reads as squeezed. */
const TARGET_LABEL_ROOM = 0.5;
/** The width of the cut each label makes in the trace under it. */
const TARGET_LABEL_HALO = 3;
const SKIN_DASH: number[] = [4, 3];
const LOCUS_TICK_PX = 3;
const RING_STOPS = 72;
const RING_WIDTH = 3;
const MARKER_RADIUS = 5;
const MARKER_WIDTH = 1.5;
const MARKER_HALO_WIDTH = 1;

function rgbCss(colour: Rgb8): string {
  return `rgb(${colour[0]}, ${colour[1]}, ${colour[2]})`;
}

/** The one stroke style the graticule is drawn in: a hairline of ink at `alpha`. */
function hairline(ctx: CanvasRenderingContext2D, ink: string, alpha: number): void {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = ink;
  ctx.lineWidth = HAIRLINE;
}

/** Disc coordinates (x right, y up, radius 1) -> canvas pixels. */
function toCanvas(disc: Disc, px: number, py: number): [number, number] {
  return [disc.cx + px * disc.r, disc.cy - py * disc.r];
}

/** The graticule's straight hairlines and its rings about the disc centre, in canvas pixels, as drawn. */
interface Hairlines {
  segments: Segment[];
  rings: number[];
}

function axes(disc: Disc): Segment[] {
  return [
    [
      [disc.cx - disc.r, disc.cy],
      [disc.cx + disc.r, disc.cy],
    ],
    [
      [disc.cx, disc.cy - disc.r],
      [disc.cx, disc.cy + disc.r],
    ],
  ];
}

function gridRings(disc: Disc, mapping: Mapping): number[] {
  return GRID_RINGS.map((ring) => radial(ring, mapping.scale) * mapping.zoom)
    .filter((s) => s <= 1)
    .map((s) => s * disc.r);
}

function drawGrid(ctx: CanvasRenderingContext2D, disc: Disc, rings: readonly number[], ink: string): void {
  ctx.save();
  hairline(ctx, ink, GRID_ALPHA);
  ctx.beginPath();
  for (const [a, b] of axes(disc)) {
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
  }
  for (const radius of rings) {
    ctx.moveTo(disc.cx + radius, disc.cy);
    ctx.arc(disc.cx, disc.cy, radius, 0, TAU);
  }
  ctx.stroke();
  ctx.restore();
}

/** Clamped to the rim rather than clipped: mapPoint drops points past it, which at 2x and 4x would open the polygon. */
function gamutPath(disc: Disc, outline: Outline, mapping: Mapping): Point[] {
  const path: Point[] = [];
  const count = outline.points.length / 2;
  for (let i = 0; i < count; i++) {
    const x = outline.points[i * 2];
    const y = outline.points[i * 2 + 1];
    const r = Math.hypot(x, y);
    if (r === 0) continue;
    const s = Math.min(1, radial(r / mapping.unit, mapping.scale) * mapping.zoom);
    path.push(toCanvas(disc, (x / r) * s, (y / r) * s));
  }
  return path;
}

function drawGamut(ctx: CanvasRenderingContext2D, path: readonly Point[], ink: string): void {
  if (path.length === 0) return;
  ctx.save();
  hairline(ctx, ink, OUTLINE_ALPHA);
  ctx.beginPath();
  ctx.moveTo(path[0][0], path[0][1]);
  for (const [x, y] of path.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/** Each consecutive pair of points as a segment, closing back to the first when `closed`. */
function runSegments(path: readonly Point[], closed: boolean): Segment[] {
  const segments: Segment[] = [];
  for (let i = 1; i < path.length; i++) segments.push([path[i - 1], path[i]]);
  if (closed && path.length > 2) segments.push([path[path.length - 1], path[0]]);
  return segments;
}

/** How far a w x h box centred on a point reaches along the unit direction (ux, uy). */
function reach(ux: number, uy: number, w: number, h: number): number {
  return (Math.abs(ux) * w + Math.abs(uy) * h) / 2;
}

/** A bar's two boxes in canvas pixels; `outer` is null when the zoom pushes the 100 % box off the disc. */
interface TargetPair {
  label: string;
  inner: [number, number];
  outer: [number, number] | null;
}

function drawTargetBoxes(
  ctx: CanvasRenderingContext2D,
  disc: Disc,
  model: ColourModel,
  mapping: Mapping,
  ink: string,
): TargetPair[] {
  ctx.save();
  hairline(ctx, ink, 1);

  const full = new Map<string, [number, number]>();
  const reduced: { label: string; at: [number, number] }[] = [];
  for (const target of targets(model)) {
    const mapped = mapPoint(target.x, target.y, mapping);
    if (mapped === null) continue;
    const at = toCanvas(disc, mapped[0], mapped[1]);
    const size = target.level === 1 ? TARGET_SIZE_100 : TARGET_SIZE_75;
    ctx.strokeRect(at[0] - size / 2, at[1] - size / 2, size, size);
    if (target.level === 1) full.set(target.label, at);
    else reduced.push({ label: target.label, at });
  }

  ctx.restore();
  return reduced.map(({ label, at }) => ({ label, inner: at, outer: full.get(label) ?? null }));
}

/** A pair seen from the disc centre: its outward unit radius and how far out the 100 % box sits past the 75 % one. */
interface PairAxis {
  ux: number;
  uy: number;
  /** The 75 % box's distance from the disc centre. */
  radius: number;
  /** The 100 % box's distance past the 75 % box along the radius, or null off the disc. */
  outer: number | null;
}

function pairAxis(disc: Disc, pair: TargetPair): PairAxis | null {
  const [tx, ty] = pair.inner;
  const radius = Math.hypot(tx - disc.cx, ty - disc.cy);
  if (radius === 0) return null;
  const ux = (tx - disc.cx) / radius;
  const uy = (ty - disc.cy) / radius;
  const outer = pair.outer === null ? null : (pair.outer[0] - tx) * ux + (pair.outer[1] - ty) * uy;
  return { ux, uy, radius, outer };
}

/** The clear stretch of radius between a pair's boxes, as [start, end] from the 75 % box's centre. */
function gapBetween(axis: PairAxis): [number, number] | null {
  if (axis.outer === null) return null;
  const { ux, uy, outer } = axis;
  return [reach(ux, uy, TARGET_SIZE_75, TARGET_SIZE_75), outer - reach(ux, uy, TARGET_SIZE_100, TARGET_SIZE_100)];
}

function fitsBetween(axis: PairAxis, labelWidth: number, labelHeight: number): boolean {
  const gap = gapBetween(axis);
  if (gap === null) return false;
  const room = 2 * (reach(axis.ux, axis.uy, labelWidth, labelHeight) + TARGET_LABEL_ROOM * labelHeight);
  return gap[1] - gap[0] >= room;
}

function betweenPosition(axis: PairAxis, inner: [number, number]): [number, number] {
  const gap = gapBetween(axis);
  const along = gap === null ? 0 : (gap[0] + gap[1]) / 2;
  return [inner[0] + axis.ux * along, inner[1] + axis.uy * along];
}

/** A quarter turn off a pair's radius: 1 counter-clockwise on screen, -1 clockwise. */
type Side = 1 | -1;

const SIDES: readonly Side[] = [1, -1];

/** How many quarter steps of clear space further out from its pair a label may take when nearer spots are taken. */
const BESIDE_STEPS = 32;

/**
 * Turns of the beside offset off a quarter turn from the radius, in radians:
 * positive toward the rim, negative toward the centre, short of the radius
 * itself either way, where the label would stand in line with its boxes.
 */
const BESIDE_TILTS: readonly number[] = Array.from({ length: 23 }, (_, i) => ((i - 11) * Math.PI) / 24);

/** Clear space between a label and any graticule hairline, as a fraction of its font size; less reads as struck through. */
const TARGET_LABEL_LINE_ROOM = 0.25;

/**
 * Beside the pair, a quarter turn off its radius tilted `tilt` toward the
 * rim, `offset` clear of its 100 % box, and pulled in from the rim far
 * enough that the label clears the hue ring. Off the radius it clears both
 * boxes whatever their spacing.
 */
function besidePosition(
  disc: Disc,
  axis: PairAxis,
  side: Side,
  tilt: number,
  offset: number,
  labelWidth: number,
  labelHeight: number,
): Point {
  const { ux, uy } = axis;
  const tx = side * uy;
  const ty = -side * ux;
  const dx = Math.cos(tilt) * tx + Math.sin(tilt) * ux;
  const dy = Math.cos(tilt) * ty + Math.sin(tilt) * uy;
  const away = reach(dx, dy, TARGET_SIZE_100, TARGET_SIZE_100) + offset + reach(dx, dy, labelWidth, labelHeight);
  const lateral = away * Math.cos(tilt);
  const limit = disc.r - RING_WIDTH / 2 - TARGET_LABEL_GAP;
  const across = lateral + reach(tx, ty, labelWidth, labelHeight);
  const furthest = Math.sqrt(Math.max(0, limit * limit - across * across)) - reach(ux, uy, labelWidth, labelHeight);
  const along = Math.min(axis.radius + (axis.outer ?? 0) / 2 + away * Math.sin(tilt), furthest);
  return [disc.cx + ux * along + tx * lateral, disc.cy + uy * along + ty * lateral];
}

/** The clear distance from a w x h label centred at (x, y) to a size x size box centred at `at`. */
function gapToBox([x, y]: Point, w: number, h: number, at: Point, size: number): number {
  const dx = Math.max(0, Math.abs(x - at[0]) - (w + size) / 2);
  const dy = Math.max(0, Math.abs(y - at[1]) - (h + size) / 2);
  return Math.hypot(dx, dy);
}

function boxGaps(pair: TargetPair, at: Point, w: number, h: number): number[] {
  const inner = gapToBox(at, w, h, pair.inner, TARGET_SIZE_75);
  return pair.outer === null ? [inner] : [inner, gapToBox(at, w, h, pair.outer, TARGET_SIZE_100)];
}

/** How a label at `at` sits among the boxes: its clear distance to its own pair, and how much further every other box is. */
function crowding(
  pairs: readonly TargetPair[],
  own: TargetPair,
  at: Point,
  labelWidth: number,
  labelHeight: number,
): { ownGap: number; margin: number } {
  const ownGap = Math.min(...boxGaps(own, at, labelWidth, labelHeight));
  const others = pairs.flatMap((pair) => (pair === own ? [] : boxGaps(pair, at, labelWidth, labelHeight)));
  return { ownGap, margin: Math.min(Infinity, ...others) - ownGap };
}

function pairCentres(pair: TargetPair): Point[] {
  return pair.outer === null ? [pair.inner] : [pair.inner, pair.outer];
}

/** Whether two bars sit next to each other round the hue circle, as R and Yl do. */
function hueNeighbours(a: string, b: string): boolean {
  const i = BAR_ORDER.findIndex((bar) => bar.label === a);
  const j = BAR_ORDER.findIndex((bar) => bar.label === b);
  const apart = Math.abs(i - j);
  return apart === 1 || apart === BAR_ORDER.length - 1;
}

/**
 * The graticule plus the lines from a pair's boxes to its hue neighbours':
 * a label on one reads as wedged between two bars. Bars further round sit
 * across the disc, where a line to them passes no label as a neighbour.
 */
function linesFor(lines: Hairlines, pairs: readonly TargetPair[], own: TargetPair): Hairlines {
  const from = pairCentres(own);
  const links = pairs.flatMap((pair) =>
    hueNeighbours(pair.label, own.label) ? pairCentres(pair).flatMap((to) => from.map((at): Segment => [at, to])) : [],
  );
  return { segments: [...lines.segments, ...links], rings: lines.rings };
}

/** The clear distance from a label to the nearest hairline, capped at `cap`; lines further off than the cap are not measured. */
function lineClearance(disc: Disc, lines: Hairlines, box: LabelBox, cap: number): number {
  let gap = cap;
  for (const radius of lines.rings) gap = Math.min(gap, ringGap(disc.cx, disc.cy, radius, box));
  const left = box.x - box.w / 2 - gap;
  const right = box.x + box.w / 2 + gap;
  const top = box.y - box.h / 2 - gap;
  const bottom = box.y + box.h / 2 + gap;
  for (const segment of lines.segments) {
    const [a, b] = segment;
    if (Math.max(a[0], b[0]) < left || Math.min(a[0], b[0]) > right) continue;
    if (Math.max(a[1], b[1]) < top || Math.min(a[1], b[1]) > bottom) continue;
    gap = Math.min(gap, segmentGap(segment, box));
  }
  return gap;
}

/** How far a spot misses: box clear space first, since a label among the wrong boxes misreads the scope, then hairline clear space. */
interface Shortfall {
  boxes: number;
  lines: number;
}

function missesLess(a: Shortfall, b: Shortfall): boolean {
  return a.boxes < b.boxes || (a.boxes === b.boxes && a.lines < b.lines);
}

/**
 * Clear of every box by `room`, `room` nearer its own pair's boxes than any
 * other's so it reads as theirs, and off every hairline: the graticule's and
 * the lines from its boxes to its neighbours'. At each distance from the
 * pair, nearest first, the spot with the most clear space wins, so a label
 * takes the side away from a neighbour rather than the line between them.
 * Where nothing manages it, the spot that misses by least.
 */
function besideClear(
  disc: Disc,
  pairs: readonly TargetPair[],
  pair: TargetPair,
  axis: PairAxis,
  lines: Hairlines,
  labelWidth: number,
  labelHeight: number,
): Point {
  const room = TARGET_LABEL_ROOM * labelHeight;
  const lineRoom = TARGET_LABEL_LINE_ROOM * labelHeight;
  let fallback = besidePosition(disc, axis, SIDES[0], 0, room, labelWidth, labelHeight);
  let fallbackShortfall: Shortfall = { boxes: Infinity, lines: Infinity };
  for (let step = 0; step <= BESIDE_STEPS; step++) {
    let pick: Point | null = null;
    let pickClear = -Infinity;
    for (const tilt of BESIDE_TILTS) {
      for (const side of SIDES) {
        const at = besidePosition(disc, axis, side, tilt, room * (1 + step / 4), labelWidth, labelHeight);
        const { ownGap, margin } = crowding(pairs, pair, at, labelWidth, labelHeight);
        const boxes = Math.max(0, room - ownGap) + Math.max(0, room - margin);
        if (boxes > fallbackShortfall.boxes) continue;
        const box = { x: at[0], y: at[1], w: labelWidth, h: labelHeight };
        const lineGap = lineClearance(disc, lines, box, lineRoom + room);
        const shortfall = { boxes, lines: Math.max(0, lineRoom - lineGap) };
        if (shortfall.boxes === 0 && shortfall.lines === 0) {
          const clear = Math.min(margin - room, lineGap - lineRoom);
          if (clear > pickClear) {
            pick = at;
            pickClear = clear;
          }
        } else if (missesLess(shortfall, fallbackShortfall)) {
          fallback = at;
          fallbackShortfall = shortfall;
        }
      }
    }
    if (pick !== null) return pick;
  }
  return fallback;
}

interface PlacedLabel {
  text: string;
  x: number;
  y: number;
}

function labelFont(fontSize: number, mono: string): string {
  return `${fontSize}px ${mono}`;
}

/** Each bar label's advance in `font`. */
function labelWidths(ctx: CanvasRenderingContext2D, font: string): Map<string, number> {
  ctx.save();
  ctx.font = font;
  const widths = new Map(BAR_ORDER.map((bar): [string, number] => [bar.label, ctx.measureText(bar.label).width]));
  ctx.restore();
  return widths;
}

/**
 * One placement for every label in the disc, so none reads as the odd one
 * out: centred between its 75 % and 100 % boxes when every label has room
 * there clear of the hairlines, otherwise beside each pair. A narrow dock or
 * Larger text closes the gap, and in CIE u′v′ the two boxes share a centre.
 */
function placeTargetLabels(
  disc: Disc,
  pairs: readonly TargetPair[],
  lines: Hairlines,
  widths: ReadonlyMap<string, number>,
  fontSize: number,
): PlacedLabel[] {
  const laid = pairs.flatMap((pair) => {
    const axis = pairAxis(disc, pair);
    if (axis === null) return [];
    return [{ pair, axis, width: widths.get(pair.label) ?? 0, lines: linesFor(lines, pairs, pair) }];
  });

  const lineRoom = TARGET_LABEL_LINE_ROOM * fontSize;
  const between = laid.every(({ pair, axis, width, lines: own }) => {
    if (!fitsBetween(axis, width, fontSize)) return false;
    const [x, y] = betweenPosition(axis, pair.inner);
    return lineClearance(disc, own, { x, y, w: width, h: fontSize }, lineRoom) >= lineRoom;
  });
  return laid.map(({ pair, axis, width, lines: own }) => {
    const [x, y] = between ? betweenPosition(axis, pair.inner) : besideClear(disc, pairs, pair, axis, own, width, fontSize);
    return { text: pair.label, x, y };
  });
}

/**
 * The last placement and what it was made from. The search measures every
 * spot against every hairline, too slow to repeat on each hover redraw, and
 * only the layout and the graticule move the labels.
 */
let placedMemo: { key: string; labels: PlacedLabel[] } | null = null;

function placementKey(frame: VectorFrame, font: string, widths: ReadonlyMap<string, number>): string {
  const { model, scale, zoom, showTargets, showGrid, showGamut, showSkin, showLocus } = frame.prefs;
  return JSON.stringify([frame.width, model, scale, zoom, showTargets, showGrid, showGamut, showSkin, showLocus, font, [...widths]]);
}

function setLabelText(ctx: CanvasRenderingContext2D, font: string): void {
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
}

function drawTargetLabels(ctx: CanvasRenderingContext2D, labels: readonly PlacedLabel[], ink: string, font: string): void {
  if (labels.length === 0) return;
  ctx.save();
  setLabelText(ctx, font);
  ctx.globalAlpha = 1;
  ctx.fillStyle = ink;
  for (const { text, x, y } of labels) ctx.fillText(text, x, y);
  ctx.restore();
}

/**
 * The trace layer copied into `scratch` with each label, and a halo round
 * it, cut out; null when there is nothing to cut or nowhere to cut it.
 */
function cutTrace(
  scratch: HTMLCanvasElement | null,
  layer: HTMLCanvasElement,
  disc: Disc,
  labels: readonly PlacedLabel[],
  font: string,
): HTMLCanvasElement | null {
  if (scratch === null || scratch.width <= 0 || labels.length === 0) return null;
  const cut = scratch.getContext("2d");
  if (cut === null) return null;

  const k = scratch.width / (disc.r * 2);
  cut.save();
  cut.setTransform(1, 0, 0, 1, 0, 0);
  cut.globalCompositeOperation = "source-over";
  cut.clearRect(0, 0, scratch.width, scratch.height);
  cut.imageSmoothingEnabled = true;
  cut.drawImage(layer, 0, 0, scratch.width, scratch.height);

  cut.setTransform(k, 0, 0, k, -(disc.cx - disc.r) * k, -(disc.cy - disc.r) * k);
  cut.globalCompositeOperation = "destination-out";
  setLabelText(cut, font);
  cut.lineWidth = TARGET_LABEL_HALO;
  cut.lineJoin = "round";
  for (const { text, x, y } of labels) {
    cut.strokeText(text, x, y);
    cut.fillText(text, x, y);
  }
  cut.restore();
  return scratch;
}

function skinLine(disc: Disc, model: ColourModel): Segment {
  const [dx, dy] = skinDirection(model);
  return [[disc.cx, disc.cy], toCanvas(disc, dx, dy)];
}

function drawSkin(ctx: CanvasRenderingContext2D, [from, to]: Segment, ink: string): void {
  ctx.save();
  hairline(ctx, ink, GUIDE_ALPHA);
  ctx.setLineDash(SKIN_DASH);
  ctx.beginPath();
  ctx.moveTo(from[0], from[1]);
  ctx.lineTo(to[0], to[1]);
  ctx.stroke();
  ctx.restore();
}

let locusCache: Locus | null = null;

function locus(): Locus {
  if (locusCache === null) locusCache = planckianLocus();
  return locusCache;
}

/** The unit normal of the drawn locus at (x, y), from its nearest drawn neighbours. */
function normalAt(path: readonly [number, number][], x: number, y: number): [number, number] | null {
  if (path.length < 2) return null;

  let best = 0;
  let bestDistance = Infinity;
  for (let i = 0; i < path.length; i++) {
    const distance = Math.hypot(path[i][0] - x, path[i][1] - y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = i;
    }
  }

  const before = path[Math.max(0, best - 1)];
  const after = path[Math.min(path.length - 1, best + 1)];
  const dx = after[0] - before[0];
  const dy = after[1] - before[1];
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;
  return [-dy / length, dx / length];
}

/** The locus as drawn: its runs on the disc, broken where the zoom pushes it past the rim, and its temperature ticks. */
interface LocusLines {
  runs: Point[][];
  ticks: Segment[];
}

function locusLines(disc: Disc, mapping: Mapping): LocusLines {
  const runs: Point[][] = [];
  let run: Point[] | null = null;
  for (const [x, y] of locus().points) {
    const mapped = mapPoint(x, y, mapping);
    if (mapped === null) {
      run = null;
      continue;
    }
    if (run === null) {
      run = [];
      runs.push(run);
    }
    run.push(toCanvas(disc, mapped[0], mapped[1]));
  }

  const path = runs.flat();
  const half = LOCUS_TICK_PX / 2;
  const ticks: Segment[] = [];
  for (const tick of locus().ticks) {
    const mapped = mapPoint(tick.x, tick.y, mapping);
    if (mapped === null) continue;
    const [tx, ty] = toCanvas(disc, mapped[0], mapped[1]);
    const normal = normalAt(path, tx, ty);
    if (normal === null) continue;
    ticks.push([
      [tx - normal[0] * half, ty - normal[1] * half],
      [tx + normal[0] * half, ty + normal[1] * half],
    ]);
  }
  return { runs, ticks };
}

function drawLocus(ctx: CanvasRenderingContext2D, { runs, ticks }: LocusLines, ink: string): void {
  ctx.save();
  hairline(ctx, ink, GUIDE_ALPHA);

  ctx.beginPath();
  for (const run of runs) {
    ctx.moveTo(run[0][0], run[0][1]);
    for (const [x, y] of run.slice(1)) ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.beginPath();
  for (const [from, to] of ticks) {
    ctx.moveTo(from[0], from[1]);
    ctx.lineTo(to[0], to[1]);
  }
  ctx.stroke();
  ctx.restore();
}

function drawTrace(ctx: CanvasRenderingContext2D, disc: Disc, layer: HTMLCanvasElement): void {
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(layer, disc.cx - disc.r, disc.cy - disc.r, disc.r * 2, disc.r * 2);
  ctx.restore();
}

function hueCss(hues: Uint8ClampedArray, degrees: number): string {
  const o = (degrees % FULL_TURN_DEG) * 3;
  return `rgb(${hues[o]}, ${hues[o + 1]}, ${hues[o + 2]})`;
}

function drawRing(ctx: CanvasRenderingContext2D, disc: Disc, hues: Uint8ClampedArray): void {
  const gradient = ctx.createConicGradient(0, disc.cx, disc.cy);
  for (let i = 0; i <= RING_STOPS; i++) {
    const fraction = i / RING_STOPS;
    const plotAngle = (FULL_TURN_DEG - fraction * FULL_TURN_DEG) % FULL_TURN_DEG;
    gradient.addColorStop(fraction, hueCss(hues, Math.round(plotAngle)));
  }

  ctx.save();
  ctx.globalAlpha = RING_ALPHA;
  ctx.strokeStyle = gradient;
  ctx.lineWidth = RING_WIDTH;
  ctx.beginPath();
  ctx.arc(disc.cx, disc.cy, disc.r, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function drawMarker(ctx: CanvasRenderingContext2D, x: number, y: number, palette: Palette, ink: string): void {
  ctx.save();
  ctx.globalAlpha = HALO_ALPHA;
  ctx.strokeStyle = rgbCss(palette.lift);
  ctx.lineWidth = MARKER_WIDTH + 2 * MARKER_HALO_WIDTH;
  ctx.beginPath();
  ctx.arc(x, y, MARKER_RADIUS, 0, TAU);
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.strokeStyle = ink;
  ctx.lineWidth = MARKER_WIDTH;
  ctx.beginPath();
  ctx.arc(x, y, MARKER_RADIUS, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** In the band under the square plot, left-aligned with the disc. */
function drawReadout(ctx: CanvasRenderingContext2D, frame: VectorFrame, disc: Disc, text: string, ink: string): void {
  const left = disc.cx - disc.r;
  ctx.save();
  ctx.fillStyle = ink;
  ctx.font = `${fontPx(READOUT_PX, frame.textScale)}px ${frame.mono}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, left, frame.width + readoutBand(frame.textScale) / 2, frame.width - 2 * left);
  ctx.restore();
}

/** The hovered pixel wins the readout; the pointer over the disc is the fallback. */
function drawHover(
  ctx: CanvasRenderingContext2D,
  frame: VectorFrame,
  disc: Disc,
  model: ColourModel,
  mapping: Mapping,
  ink: string,
): void {
  const { sample, hoverUv, cursor } = frame;

  if (sample !== null && hoverUv !== null) {
    const readout = vectorReadout(model, samplePixel(sample, hoverUv), mapping.unit);
    const mapped = mapPoint(readout.x, readout.y, mapping);
    if (mapped !== null) {
      const [mx, my] = toCanvas(disc, mapped[0], mapped[1]);
      drawMarker(ctx, mx, my, frame.palette, ink);
    }
    drawReadout(ctx, frame, disc, readout.text, ink);
    return;
  }

  if (cursor !== null && Math.hypot(cursor[0], cursor[1]) <= 1) {
    drawReadout(ctx, frame, disc, cursorReadout(model, cursor[0], cursor[1], mapping), ink);
  }
}

export function drawVectorscope(ctx: CanvasRenderingContext2D, frame: VectorFrame): void {
  const { prefs } = frame;
  const disc = discGeometry(frame.width);
  if (disc.r <= 0) return;

  const model = MODELS[prefs.model];
  const outline = gamutOutline(model);
  const mapping = discMapping(prefs);
  const ink = rgbCss(frame.palette.ink);

  const rings = prefs.showGrid ? gridRings(disc, mapping) : [];
  const gamut = prefs.showGamut ? gamutPath(disc, outline, mapping) : [];
  const skin = prefs.showSkin ? skinLine(disc, model) : null;
  const planckian = prefs.showLocus && model.id === "uv" ? locusLines(disc, mapping) : null;

  if (prefs.showGrid) drawGrid(ctx, disc, rings, ink);
  if (prefs.showGamut) drawGamut(ctx, gamut, ink);
  const pairs = prefs.showTargets ? drawTargetBoxes(ctx, disc, model, mapping, ink) : [];
  if (skin !== null) drawSkin(ctx, skin, ink);
  if (planckian !== null) drawLocus(ctx, planckian, ink);
  const fontSize = fontPx(TARGET_LABEL_PX, frame.textScale);
  const font = labelFont(fontSize, frame.mono);
  const widths = labelWidths(ctx, font);
  const key = placementKey(frame, font, widths);
  if (placedMemo === null || placedMemo.key !== key) {
    const lines: Hairlines = {
      segments: [
        ...(prefs.showGrid ? axes(disc) : []),
        ...runSegments(gamut, true),
        ...(skin === null ? [] : [skin]),
        ...(planckian === null ? [] : [...planckian.runs.flatMap((run) => runSegments(run, false)), ...planckian.ticks]),
      ],
      rings,
    };
    placedMemo = { key, labels: placeTargetLabels(disc, pairs, lines, widths, fontSize) };
  }
  const labels = placedMemo.labels;
  if (frame.density !== null) {
    drawTrace(ctx, disc, cutTrace(frame.scratch, frame.density, disc, labels, font) ?? frame.density);
  }
  drawTargetLabels(ctx, labels, ink, font);
  if (prefs.showRing) drawRing(ctx, disc, frame.hues);
  drawHover(ctx, frame, disc, model, mapping, ink);
}
