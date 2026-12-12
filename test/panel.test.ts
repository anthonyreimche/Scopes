import { describe, expect, it } from "vitest";
import { ScopesPanel, nextFullWidth, rangeOptions, scopeOptions } from "../src/Panel";
import type { Prefs } from "../src/prefs";
import { DEFAULT_PREFS } from "../src/prefs";
import { initRuntime } from "../src/runtime";
import type { SafelightAPI, StateCreator, StoreApi } from "../src/safelight";
import { initStore } from "../src/store";
import { englishI18n } from "./support/i18n-stub";

interface Node {
  type: unknown;
  props: Record<string, unknown>;
  children: unknown[];
}

function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && "type" in value && "props" in value;
}

function walk(node: unknown, visit: (node: Node, parent: Node | null) => void, parent: Node | null = null): void {
  if (Array.isArray(node)) {
    for (const child of node) walk(child, visit, parent);
    return;
  }
  if (!isNode(node)) return;
  visit(node, parent);
  for (const child of node.children) walk(child, visit, node);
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

function render(prefs: Partial<Prefs>): Node {
  const values = new Map<string, unknown>(Object.entries(prefs));
  initRuntime({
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
    settings: {
      get: <T>(key: string, fallback: T): T => (values.has(key) ? (values.get(key) as T) : fallback),
      set: () => {},
      onChange: () => () => {},
    },
    i18n: englishI18n,
    stores: { create: createStaticStore },
  } as unknown as SafelightAPI);
  initStore();
  const tree = ScopesPanel();
  if (!isNode(tree)) throw new Error("no tree");
  return tree;
}

function find(tree: Node, type: unknown): Array<{ node: Node; parent: Node | null }> {
  const found: Array<{ node: Node; parent: Node | null }> = [];
  walk(tree, (node, parent) => {
    if (node.type === type) found.push({ node, parent });
  });
  return found;
}

function colourize(tree: Node): { node: Node; parent: Node | null } | undefined {
  return find(tree, Button).find((entry) => entry.node.children.includes("Colourize"));
}

describe("ScopesPanel body", () => {
  it("insets its controls 12 px from the panel edge, as core's docked panels do", () => {
    const [stack] = find(render({}), Stack);
    expect(stack.node.props.style).toMatchObject({ padding: 12 });
  });

  it("matches Colourize to the Select's height and type size in the same row", () => {
    const tree = render({ scope: "vector" });
    const button = colourize(tree);
    expect(button).toBeDefined();
    expect(button?.node.props.size).toBe("md");
    expect(button?.parent?.type).toBe(Row);
    expect(button?.parent?.props.align).toBe("stretch");
  });

  // The kit Select is an inline-flex trigger: inside a block wrapper it keeps
  // its own height while the stretched row grows to the md Button's, so the
  // tops part, and under Larger text the label baselines too.
  it("stretches the Select itself to the row height, not just its wrapper", () => {
    for (const prefs of [{ scope: "vector" as const }, { scope: "wave" as const, trace: "luma" as const }]) {
      const [select] = find(render(prefs), Select);
      expect(select.parent?.type).toBe("div");
      expect(select.parent?.props.style).toMatchObject({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" });
    }
  });

  it("offers Colourize only where it changes the trace", () => {
    expect(colourize(render({ scope: "vector" }))).toBeDefined();
    expect(colourize(render({ scope: "wave", trace: "luma" }))).toBeDefined();
    expect(colourize(render({ scope: "wave", trace: "rgb" }))).toBeUndefined();
    expect(colourize(render({ scope: "parade" }))).toBeUndefined();
  });

  it("leaves no empty control row under a parade", () => {
    expect(find(render({ scope: "parade" }), Row)).toHaveLength(0);
  });

  it("spreads Lin/Log and the zoom across the full row, every segment the same width", () => {
    const tree = render({ scope: "vector" });
    const pickers = find(tree, SegmentedControl).filter((entry) => {
      const options = entry.node.props.options as Array<{ value: string }>;
      return options.some((option) => option.value === "log" || option.value === "4");
    });
    expect(pickers).toHaveLength(2);
    const grows = pickers.map((entry) => {
      expect(entry.parent?.type).toBe("div");
      const style = entry.parent?.props.style as { flex: string; minWidth: number };
      expect(style.minWidth).toBe(0);
      return Number(style.flex.split(" ")[0]);
    });
    expect(grows).toEqual([2, 3]);
  });

  it("names the colour model in the Select's tooltip, for when a narrow dock truncates it", () => {
    const [select] = find(render({ scope: "vector", model: "ycbcr" }), Select);
    expect(select.node.props.title).toBe("YCbCr (Rec. 709)");
  });
});

describe("compact labels", () => {
  it("shortens the scope and range labels and keeps the full names as tooltips", () => {
    expect(scopeOptions(false).map((option) => option.label)).toEqual(["Vectorscope", "Waveform", "Parade"]);
    expect(scopeOptions(true).map((option) => option.label)).toEqual(["Vector", "Wave", "Parade"]);
    expect(scopeOptions(true).map((option) => option.title)).toEqual(["Vectorscope", "Waveform", "Parade"]);

    expect(rangeOptions(false).map((option) => option.label)).toEqual(["All", "Shadows", "Mids", "Highlights"]);
    expect(rangeOptions(true).map((option) => option.label)).toEqual(["All", "Lows", "Mids", "Highs"]);
    for (const [i, name] of ["All", "Shadows", "Mids", "Highlights"].entries()) {
      expect(rangeOptions(true)[i].title).toContain(name);
    }
  });

  it("goes compact when the full labels overflow, and back once the row is wide enough for them", () => {
    expect(nextFullWidth(null, 165, 165)).toBeNull();
    expect(nextFullWidth(null, 165, 201)).toBe(201);
    expect(nextFullWidth(201, 180, 150)).toBe(201);
    expect(nextFullWidth(201, 201, 150)).toBeNull();
  });
});

describe("defaults", () => {
  it("render without a stored preference", () => {
    expect(() => render({ ...DEFAULT_PREFS })).not.toThrow();
  });
});
