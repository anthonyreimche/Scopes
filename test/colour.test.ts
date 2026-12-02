// TDD reference: D:\Repositories\Safelight Project\Vectorscope\.superpowers\sdd\2026-09-19-vectorscope\task-2-brief.md
//
// Note on the oklab readout case: the brief's prose (line 36) prints "h 29°"
// but its authoritative failing-tests line (line 38) prints "h 31°" for the
// same (0.22, 0.13, 0.8) input. Math.atan2(0.13, 0.22) is ~30.58deg, which
// rounds to 31 — confirmed against line 38 and independent computation.

import { describe, expect, it } from "vitest";
import {
  D65_UV,
  DECODE,
  MODEL_ORDER,
  MODELS,
  RANGE_ORDER,
  WHITE_XYZ,
  angleDeg,
  inRange,
  linearToOklab,
  linearToXyz,
  luma8,
  srgbToLinear,
  xyzToLab,
} from "../src/colour";

function close(a: number, b: number, tol: number): void {
  expect(Math.abs(a - b)).toBeLessThanOrEqual(tol);
}

describe("srgbToLinear / DECODE", () => {
  it("has exact endpoints", () => {
    expect(DECODE[0]).toBe(0);
    expect(DECODE[255]).toBe(1);
  });

  it("matches the published midpoint value", () => {
    close(DECODE[128], 0.21586, 1e-4);
  });

  it("is exactly the float32-rounded output of srgbToLinear", () => {
    expect(DECODE[128]).toBe(Math.fround(srgbToLinear(128 / 255)));
  });
});

describe("SRGB_TO_XYZ derivatives", () => {
  it("WHITE_XYZ is the D65 reference white", () => {
    close(WHITE_XYZ[0], 0.95047, 1e-5);
    close(WHITE_XYZ[1], 1.0, 1e-5);
    close(WHITE_XYZ[2], 1.08883, 1e-5);
  });

  it("D65_UV is the D65 white point in CIE 1976 u'v'", () => {
    close(D65_UV[0], 0.19783, 5e-4);
    close(D65_UV[1], 0.46832, 5e-4);
  });
});

describe("MODELS.ycbcr.project — the six 100% bars", () => {
  const bars: Array<{ name: string; rgb: [number, number, number]; expected: [number, number] }> = [
    { name: "R", rgb: [255, 0, 0], expected: [-0.1146, 0.5] },
    { name: "G", rgb: [0, 255, 0], expected: [-0.3854, -0.4541] },
    { name: "B", rgb: [0, 0, 255], expected: [0.5, -0.0458] },
    { name: "Yl", rgb: [255, 255, 0], expected: [-0.5, 0.0458] },
    { name: "Cy", rgb: [0, 255, 255], expected: [0.1146, -0.5] },
    { name: "Mg", rgb: [255, 0, 255], expected: [0.3854, 0.4541] },
  ];

  it.each(bars)("$name projects to the documented (Cb, Cr)", ({ rgb, expected }) => {
    const [cb, cr] = MODELS.ycbcr.project(...rgb);
    close(cb, expected[0], 1e-3);
    close(cr, expected[1], 1e-3);
  });
});

describe("xyzToLab", () => {
  it("matches the reference Lab of sRGB blue", () => {
    const [x, y, z] = linearToXyz(0, 0, 1);
    const [l, a, b] = xyzToLab(x, y, z);
    close(l, 32.3, 0.5);
    close(a, 79.19, 0.5);
    close(b, -107.86, 0.5);
  });
});

describe("linearToOklab", () => {
  it("maps white to (1, 0, 0)", () => {
    const [l, a, b] = linearToOklab(1, 1, 1);
    close(l, 1, 1e-3);
    expect(Math.abs(a)).toBeLessThan(1e-3);
    expect(Math.abs(b)).toBeLessThan(1e-3);
  });

  it("matches the reference Oklab of sRGB red", () => {
    const [l, a, b] = linearToOklab(1, 0, 0);
    close(l, 0.628, 2e-3);
    close(a, 0.225, 2e-3);
    close(b, 0.126, 2e-3);
  });
});

