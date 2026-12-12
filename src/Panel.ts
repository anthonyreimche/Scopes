// The Vectorscope panel body: the scope picker, the canvas, and the control
// rows that belong to one scope each. Core owns the panel chrome — title,
// docking, floating — so this renders the body alone.
//
// The trace picker appears for the waveform only: a parade traces the three
// channels by definition, so it has nothing to pick and nothing to colourize,
// and an RGB waveform draws in the channel colours, so Colourize shows only
// where it changes the trace. When a narrow dock or Larger text would clip
// the segmented labels, the pickers take short labels and keep the full
// names as tooltips. Mounting is what starts the frame sampler, and
// unmounting is what stops it. The label tables hold the English, which is
// the key each label is translated under at render.

import type { ReactElement, RefObject } from "react";
import { retainSampler } from "./capture";
import type { TonalRange } from "./colour";
import { MODELS, MODEL_ORDER, RANGE_ORDER } from "./colour";
import type { Scale, Zoom } from "./graticule";
import type { Prefs } from "./prefs";
import { SCALE_ORDER, SCOPE_ORDER, TRACE_ORDER, ZOOM_ORDER, effectiveTrace, setPref, usePrefs } from "./prefs";
import type { Translate } from "./runtime";
import { api, h } from "./runtime";
import { ScopeView, watchTheme } from "./ScopeView";
import { store } from "./store";
import type { ScopeType, Trace } from "./waveform";

const GAP = 6;
/** Core's docked panels inset their body 12 px. */
const PADDING = 12;

const SCOPE_LABELS: Readonly<Record<ScopeType, string>> = {
  vector: "Vectorscope",
  wave: "Waveform",
  parade: "Parade",
};

const SCOPE_SHORT_LABELS: Readonly<Record<ScopeType, string>> = {
  vector: "Vector",
  wave: "Wave",
  parade: "Parade",
};

const TRACE_LABELS: Readonly<Record<Trace, string>> = {
  luma: "Luma",
  rgb: "RGB",
};

const SCALE_LABELS: Readonly<Record<Scale, string>> = {
  linear: "Lin",
  log: "Log",
};

const SCALE_TITLES: Readonly<Record<Scale, string>> = {
  linear: "Linear chroma",
  log: "Logarithmic chroma, expands the neutral core",
};

const ZOOM_LABELS: Readonly<Record<Zoom, string>> = {
  1: "1×",
  2: "2×",
  4: "4×",
};

const RANGE_LABELS: Readonly<Record<TonalRange, string>> = {
  all: "All",
  shadows: "Shadows",
  mids: "Mids",
  highlights: "Highlights",
};

const RANGE_SHORT_LABELS: Readonly<Record<TonalRange, string>> = {
  all: "All",
  shadows: "Lows",
  mids: "Mids",
  highlights: "Highs",
};

const RANGE_TITLE = "Isolate a tonal range, as the Colour Grading wheels split it";
const NAMED_RANGE_TITLE = "{range}. Isolate a tonal range, as the Colour Grading wheels split it";
const COLORIZE_TITLE = "Colour the trace by hue";

/** The controls only ever emit a value they were handed, but re-finding it in the order list keeps the pref types honest without a cast. */
function apply<T extends string>(value: string, order: readonly T[], write: (member: T) => void): void {
  const member = order.find((candidate) => candidate === value);
  if (member !== undefined) write(member);
}

/** Zoom is the one numeric pref behind a string control. */
function applyZoom(value: string): void {
  const parsed = Number(value);
  const member = ZOOM_ORDER.find((candidate) => candidate === parsed);
  if (member !== undefined) setPref("zoom", member);
}

// --- Picker labels -----------------------------------------------------------------

export interface PickerOption {
  value: string;
  label: string;
  title: string;
}

