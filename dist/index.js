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
function S(e) {
	return e.startsWith("-") ? Number(e) === 0 ? e.slice(1) : x + e.slice(1) : e;
}
function C(e, t) {
	return S(e.toFixed(t));
}
function w(e) {
	return S(String(Math.round(e)));
}
var ee = "—";
function T(e, t, n) {
	return n ? ee : `${Math.round(b(e, t)) % y}°`;
}
function E(e) {
	return Number(e) === 0;
}
function te(e) {
	return w(100 * e);
}
var ne = 1.8556, re = 1.5748;
function ie(e, t, n) {
	let r = s(e, t, n);
	return [(n - r) / ne, (e - r) / re];
}
function ae(e, t, n) {
	return ie(e / 255, t / 255, n / 255);
}
function oe(e, t, n) {
	let r = te(n);
	return `Cb ${C(e, 2)}  Cr ${C(t, 2)} · ${T(e, t, E(r))}  ${r} %`;
}
function se(e, t, n) {
	let [i, a, s] = r(e, t, n), c = i + 15 * a + 3 * s;
	return c <= 0 ? [0, 0] : [4 * i / c - o[0], 9 * a / c - o[1]];
}
function ce(e, n, r) {
	return se(t[e], t[n], t[r]);
}
function le(t, n, r) {
	return se(e(t), e(n), e(r));
}
function ue(e, t, n) {
	let r = e + o[0], i = t + o[1], a = te(n);
	return `u′ ${C(r, 3)}  v′ ${C(i, 3)} · ${T(e, t, E(a))}  ${a} %`;
}
function de(e, t, n) {
	let [i, a, o] = r(e, t, n), [, s, c] = _(i, a, o);
	return [s, c];
}
function fe(e, n, r) {
	return de(t[e], t[n], t[r]);
}
function pe(t, n, r) {
	return de(e(t), e(n), e(r));
}
function me(e, t, n) {
	let r = w(Math.hypot(e, t));
	return `a ${w(e)}  b ${w(t)} · C ${r}  h ${T(e, t, E(r))}`;
}
function he(e, n, r) {
	let [, i, a] = v(t[e], t[n], t[r]);
	return [i, a];
}
function ge(t, n, r) {
	let [, i, a] = v(e(t), e(n), e(r));
	return [i, a];
}
function _e(e, t, n) {
	let r = C(Math.hypot(e, t), 2);
	return `a ${C(e, 2)}  b ${C(t, 2)} · C ${r}  h ${T(e, t, E(r))}`;
}
var D = {
	ycbcr: {
		id: "ycbcr",
		label: "YCbCr (Rec. 709)",
		axes: ["Cb", "Cr"],
		project: ae,
		projectEncoded: ie,
		readout: oe
	},
	uv: {
		id: "uv",
		label: "CIE u′v′",
		axes: ["u′", "v′"],
		project: ce,
		projectEncoded: le,
		readout: ue
	},
	lab: {
		id: "lab",
		label: "CIELAB",
		axes: ["a", "b"],
		project: fe,
		projectEncoded: pe,
		readout: me
	},
	oklab: {
		id: "oklab",
		label: "Oklab",
		axes: ["a", "b"],
		project: he,
		projectEncoded: ge,
		readout: _e
	}
}, ve = [
	"ycbcr",
	"uv",
	"lab",
	"oklab"
], ye = 255, be = 256, O = [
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
function xe(e, t, n) {
	return Math.round(ye * (e + (t - e) * n));
}
function Se(e, t) {
	let n = O[e].rgb, r = O[(e + 1) % O.length].rgb;
	return [
		xe(n[0], r[0], t),
		xe(n[1], r[1], t),
		xe(n[2], r[2], t)
	];
}
function Ce(e) {
	let t = 0;
	for (let n = 0; n < O.length; n++) for (let r = 0; r < be; r++) {
		let [i, a, o] = Se(n, r / be), [s, c] = e.project(i, a, o), l = Math.hypot(s, c);
		l > t && (t = l);
	}
	return t;
}
function we(e) {
	let t = O.length * 24, n = new Float32Array(t * 2), r = new Uint8ClampedArray(t * 3), i = 0;
	for (let t = 0; t < O.length; t++) for (let a = 0; a < 24; a++) {
		let [o, s, c] = Se(t, a / 24), [l, u] = e.project(o, s, c);
		n[i * 2] = l, n[i * 2 + 1] = u, r[i * 3] = o, r[i * 3 + 1] = s, r[i * 3 + 2] = c, i++;
	}
	return {
		points: n,
		colours: r,
		unit: Ce(e)
	};
}
var Te = /* @__PURE__ */ new Map();
function Ee(e) {
	let t = Te.get(e.id);
	if (t) return t;
	let n = we(e);
	return Te.set(e.id, n), n;
}
var De = 360, Oe = 180, ke = 360;
function Ae(e, t) {
	let n = Math.abs(e - t) % ke;
	return n > Oe ? ke - n : n;
}
function je(e) {
	let t = e.points.length / 2, n = new Float32Array(t);
	for (let r = 0; r < t; r++) n[r] = b(e.points[r * 2], e.points[r * 2 + 1]);
	let r = new Uint8ClampedArray(De * 3);
	for (let i = 0; i < De; i++) {
		let a = 0, o = Infinity;
		for (let e = 0; e < t; e++) {
			let t = Ae(n[e], i);
			t < o && (o = t, a = e);
		}
		r[i * 3] = e.colours[a * 3], r[i * 3 + 1] = e.colours[a * 3 + 1], r[i * 3 + 2] = e.colours[a * 3 + 2];
	}
	return r;
}
var Me = 15, Ne = Math.log(16);
function Pe(e, t) {
	return t === "linear" ? e : Math.log1p(Me * e) / Ne;
}
function Fe(e, t) {
	return t === "linear" ? e : (Math.exp(e * Ne) - 1) / Me;
}
function Ie(e, t, n, r) {
	let i = r / n;
	return [e * i, t * i];
}
function k(e, t, n) {
	let r = Math.hypot(e, t);
	if (r === 0) return [0, 0];
	let i = Pe(r / n.unit, n.scale) * n.zoom;
	return i > 1 ? null : Ie(e, t, r, i);
}
function Le(e, t, n) {
	let r = Math.hypot(e, t);
	return r === 0 ? [0, 0] : Ie(e, t, r, Fe(r / n.zoom, n.scale) * n.unit);
}
var Re = ye, ze = Math.round(.75 * ye), Be = [1, .75];
function Ve(e) {
	let t = [];
	for (let n of O) for (let r of Be) {
		let i = r === 1 ? Re : ze, [a, o] = e.project(n.rgb[0] * i, n.rgb[1] * i, n.rgb[2] * i);
		t.push({
			label: n.label,
			level: r,
			x: a,
			y: o
		});
	}
	return t;
}
var He = [
	194,
	150,
	130
], Ue = [
	115,
	82,
	68
];
function We(e) {
	let [t, n] = e.project(He[0], He[1], He[2]), [r, i] = e.project(Ue[0], Ue[1], Ue[2]), a = Math.hypot(t, n), o = Math.hypot(r, i), s = t / a + r / o, c = n / a + i / o, l = Math.hypot(s, c);
	return [s / l, c / l];
}
var Ge = [
	.25,
	.5,
	.75
], Ke = 4e3, qe = 2222, Je = 4e3;
function Ye(e) {
	let t = 1 / e, n = t * t, r = n * t;
	return e <= Ke ? -266123900 * r - 234358.9 * n + 877.6956 * t + .17991 : -3025846900 * r + 2107037.9 * n + 222.6347 * t + .24039;
}
function Xe(e, t) {
	let n = t * t, r = n * t;
	return e <= qe ? -1.1063814 * r - 1.3481102 * n + 2.18555832 * t - .20219683 : e <= Je ? -.9549476 * r - 1.37418593 * n + 2.09137015 * t - .16748867 : 3.081758 * r - 5.8733867 * n + 3.75112997 * t - .37001483;
}
function Ze(e) {
	let t = Ye(e);
	return [t, Xe(e, t)];
}
function Qe(e, t) {
	let n = -2 * e + 12 * t + 3;
	return [4 * e / n - o[0], 9 * t / n - o[1]];
}
var $e = 500, et = 61, tt = 450 / 60, nt = [
	2500,
	3200,
	4e3,
	5500,
	6500,
	1e4
];
function rt() {
	let e = [];
	for (let t = 0; t < et; t++) {
		let [n, r] = Ze(1e6 / ($e - t * tt));
		e.push(Qe(n, r));
	}
	return {
		points: e,
		ticks: nt.map((e) => {
			let [t, n] = Ze(e), [r, i] = Qe(t, n);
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
var it = 255, at = 100, ot = "−";
function st(e, t, n, r, i) {
	if (i === null || n.width <= 0 || n.height <= 0 || i.w <= 0 || i.h <= 0) return null;
	let a = r / n.width, o = (e - n.left) * a, s = (t - n.top) * a, c = (o - i.x) / i.w, l = (s - i.y) / i.h;
	return c < 0 || c > 1 || l < 0 || l > 1 ? null : {
		x: c,
		y: l
	};
}
function ct(e, t) {
	let { data: n, floats: r, width: i, height: a } = e, o = Math.max(0, Math.min(i - 1, Math.floor(t.x * i))), s = (Math.max(0, Math.min(a - 1, Math.floor(t.y * a))) * i + o) * 4;
	return r === void 0 ? [
		n[s] / it,
		n[s + 1] / it,
		n[s + 2] / it
	] : [
		r[s],
		r[s + 1],
		r[s + 2]
	];
}
function lt(e, t, n) {
	let [r, i] = e.projectEncoded(...t), a = Math.hypot(r, i) / n;
	return {
		x: r,
		y: i,
		text: e.readout(r, i, a)
	};
}
function ut(e, t, n, r) {
	let [i, a] = Le(t, n, r), o = Math.hypot(i, a) / r.unit;
	return e.readout(i, a, o);
}
function A(e) {
	let t = Math.round(at * e);
	return t < 0 ? ot + String(-t) : String(Math.abs(t));
}
function dt(e, t) {
	let [n, r, i] = t;
	return e === "luma" ? `Y ${A(s(n, r, i))} %` : `R ${A(n)}  G ${A(r)}  B ${A(i)} %`;
}
//#endregion
//#region src/runtime.ts
var ft = null;
function pt(e) {
	ft = e;
}
function j() {
	if (ft === null) throw Error("[vectorscope] api() called before activate()");
	return ft;
}
function M(e, t, ...n) {
	return j().react.createElement(e, t, ...n);
}
//#endregion
//#region src/store.ts
var mt = null;
function ht() {
	mt = j().stores.create((e, t) => ({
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
function N() {
	if (mt === null) throw Error("[vectorscope] store() called before activate()");
	return mt;
}
//#endregion
//#region src/HoverOverlay.ts
var P = 0;
function gt() {
	let { useEffect: e, useRef: t } = j().react, n = t(null), r = j().develop.useDevelopOverlay(), i = N()((e) => e.panels);
	return e(() => {
		let e = n.current, t = r.rect;
		if (e === null || t === null || i === 0) return;
		let a = P, o = null, s = () => {
			N().getState().setHoverUv(null);
		}, c = () => {
			a = P;
			let n = o;
			if (o = null, n === null) return;
			let r = e.getBoundingClientRect();
			N().getState().setHoverUv(st(n.clientX, n.clientY, r, e.clientWidth, t));
		}, l = (e) => {
			o = e, a === P && (a = requestAnimationFrame(c));
		};
		window.addEventListener("pointermove", l);
		let u = document.documentElement;
		return u.addEventListener("pointerleave", s), window.addEventListener("blur", s), () => {
			window.removeEventListener("pointermove", l), u.removeEventListener("pointerleave", s), window.removeEventListener("blur", s), a !== P && cancelAnimationFrame(a), s();
		};
	}, [
		r.rect,
		r.nonce,
		i
	]), M("div", {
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
var _t = {
	low: 192,
	medium: 320,
	high: 512
}, vt = [
	"vector",
	"wave",
	"parade"
], yt = ["luma", "rgb"], F = ["linear", "log"], I = [
	1,
	2,
	4
], bt = [
	"low",
	"medium",
	"high"
], L = {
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
}, xt = [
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
], St = .25, Ct = 4;
function wt(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function R(e, t, n) {
	return t.includes(e) ? e : n;
}
function Tt(e, t) {
	return typeof e == "boolean" ? e : t;
}
function Et(e, t) {
	return typeof e != "number" || !Number.isFinite(e) ? t : wt(e, St, Ct);
}
function Dt(e, t) {
	switch (e) {
		case "scope": return R(t, vt, L.scope);
		case "model": return R(t, ve, L.model);
		case "trace": return R(t, yt, L.trace);
		case "scale": return R(t, F, L.scale);
		case "zoom": return R(t, I, L.zoom);
		case "range": return R(t, l, L.range);
		case "sampleSize": return R(t, bt, L.sampleSize);
		case "intensity": return Et(t, L.intensity);
		default: return Tt(t, L[e]);
	}
}
function Ot(e, t, n) {
	e[t] = n;
}
function kt(e) {
	let t = { ...L };
	for (let n of xt) Ot(t, n, Dt(n, e(n, L[n])));
	return t;
}
var At = [
	{
		key: "sampleSize",
		label: "Sample resolution",
		hint: "Long edge of the frame sampled after each render.",
		type: "select",
		default: L.sampleSize,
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
		default: L.intensity,
		min: St,
		max: Ct,
		step: .25
	},
	{
		key: "showRing",
		label: "Hue ring",
		hint: "The hue circle at the rim, coloured from the gamut outline.",
		type: "boolean",
		default: L.showRing
	},
	{
		key: "showTargets",
		label: "Colour-bar targets",
		hint: "75 % and 100 % boxes for R, Mg, B, Cy, G, Yl.",
		type: "boolean",
		default: L.showTargets
	},
	{
		key: "showSkin",
		label: "Skin-tone line",
		hint: "The mean direction of the ColorChecker skin patches.",
		type: "boolean",
		default: L.showSkin
	},
	{
		key: "showGamut",
		label: "Gamut outline",
		hint: "The reach of sRGB in the current model.",
		type: "boolean",
		default: L.showGamut
	},
	{
		key: "showGrid",
		label: "Grid",
		hint: "Axes and rings at 25, 50 and 75 % of the gamut reach.",
		type: "boolean",
		default: L.showGrid
	},
	{
		key: "showLocus",
		label: "Planckian locus",
		hint: "Blackbody colours from 2000 to 20000 K, in CIE u′v′ only.",
		type: "boolean",
		default: L.showLocus
	},
	{
		key: "showLevels",
		label: "Level lines",
		hint: "0 to 100 % lines behind the luma and RGB traces.",
		type: "boolean",
		default: L.showLevels
	}
];
function z() {
	return kt(j().settings.get);
}
function B(e, t) {
	j().settings.set(e, t);
}
function jt() {
	for (let e of xt) B(e, L[e]);
}
function V(e) {
	return e.scope === "parade" ? "rgb" : e.trace;
}
function Mt() {
	let { useState: e, useEffect: t } = j().react, [n, r] = e(z);
	return t(() => j().settings.onChange(() => r(z())), []), n;
}
var H = null;
function Nt(e, t) {
	if (e.width < 2 || e.height < 2) return null;
	let n = Math.min(1, t / Math.max(e.width, e.height)), r = Math.max(1, Math.round(e.width * n)), i = Math.max(1, Math.round(e.height * n));
	H === null ? H = new OffscreenCanvas(r, i) : (H.width !== r || H.height !== i) && (H.width = r, H.height = i);
	let a = H.getContext("2d", { willReadFrequently: !0 });
	if (a === null) return null;
	a.clearRect(0, 0, r, i), a.drawImage(e, 0, 0, r, i);
	let { data: o } = a.getImageData(0, 0, r, i);
	return {
		data: o,
		width: r,
		height: i
	};
}
function Pt(e) {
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
function Ft(e) {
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
function It(e) {
	let t = 0, n = null;
	return () => {
		t++, t === 1 && (n = e());
		let r = !1;
		return () => {
			r || (r = !0, t--, t === 0 && (n?.(), n = null));
		};
	};
}
var Lt = {
	encoding: "perceptual",
	primaries: "rec709"
};
function Rt() {
	let { develop: e } = j(), t = e.captureFloatFrame !== void 0;
	return Ft({
		develop: j().stores.useDevelopStore,
		capture: (t) => e.captureFrame(t),
		readback: (e) => Nt(e, _t[z().sampleSize]),
		captureFloat: t ? (t) => e.captureFloatFrame(t, {
			space: Lt,
			point: "pre-output",
			maxEdge: _t[z().sampleSize]
		}) : void 0,
		readbackFloat: t ? Pt : void 0,
		publish: (e) => N().getState().setSample(e),
		watchResample: (e) => j().settings.onChange((t) => {
			t === "sampleSize" && e();
		})
	});
}
var zt = It(Rt), Bt = "--sl-text-xs", Vt = 10, Ht = "sl-larger-text", Ut = 12 / Vt;
function Wt(e) {
	let t = Number.parseFloat(e);
	return Number.isFinite(t) && t > 0 ? t / Vt : 1;
}
function Gt() {
	let e = document.documentElement, t = getComputedStyle(e).getPropertyValue(Bt);
	return t.trim() === "" ? e.classList.contains(Ht) ? Ut : 1 : Wt(t);
}
var Kt = 16;
function qt(e) {
	return Math.ceil(Kt * e);
}
function U(e, t) {
	return Math.round(e * t);
}
//#endregion
//#region src/density.ts
var Jt = 128, Yt = 384;
function Xt(e, t) {
	return Math.min(t, Math.min(Yt, Math.max(Jt, Math.round(Math.sqrt(e)))));
}
function Zt(e, t, n) {
	return Math.min(n, Math.max(t, e));
}
function Qt(e, t, n) {
	return t * n + e;
}
function $t(e, t, n, r, i) {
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
		let g = k(u, d, n);
		if (g === null) continue;
		let [_, v] = g;
		if (!Number.isFinite(_) || !Number.isFinite(v)) continue;
		let y = Zt(Math.round(m + _ * h), 0, i - 1), b = Zt(Math.round(m - v * h), 0, i - 1);
		p[Qt(y, b, i)]++;
	}
	return {
		size: i,
		counts: p,
		total: d
	};
}
var en = 8;
function tn(e, t, n, r) {
	return 1 - Math.exp(-e * r * t / (en * n));
}
function W(e, t, n) {
	return [
		e[0] + (t[0] - e[0]) * n,
		e[1] + (t[1] - e[1]) * n,
		e[2] + (t[2] - e[2]) * n
	];
}
var nn = 360, rn = .5, an = .4;
function on(e, t, n, r) {
	let { size: i, counts: a, total: o } = e, s = i * i, c = new Uint8ClampedArray(s * 4), l = i / 2, u = l - .5;
	for (let e = 0; e < i; e++) for (let d = 0; d < i; d++) {
		let f = a[Qt(d, e, i)];
		if (f === 0) continue;
		let p = tn(f, s, o, r), m = Qt(d, e, i) * 4;
		if (c[m + 3] = Math.round(255 * p), t === null) {
			c[m] = n.ink[0], c[m + 1] = n.ink[1], c[m + 2] = n.ink[2];
			continue;
		}
		let h = d - l, g = l - e, _ = Math.hypot(h, g) / u, v = Math.round(b(h, g)) % nn, y = [
			t[v * 3],
			t[v * 3 + 1],
			t[v * 3 + 2]
		], x = W(W(n.neutral, y, Math.min(1, _ / rn)), n.lift, an * p);
		c[m] = Math.round(x[0]), c[m + 1] = Math.round(x[1]), c[m + 2] = Math.round(x[2]);
	}
	return c;
}
//#endregion
//#region src/clear-space.ts
function sn(e, t, n) {
	let r = Math.max(0, Math.abs(e - n.x) - n.w / 2), i = Math.max(0, Math.abs(t - n.y) - n.h / 2);
	return Math.hypot(r, i);
}
function cn(e, t, [n, r]) {
	let i = r[0] - n[0], a = r[1] - n[1], o = i * i + a * a, s = o === 0 ? 0 : Math.max(0, Math.min(1, ((e - n[0]) * i + (t - n[1]) * a) / o));
	return Math.hypot(e - (n[0] + s * i), t - (n[1] + s * a));
}
function ln([e, t], n) {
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
function un(e, t) {
	if (ln(e, t)) return 0;
	let [n, r] = e, i = Math.min(sn(n[0], n[1], t), sn(r[0], r[1], t));
	for (let n of [-1, 1]) for (let r of [-1, 1]) i = Math.min(i, cn(t.x + n * t.w / 2, t.y + r * t.h / 2, e));
	return i;
}
function dn(e, t, n, r) {
	let i = sn(e, t, r), a = Math.hypot(Math.abs(r.x - e) + r.w / 2, Math.abs(r.y - t) + r.h / 2);
	return n < i ? i - n : n > a ? n - a : 0;
}
function fn(e) {
	let t = e / 2;
	return {
		cx: t,
		cy: t,
		r: t - 10
	};
}
function pn(e) {
	return {
		unit: Ee(D[e.model]).unit,
		scale: e.scale,
		zoom: e.zoom
	};
}
var G = Math.PI * 2, K = 360, mn = 1, hn = .18, gn = .45, _n = .6, vn = .85, yn = .5, q = 5, bn = 4, xn = 9, Sn = 2, Cn = .5, wn = 3, Tn = [4, 3], En = 3, Dn = 72, On = 3, kn = 5, An = 1.5;
function jn(e) {
	return `rgb(${e[0]}, ${e[1]}, ${e[2]})`;
}
function J(e, t, n) {
	e.globalAlpha = n, e.strokeStyle = t, e.lineWidth = mn;
}
function Y(e, t, n) {
	return [e.cx + t * e.r, e.cy - n * e.r];
}
function Mn(e) {
	return [[[e.cx - e.r, e.cy], [e.cx + e.r, e.cy]], [[e.cx, e.cy - e.r], [e.cx, e.cy + e.r]]];
}
function Nn(e, t) {
	return Ge.map((e) => Pe(e, t.scale) * t.zoom).filter((e) => e <= 1).map((t) => t * e.r);
}
function Pn(e, t, n, r) {
	e.save(), J(e, r, hn), e.beginPath();
	for (let [n, r] of Mn(t)) e.moveTo(n[0], n[1]), e.lineTo(r[0], r[1]);
	for (let r of n) e.moveTo(t.cx + r, t.cy), e.arc(t.cx, t.cy, r, 0, G);
	e.stroke(), e.restore();
}
function Fn(e, t, n) {
	let r = [], i = t.points.length / 2;
	for (let a = 0; a < i; a++) {
		let i = t.points[a * 2], o = t.points[a * 2 + 1], s = Math.hypot(i, o);
		if (s === 0) continue;
		let c = Math.min(1, Pe(s / n.unit, n.scale) * n.zoom);
		r.push(Y(e, i / s * c, o / s * c));
	}
	return r;
}
function In(e, t, n) {
	if (t.length !== 0) {
		e.save(), J(e, n, gn), e.beginPath(), e.moveTo(t[0][0], t[0][1]);
		for (let [n, r] of t.slice(1)) e.lineTo(n, r);
		e.closePath(), e.stroke(), e.restore();
	}
}
function Ln(e, t) {
	let n = [];
	for (let t = 1; t < e.length; t++) n.push([e[t - 1], e[t]]);
	return t && e.length > 2 && n.push([e[e.length - 1], e[0]]), n;
}
function X(e, t, n, r) {
	return (Math.abs(e) * n + Math.abs(t) * r) / 2;
}
function Rn(e, t, n, r, i) {
	e.save(), J(e, i, 1);
	let a = /* @__PURE__ */ new Map(), o = [];
	for (let i of Ve(n)) {
		let n = k(i.x, i.y, r);
		if (n === null) continue;
		let s = Y(t, n[0], n[1]), c = i.level === 1 ? q : bn;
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
function zn(e, t) {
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
function Bn(e) {
	if (e.outer === null) return null;
	let { ux: t, uy: n, outer: r } = e;
	return [X(t, n, bn, bn), r - X(t, n, q, q)];
}
function Vn(e, t, n) {
	let r = Bn(e);
	if (r === null) return !1;
	let i = 2 * (X(e.ux, e.uy, t, n) + Cn * n);
	return r[1] - r[0] >= i;
}
function Hn(e, t) {
	let n = Bn(e), r = n === null ? 0 : (n[0] + n[1]) / 2;
	return [t[0] + e.ux * r, t[1] + e.uy * r];
}
var Un = [1, -1], Wn = 32, Gn = Array.from({ length: 23 }, (e, t) => (t - 11) * Math.PI / 24), Kn = .25;
function qn(e, t, n, r, i, a, o) {
	let { ux: s, uy: c } = t, l = n * c, u = -n * s, d = Math.cos(r) * l + Math.sin(r) * s, f = Math.cos(r) * u + Math.sin(r) * c, p = X(d, f, q, q) + i + X(d, f, a, o), m = p * Math.cos(r), h = e.r - On / 2 - Sn, g = m + X(l, u, a, o), _ = Math.sqrt(Math.max(0, h * h - g * g)) - X(s, c, a, o), v = Math.min(t.radius + (t.outer ?? 0) / 2 + p * Math.sin(r), _);
	return [e.cx + s * v + l * m, e.cy + c * v + u * m];
}
function Jn([e, t], n, r, i, a) {
	let o = Math.max(0, Math.abs(e - i[0]) - (n + a) / 2), s = Math.max(0, Math.abs(t - i[1]) - (r + a) / 2);
	return Math.hypot(o, s);
}
function Yn(e, t, n, r) {
	let i = Jn(t, n, r, e.inner, bn);
	return e.outer === null ? [i] : [i, Jn(t, n, r, e.outer, q)];
}
function Xn(e, t, n, r, i) {
	let a = Math.min(...Yn(t, n, r, i)), o = e.flatMap((e) => e === t ? [] : Yn(e, n, r, i));
	return {
		ownGap: a,
		margin: Math.min(Infinity, ...o) - a
	};
}
function Zn(e) {
	return e.outer === null ? [e.inner] : [e.inner, e.outer];
}
function Qn(e, t) {
	let n = O.findIndex((t) => t.label === e), r = O.findIndex((e) => e.label === t), i = Math.abs(n - r);
	return i === 1 || i === O.length - 1;
}
function $n(e, t, n) {
	let r = Zn(n), i = t.flatMap((e) => Qn(e.label, n.label) ? Zn(e).flatMap((e) => r.map((t) => [t, e])) : []);
	return {
		segments: [...e.segments, ...i],
		rings: e.rings
	};
}
function er(e, t, n, r) {
	let i = r;
	for (let r of t.rings) i = Math.min(i, dn(e.cx, e.cy, r, n));
	let a = n.x - n.w / 2 - i, o = n.x + n.w / 2 + i, s = n.y - n.h / 2 - i, c = n.y + n.h / 2 + i;
	for (let e of t.segments) {
		let [t, r] = e;
		Math.max(t[0], r[0]) < a || Math.min(t[0], r[0]) > o || Math.max(t[1], r[1]) < s || Math.min(t[1], r[1]) > c || (i = Math.min(i, un(e, n)));
	}
	return i;
}
function tr(e, t) {
	return e.boxes < t.boxes || e.boxes === t.boxes && e.lines < t.lines;
}
function nr(e, t, n, r, i, a, o) {
	let s = Cn * o, c = Kn * o, l = qn(e, r, Un[0], 0, s, a, o), u = {
		boxes: Infinity,
		lines: Infinity
	};
	for (let d = 0; d <= Wn; d++) {
		let f = null, p = -Infinity;
		for (let m of Gn) for (let h of Un) {
			let g = qn(e, r, h, m, s * (1 + d / 4), a, o), { ownGap: _, margin: v } = Xn(t, n, g, a, o), y = Math.max(0, s - _) + Math.max(0, s - v);
			if (y > u.boxes) continue;
			let b = er(e, i, {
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
			} else tr(x, u) && (l = g, u = x);
		}
		if (f !== null) return f;
	}
	return l;
}
function rr(e, t) {
	return `${e}px ${t}`;
}
function ir(e, t) {
	e.save(), e.font = t;
	let n = new Map(O.map((t) => [t.label, e.measureText(t.label).width]));
	return e.restore(), n;
}
function ar(e, t, n, r, i) {
	let a = t.flatMap((i) => {
		let a = zn(e, i);
		return a === null ? [] : [{
			pair: i,
			axis: a,
			width: r.get(i.label) ?? 0,
			lines: $n(n, t, i)
		}];
	}), o = Kn * i, s = a.every(({ pair: t, axis: n, width: r, lines: a }) => {
		if (!Vn(n, r, i)) return !1;
		let [s, c] = Hn(n, t.inner);
		return er(e, a, {
			x: s,
			y: c,
			w: r,
			h: i
		}, o) >= o;
	});
	return a.map(({ pair: n, axis: r, width: a, lines: o }) => {
		let [c, l] = s ? Hn(r, n.inner) : nr(e, t, n, r, o, a, i);
		return {
			text: n.label,
			x: c,
			y: l
		};
	});
}
var or = null;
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
	a.save(), a.setTransform(1, 0, 0, 1, 0, 0), a.globalCompositeOperation = "source-over", a.clearRect(0, 0, e.width, e.height), a.imageSmoothingEnabled = !0, a.drawImage(t, 0, 0, e.width, e.height), a.setTransform(o, 0, 0, o, -(n.cx - n.r) * o, -(n.cy - n.r) * o), a.globalCompositeOperation = "destination-out", cr(a, i), a.lineWidth = wn, a.lineJoin = "round";
	for (let { text: e, x: t, y: n } of r) a.strokeText(e, t, n), a.fillText(e, t, n);
	return a.restore(), e;
}
function dr(e, t) {
	let [n, r] = We(t);
	return [[e.cx, e.cy], Y(e, n, r)];
}
function fr(e, [t, n], r) {
	e.save(), J(e, r, _n), e.setLineDash(Tn), e.beginPath(), e.moveTo(t[0], t[1]), e.lineTo(n[0], n[1]), e.stroke(), e.restore();
}
var pr = null;
function mr() {
	return pr === null && (pr = rt()), pr;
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
		let o = k(i, a, t);
		if (o === null) {
			r = null;
			continue;
		}
		r === null && (r = [], n.push(r)), r.push(Y(e, o[0], o[1]));
	}
	let i = n.flat(), a = En / 2, o = [];
	for (let n of mr().ticks) {
		let r = k(n.x, n.y, t);
		if (r === null) continue;
		let [s, c] = Y(e, r[0], r[1]), l = hr(i, s, c);
		l !== null && o.push([[s - l[0] * a, c - l[1] * a], [s + l[0] * a, c + l[1] * a]]);
	}
	return {
		runs: n,
		ticks: o
	};
}
function _r(e, { runs: t, ticks: n }, r) {
	e.save(), J(e, r, _n), e.beginPath();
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
	let n = t % K * 3;
	return `rgb(${e[n]}, ${e[n + 1]}, ${e[n + 2]})`;
}
function br(e, t, n) {
	let r = e.createConicGradient(0, t.cx, t.cy);
	for (let e = 0; e <= Dn; e++) {
		let t = e / Dn, i = (K - t * K) % K;
		r.addColorStop(t, yr(n, Math.round(i)));
	}
	e.save(), e.globalAlpha = vn, e.strokeStyle = r, e.lineWidth = On, e.beginPath(), e.arc(t.cx, t.cy, t.r, 0, G), e.stroke(), e.restore();
}
function xr(e, t, n, r, i) {
	e.save(), e.globalAlpha = yn, e.strokeStyle = jn(r.lift), e.lineWidth = 3.5, e.beginPath(), e.arc(t, n, kn, 0, G), e.stroke(), e.globalAlpha = 1, e.strokeStyle = i, e.lineWidth = An, e.beginPath(), e.arc(t, n, kn, 0, G), e.stroke(), e.restore();
}
function Sr(e, t, n, r, i) {
	let a = n.cx - n.r;
	e.save(), e.fillStyle = i, e.font = `${U(10, t.textScale)}px ${t.mono}`, e.textAlign = "left", e.textBaseline = "middle", e.fillText(r, a, t.width + qt(t.textScale) / 2, t.width - 2 * a), e.restore();
}
function Cr(e, t, n, r, i, a) {
	let { sample: o, hoverUv: s, cursor: c } = t;
	if (o !== null && s !== null) {
		let c = lt(r, ct(o, s), i.unit), l = k(c.x, c.y, i);
		if (l !== null) {
			let [r, i] = Y(n, l[0], l[1]);
			xr(e, r, i, t.palette, a);
		}
		Sr(e, t, n, c.text, a);
		return;
	}
	c !== null && Math.hypot(c[0], c[1]) <= 1 && Sr(e, t, n, ut(r, c[0], c[1], i), a);
}
function wr(e, t) {
	let { prefs: n } = t, r = fn(t.width);
	if (r.r <= 0) return;
	let i = D[n.model], a = Ee(i), o = pn(n), s = jn(t.palette.ink), c = n.showGrid ? Nn(r, o) : [], l = n.showGamut ? Fn(r, a, o) : [], u = n.showSkin ? dr(r, i) : null, d = n.showLocus && i.id === "uv" ? gr(r, o) : null;
	n.showGrid && Pn(e, r, c, s), n.showGamut && In(e, l, s);
	let f = n.showTargets ? Rn(e, r, i, o, s) : [];
	u !== null && fr(e, u, s), d !== null && _r(e, d, s);
	let p = U(xn, t.textScale), m = rr(p, t.mono), h = ir(e, m), g = sr(t, m, h);
	(or === null || or.key !== g) && (or = {
		key: g,
		labels: ar(r, f, {
			segments: [
				...n.showGrid ? Mn(r) : [],
				...Ln(l, !0),
				...u === null ? [] : [u],
				...d === null ? [] : [...d.runs.flatMap((e) => Ln(e, !1)), ...d.ticks]
			],
			rings: c
		}, h, p)
	});
	let _ = or.labels;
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
			let h = tn(m, u, l, n), g = ((a - 1 - d) * i + p) * 4;
			f[g + 3] = Math.round(255 * h);
			let _;
			_ = o === 3 ? Tr[e] : r && c !== null ? W([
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
	return V(t) === "luma" ? [{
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
	let o = ct(i, a);
	e.save(), e.globalAlpha = Gr, e.strokeStyle = r, e.lineWidth = Hr, e.beginPath();
	for (let n of t.lanes) {
		let r = Zr(t, n, a.x);
		e.moveTo(r, t.y0), e.lineTo(r, t.y0 + t.height);
	}
	e.stroke(), e.globalAlpha = 1;
	for (let i of ti(t, n.prefs, o, r)) e.fillStyle = i.colour, e.beginPath(), e.arc(Zr(t, i.lane, a.x), Xr(t, i.level), qr / 2, 0, Jr), e.fill();
	e.fillStyle = r, e.font = `${U(10, n.textScale)}px ${n.mono}`, e.textAlign = "left", e.textBaseline = "middle";
	let s = dt(V(n.prefs), o);
	e.fillText(s, t.x0, n.height + qt(n.textScale) / 2, n.width - t.x0), e.restore();
}
function ri(e, t) {
	let n = Br(t.width, t.height, t.prefs.scope);
	if (n.width <= 0 || n.height <= 0) return;
	let r = Yr(t.palette.ink);
	t.prefs.showLevels && Qr(e, n, r, `${U(Kr, t.textScale)}px ${t.mono}`), ei(e, n, t), ni(e, n, t, r);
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
			neutral: mi(W(e, t, pi)),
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
	let n = je(Ee(e));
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
		V(t),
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
	return [Ti(on($t(e, D[t.model], pn(t), t.range, i), t.colorize ? r : null, n, t.intensity), i, i)];
}
function Di(e, t, n, r, i) {
	return Lr(Nr(e, V(t), t.colorize, r, i), n, t.intensity, t.colorize).map((e) => Ti(e, r, i));
}
function Oi(e, t) {
	if (t <= 0) return null;
	let n = e.current ?? document.createElement("canvas");
	return e.current = n, n.width !== t && (n.width = t), n.height !== t && (n.height = t), n;
}
var ki = 240, Ai = 4, ji = "Hover the image to place its pixel on the scope", Mi = {
	vector: "Vectorscope of the open photo",
	wave: "Waveform of the open photo",
	parade: "RGB parade of the open photo"
};
function Ni({ prefs: e }) {
	let { useEffect: t, useRef: n, useState: r } = j().react, i = n(null), a = n(null), o = n(null), s = n(null), c = n({
		sample: null,
		id: 0
	}), l = j().i18n.useT(), [u, d] = r(ki), [f, p] = r(0), [m, h] = r(1), [g, _] = r(null), v = N()((e) => e.sample), y = N()((e) => e.hoverUv), b = e.scope === "vector" ? u : oi(u), x = b + qt(m);
	t(() => {
		let e = i.current;
		if (e === null) return;
		let t = new ResizeObserver((e) => {
			let t = Math.round(e[0].contentRect.width);
			t > 0 && d(t);
		});
		return t.observe(e), () => t.disconnect();
	}, []), t(() => (h(Gt()), _i(j().stores.useThemeStore, () => {
		p((e) => e + 1), h(Gt());
	})), []), t(() => {
		let t = a.current;
		if (t === null) return;
		let n = t.getContext("2d");
		if (n === null) return;
		let r = window.devicePixelRatio || 1, i = Math.round(u * r), l = Math.round(x * r);
		t.width !== i && (t.width = i), t.height !== l && (t.height = l), n.setTransform(r, 0, 0, r, 0, 0), n.clearRect(0, 0, u, x);
		let { palette: d, dark: f } = gi(t), p = yi(), h = Si(c, v);
		if (e.scope === "vector") {
			let t = fn(u), i = xi(D[e.model]), a = v === null ? 0 : Xt(v.width * v.height, Math.round(t.r * 2 * r)), c = v !== null && a > 0 ? wi(o, Ci(h, e, String(a), f), () => Ei(v, e, d, i, a))[0] : null, l = c === null ? null : Oi(s, Math.round(t.r * 2 * r));
			wr(n, {
				width: u,
				prefs: e,
				sample: v,
				hoverUv: y,
				cursor: g,
				hues: i,
				density: c,
				palette: d,
				mono: p,
				textScale: m,
				scratch: l
			});
			return;
		}
		let _ = Br(u, b, e.scope), S = Math.round(_.lanes[0].width * r), C = Math.round(_.height * r), w = v === null ? null : Or(v, S, C), ee = v !== null && w !== null && w.width > 0 && w.height > 0 ? wi(o, Ci(h, e, `${w.width}x${w.height}`, f), () => Di(v, e, d, w.width, w.height)) : [];
		ri(n, {
			width: u,
			height: b,
			prefs: e,
			sample: v,
			hoverUv: y,
			layers: ee,
			palette: d,
			dark: f,
			mono: p,
			textScale: m
		});
	}, [
		v,
		y,
		g,
		e,
		u,
		f,
		m
	]);
	function S(t) {
		let n = t.currentTarget, r = fn(u);
		if (e.scope !== "vector" || r.r <= 0) {
			_(null);
			return;
		}
		let i = n.getBoundingClientRect();
		if (i.width <= 0) return;
		let a = n.clientWidth / i.width, o = (t.clientX - i.left) * a, s = (t.clientY - i.top) * a;
		_([(o - r.cx) / r.r, (r.cy - s) / r.r]);
	}
	return M("div", {
		ref: i,
		style: { width: "100%" }
	}, M("canvas", {
		ref: a,
		title: l(ji),
		role: "img",
		"aria-label": l(Mi[e.scope]),
		onPointerMove: S,
		onPointerLeave: () => _(null),
		style: {
			width: u,
			height: x,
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
}, Wi = "Isolate a tonal range, as the Colour Grading wheels split it", Gi = "{range}. Isolate a tonal range, as the Colour Grading wheels split it", Ki = "Colour the trace by hue";
function $(e, t, n) {
	let r = t.find((t) => t === e);
	r !== void 0 && n(r);
}
function qi(e) {
	let t = Number(e), n = I.find((e) => e === t);
	n !== void 0 && B("zoom", n);
}
function Ji(e, t = j().i18n.t) {
	return vt.map((n) => ({
		value: n,
		label: t(e ? Li[n] : Ii[n]),
		title: t(Ii[n])
	}));
}
function Yi(e, t = j().i18n.t) {
	return l.map((n) => ({
		value: n,
		label: t(e ? Ui[n] : Hi[n]),
		title: e ? t(Gi, { range: t(Hi[n]) }) : t(Wi)
	}));
}
function Xi(e, t, n) {
	return e === null ? n > t + 1 ? n : null : t >= e ? null : e;
}
function Zi(e) {
	let { useLayoutEffect: t, useRef: n, useState: r } = j().react, i = n(null), [a, o] = r({
		epoch: e,
		need: null
	}), s = a.epoch === e ? a.need : null;
	return t(() => {
		let t = i.current, n = t?.firstElementChild ?? null;
		if (t === null || n === null) return;
		let r = Xi(s, t.clientWidth, n.scrollWidth);
		(r !== s || a.epoch !== e) && o({
			epoch: e,
			need: r
		});
	}), {
		ref: i,
		compact: s !== null
	};
}
function Qi(e, t, n) {
	let { SegmentedControl: r } = j().ui;
	return M(r, {
		size: "sm",
		value: e.scope,
		options: Ji(t, n),
		onChange: (e) => $(e, vt, (e) => B("scope", e))
	});
}
function $i(e, t) {
	let { Select: n } = j().ui;
	return M(n, {
		value: e.model,
		ariaLabel: t("Colour model"),
		title: D[e.model].label,
		options: ve.map((e) => ({
			value: e,
			label: D[e].label
		})),
		onChange: (e) => $(e, ve, (e) => B("model", e))
	});
}
function ea(e, t) {
	let { Select: n } = j().ui;
	return M(n, {
		value: e.trace,
		ariaLabel: t("Trace"),
		options: yt.map((e) => ({
			value: e,
			label: t(Ri[e])
		})),
		onChange: (e) => $(e, yt, (e) => B("trace", e))
	});
}
function ta(e, t) {
	return e.scope === "vector" ? $i(e, t) : e.scope === "wave" ? ea(e, t) : null;
}
function na(e) {
	return e.scope === "vector" || V(e) === "luma";
}
function ra(e, t) {
	let { Button: n, Row: r } = j().ui, i = ta(e, t), a = na(e) ? M(n, {
		size: "md",
		active: e.colorize,
		title: t(Ki),
		onClick: () => B("colorize", !e.colorize)
	}, t("Colourize")) : null;
	return i === null && a === null ? null : M(r, {
		gap: Pi,
		align: "stretch"
	}, i === null ? null : M("div", { style: {
		flex: "1 1 auto",
		minWidth: 0,
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr)"
	} }, i), a);
}
function ia(e, t) {
	let { Row: n, SegmentedControl: r } = j().ui;
	return M(n, { gap: Pi }, M("div", { style: {
		flex: `${F.length} 1 0`,
		minWidth: 0
	} }, M(r, {
		size: "sm",
		value: e.scale,
		options: F.map((e) => ({
			value: e,
			label: t(zi[e]),
			title: t(Bi[e])
		})),
		onChange: (e) => $(e, F, (e) => B("scale", e))
	})), M("div", { style: {
		flex: `${I.length} 1 0`,
		minWidth: 0
	} }, M(r, {
		size: "sm",
		value: String(e.zoom),
		options: I.map((e) => ({
			value: String(e),
			label: Vi[e]
		})),
		onChange: qi
	})));
}
function aa(e, t, n) {
	let { SegmentedControl: r } = j().ui;
	return M(r, {
		size: "sm",
		value: e.range,
		options: Yi(t, n),
		onChange: (e) => $(e, l, (e) => B("range", e))
	});
}
function oa() {
	let { useEffect: e, useRef: t, useState: n } = j().react, r = Mt(), i = j().i18n.useT(), a = j().i18n.useLanguage(), { Stack: o } = j().ui, s = t(null), [, c] = n(0), [l, u] = n(0), d = Zi(`${l}|${a}`), f = Zi(`${l}|${a}`);
	e(() => {
		let e = zt();
		return N().getState().retainPanel(), () => {
			e(), N().getState().releasePanel();
		};
	}, []), e(() => {
		let e = s.current;
		if (e === null) return;
		let t = new ResizeObserver((e) => c(Math.round(e[0].contentRect.width)));
		return t.observe(e), () => t.disconnect();
	}, []), e(() => _i(j().stores.useThemeStore, () => u((e) => e + 1)), []);
	let p = r.scope === "vector";
	return M("div", { ref: s }, M(o, {
		gap: Pi,
		style: {
			padding: Fi,
			userSelect: "text"
		}
	}, M("div", { ref: d.ref }, Qi(r, d.compact, i)), M(Ni, { prefs: r }), ra(r, i), p ? ia(r, i) : null, p ? M("div", { ref: f.ref }, aa(r, f.compact, i)) : null));
}
//#endregion
//#region src/index.ts
var sa = "vectorscope.panel", ca = "vectorscope.hover", la = "Vectorscope", ua = 1.5, da = 268, fa = 40;
function pa(e) {
	pt(e), ht(), e.registerPanel({
		id: sa,
		title: la,
		component: oa,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: ua,
			width: da
		},
		modules: ["develop"],
		onReset: jt
	}), e.registerSlot({
		id: ca,
		slot: "develop-canvas-overlay",
		component: gt,
		order: fa
	}), e.registerSettings({
		title: la,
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
		fields: [...At]
	});
}
function ma() {
	try {
		let e = N().getState();
		e.setSample(null), e.setHoverUv(null), j().unregisterSlot(ca);
	} catch {}
}
//#endregion
export { ca as HOVER_ID, sa as PANEL_ID, pa as activate, ma as deactivate };

//# sourceMappingURL=index.js.map