describe("MODEL_ORDER", () => {
  it("lists the four models in the documented order", () => {
    expect(MODEL_ORDER).toEqual(["ycbcr", "uv", "lab", "oklab"]);
  });
});

describe("every model — neutral projects to the origin", () => {
  it.each(MODEL_ORDER)("%s: black is exactly the origin", (id) => {
    const [x, y] = MODELS[id].project(0, 0, 0);
    expect(x).toBe(0);
    expect(y).toBe(0);
  });

  it.each(MODEL_ORDER)("%s: white is within 1e-6 of the origin", (id) => {
    const [x, y] = MODELS[id].project(255, 255, 255);
    close(Math.hypot(x, y), 0, 1e-6);
  });
});

describe("luma8", () => {
  it("reads encoded Rec. 709 luma", () => {
    expect(luma8(255, 255, 255)).toBe(1);
    expect(luma8(0, 0, 0)).toBe(0);
    close(luma8(255, 0, 0), 0.2126, 1e-9);
  });
});

describe("RANGE_ORDER", () => {
  it("lists all and the three tonal bands", () => {
    expect(RANGE_ORDER).toEqual(["all", "shadows", "mids", "highlights"]);
  });
});

describe("inRange", () => {
  it("splits shadows/mids/highlights at 1/3 and 2/3, mids-inclusive of both edges", () => {
    expect(inRange(0.33, "shadows")).toBe(true);
    expect(inRange(1 / 3, "mids")).toBe(true);
    expect(inRange(0.66, "mids")).toBe(true);
    expect(inRange(2 / 3, "highlights")).toBe(true);
  });

  it("'all' always matches", () => {
    for (const luma of [0, 0.1, 1 / 3, 0.5, 2 / 3, 1]) {
      expect(inRange(luma, "all")).toBe(true);
    }
  });
});

describe("readout formatting", () => {
  it("ycbcr: Cb/Cr, angle and percent", () => {
    expect(MODELS.ycbcr.readout(-0.1146, 0.5, 0.86)).toBe("Cb \u22120.11  Cr 0.50 \u00b7 103\u00b0  86 %");
  });

  it("uv: u'/v' with the D65 white point added back", () => {
    const x = 0.451 - D65_UV[0];
    const y = 0.523 - D65_UV[1];
    expect(MODELS.uv.readout(x, y, 0.83)).toBe("u\u2032 0.451  v\u2032 0.523 \u00b7 12\u00b0  83 %");
  });

  it("lab: integer a/b/C/h", () => {
    expect(MODELS.lab.readout(60, 40, 0.54)).toBe("a 60  b 40 \u00b7 C 72  h 34\u00b0");
  });

  it("oklab: two-decimal a/b/C, integer h", () => {
    expect(MODELS.oklab.readout(0.22, 0.13, 0.8)).toBe("a 0.22  b 0.13 \u00b7 C 0.26  h 31\u00b0");
  });
});

describe("angleDeg", () => {
  it("is counter-clockwise from +x in [0, 360)", () => {
    expect(angleDeg(0, 1)).toBe(90);
    expect(angleDeg(0, -1)).toBe(270);
  });
});

describe("readout formatting — no negative zero", () => {
  it("prints a near-neutral value that rounds to zero without a sign", () => {
    expect(MODELS.ycbcr.readout(0.004, -0.004, 0.01)).toBe("Cb 0.00  Cr 0.00 \u00b7 315\u00b0  1 %");
    expect(MODELS.oklab.readout(-0.001, -0.002, 0)).toBe("a 0.00  b 0.00 \u00b7 C 0.00  h \u2014");
  });

  it("keeps the minus sign on a value that does not round to zero", () => {
    expect(MODELS.ycbcr.readout(-0.006, 0, 0)).toContain("Cb \u22120.01");
  });
});