export function scopeOptions(compact: boolean, t: Translate = api().i18n.t): PickerOption[] {
  return SCOPE_ORDER.map((scope) => ({
    value: scope,
    label: t(compact ? SCOPE_SHORT_LABELS[scope] : SCOPE_LABELS[scope]),
    title: t(SCOPE_LABELS[scope]),
  }));
}

export function rangeOptions(compact: boolean, t: Translate = api().i18n.t): PickerOption[] {
  return RANGE_ORDER.map((range) => ({
    value: range,
    label: t(compact ? RANGE_SHORT_LABELS[range] : RANGE_LABELS[range]),
    title: compact ? t(NAMED_RANGE_TITLE, { range: t(RANGE_LABELS[range]) }) : t(RANGE_TITLE),
  }));
}

/**
 * The width the full labels need, or null while they fit. Measured while the
 * full labels show (a `scrollWidth` past `available` means they clip), and
 * held while the short ones show, until the row is that wide again.
 */
export function nextFullWidth(need: number | null, available: number, scrollWidth: number): number | null {
  if (need === null) return scrollWidth > available + 1 ? scrollWidth : null;
  return available >= need ? null : need;
}

interface Fit {
  epoch: string;
  need: number | null;
}

/** Whether the segmented control in the returned wrapper takes its short labels; a new theme epoch (Larger text included) or language measures afresh. */
function useCompactLabels(epoch: string): { ref: RefObject<HTMLDivElement | null>; compact: boolean } {
  const { useLayoutEffect, useRef, useState } = api().react;
  const ref = useRef<HTMLDivElement | null>(null);
  const [fit, setFit] = useState<Fit>({ epoch, need: null });
  const need = fit.epoch === epoch ? fit.need : null;

  useLayoutEffect(() => {
    const wrap = ref.current;
    const control = wrap?.firstElementChild ?? null;
    if (wrap === null || control === null) return;
    const next = nextFullWidth(need, wrap.clientWidth, control.scrollWidth);
    if (next !== need || fit.epoch !== epoch) setFit({ epoch, need: next });
  });

  return { ref, compact: need !== null };
}

// --- Controls ----------------------------------------------------------------------

function scopePicker(prefs: Prefs, compact: boolean, t: Translate): ReactElement {
  const { SegmentedControl } = api().ui;
  return h(SegmentedControl, {
    size: "sm",
    value: prefs.scope,
    options: scopeOptions(compact, t),
    onChange: (value: string): void => apply(value, SCOPE_ORDER, (scope) => setPref("scope", scope)),
  });
}

function modelSelect(prefs: Prefs, t: Translate): ReactElement {
  const { Select } = api().ui;
  return h(Select, {
    value: prefs.model,
    ariaLabel: t("Colour model"),
    title: MODELS[prefs.model].label,
    options: MODEL_ORDER.map((model) => ({ value: model, label: MODELS[model].label })),
    onChange: (value: string): void => apply(value, MODEL_ORDER, (model) => setPref("model", model)),
  });
}

function traceSelect(prefs: Prefs, t: Translate): ReactElement {
  const { Select } = api().ui;
  return h(Select, {
    value: prefs.trace,
    ariaLabel: t("Trace"),
    options: TRACE_ORDER.map((trace) => ({ value: trace, label: t(TRACE_LABELS[trace]) })),
    onChange: (value: string): void => apply(value, TRACE_ORDER, (trace) => setPref("trace", trace)),
  });
}

function scopeSelect(prefs: Prefs, t: Translate): ReactElement | null {
  if (prefs.scope === "vector") return modelSelect(prefs, t);
  if (prefs.scope === "wave") return traceSelect(prefs, t);
  return null;
}

function colourizeApplies(prefs: Prefs): boolean {
  return prefs.scope === "vector" || effectiveTrace(prefs) === "luma";
}

/**
 * The row stretches to the taller md Button. The Select's wrapper is a
 * one-cell grid so the inline-flex trigger stretches to that height too (in a
 * block wrapper it keeps its own height and sits low), while the minmax(0)
 * column still lets a long model name truncate in a narrow dock. Size md
 * carries the Select's type size.
 */
