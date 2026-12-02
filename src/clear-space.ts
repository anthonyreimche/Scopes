// Distances from a label's box to the hairlines around it, in canvas pixels,
// so a label can be set in clear space rather than on a reference line.

export type Point = [number, number];
export type Segment = readonly [Point, Point];

/** An axis-aligned box by its centre and size. */
export interface LabelBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function pointBoxGap(px: number, py: number, box: LabelBox): number {
  const dx = Math.max(0, Math.abs(px - box.x) - box.w / 2);
  const dy = Math.max(0, Math.abs(py - box.y) - box.h / 2);
  return Math.hypot(dx, dy);
}

function pointSegmentGap(px: number, py: number, [a, b]: Segment): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const length2 = dx * dx + dy * dy;
  const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / length2));
  return Math.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy));
}

/** Liang–Barsky: whether any part of the segment lies inside the box. */
function segmentEntersBox([a, b]: Segment, box: LabelBox): boolean {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const edges: readonly [number, number][] = [
    [-dx, a[0] - (box.x - box.w / 2)],
    [dx, box.x + box.w / 2 - a[0]],
    [-dy, a[1] - (box.y - box.h / 2)],
    [dy, box.y + box.h / 2 - a[1]],
  ];
  let enter = 0;
  let leave = 1;
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const t = q / p;
    if (p < 0) enter = Math.max(enter, t);
    else leave = Math.min(leave, t);
    if (enter > leave) return false;
  }
  return true;
}

/** The clear distance between a segment and a box; 0 when the segment touches or crosses it. */
export function segmentGap(segment: Segment, box: LabelBox): number {
  if (segmentEntersBox(segment, box)) return 0;
  const [a, b] = segment;
  let gap = Math.min(pointBoxGap(a[0], a[1], box), pointBoxGap(b[0], b[1], box));
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      gap = Math.min(gap, pointSegmentGap(box.x + (sx * box.w) / 2, box.y + (sy * box.h) / 2, segment));
    }
  }
  return gap;
}

/** The clear distance between a circle of `radius` about (cx, cy) and a box; 0 when the circle runs through it. */
export function ringGap(cx: number, cy: number, radius: number, box: LabelBox): number {
  const nearest = pointBoxGap(cx, cy, box);
  const farthest = Math.hypot(Math.abs(box.x - cx) + box.w / 2, Math.abs(box.y - cy) + box.h / 2);
  if (radius < nearest) return nearest - radius;
  if (radius > farthest) return radius - farthest;
  return 0;
}