// A grey pixel's angle is the direction of its rounding noise: it changed from
// pixel to pixel across a grey sky ("Cb 0.00  Cr 0.00 · 333°  0 %").
describe("readout formatting — no hue for a neutral", () => {
  it("prints a dash for the angle when the printed values put the pixel on neutral", () => {
    expect(MODELS.ycbcr.readout(0.002, -0.003, 0)).toBe("Cb 0.00  Cr 0.00 \u00b7 \u2014  0 %");
    expect(MODELS.uv.readout(0.0003, -0.0004, 0)).toBe(
      `u\u2032 ${D65_UV[0].toFixed(3)}  v\u2032 ${D65_UV[1].toFixed(3)} \u00b7 \u2014  0 %`,
    );
    expect(MODELS.lab.readout(0.2, -0.3, 0)).toBe("a 0  b 0 \u00b7 C 0  h \u2014");
    expect(MODELS.oklab.readout(0.004, 0.001, 0)).toBe("a 0.00  b 0.00 \u00b7 C 0.00  h \u2014");
  });

  // A grey chart patch read "u′ 0.197  v′ 0.468 · 192°  0 %" in CIE u′v′, and
  // "Cb 0.00  Cr 0.00 · —  1 %" in YCbCr put a dash beside a real distance.
  // The printed distance from neutral decides: the percent where one is
  // printed, as the chroma does in CIELAB and Oklab.
  it("prints a dash exactly when the printed distance from neutral reads zero", () => {
    const greyU = 0.197 - D65_UV[0];
    const greyV = 0.468 - D65_UV[1];
    expect(MODELS.uv.readout(greyU, greyV, 0.004)).toBe("u\u2032 0.197  v\u2032 0.468 \u00b7 \u2014  0 %");
    expect(MODELS.uv.readout(greyU, greyV, 0.006)).toBe(
      `u\u2032 0.197  v\u2032 0.468 \u00b7 ${Math.round(angleDeg(greyU, greyV))}\u00b0  1 %`,
    );
    expect(MODELS.ycbcr.readout(0.003, 0.003, 0.004)).toBe("Cb 0.00  Cr 0.00 \u00b7 \u2014  0 %");
    expect(MODELS.ycbcr.readout(0.003, 0.003, 0.006)).toBe("Cb 0.00  Cr 0.00 \u00b7 45\u00b0  1 %");
  });

  it("keeps the angle once the printed values move off neutral", () => {
    expect(MODELS.ycbcr.readout(-0.006, 0, 0.01)).toBe("Cb \u22120.01  Cr 0.00 \u00b7 180\u00b0  1 %");
    expect(MODELS.uv.readout(0, 0.0006, 0.01)).toContain("\u00b7 90\u00b0  1 %");
    expect(MODELS.lab.readout(0, -0.6, 0)).toBe("a 0  b \u22121 \u00b7 C 1  h 270\u00b0");
    expect(MODELS.oklab.readout(0.006, 0, 0)).toBe("a 0.01  b 0.00 \u00b7 C 0.01  h 0\u00b0");
    expect(MODELS.lab.readout(0.3, -0.4, 0)).toBe("a 0  b 0 \u00b7 C 1  h 307\u00b0");
  });
});

describe("projectEncoded", () => {
  const BYTES: Array<[number, number, number]> = [
    [255, 0, 0],
    [12, 200, 90],
    [128, 128, 128],
    [3, 7, 250],
  ];

  it.each(MODEL_ORDER)("%s: agrees with project() on 8-bit values", (id) => {
    const model = MODELS[id];
    for (const [r, g, b] of BYTES) {
      const [bx, by] = model.project(r, g, b);
      const [fx, fy] = model.projectEncoded(r / 255, g / 255, b / 255);
      close(fx, bx, 1e-4 * Math.max(1, Math.abs(bx)));
      close(fy, by, 1e-4 * Math.max(1, Math.abs(by)));
    }
  });

  it.each(MODEL_ORDER)("%s: resolves values between 8-bit codes", (id) => {
    const model = MODELS[id];
    const [ax] = model.projectEncoded(0.5, 0.3, 0.2);
    const [bx] = model.projectEncoded(0.5 + 0.3 / 255, 0.3, 0.2);
    expect(bx).not.toBe(ax);
  });

  it.each(MODEL_ORDER)("%s: keeps over-range values finite", (id) => {
    const [x, y] = MODELS[id].projectEncoded(1.4, -0.05, 0.2);
    expect(Number.isFinite(x)).toBe(true);
    expect(Number.isFinite(y)).toBe(true);
  });
});
