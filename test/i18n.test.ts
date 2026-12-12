// Vectorscope in the interface's language (Safelight 3.2.11, #326). Its text is
// keyed by the English: the panel reads it through api.i18n, and what it
// registers (the panel's title, Preferences ▸ Vectorscope) Safelight
// translates under the same keys. Every locale file translates every key the
// extension shows. The colour models' names, the canvas readouts and the
// colour-bar letters are notation and stay as they are.

/// <reference types="vite/client" />

import { describe, expect, it } from "vitest";
import { activate } from "../src/index";
import { ScopesPanel, rangeOptions, scopeOptions } from "../src/Panel";
import type { Prefs } from "../src/prefs";
import { DEFAULT_PREFS } from "../src/prefs";
import type {
  PanelContribution,
  SafelightAPI,
  SettingsContribution,
  StateCreator,
  StoreApi,
} from "../src/safelight";
import { ScopeView } from "../src/ScopeView";

interface Manifest {
  name: string;
  minAppVersion: string;
  languages: { available: string[] };
}

const [manifest] = Object.values(import.meta.glob<Manifest>("../safelight.json", { eager: true, import: "default" }));
const LOCALE_FILES = import.meta.glob<Record<string, string>>("../locales/*.json", { eager: true, import: "default" });
const LOCALE_CODES = Object.keys(LOCALE_FILES).map((path) => path.replace(/^.*\/(.+)\.json$/, "$1"));
const locale = (code: string): Record<string, string> => LOCALE_FILES[`../locales/${code}.json`];
const placeholders = (text: string): string[] => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

interface Node {
  type: unknown;
  props: Record<string, unknown>;
  children: unknown[];
}

function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "type" in value && "props" in value;
}

function walk(node: unknown, visit: (node: Node) => void): void {
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit);
    return;
  }
  if (!isNode(node)) return;
  visit(node);
  for (const child of node.children) walk(child, visit);
}

function Button(): null {
  return null;
}
function Select(): null {
  return null;
}
function SegmentedControl(): null {
  return null;
}
function Row(): null {
  return null;
}
function Stack(): null {
  return null;
}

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

type Values = Readonly<Record<string, string | number>>;

interface Rig {
  api: SafelightAPI;
  panels: PanelContribution[];
  settings: SettingsContribution[];
  /** Every key the extension asked api.i18n for. */
  asked: Set<string>;
  values: Map<string, unknown>;
}

/** A host stand-in whose React builds a plain element tree and whose i18n looks keys up in `messages`. */
function fakeHost(language = "en", messages: Record<string, string> = {}): Rig {
  const panels: PanelContribution[] = [];
  const settings: SettingsContribution[] = [];
  const asked = new Set<string>();
  const values = new Map<string, unknown>();
  const t = (key: string, fill?: Values): string => {
    asked.add(key);
    const text = messages[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (whole, name: string) => (fill && name in fill ? String(fill[name]) : whole));
  };
  const api = {
    version: 1,
    extensionId: "vectorscope",
    react: {
      useRef: (initial: unknown) => ({ current: initial }),
      useState: (initial: unknown) => [typeof initial === "function" ? (initial as () => unknown)() : initial, () => {}],
      useEffect: () => {},
      useLayoutEffect: () => {},
      createElement: (type: unknown, props: Record<string, unknown> | null, ...children: unknown[]): Node => ({
        type,
        props: props ?? {},
        children,
      }),
    },
    ui: { Button, Select, SegmentedControl, Row, Stack, tokens: {} },
    registerPanel: (contribution: PanelContribution): void => {
      panels.push(contribution);
    },
    registerSlot: (): void => {},
    unregisterSlot: (): void => {},
    registerSettings: (contribution: SettingsContribution): void => {
      settings.push(contribution);
    },
    settings: {
      get: <T>(key: string, fallback: T): T => (values.has(key) ? (values.get(key) as T) : fallback),
      set: (key: string, value: unknown): void => {
        values.set(key, value);
      },
      onChange: () => () => {},
    },
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
    stores: { create: createStaticStore },
    develop: { useDevelopOverlay: () => ({ rect: null, nonce: 0 }) },
  } as unknown as SafelightAPI;
  return { api, panels, settings, asked, values };
}