function selectorRow(prefs: Prefs, t: Translate): ReactElement | null {
  const { Button, Row } = api().ui;
  const selector = scopeSelect(prefs, t);
  const colourize = colourizeApplies(prefs)
    ? h(
        Button,
        {
          size: "md",
          active: prefs.colorize,
          title: t(COLORIZE_TITLE),
          onClick: (): void => setPref("colorize", !prefs.colorize),
        },
        t("Colourize"),
      )
    : null;
  if (selector === null && colourize === null) return null;
  return h(
    Row,
    { gap: GAP, align: "stretch" },
    selector === null ? null : h("div", { style: { flex: "1 1 auto", minWidth: 0, display: "grid", gridTemplateColumns: "minmax(0, 1fr)" } }, selector),
    colourize,
  );
}

/** Each control grows by its option count, so the row spans the panel and every segment is the same width. */
function scaleRow(prefs: Prefs, t: Translate): ReactElement {
  const { Row, SegmentedControl } = api().ui;
  return h(
    Row,
    { gap: GAP },
    h(
      "div",
      { style: { flex: `${SCALE_ORDER.length} 1 0`, minWidth: 0 } },
      h(SegmentedControl, {
        size: "sm",
        value: prefs.scale,
        options: SCALE_ORDER.map((scale) => ({ value: scale, label: t(SCALE_LABELS[scale]), title: t(SCALE_TITLES[scale]) })),
        onChange: (value: string): void => apply(value, SCALE_ORDER, (scale) => setPref("scale", scale)),
      }),
    ),
    h(
      "div",
      { style: { flex: `${ZOOM_ORDER.length} 1 0`, minWidth: 0 } },
      h(SegmentedControl, {
        size: "sm",
        value: String(prefs.zoom),
        options: ZOOM_ORDER.map((zoom) => ({ value: String(zoom), label: ZOOM_LABELS[zoom] })),
        onChange: applyZoom,
      }),
    ),
  );
}

function rangePicker(prefs: Prefs, compact: boolean, t: Translate): ReactElement {
  const { SegmentedControl } = api().ui;
  return h(SegmentedControl, {
    size: "sm",
    value: prefs.range,
    options: rangeOptions(compact, t),
    onChange: (value: string): void => apply(value, RANGE_ORDER, (range) => setPref("range", range)),
  });
}

export function ScopesPanel(): ReactElement {
  const { useEffect, useRef, useState } = api().react;
  const prefs = usePrefs();
  const t = api().i18n.useT();
  const language = api().i18n.useLanguage();
  const { Stack } = api().ui;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [, setWidth] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const scopeFit = useCompactLabels(`${epoch}|${language}`);
  const rangeFit = useCompactLabels(`${epoch}|${language}`);

  useEffect(() => {
    const releaseSampler = retainSampler();
    store().getState().retainPanel();
    return () => {
      releaseSampler();
      store().getState().releasePanel();
    };
  }, []);

  // A resize re-renders the body so the label fit is measured again.
  useEffect(() => {
    const root = rootRef.current;
    if (root === null) return;
    const observer = new ResizeObserver((entries) => setWidth(Math.round(entries[0].contentRect.width)));
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => watchTheme(api().stores.useThemeStore, () => setEpoch((current) => current + 1)), []);

  const vector = prefs.scope === "vector";

  return h(
    "div",
    { ref: rootRef },
    h(
      Stack,
      { gap: GAP, style: { padding: PADDING, userSelect: "text" } },
      h("div", { ref: scopeFit.ref }, scopePicker(prefs, scopeFit.compact, t)),
      h(ScopeView, { prefs }),
      selectorRow(prefs, t),
      vector ? scaleRow(prefs, t) : null,
      vector ? h("div", { ref: rangeFit.ref }, rangePicker(prefs, rangeFit.compact, t)) : null,
    ),
  );
}
