//#region src/colour.ts
function e(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
var t = /* @__PURE__ */ new Float32Array(256);
for (let n = 0; n < 256; n++) t[n] = e(n / 255);
var n = [
	.4124564,
	.3575761,
	.1804375,
	.2126729,
	.7151522,
	.072175,
	.0193339,
	.119192,
	.9503041
];
function r(e, t, r) {
	let i = n;
	return [
		i[0] * e + i[1] * t + i[2] * r,
		i[3] * e + i[4] * t + i[5] * r,
		i[6] * e + i[7] * t + i[8] * r
	];
}
var i = r(1, 1, 1);
function a() {
	let [e, t, n] = i, r = e + 15 * t + 3 * n;
	return [4 * e / r, 9 * t / r];
}
var o = a();
function s(e, t, n) {
	return .2126 * e + .7152 * t + .0722 * n;
}
function c(e, t, n) {
	return s(e / 255, t / 255, n / 255);
}
var l = [
	"all",
	"shadows",
	"mids",
	"highlights"
], u = 1 / 3, d = 2 / 3;
function f(e, t) {
	return t === "all" ? !0 : t === "shadows" ? e < u : t === "mids" ? e >= u && e < d : e >= d;
}
var p = 216 / 24389, m = 841 / 108, h = 4 / 29;
function g(e) {
	return e > p ? Math.cbrt(e) : e * m + h;
}
function _(e, t, n) {
	let [r, a, o] = i, s = g(e / r), c = g(t / a), l = g(n / o);
	return [
		116 * c - 16,
		500 * (s - c),
		200 * (c - l)
	];
}
function v(e, t, n) {
	let r = .4122214708 * e + .5363325363 * t + .0514459929 * n, i = .2119034982 * e + .6806995451 * t + .1073969566 * n, a = .0883024619 * e + .2817188376 * t + .6299787005 * n, o = Math.cbrt(r), s = Math.cbrt(i), c = Math.cbrt(a);
	return [
		.2104542553 * o + .793617785 * s - .0040720468 * c,
		1.9779984951 * o - 2.428592205 * s + .4505937099 * c,
		.0259040371 * o + .7827717662 * s - .808675766 * c
	];
}
var y = 360;
function b(e, t) {
	let n = Math.atan2(t, e) * 180 / Math.PI;
	return n < 0 ? n + y : n;
}
var x = "−";
function ee(e) {
	return e.startsWith("-") ? Number(e) === 0 ? e.slice(1) : x + e.slice(1) : e;
}
function S(e, t) {
	return ee(e.toFixed(t));
}
function C(e) {
	return ee(String(Math.round(e)));
}
var te = "—";
function w(e, t, n) {
	return n ? te : `${Math.round(b(e, t)) % y}°`;
}
function T(e) {
	return Number(e) === 0;
}
function ne(e) {
	return C(100 * e);
}
var re = 1.8556, ie = 1.5748;
function ae(e, t, n) {
	let r = s(e, t, n);
	return [(n - r) / re, (e - r) / ie];
}
function oe(e, t, n) {
	return ae(e / 255, t / 255, n / 255);
}
function se(e, t, n) {
	let r = ne(n);
	return `Cb ${S(e, 2)}  Cr ${S(t, 2)} · ${w(e, t, T(r))}  ${r} %`;
}
function ce(e, t, n) {
	let [i, a, s] = r(e, t, n), c = i + 15 * a + 3 * s;
	return c <= 0 ? [0, 0] : [4 * i / c - o[0], 9 * a / c - o[1]];
}
function le(e, n, r) {
	return ce(t[e], t[n], t[r]);
}
function ue(t, n, r) {
	return ce(e(t), e(n), e(r));
}
function de(e, t, n) {
	let r = e + o[0], i = t + o[1], a = ne(n);
	return `u′ ${S(r, 3)}  v′ ${S(i, 3)} · ${w(e, t, T(a))}  ${a} %`;
}
function fe(e, t, n) {
	let [i, a, o] = r(e, t, n), [, s, c] = _(i, a, o);
	return [s, c];
}
function pe(e, n, r) {
	return fe(t[e], t[n], t[r]);
}
function me(t, n, r) {
	return fe(e(t), e(n), e(r));
}
function he(e, t, n) {
	let r = C(Math.hypot(e, t));
	return `a ${C(e)}  b ${C(t)} · C ${r}  h ${w(e, t, T(r))}`;
}
function ge(e, n, r) {
	let [, i, a] = v(t[e], t[n], t[r]);
	return [i, a];
}
function _e(t, n, r) {
	let [, i, a] = v(e(t), e(n), e(r));
	return [i, a];
}
function ve(e, t, n) {
	let r = S(Math.hypot(e, t), 2);
	return `a ${S(e, 2)}  b ${S(t, 2)} · C ${r}  h ${w(e, t, T(r))}`;
}
var E = {
	ycbcr: {
		id: "ycbcr",
		label: "YCbCr (Rec. 709)",
		axes: ["Cb", "Cr"],
		project: oe,
		projectEncoded: ae,
		readout: se
	},
	uv: {
		id: "uv",
		label: "CIE u′v′",
		axes: ["u′", "v′"],
		project: le,
		projectEncoded: ue,
		readout: de
	},
	lab: {
		id: "lab",
		label: "CIELAB",
		axes: ["a", "b"],
		project: pe,
		projectEncoded: me,
		readout: he
	},
	oklab: {
		id: "oklab",
		label: "Oklab",
		axes: ["a", "b"],
		project: ge,
		projectEncoded: _e,
		readout: ve
	}
}, ye = [
	"ycbcr",
	"uv",
	"lab",
	"oklab"
], be = 255, xe = 256, D = [
	{
		label: "R",
		rgb: [
			1,
			0,
			0
		]
	},
	{
		label: "Yl",
		rgb: [
			1,
			1,
			0
		]
	},
	{
		label: "G",
		rgb: [
			0,
			1,
			0
		]
	},
	{
		label: "Cy",
		rgb: [
			0,
			1,
			1
		]
	},
	{
		label: "B",
		rgb: [
			0,
			0,
			1
		]
	},
	{
		label: "Mg",
		rgb: [
			1,
			0,
			1
		]
	}
];
function Se(e, t, n) {
	return Math.round(be * (e + (t - e) * n));
}
function Ce(e, t) {
	let n = D[e].rgb, r = D[(e + 1) % D.length].rgb;
	return [
		Se(n[0], r[0], t),
		Se(n[1], r[1], t),
		Se(n[2], r[2], t)
	];
}
function we(e) {
	let t = 0;
	for (let n = 0; n < D.length; n++) for (let r = 0; r < xe; r++) {
		let [i, a, o] = Ce(n, r / xe), [s, c] = e.project(i, a, o), l = Math.hypot(s, c);
		l > t && (t = l);
	}
	return t;
}
function Te(e) {
	let t = D.length * 24, n = new Float32Array(t * 2), r = new Uint8ClampedArray(t * 3), i = 0;
	for (let t = 0; t < D.length; t++) for (let a = 0; a < 24; a++) {
		let [o, s, c] = Ce(t, a / 24), [l, u] = e.project(o, s, c);
		n[i * 2] = l, n[i * 2 + 1] = u, r[i * 3] = o, r[i * 3 + 1] = s, r[i * 3 + 2] = c, i++;
	}
	return {
		points: n,
		colours: r,
		unit: we(e)
	};
}
var Ee = /* @__PURE__ */ new Map();
function De(e) {
	let t = Ee.get(e.id);
	if (t) return t;
	let n = Te(e);
	return Ee.set(e.id, n), n;
}
var Oe = 360, ke = 180, Ae = 360;
function je(e, t) {
	let n = Math.abs(e - t) % Ae;
	return n > ke ? Ae - n : n;
}
function Me(e) {
	let t = e.points.length / 2, n = new Float32Array(t);
	for (let r = 0; r < t; r++) n[r] = b(e.points[r * 2], e.points[r * 2 + 1]);
	let r = new Uint8ClampedArray(Oe * 3);
	for (let i = 0; i < Oe; i++) {
		let a = 0, o = Infinity;
		for (let e = 0; e < t; e++) {
			let t = je(n[e], i);
			t < o && (o = t, a = e);
		}
		r[i * 3] = e.colours[a * 3], r[i * 3 + 1] = e.colours[a * 3 + 1], r[i * 3 + 2] = e.colours[a * 3 + 2];
	}
	return r;
}
var Ne = 15, Pe = Math.log(16);
function Fe(e, t) {
	return t === "linear" ? e : Math.log1p(Ne * e) / Pe;
}
function Ie(e, t) {
	return t === "linear" ? e : (Math.exp(e * Pe) - 1) / Ne;
}
function Le(e, t, n, r) {
	let i = r / n;
	return [e * i, t * i];
}
function O(e, t, n) {
	let r = Math.hypot(e, t);
	if (r === 0) return [0, 0];
	let i = Fe(r / n.unit, n.scale) * n.zoom;
	return i > 1 ? null : Le(e, t, r, i);
}
function Re(e, t, n) {
	let r = Math.hypot(e, t);
	return r === 0 ? [0, 0] : Le(e, t, r, Ie(r / n.zoom, n.scale) * n.unit);
}
var ze = be, Be = Math.round(.75 * be), Ve = [1, .75];
function He(e) {
	let t = [];
	for (let n of D) for (let r of Ve) {
		let i = r === 1 ? ze : Be, [a, o] = e.project(n.rgb[0] * i, n.rgb[1] * i, n.rgb[2] * i);
		t.push({
			label: n.label,
			level: r,
			x: a,
			y: o
		});
	}
	return t;
}
var Ue = [
	194,
	150,
	130
], We = [
	115,
	82,
	68
];
function Ge(e) {
	let [t, n] = e.project(Ue[0], Ue[1], Ue[2]), [r, i] = e.project(We[0], We[1], We[2]), a = Math.hypot(t, n), o = Math.hypot(r, i), s = t / a + r / o, c = n / a + i / o, l = Math.hypot(s, c);
	return [s / l, c / l];
}
var Ke = [
	.25,
	.5,
	.75
], qe = 4e3, Je = 2222, Ye = 4e3;
function Xe(e) {
	let t = 1 / e, n = t * t, r = n * t;
	return e <= qe ? -266123900 * r - 234358.9 * n + 877.6956 * t + .17991 : -3025846900 * r + 2107037.9 * n + 222.6347 * t + .24039;
}
function Ze(e, t) {
	let n = t * t, r = n * t;
	return e <= Je ? -1.1063814 * r - 1.3481102 * n + 2.18555832 * t - .20219683 : e <= Ye ? -.9549476 * r - 1.37418593 * n + 2.09137015 * t - .16748867 : 3.081758 * r - 5.8733867 * n + 3.75112997 * t - .37001483;
}
function Qe(e) {
	let t = Xe(e);
	return [t, Ze(e, t)];
}
function $e(e, t) {
	let n = -2 * e + 12 * t + 3;
	return [4 * e / n - o[0], 9 * t / n - o[1]];
}
var et = 500, tt = 61, nt = 450 / 60, rt = [
	2500,
	3200,
	4e3,
	5500,
	6500,
	1e4
];
function it() {
	let e = [];
	for (let t = 0; t < tt; t++) {
		let [n, r] = Qe(1e6 / (et - t * nt));
		e.push($e(n, r));
	}
	return {
		points: e,
		ticks: rt.map((e) => {
			let [t, n] = Qe(e), [r, i] = $e(t, n);
			return {
				kelvin: e,
				x: r,
				y: i
			};
		})
	};
}
//#endregion
//#region src/hover.ts
var at = 255, ot = 100, st = "−";
function ct(e, t, n, r, i) {
	if (i === null || n.width <= 0 || n.height <= 0 || i.w <= 0 || i.h <= 0) return null;
	let a = r / n.width, o = (e - n.left) * a, s = (t - n.top) * a, c = (o - i.x) / i.w, l = (s - i.y) / i.h;
	return c < 0 || c > 1 || l < 0 || l > 1 ? null : {
		x: c,
		y: l
	};
}
function lt(e, t) {
	let { data: n, floats: r, width: i, height: a } = e, o = Math.max(0, Math.min(i - 1, Math.floor(t.x * i))), s = (Math.max(0, Math.min(a - 1, Math.floor(t.y * a))) * i + o) * 4;
	return r === void 0 ? [
		n[s] / at,
		n[s + 1] / at,
		n[s + 2] / at
	] : [
		r[s],
		r[s + 1],
		r[s + 2]
	];
}
function ut(e, t, n) {
	let [r, i] = e.projectEncoded(...t), a = Math.hypot(r, i) / n;
	return {
		x: r,
		y: i,
		text: e.readout(r, i, a)
	};
}
function dt(e, t, n, r) {
	let [i, a] = Re(t, n, r), o = Math.hypot(i, a) / r.unit;
	return e.readout(i, a, o);
}
function ft(e) {
	let t = Math.round(ot * e);
	return t < 0 ? st + String(-t) : String(Math.abs(t));
}
function pt(e, t) {
	let [n, r, i] = t;
	return e === "luma" ? `Y ${ft(s(n, r, i))} %` : `R ${ft(n)}  G ${ft(r)}  B ${ft(i)} %`;
}
//#endregion
//#region src/runtime.ts
var mt = null;
function ht(e) {
	mt = e;
}
function k() {
	if (mt === null) throw Error("[vectorscope] api() called before activate()");
	return mt;
}
function A(e, t, ...n) {
	return k().react.createElement(e, t, ...n);
}
//#endregion
//#region src/store.ts
var gt = null;
function _t() {
	gt = k().stores.create((e, t) => ({
		sample: null,
		hoverUv: null,
		panels: 0,
		setSample(t) {
			e({ sample: t });
		},
		setHoverUv(t) {
			e({ hoverUv: t });
		},
		retainPanel() {
			e({ panels: t().panels + 1 });
		},
		releasePanel() {
			e({ panels: Math.max(0, t().panels - 1) });
		}
	}));
}
function j() {
	if (gt === null) throw Error("[vectorscope] store() called before activate()");
	return gt;
}
//#endregion
//#region src/HoverOverlay.ts
var M = 0;
function vt() {
	let { useEffect: e, useRef: t } = k().react, n = t(null), r = k().develop.useDevelopOverlay(), i = j()((e) => e.panels);
	return e(() => {
		let e = n.current, t = r.rect;
		if (e === null || t === null || i === 0) return;
		let a = M, o = null, s = () => {
			j().getState().setHoverUv(null);
		}, c = () => {
			a = M;
			let n = o;
			if (o = null, n === null) return;
			let r = e.getBoundingClientRect();
			j().getState().setHoverUv(ct(n.clientX, n.clientY, r, e.clientWidth, t));
		}, l = (e) => {
			o = e, a === M && (a = requestAnimationFrame(c));
		};
		window.addEventListener("pointermove", l);
		let u = document.documentElement;
		return u.addEventListener("pointerleave", s), window.addEventListener("blur", s), () => {
			window.removeEventListener("pointermove", l), u.removeEventListener("pointerleave", s), window.removeEventListener("blur", s), a !== M && cancelAnimationFrame(a), s();
		};
	}, [
		r.rect,
		r.nonce,
		i
	]), A("div", {
		ref: n,
		style: {
			position: "absolute",
			inset: 0,
			pointerEvents: "none"
		}
	});
}
//#endregion
//#region src/prefs.ts
var yt = {
	low: 192,
	medium: 320,
	high: 512
}, bt = [
	"vector",
	"wave",
	"parade"
], xt = ["luma", "rgb"], N = ["linear", "log"], P = [
	1,
	2,
	4
], St = [
	"low",
	"medium",
	"high"
], F = {
	scope: "vector",
	model: "ycbcr",
	trace: "luma",
	scale: "linear",
	zoom: 1,
	range: "all",
	colorize: !0,
	sampleSize: "medium",
	intensity: 1,
	showRing: !0,
	showTargets: !0,
	showSkin: !0,
	showGamut: !0,
	showGrid: !0,
	showLocus: !0,
	showLevels: !0
}, Ct = [
	"scope",
	"model",
	"trace",
	"scale",
	"zoom",
	"range",
	"colorize",
	"sampleSize",
	"intensity",
	"showRing",
	"showTargets",
	"showSkin",
	"showGamut",
	"showGrid",
	"showLocus",
	"showLevels"
], wt = .25, Tt = 4;
function Et(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function I(e, t, n) {
	return t.includes(e) ? e : n;
}
function Dt(e, t) {
	return typeof e == "boolean" ? e : t;
}
function Ot(e, t) {
	return typeof e != "number" || !Number.isFinite(e) ? t : Et(e, wt, Tt);
}
function kt(e, t) {
	switch (e) {
		case "scope": return I(t, bt, F.scope);
		case "model": return I(t, ye, F.model);
		case "trace": return I(t, xt, F.trace);
		case "scale": return I(t, N, F.scale);
		case "zoom": return I(t, P, F.zoom);
		case "range": return I(t, l, F.range);
		case "sampleSize": return I(t, St, F.sampleSize);
		case "intensity": return Ot(t, F.intensity);
		default: return Dt(t, F[e]);
	}
}
function At(e, t, n) {
	e[t] = n;
}
function jt(e) {
	let t = { ...F };
	for (let n of Ct) At(t, n, kt(n, e(n, F[n])));
	return t;
}
var Mt = [
	{
		key: "sampleSize",
		label: "Sample resolution",
		hint: "Long edge of the frame sampled after each render.",
		type: "select",
		default: F.sampleSize,
		options: [
			{
				value: "low",
				label: "Low (192 px)"
			},
			{
				value: "medium",
				label: "Medium (320 px)"
			},
			{
				value: "high",
				label: "High (512 px)"
			}
		]
	},
	{
		key: "intensity",
		label: "Trace intensity",
		hint: "Brightness of the trace.",
		type: "number",
		default: F.intensity,
		min: wt,
		max: Tt,
		step: .25
	},
	{
		key: "showRing",
		label: "Hue ring",
		hint: "The hue circle at the rim, coloured from the gamut outline.",
		type: "boolean",
		default: F.showRing
	},
	{
		key: "showTargets",
		label: "Colour-bar targets",
		hint: "75 % and 100 % boxes for R, Mg, B, Cy, G, Yl.",
		type: "boolean",
		default: F.showTargets
	},
	{
		key: "showSkin",
		label: "Skin-tone line",
		hint: "The mean direction of the ColorChecker skin patches.",
		type: "boolean",
		default: F.showSkin
	},
	{
		key: "showGamut",
		label: "Gamut outline",
		hint: "The reach of sRGB in the current model.",
		type: "boolean",
		default: F.showGamut
	},
	{
		key: "showGrid",
		label: "Grid",
		hint: "Axes and rings at 25, 50 and 75 % of the gamut reach.",
		type: "boolean",
		default: F.showGrid
	},
	{
		key: "showLocus",
		label: "Planckian locus",
		hint: "Blackbody colours from 2000 to 20000 K, in CIE u′v′ only.",
		type: "boolean",
		default: F.showLocus
	},
	{
		key: "showLevels",
		label: "Level lines",
		hint: "0 to 100 % lines behind the luma and RGB traces.",
		type: "boolean",
		default: F.showLevels
	}
];
function L() {
	return jt(k().settings.get);
}
function R(e, t) {
	k().settings.set(e, t);
}
function Nt() {
	for (let e of Ct) R(e, F[e]);
}
function z(e) {
	return e.scope === "parade" ? "rgb" : e.trace;
}
function Pt() {
	let { useState: e, useEffect: t } = k().react, [n, r] = e(L);
	return t(() => k().settings.onChange(() => r(L())), []), n;
}
var B = null;
function Ft(e, t) {
	if (e.width < 2 || e.height < 2) return null;
	let n = Math.min(1, t / Math.max(e.width, e.height)), r = Math.max(1, Math.round(e.width * n)), i = Math.max(1, Math.round(e.height * n));
	B === null ? B = new OffscreenCanvas(r, i) : (B.width !== r || B.height !== i) && (B.width = r, B.height = i);
	let a = B.getContext("2d", { willReadFrequently: !0 });
	if (a === null) return null;
	a.clearRect(0, 0, r, i), a.drawImage(e, 0, 0, r, i);
	let { data: o } = a.getImageData(0, 0, r, i);
	return {
		data: o,
		width: r,
		height: i
	};
}
function It(e) {
	let { data: t, width: n, height: r } = e;
	if (n < 2 || r < 2) return null;
	let i = new Uint8ClampedArray(n * r * 4);
	for (let e = 0; e < i.length; e += 4) i[e] = Math.round(t[e] * 255), i[e + 1] = Math.round(t[e + 1] * 255), i[e + 2] = Math.round(t[e + 2] * 255), i[e + 3] = 255;
	return {
		data: i,
		floats: t,
		width: n,
		height: r
	};
}
function Lt(e) {
	let { develop: t, capture: n, readback: r, captureFloat: i, readbackFloat: a, publish: o } = e, s = e.throttleMs ?? 150, c = !1, l = !1, u = !1, d = null, f = -Infinity, p = 0;
	async function m(e) {
		if (i !== void 0 && a !== void 0) {
			let t = await i(e).catch(() => null);
			if (t !== null) return {
				read: () => a(t),
				release() {}
			};
		}
		let t = await n(e);
		return {
			read: () => r(t),
			release: () => t.close?.()
		};
	}
	function h() {
		d = null;
		let { photoId: e, params: n, previewParams: r } = t.getState();
		if (c || e === null) return;
		l = !0, f = Date.now();
		let i = p;
		m(r ?? n).then((e) => {
			let t = !c && i === p, n;
			try {
				n = t ? e.read() : null;
			} catch {
				e.release(), t && o(null);
				return;
			}
			e.release(), t && o(n);
		}, () => {
			!c && i === p && o(null);
		}).finally(() => {
			l = !1, u && !c && (u = !1, g());
		});
	}
	function g() {
		if (!c) {
			if (l) {
				u = !0;
				return;
			}
			d === null && (d = setTimeout(h, Math.max(0, s - (Date.now() - f))));
		}
	}
	let _ = t.subscribe((e, t) => {
		if (e.photoId !== t.photoId && p++, e.photoId === null) {
			u = !1, d !== null && (clearTimeout(d), d = null), o(null);
			return;
		}
		(e.histogram !== t.histogram || e.photoId !== t.photoId) && g();
	}), v = e.watchResample?.(g);
	return g(), () => {
		c = !0, _(), v?.(), d !== null && (clearTimeout(d), d = null);
	};
}
function Rt(e) {
	let t = 0, n = null;
	return () => {
		t++, t === 1 && (n = e());
		let r = !1;
		return () => {
			r || (r = !0, t--, t === 0 && (n?.(), n = null));
		};
	};
}
var zt = {
	encoding: "perceptual",
	primaries: "rec709"
};
function Bt() {
	let { develop: e } = k(), t = e.captureFloatFrame !== void 0;
	return Lt({
		develop: k().stores.useDevelopStore,
		capture: (t) => e.captureFrame(t),
		readback: (e) => Ft(e, yt[L().sampleSize]),
		captureFloat: t ? (t) => e.captureFloatFrame(t, {
			space: zt,
			point: "pre-output",
			maxEdge: yt[L().sampleSize]
		}) : void 0,
		readbackFloat: t ? It : void 0,
		publish: (e) => j().getState().setSample(e),
		watchResample: (e) => k().settings.onChange((t) => {
			t === "sampleSize" && e();
		})
	});
}
var Vt = Rt(Bt), Ht = "--sl-text-xs", Ut = 10, Wt = "sl-larger-text", Gt = 12 / Ut;
function Kt(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) && t > 0 ? t / Ut : 1;
}
function qt() {
	let e = document.documentElement, t = getComputedStyle(e).getPropertyValue(Ht);
	return t.trim() === "" ? e.classList.contains(Wt) ? Gt : 1 : Kt(t);
}
var Jt = 16;
function Yt(e) {
	return Math.ceil(Jt * e);
}
function V(e, t) {
	return Math.round(e * t);
}
//#endregion
//#region src/density.ts
var Xt = 128, Zt = 384;
function Qt(e, t) {
	return Math.min(t, Math.min(Zt, Math.max(Xt, Math.round(Math.sqrt(e)))));
}
function $t(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function en(e, t, n) {
	return t * n + e;
}
function tn(e, t, n, r, i) {
	let { data: a, floats: o, width: l, height: u } = e, d = l * u, p = new Uint32Array(i * i), m = i / 2, h = m - .5;
	for (let e = 0; e < d; e++) {
		let l = e * 4, u, d;
		if (o !== void 0) {
			let e = o[l], n = o[l + 1], i = o[l + 2];
			if (r !== "all" && !f(s(e, n, i), r)) continue;
			[u, d] = t.projectEncoded(e, n, i);
		} else {
			let e = a[l], n = a[l + 1], i = a[l + 2];
			if (r !== "all" && !f(c(e, n, i), r)) continue;
			[u, d] = t.project(e, n, i);
		}
		let g = O(u, d, n);
		if (g === null) continue;
		let [_, v] = g;
		if (!Number.isFinite(_) || !Number.isFinite(v)) continue;
		let y = $t(Math.round(m + _ * h), 0, i - 1), b = $t(Math.round(m - v * h), 0, i - 1);
		p[en(y, b, i)]++;
	}
	return {
		size: i,
		counts: p,
		total: d
	};
}
var nn = 8;
function rn(e, t, n, r) {
	return 1 - Math.exp(-e * r * t / (nn * n));
}
function H(e, t, n) {
	return [
		e[0] + (t[0] - e[0]) * n,
		e[1] + (t[1] - e[1]) * n,
		e[2] + (t[2] - e[2]) * n
	];
}
var an = 360, on = .5, sn = .4;
function cn(e, t, n, r) {
	let { size: i, counts: a, total: o } = e, s = i * i, c = new Uint8ClampedArray(s * 4), l = i / 2, u = l - .5;
	for (let e = 0; e < i; e++) for (let d = 0; d < i; d++) {
		let f = a[en(d, e, i)];
		if (f === 0) continue;
		let p = rn(f, s, o, r), m = en(d, e, i) * 4;
		if (c[m + 3] = Math.round(255 * p), t === null) {
			c[m] = n.ink[0], c[m + 1] = n.ink[1], c[m + 2] = n.ink[2];
			continue;
		}
		let h = d - l, g = l - e, _ = Math.hypot(h, g) / u, v = Math.round(b(h, g)) % an, y = [
			t[v * 3],
			t[v * 3 + 1],
			t[v * 3 + 2]
		], x = H(H(n.neutral, y, Math.min(1, _ / on)), n.lift, sn * p);
		c[m] = Math.round(x[0]), c[m + 1] = Math.round(x[1]), c[m + 2] = Math.round(x[2]);
	}
	return c;
}
//#endregion
//#region src/clear-space.ts
function ln(e, t, n) {
	let r = Math.max(0, Math.abs(e - n.x) - n.w / 2), i = Math.max(0, Math.abs(t - n.y) - n.h / 2);
	return Math.hypot(r, i);
}
function un(e, t, [n, r]) {
	let i = r[0] - n[0], a = r[1] - n[1], o = i * i + a * a, s = o === 0 ? 0 : Math.max(0, Math.min(1, ((e - n[0]) * i + (t - n[1]) * a) / o));
	return Math.hypot(e - (n[0] + s * i), t - (n[1] + s * a));
}
function dn([e, t], n) {
	let r = t[0] - e[0], i = t[1] - e[1], a = [
		[-r, e[0] - (n.x - n.w / 2)],
		[r, n.x + n.w / 2 - e[0]],
		[-i, e[1] - (n.y - n.h / 2)],
		[i, n.y + n.h / 2 - e[1]]
	], o = 0, s = 1;
	for (let [e, t] of a) {
		if (e === 0) {
			if (t < 0) return !1;
			continue;
		}
		let n = t / e;
		if (e < 0 ? o = Math.max(o, n) : s = Math.min(s, n), o > s) return !1;
	}
	return !0;
}
function fn(e, t) {
	if (dn(e, t)) return 0;
	let [n, r] = e, i = Math.min(ln(n[0], n[1], t), ln(r[0], r[1], t));
	for (let n of [-1, 1]) for (let r of [-1, 1]) i = Math.min(i, un(t.x + n * t.w / 2, t.y + r * t.h / 2, e));
	return i;
}
function pn(e, t, n, r) {
	let i = ln(e, t, r), a = Math.hypot(Math.abs(r.x - e) + r.w / 2, Math.abs(r.y - t) + r.h / 2);
	return n < i ? i - n : n > a ? n - a : 0;
}
function mn(e) {
	let t = e / 2;
	return {
		cx: t,
		cy: t,
		r: t - 10
	};
}
function hn(e) {
	return {
		unit: De(E[e.model]).unit,
		scale: e.scale,
		zoom: e.zoom
	};
}
var U = Math.PI * 2, W = 360, gn = 1, _n = .18, vn = .45, yn = .6, bn = .85, xn = .5, G = 5, K = 4, Sn = 9, Cn = 2, wn = .5, Tn = 3, En = [4, 3], Dn = 3, On = 72, kn = 3, An = 5, jn = 1.5;
function Mn(e) {
	return `rgb(${e[0]}, ${e[1]}, ${e[2]})`;
}
function q(e, t, n) {
	e.globalAlpha = n, e.strokeStyle = t, e.lineWidth = gn;
}
function J(e, t, n) {
	return [e.cx + t * e.r, e.cy - n * e.r];
}
function Nn(e) {
	return [[[e.cx - e.r, e.cy], [e.cx + e.r, e.cy]], [[e.cx, e.cy - e.r], [e.cx, e.cy + e.r]]];
}
function Pn(e, t) {
	return Ke.map((e) => Fe(e, t.scale) * t.zoom).filter((e) => e <= 1).map((t) => t * e.r);
}
function Fn(e, t, n, r) {
	e.save(), q(e, r, _n), e.beginPath();
	for (let [n, r] of Nn(t)) e.moveTo(n[0], n[1]), e.lineTo(r[0], r[1]);
	for (let r of n) e.moveTo(t.cx + r, t.cy), e.arc(t.cx, t.cy, r, 0, U);
	e.stroke(), e.restore();
}
function In(e, t, n) {
	let r = [], i = t.points.length / 2;
	for (let a = 0; a < i; a++) {
		let i = t.points[a * 2], o = t.points[a * 2 + 1], s = Math.hypot(i, o);
		if (s === 0) continue;
		let c = Math.min(1, Fe(s / n.unit, n.scale) * n.zoom);
		r.push(J(e, i / s * c, o / s * c));
	}
	return r;
}
function Ln(e, t, n) {
	if (t.length !== 0) {
		e.save(), q(e, n, vn), e.beginPath(), e.moveTo(t[0][0], t[0][1]);
		for (let [n, r] of t.slice(1)) e.lineTo(n, r);
		e.closePath(), e.stroke(), e.restore();
	}
}
function Rn(e, t) {
	let n = [];
	for (let t = 1; t < e.length; t++) n.push([e[t - 1], e[t]]);
	return t && e.length > 2 && n.push([e[e.length - 1], e[0]]), n;
}
function Y(e, t, n, r) {
	return (Math.abs(e) * n + Math.abs(t) * r) / 2;
}
function zn(e, t, n, r, i) {
	e.save(), q(e, i, 1);
	let a = /* @__PURE__ */ new Map(), o = [];
	for (let i of He(n)) {
		let n = O(i.x, i.y, r);
		if (n === null) continue;
		let s = J(t, n[0], n[1]), c = i.level === 1 ? G : K;
		e.strokeRect(s[0] - c / 2, s[1] - c / 2, c, c), i.level === 1 ? a.set(i.label, s) : o.push({
			label: i.label,
			at: s
		});
	}
	return e.restore(), o.map(({ label: e, at: t }) => ({
		label: e,
		inner: t,
		outer: a.get(e) ?? null
	}));
}
function Bn(e, t) {
	let [n, r] = t.inner, i = Math.hypot(n - e.cx, r - e.cy);
	if (i === 0) return null;
	let a = (n - e.cx) / i, o = (r - e.cy) / i;
	return {
		ux: a,
		uy: o,
		radius: i,
		outer: t.outer === null ? null : (t.outer[0] - n) * a + (t.outer[1] - r) * o
	};
}
function Vn(e) {
	if (e.outer === null) return null;
	let { ux: t, uy: n, outer: r } = e;
	return [Y(t, n, K, K), r - Y(t, n, G, G)];
}
function Hn(e, t, n) {
	let r = Vn(e);
	if (r === null) return !1;
	let i = 2 * (Y(e.ux, e.uy, t, n) + wn * n);
	return r[1] - r[0] >= i;
}
function Un(e, t) {
	let n = Vn(e), r = n === null ? 0 : (n[0] + n[1]) / 2;
	return [t[0] + e.ux * r, t[1] + e.uy * r];
}
var Wn = [1, -1], Gn = 32, Kn = Array.from({ length: 23 }, (e, t) => (t - 11) * Math.PI / 24), qn = .25;
function Jn(e, t, n, r, i, a, o) {
	let { ux: s, uy: c } = t, l = n * c, u = -n * s, d = Math.cos(r) * l + Math.sin(r) * s, f = Math.cos(r) * u + Math.sin(r) * c, p = Y(d, f, G, G) + i + Y(d, f, a, o), m = p * Math.cos(r), h = e.r - kn / 2 - Cn, g = m + Y(l, u, a, o), _ = Math.sqrt(Math.max(0, h * h - g * g)) - Y(s, c, a, o), v = Math.min(t.radius + (t.outer ?? 0) / 2 + p * Math.sin(r), _);
	return [e.cx + s * v + l * m, e.cy + c * v + u * m];
}
function Yn([e, t], n, r, i, a) {
	let o = Math.max(0, Math.abs(e - i[0]) - (n + a) / 2), s = Math.max(0, Math.abs(t - i[1]) - (r + a) / 2);
	return Math.hypot(o, s);
}
function Xn(e, t, n, r) {
	let i = Yn(t, n, r, e.inner, K);
	return e.outer === null ? [i] : [i, Yn(t, n, r, e.outer, G)];
}
function Zn(e, t, n, r, i) {
	let a = Math.min(...Xn(t, n, r, i)), o = e.flatMap((e) => e === t ? [] : Xn(e, n, r, i));
	return {
		ownGap: a,
		margin: Math.min(Infinity, ...o) - a
	};
}
function Qn(e) {
	return e.outer === null ? [e.inner] : [e.inner, e.outer];
}
function $n(e, t) {
	let n = D.findIndex((t) => t.label === e), r = D.findIndex((e) => e.label === t), i = Math.abs(n - r);
	return i === 1 || i === D.length - 1;
}
function er(e, t, n) {
	let r = Qn(n), i = t.flatMap((e) => $n(e.label, n.label) ? Qn(e).flatMap((e) => r.map((t) => [t, e])) : []);
	return {
		segments: [...e.segments, ...i],
		rings: e.rings
	};
}
function tr(e, t, n, r) {
	let i = r;
	for (let r of t.rings) i = Math.min(i, pn(e.cx, e.cy, r, n));
	let a = n.x - n.w / 2 - i, o = n.x + n.w / 2 + i, s = n.y - n.h / 2 - i, c = n.y + n.h / 2 + i;
	for (let e of t.segments) {
		let [t, r] = e;
		Math.max(t[0], r[0]) < a || Math.min(t[0], r[0]) > o || Math.max(t[1], r[1]) < s || Math.min(t[1], r[1]) > c || (i = Math.min(i, fn(e, n)));
	}
	return i;
}
function nr(e, t) {
	return e.boxes < t.boxes || e.boxes === t.boxes && e.lines < t.lines;
}
function rr(e, t, n, r, i, a, o) {
	let s = wn * o, c = qn * o, l = Jn(e, r, Wn[0], 0, s, a, o), u = {
		boxes: Infinity,
		lines: Infinity
	};
	for (let d = 0; d <= Gn; d++) {
		let f = null, p = -Infinity;
		for (let m of Kn) for (let h of Wn) {
			let g = Jn(e, r, h, m, s * (1 + d / 4), a, o), { ownGap: _, margin: v } = Zn(t, n, g, a, o), y = Math.max(0, s - _) + Math.max(0, s - v);
			if (y > u.boxes) continue;
			let b = tr(e, i, {
				x: g[0],
				y: g[1],
				w: a,
				h: o
			}, c + s), x = {
				boxes: y,
				lines: Math.max(0, c - b)
			};
			if (x.boxes === 0 && x.lines === 0) {
				let e = Math.min(v - s, b - c);
				e > p && (f = g, p = e);
			} else nr(x, u) && (l = g, u = x);
		}
		if (f !== null) return f;
	}
	return l;
}
function ir(e, t) {
	return `${e}px ${t}`;
}
function ar(e, t) {
	e.save(), e.font = t;
	let n = new Map(D.map((t) => [t.label, e.measureText(t.label).width]));
	return e.restore(), n;
}
function or(e, t, n, r, i) {
	let a = t.flatMap((i) => {
		let a = Bn(e, i);
		return a === null ? [] : [{
			pair: i,
			axis: a,
			width: r.get(i.label) ?? 0,
			lines: er(n, t, i)
		}];
	}), o = qn * i, s = a.every(({ pair: t, axis: n, width: r, lines: a }) => {
		if (!Hn(n, r, i)) return !1;
		let [s, c] = Un(n, t.inner);
		return tr(e, a, {
			x: s,
			y: c,
			w: r,
			h: i
		}, o) >= o;
	});
	return a.map(({ pair: n, axis: r, width: a, lines: o }) => {
		let [c, l] = s ? Un(r, n.inner) : rr(e, t, n, r, o, a, i);
		return {
			text: n.label,
			x: c,
			y: l
		};
	});
}
var X = null;
function sr(e, t, n) {
	let { model: r, scale: i, zoom: a, showTargets: o, showGrid: s, showGamut: c, showSkin: l, showLocus: u } = e.prefs;
	return JSON.stringify([
		e.width,
		r,
		i,
		a,
		o,
		s,
		c,
		l,
		u,
		t,
		[...n]
	]);
}
function cr(e, t) {
	e.font = t, e.textAlign = "center", e.textBaseline = "middle";
}
function lr(e, t, n, r) {
	if (t.length !== 0) {
		e.save(), cr(e, r), e.globalAlpha = 1, e.fillStyle = n;
		for (let { text: n, x: r, y: i } of t) e.fillText(n, r, i);
		e.restore();
	}
}
function ur(e, t, n, r, i) {
	if (e === null || e.width <= 0 || r.length === 0) return null;
	let a = e.getContext("2d");
	if (a === null) return null;
	let o = e.width / (n.r * 2);
	a.save(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalCompositeOperation = "source-over", a.clearRect(0, 0, e.width, e.height), a.imageSmoothingEnabled = !0, a.drawImage(t, 0, 0, e.width, e.height), a.setTransform(o, 0, 0, o, -(n.cx - n.r) * o, -(n.cy - n.r) * o), a.globalCompositeOperation = "destination-out", cr(a, i), a.lineWidth = Tn, a.lineJoin = "round";
	for (let { text: e, x: t, y: n } of r) a.strokeText(e, t, n), a.fillText(e, t, n);
	return a.restore(), e;
}
function dr(e, t) {
	let [n, r] = Ge(t);
	return [[e.cx, e.cy], J(e, n, r)];
}
function fr(e, [t, n], r) {
	e.save(), q(e, r, yn), e.setLineDash(En), e.beginPath(), e.moveTo(t[0], t[1]), e.lineTo(n[0], n[1]), e.stroke(), e.restore();
}
var pr = null;
function mr() {
	return pr === null && (pr = it()), pr;
}
function hr(e, t, n) {
	if (e.length < 2) return null;
	let r = 0, i = Infinity;
	for (let a = 0; a < e.length; a++) {
		let o = Math.hypot(e[a][0] - t, e[a][1] - n);
		o < i && (i = o, r = a);
	}
	let a = e[Math.max(0, r - 1)], o = e[Math.min(e.length - 1, r + 1)], s = o[0] - a[0], c = o[1] - a[1], l = Math.hypot(s, c);
	return l === 0 ? null : [-c / l, s / l];
}
function gr(e, t) {
	let n = [], r = null;
	for (let [i, a] of mr().points) {
		let o = O(i, a, t);
		if (o === null) {
			r = null;
			continue;
		}
		r === null && (r = [], n.push(r)), r.push(J(e, o[0], o[1]));
	}
	let i = n.flat(), a = Dn / 2, o = [];
	for (let n of mr().ticks) {
		let r = O(n.x, n.y, t);
		if (r === null) continue;
		let [s, c] = J(e, r[0], r[1]), l = hr(i, s, c);
		l !== null && o.push([[s - l[0] * a, c - l[1] * a], [s + l[0] * a, c + l[1] * a]]);
	}
	return {
		runs: n,
		ticks: o
	};
}
function _r(e, { runs: t, ticks: n }, r) {
	e.save(), q(e, r, yn), e.beginPath();
	for (let n of t) {
		e.moveTo(n[0][0], n[0][1]);
		for (let [t, r] of n.slice(1)) e.lineTo(t, r);
	}
	e.stroke(), e.beginPath();
	for (let [t, r] of n) e.moveTo(t[0], t[1]), e.lineTo(r[0], r[1]);
	e.stroke(), e.restore();
}
function vr(e, t, n) {
	e.save(), e.globalCompositeOperation = "source-over", e.imageSmoothingEnabled = !0, e.drawImage(n, t.cx - t.r, t.cy - t.r, t.r * 2, t.r * 2), e.restore();
}
function yr(e, t) {
	let n = t % W * 3;
	return `rgb(${e[n]}, ${e[n + 1]}, ${e[n + 2]})`;
}
function br(e, t, n) {
	let r = e.createConicGradient(0, t.cx, t.cy);
	for (let e = 0; e <= On; e++) {
		let t = e / On, i = (W - t * W) % W;
		r.addColorStop(t, yr(n, Math.round(i)));
	}
	e.save(), e.globalAlpha = bn, e.strokeStyle = r, e.lineWidth = kn, e.beginPath(), e.arc(t.cx, t.cy, t.r, 0, U), e.stroke(), e.restore();
}
function xr(e, t, n, r, i) {
	e.save(), e.globalAlpha = xn, e.strokeStyle = Mn(r.lift), e.lineWidth = 3.5, e.beginPath(), e.arc(t, n, An, 0, U), e.stroke(), e.globalAlpha = 1, e.strokeStyle = i, e.lineWidth = jn, e.beginPath(), e.arc(t, n, An, 0, U), e.stroke(), e.restore();
}
function Sr(e, t, n, r, i) {
	let a = n.cx - n.r;
	e.save(), e.fillStyle = i, e.font = `${V(10, t.textScale)}px ${t.mono}`, e.textAlign = "left", e.textBaseline = "middle", e.fillText(r, a, t.width + Yt(t.textScale) / 2, t.width - 2 * a), e.restore();
}
function Cr(e, t, n, r, i, a) {
	let { sample: o, hoverUv: s, cursor: c } = t;
	if (o !== null && s !== null) {
		let c = ut(r, lt(o, s), i.unit), l = O(c.x, c.y, i);
		if (l !== null) {
			let [r, i] = J(n, l[0], l[1]);
			xr(e, r, i, t.palette, a);
		}
		Sr(e, t, n, c.text, a);
		return;
	}
	c !== null && Math.hypot(c[0], c[1]) <= 1 && Sr(e, t, n, dt(r, c[0], c[1], i), a);
}
function wr(e, t) {
	let { prefs: n } = t, r = mn(t.width);
	if (r.r <= 0) return;
	let i = E[n.model], a = De(i), o = hn(n), s = Mn(t.palette.ink), c = n.showGrid ? Pn(r, o) : [], l = n.showGamut ? In(r, a, o) : [], u = n.showSkin ? dr(r, i) : null, d = n.showLocus && i.id === "uv" ? gr(r, o) : null;
	n.showGrid && Fn(e, r, c, s), n.showGamut && Ln(e, l, s);
	let f = n.showTargets ? zn(e, r, i, o, s) : [];
	u !== null && fr(e, u, s), d !== null && _r(e, d, s);
	let p = V(Sn, t.textScale), m = ir(p, t.mono), h = ar(e, m), g = sr(t, m, h);
	(X === null || X.key !== g) && (X = {
		key: g,
		labels: or(r, f, {
			segments: [
				...n.showGrid ? Nn(r) : [],
				...Rn(l, !0),
				...u === null ? [] : [u],
				...d === null ? [] : [...d.runs.flatMap((e) => Rn(e, !1)), ...d.ticks]
			],
			rings: c
		}, h, p)
	});
	let _ = X.labels;
	t.density !== null && vr(e, r, ur(t.scratch, t.density, r, _, m) ?? t.density), lr(e, _, s, m), n.showRing && br(e, r, t.hues), Cr(e, t, r, i, o, s);
}
//#endregion
//#region src/waveform.ts
var Tr = [
	[
		231,
		76,
		60
	],
	[
		46,
		204,
		113
	],
	[
		74,
		163,
		255
	]
], Er = [
	0,
	.25,
	.5,
	.75,
	1
], Dr = 256;
function Or(e, t, n) {
	return {
		width: Math.min(e.width, t),
		height: Math.min(Dr, n)
	};
}
var kr = .0625, Ar = 1.125;
function jr(e) {
	return Math.min(1, Math.max(0, (e + kr) / Ar));
}
function Z(e, t, n, r, i) {
	return (e * r + t) * i + n;
}
var Q = 255;
function Mr(e, t) {
	return Math.round(jr(e) * (t - 1));
}
function Nr(e, t, n, r, i) {
	let { data: a, floats: o, width: c, height: l } = e, u = c * l, d = t === "luma" ? 1 : 3, f = new Uint32Array(d * i * r), p = t === "luma" && n ? new Float32Array(3 * i * r) : null;
	for (let e = 0; e < u; e++) {
		let n = e * 4, l = a[n], u = a[n + 1], d = a[n + 2], m = o === void 0 ? null : [
			o[n],
			o[n + 1],
			o[n + 2]
		], h = e % c, g = Math.min(r - 1, Math.floor(h * r / c));
		if (t === "luma") {
			let [e, t, n] = m ?? [
				l / Q,
				u / Q,
				d / Q
			], a = Mr(s(e, t, n), i);
			f[Z(0, a, g, i, r)]++, p !== null && (p[Z(0, a, g, i, r)] += l, p[Z(1, a, g, i, r)] += u, p[Z(2, a, g, i, r)] += d);
		} else {
			let e = m ?? [
				l / Q,
				u / Q,
				d / Q
			];
			for (let t = 0; t < 3; t++) {
				let n = Mr(e[t], i);
				f[Z(t, n, g, i, r)]++;
			}
		}
	}
	return {
		width: r,
		height: i,
		channels: d,
		counts: f,
		sums: p,
		total: u
	};
}
var Pr = 4;
function Fr(e, t, n = Pr) {
	let r = Math.floor((e - n * (t - 1)) / t), i = [];
	for (let e = 0; e < t; e++) i.push({
		x0: e * (r + n),
		width: r
	});
	return i;
}
var Ir = .4;
function Lr(e, t, n, r) {
	let { width: i, height: a, channels: o, counts: s, sums: c, total: l } = e, u = i * a, d = [];
	for (let e = 0; e < o; e++) {
		let f = new Uint8ClampedArray(u * 4);
		for (let d = 0; d < a; d++) for (let p = 0; p < i; p++) {
			let m = s[Z(e, d, p, a, i)];
			if (m === 0) continue;
			let h = rn(m, u, l, n), g = ((a - 1 - d) * i + p) * 4;
			f[g + 3] = Math.round(255 * h);
			let _;
			_ = o === 3 ? Tr[e] : r && c !== null ? H([
				c[Z(0, d, p, a, i)] / m,
				c[Z(1, d, p, a, i)] / m,
				c[Z(2, d, p, a, i)] / m
			], t.lift, Ir * h) : t.ink, f[g] = Math.round(_[0]), f[g + 1] = Math.round(_[1]), f[g + 2] = Math.round(_[2]);
		}
		d.push(f);
	}
	return d;
}
var Rr = 4, zr = 3;
function Br(e, t, n) {
	let r = e - 22 - Rr;
	return {
		x0: 22,
		y0: Rr,
		width: r,
		height: t - 8,
		lanes: Fr(r, n === "parade" ? zr : 1)
	};
}
var Vr = 100, Hr = 1, Ur = .18, Wr = .6, Gr = .6, Kr = 8, qr = 3, Jr = Math.PI * 2;
function Yr(e) {
	return `rgb(${e[0]}, ${e[1]}, ${e[2]})`;
}
function Xr(e, t) {
	return e.y0 + (1 - jr(t)) * e.height;
}
function Zr(e, t, n) {
	return e.x0 + t.x0 + n * t.width;
}
function Qr(e, t, n, r) {
	e.save(), e.strokeStyle = n, e.lineWidth = Hr, e.globalAlpha = Ur, e.beginPath();
	for (let n of Er) {
		let r = Xr(t, n);
		e.moveTo(t.x0, r), e.lineTo(t.x0 + t.width, r);
	}
	e.stroke(), e.globalAlpha = Wr, e.fillStyle = n, e.font = r, e.textAlign = "right", e.textBaseline = "middle";
	for (let n of Er) e.fillText(String(Math.round(Vr * n)), 18, Xr(t, n));
	e.restore();
}
function $r(e, t, n) {
	return e.lanes[t === "parade" ? n : 0];
}
function ei(e, t, n) {
	e.save(), e.imageSmoothingEnabled = !0, e.globalCompositeOperation = n.layers.length > 1 && n.dark ? "lighter" : "source-over";
	for (let r = 0; r < n.layers.length; r++) {
		let i = $r(t, n.prefs.scope, r);
		e.drawImage(n.layers[r], Zr(t, i, 0), t.y0, i.width, t.height);
	}
	e.restore();
}
function ti(e, t, n, r) {
	return z(t) === "luma" ? [{
		lane: $r(e, t.scope, 0),
		level: s(n[0], n[1], n[2]),
		colour: r
	}] : Tr.map((r, i) => ({
		lane: $r(e, t.scope, i),
		level: n[i],
		colour: Yr(r)
	}));
}
function ni(e, t, n, r) {
	let { sample: i, hoverUv: a } = n;
	if (i === null || a === null) return;
	let o = lt(i, a);
	e.save(), e.globalAlpha = Gr, e.strokeStyle = r, e.lineWidth = Hr, e.beginPath();
	for (let n of t.lanes) {
		let r = Zr(t, n, a.x);
		e.moveTo(r, t.y0), e.lineTo(r, t.y0 + t.height);
	}
	e.stroke(), e.globalAlpha = 1;
	for (let i of ti(t, n.prefs, o, r)) e.fillStyle = i.colour, e.beginPath(), e.arc(Zr(t, i.lane, a.x), Xr(t, i.level), qr / 2, 0, Jr), e.fill();
	e.fillStyle = r, e.font = `${V(10, n.textScale)}px ${n.mono}`, e.textAlign = "left", e.textBaseline = "middle";
	let s = pt(z(n.prefs), o);
	e.fillText(s, t.x0, n.height + Yt(n.textScale) / 2, n.width - t.x0), e.restore();
}
function ri(e, t) {
	let n = Br(t.width, t.height, t.prefs.scope);
	if (n.width <= 0 || n.height <= 0) return;
	let r = Yr(t.palette.ink);
	t.prefs.showLevels && Qr(e, n, r, `${V(Kr, t.textScale)}px ${t.mono}`), ei(e, n, t), ni(e, n, t, r);
}
//#endregion
//#region src/ScopeView.ts
var ii = .55, ai = 96;
function oi(e) {
	return Math.max(ai, Math.round(ii * e));
}
var si = {
	palette: {
		ink: [
			235,
			235,
			235
		],
		neutral: [
			200,
			200,
			200
		],
		lift: [
			255,
			255,
			255
		]
	},
	dark: !0
}, ci = {
	palette: {
		ink: [
			25,
			25,
			25
		],
		neutral: [
			70,
			70,
			70
		],
		lift: [
			0,
			0,
			0
		]
	},
	dark: !1
}, li = 128;
function ui(e, t, n) {
	return (e + t + n) / 3 < li ? si : ci;
}
var di = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/;
function fi(e) {
	let t = di.exec(e ?? "");
	return t === null ? null : [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	];
}
var pi = .2;
function mi(e) {
	return [
		Math.round(e[0]),
		Math.round(e[1]),
		Math.round(e[2])
	];
}
function hi(e, t) {
	let { palette: n, dark: r } = ui(t[0], t[1], t[2]);
	return {
		palette: {
			ink: e,
			neutral: mi(H(e, t, pi)),
			lift: n.lift
		},
		dark: r
	};
}
function gi(e) {
	let t = getComputedStyle(e), n = fi(t.backgroundColor);
	if (n === null) return si;
	let r = fi(t.color);
	return r === null ? ui(n[0], n[1], n[2]) : hi(r, n);
}
function _i(e, t) {
	let n = e.subscribe((e, n) => {
		e.activeId !== n.activeId && t();
	}), r = new MutationObserver(t);
	return r.observe(document.documentElement, {
		attributes: !0,
		attributeFilter: ["style", "class"]
	}), () => {
		n(), r.disconnect();
	};
}
var vi = "ui-monospace, monospace";
function yi() {
	return getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || vi;
}
var bi = /* @__PURE__ */ new Map();
function xi(e) {
	let t = bi.get(e.id);
	if (t !== void 0) return t;
	let n = Me(De(e));
	return bi.set(e.id, n), n;
}
function Si(e, t) {
	return e.current.sample !== t && (e.current = {
		sample: t,
		id: e.current.id + 1
	}), e.current.id;
}
function Ci(e, t, n, r) {
	return [
		e,
		t.scope,
		t.model,
		z(t),
		t.scale,
		t.zoom,
		t.range,
		t.colorize,
		t.intensity,
		n,
		r
	].join("|");
}
function wi(e, t, n) {
	let r = e.current;
	if (r !== null && r.key === t) return r.layers;
	let i = n();
	return e.current = {
		key: t,
		layers: i
	}, i;
}
function Ti(e, t, n) {
	let r = document.createElement("canvas");
	r.width = t, r.height = n;
	let i = r.getContext("2d");
	if (i !== null) {
		let r = i.createImageData(t, n);
		r.data.set(e), i.putImageData(r, 0, 0);
	}
	return r;
}
function Ei(e, t, n, r, i) {
	return [Ti(cn(tn(e, E[t.model], hn(t), t.range, i), t.colorize ? r : null, n, t.intensity), i, i)];
}
function Di(e, t, n, r, i) {
	return Lr(Nr(e, z(t), t.colorize, r, i), n, t.intensity, t.colorize).map((e) => Ti(e, r, i));
}
function Oi(e, t) {
	if (t <= 0) return null;
	let n = e.current ?? document.createElement("canvas");
	return e.current = n, n.width !== t && (n.width = t), n.height !== t && (n.height = t), n;
}
var ki = 240, Ai = 4, ji = "Hover the image to place its pixel on the scope", Mi = {
	vector: "Vectorscope",
	wave: "Waveform",
	parade: "RGB parade"
};
function Ni({ prefs: e }) {
	let { useEffect: t, useRef: n, useState: r } = k().react, i = n(null), a = n(null), o = n(null), s = n(null), c = n({
		sample: null,
		id: 0
	}), [l, u] = r(ki), [d, f] = r(0), [p, m] = r(1), [h, g] = r(null), _ = j()((e) => e.sample), v = j()((e) => e.hoverUv), y = e.scope === "vector" ? l : oi(l), b = y + Yt(p);
	t(() => {
		let e = i.current;
		if (e === null) return;
		let t = new ResizeObserver((e) => {
			let t = Math.round(e[0].contentRect.width);
			t > 0 && u(t);
		});
		return t.observe(e), () => t.disconnect();
	}, []), t(() => (m(qt()), _i(k().stores.useThemeStore, () => {
		f((e) => e + 1), m(qt());
	})), []), t(() => {
		let t = a.current;
		if (t === null) return;
		let n = t.getContext("2d");
		if (n === null) return;
		let r = window.devicePixelRatio || 1, i = Math.round(l * r), u = Math.round(b * r);
		t.width !== i && (t.width = i), t.height !== u && (t.height = u), n.setTransform(r, 0, 0, r, 0, 0), n.clearRect(0, 0, l, b);
		let { palette: d, dark: f } = gi(t), m = yi(), g = Si(c, _);
		if (e.scope === "vector") {
			let t = mn(l), i = xi(E[e.model]), a = _ === null ? 0 : Qt(_.width * _.height, Math.round(t.r * 2 * r)), c = _ !== null && a > 0 ? wi(o, Ci(g, e, String(a), f), () => Ei(_, e, d, i, a))[0] : null, u = c === null ? null : Oi(s, Math.round(t.r * 2 * r));
			wr(n, {
				width: l,
				prefs: e,
				sample: _,
				hoverUv: v,
				cursor: h,
				hues: i,
				density: c,
				palette: d,
				mono: m,
				textScale: p,
				scratch: u
			});
			return;
		}
		let x = Br(l, y, e.scope), ee = Math.round(x.lanes[0].width * r), S = Math.round(x.height * r), C = _ === null ? null : Or(_, ee, S), te = _ !== null && C !== null && C.width > 0 && C.height > 0 ? wi(o, Ci(g, e, `${C.width}x${C.height}`, f), () => Di(_, e, d, C.width, C.height)) : [];
		ri(n, {
			width: l,
			height: y,
			prefs: e,
			sample: _,
			hoverUv: v,
			layers: te,
			palette: d,
			dark: f,
			mono: m,
			textScale: p
		});
	}, [
		_,
		v,
		h,
		e,
		l,
		d,
		p
	]);
	function x(t) {
		let n = t.currentTarget, r = mn(l);
		if (e.scope !== "vector" || r.r <= 0) {
			g(null);
			return;
		}
		let i = n.getBoundingClientRect();
		if (i.width <= 0) return;
		let a = n.clientWidth / i.width, o = (t.clientX - i.left) * a, s = (t.clientY - i.top) * a;
		g([(o - r.cx) / r.r, (r.cy - s) / r.r]);
	}
	return A("div", {
		ref: i,
		style: { width: "100%" }
	}, A("canvas", {
		ref: a,
		title: ji,
		role: "img",
		"aria-label": `${Mi[e.scope]} of the open photo`,
		onPointerMove: x,
		onPointerLeave: () => g(null),
		style: {
			width: l,
			height: b,
			display: "block",
			borderRadius: Ai,
			background: "var(--color-surface-0)",
			color: "var(--color-text-primary)",
			touchAction: "none"
		}
	}));
}
//#endregion
//#region src/Panel.ts
var Pi = 6, Fi = 12, Ii = {
	vector: "Vectorscope",
	wave: "Waveform",
	parade: "Parade"
}, Li = {
	vector: "Vector",
	wave: "Wave",
	parade: "Parade"
}, Ri = {
	luma: "Luma",
	rgb: "RGB"
}, zi = {
	linear: "Lin",
	log: "Log"
}, Bi = {
	linear: "Linear chroma",
	log: "Logarithmic chroma, expands the neutral core"
}, Vi = {
	1: "1×",
	2: "2×",
	4: "4×"
}, Hi = {
	all: "All",
	shadows: "Shadows",
	mids: "Mids",
	highlights: "Highlights"
}, Ui = {
	all: "All",
	shadows: "Lows",
	mids: "Mids",
	highlights: "Highs"
}, Wi = "Isolate a tonal range, as the Colour Grading wheels split it", Gi = "Colour the trace by hue";
function $(e, t, n) {
	let r = t.find((t) => t === e);
	r !== void 0 && n(r);
}
function Ki(e) {
	let t = Number(e), n = P.find((e) => e === t);
	n !== void 0 && R("zoom", n);
}
function qi(e) {
	return bt.map((t) => ({
		value: t,
		label: e ? Li[t] : Ii[t],
		title: Ii[t]
	}));
}
function Ji(e) {
	return l.map((t) => ({
		value: t,
		label: e ? Ui[t] : Hi[t],
		title: e ? `${Hi[t]}. ${Wi}` : Wi
	}));
}
function Yi(e, t, n) {
	return e === null ? n > t + 1 ? n : null : t >= e ? null : e;
}
function Xi(e) {
	let { useLayoutEffect: t, useRef: n, useState: r } = k().react, i = n(null), [a, o] = r({
		epoch: e,
		need: null
	}), s = a.epoch === e ? a.need : null;
	return t(() => {
		let t = i.current, n = t?.firstElementChild ?? null;
		if (t === null || n === null) return;
		let r = Yi(s, t.clientWidth, n.scrollWidth);
		(r !== s || a.epoch !== e) && o({
			epoch: e,
			need: r
		});
	}), {
		ref: i,
		compact: s !== null
	};
}
function Zi(e, t) {
	let { SegmentedControl: n } = k().ui;
	return A(n, {
		size: "sm",
		value: e.scope,
		options: qi(t),
		onChange: (e) => $(e, bt, (e) => R("scope", e))
	});
}
function Qi(e) {
	let { Select: t } = k().ui;
	return A(t, {
		value: e.model,
		ariaLabel: "Colour model",
		title: E[e.model].label,
		options: ye.map((e) => ({
			value: e,
			label: E[e].label
		})),
		onChange: (e) => $(e, ye, (e) => R("model", e))
	});
}
function $i(e) {
	let { Select: t } = k().ui;
	return A(t, {
		value: e.trace,
		ariaLabel: "Trace",
		options: xt.map((e) => ({
			value: e,
			label: Ri[e]
		})),
		onChange: (e) => $(e, xt, (e) => R("trace", e))
	});
}
function ea(e) {
	return e.scope === "vector" ? Qi(e) : e.scope === "wave" ? $i(e) : null;
}
function ta(e) {
	return e.scope === "vector" || z(e) === "luma";
}
function na(e) {
	let { Button: t, Row: n } = k().ui, r = ea(e), i = ta(e) ? A(t, {
		size: "md",
		active: e.colorize,
		title: Gi,
		onClick: () => R("colorize", !e.colorize)
	}, "Colourize") : null;
	return r === null && i === null ? null : A(n, {
		gap: Pi,
		align: "stretch"
	}, r === null ? null : A("div", { style: {
		flex: "1 1 auto",
		minWidth: 0,
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr)"
	} }, r), i);
}
function ra(e) {
	let { Row: t, SegmentedControl: n } = k().ui;
	return A(t, { gap: Pi }, A("div", { style: {
		flex: `${N.length} 1 0`,
		minWidth: 0
	} }, A(n, {
		size: "sm",
		value: e.scale,
		options: N.map((e) => ({
			value: e,
			label: zi[e],
			title: Bi[e]
		})),
		onChange: (e) => $(e, N, (e) => R("scale", e))
	})), A("div", { style: {
		flex: `${P.length} 1 0`,
		minWidth: 0
	} }, A(n, {
		size: "sm",
		value: String(e.zoom),
		options: P.map((e) => ({
			value: String(e),
			label: Vi[e]
		})),
		onChange: Ki
	})));
}
function ia(e, t) {
	let { SegmentedControl: n } = k().ui;
	return A(n, {
		size: "sm",
		value: e.range,
		options: Ji(t),
		onChange: (e) => $(e, l, (e) => R("range", e))
	});
}
function aa() {
	let { useEffect: e, useRef: t, useState: n } = k().react, r = Pt(), { Stack: i } = k().ui, a = t(null), [, o] = n(0), [s, c] = n(0), l = Xi(s), u = Xi(s);
	e(() => {
		let e = Vt();
		return j().getState().retainPanel(), () => {
			e(), j().getState().releasePanel();
		};
	}, []), e(() => {
		let e = a.current;
		if (e === null) return;
		let t = new ResizeObserver((e) => o(Math.round(e[0].contentRect.width)));
		return t.observe(e), () => t.disconnect();
	}, []), e(() => _i(k().stores.useThemeStore, () => c((e) => e + 1)), []);
	let d = r.scope === "vector";
	return A("div", { ref: a }, A(i, {
		gap: Pi,
		style: {
			padding: Fi,
			userSelect: "text"
		}
	}, A("div", { ref: l.ref }, Zi(r, l.compact)), A(Ni, { prefs: r }), na(r), d ? ra(r) : null, d ? A("div", { ref: u.ref }, ia(r, u.compact)) : null));
}
//#endregion
//#region src/index.ts
var oa = "vectorscope.panel", sa = "vectorscope.hover", ca = "Vectorscope", la = 1.5, ua = 268, da = 40;
function fa(e) {
	ht(e), _t(), e.registerPanel({
		id: oa,
		title: ca,
		component: aa,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: la,
			width: ua
		},
		modules: ["develop"],
		onReset: Nt
	}), e.registerSlot({
		id: sa,
		slot: "develop-canvas-overlay",
		component: vt,
		order: da
	}), e.registerSettings({
		title: ca,
		keywords: [
			"scopes",
			"scope",
			"vectorscope",
			"waveform",
			"parade",
			"trace",
			"graticule",
			"skin tone",
			"gamut"
		],
		fields: [...Mt]
	});
}
function pa() {
	try {
		let e = j().getState();
		e.setSample(null), e.setHoverUv(null), k().unregisterSlot(sa);
	} catch {}
}
//#endregion
export { sa as HOVER_ID, oa as PANEL_ID, fa as activate, pa as deactivate };

//# sourceMappingURL=index.js.map