function renderPanel(rig: Rig, prefs: Partial<Prefs>): Node {
  rig.values.clear();
  for (const [key, value] of Object.entries(prefs)) rig.values.set(key, value);
  const tree = ScopesPanel();
  if (!isNode(tree)) throw new Error("no tree");
  return tree;
}

/** The props of every element of `type` in the tree. */
function propsOf(tree: Node, type: unknown): Record<string, unknown>[] {
  const found: Record<string, unknown>[] = [];
  walk(tree, (node) => {
    if (node.type === type) found.push(node.props);
  });
  return found;
}

function canvasOf(scope: Prefs["scope"]): Record<string, unknown> {
  const tree = ScopeView({ prefs: { ...DEFAULT_PREFS, scope } });
  if (!isNode(tree)) throw new Error("no tree");
  const [canvas] = propsOf(tree, "canvas");
  return canvas;
}

const STATES: Partial<Prefs>[] = [
  { scope: "vector" },
  { scope: "wave", trace: "luma" },
  { scope: "wave", trace: "rgb" },
  { scope: "parade" },
];

/** Every key Vectorscope shows: what it registers, and what its panel asks for in every state it has. */
function shownKeys(): Set<string> {
  const rig = fakeHost();
  activate(rig.api);
  const keys = new Set<string>([manifest.name]);
  for (const panel of rig.panels) keys.add(panel.title);
  for (const section of rig.settings) {
    if (section.title) keys.add(section.title);
    for (const field of section.fields) {
      keys.add(field.label);
      if (field.hint) keys.add(field.hint);
      if (field.type === "select") for (const option of field.options) keys.add(option.label);
    }
  }
  for (const prefs of STATES) {
    renderPanel(rig, prefs);
    if (prefs.scope !== undefined) canvasOf(prefs.scope);
  }
  for (const compact of [false, true]) {
    scopeOptions(compact, rig.api.i18n.t);
    rangeOptions(compact, rig.api.i18n.t);
  }
  for (const key of rig.asked) keys.add(key);
  return keys;
}

describe("Vectorscope in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    expect([...manifest.languages.available].sort()).toEqual([...LOCALE_CODES].sort());
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels the panel's controls in the language in use", () => {
    const fr = locale("fr");
    const rig = fakeHost("fr", fr);
    activate(rig.api);
    const tree = renderPanel(rig, { scope: "vector" });

    const scopeLabels = propsOf(tree, SegmentedControl).flatMap((props) =>
      (props.options as Array<{ label: string }>).map((option) => option.label),
    );
    expect(scopeLabels).toContain(fr.Waveform);
    expect(scopeLabels).toContain(fr.Highlights);
    expect(scopeLabels).not.toContain("Waveform");

    const buttons: Node[] = [];
    walk(tree, (node) => {
      if (node.type === Button) buttons.push(node);
    });
    expect(buttons[0].children).toEqual([fr.Colourize]);
    expect(buttons[0].props.title).toBe(fr["Colour the trace by hue"]);
    expect(propsOf(tree, Select)[0].ariaLabel).toBe(fr["Colour model"]);
  });

  it("names a compact range in one translated message, the full name filled in", () => {
    const de = locale("de");
    const rig = fakeHost("de", de);
    activate(rig.api);
    const shadows = rangeOptions(true, rig.api.i18n.t)[1];
    expect(shadows.label).toBe(de.Lows);
    expect(shadows.title).toBe(
      de["{range}. Isolate a tonal range, as the Colour Grading wheels split it"].replace("{range}", de.Shadows),
    );
  });

  it("describes the scope canvas in the language in use, keeping the colour model's name", () => {
    const zh = locale("zh-Hant");
    const rig = fakeHost("zh-Hant", zh);
    activate(rig.api);
    expect(canvasOf("parade")["aria-label"]).toBe(zh["RGB parade of the open photo"]);
    expect(canvasOf("vector").title).toBe(zh["Hover the image to place its pixel on the scope"]);
    const tree = renderPanel(rig, { scope: "vector", model: "ycbcr" });
    expect(propsOf(tree, Select)[0].title).toBe("YCbCr (Rec. 709)");
  });
});
