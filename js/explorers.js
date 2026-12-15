/* Interactive explorers. Everything here is the closed-form Gaussian
   reference model of the survey (Sections 4-6), with constant beta = 5:
     alpha_t^2 = exp(-beta t),   sigma_t^2 = 1 - exp(-beta t)
     rho_k(t)  = alpha_t^2 c_k / (sigma_t^2 q_k)
     h_k(t)    = rho_k / (1 + rho_k)            (fraction of variance explained)
     V_k(t)    = c_k / (1 + rho_k)              (posterior variance)            */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const BETA = 5;
  const C = { ink: "#26303B", accent: "#AC2B37", steel: "#476B88", faint: "#8A949C", grid: "#E4E2DC", obs: "#B7BDC3", wash: "rgba(172,43,55,.08)" };
  const FONT = '12px "Noto Sans", Arial, sans-serif';

  /* ---------- tiny canvas plotting helper ---------- */
  function prep(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = Number(canvas.getAttribute("height"));
    if (!w) return null;
    canvas.style.height = h + "px";
    if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  function frame(g, o) {
    const { ctx, w, h } = g;
    const box = { l: 52, r: w - 14, t: 30, b: h - 38 };
    const ylog = !!o.ylog;
    const fy = (v) => ylog ? Math.log10(v) : v;
    const X = (v) => box.l + (v - o.x[0]) / (o.x[1] - o.x[0]) * (box.r - box.l);
    const Y = (v) => box.b - (fy(v) - fy(o.y[0])) / (fy(o.y[1]) - fy(o.y[0])) * (box.b - box.t);
    ctx.font = FONT; ctx.lineWidth = 1;
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    o.yticks.forEach((v) => {
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(box.l, Y(v)); ctx.lineTo(box.r, Y(v)); ctx.stroke();
      ctx.fillStyle = C.faint; ctx.fillText(o.yfmt ? o.yfmt(v) : String(v), box.l - 8, Y(v));
    });
    ctx.textAlign = "center"; ctx.textBaseline = "top";
    o.xticks.forEach((v) => {
      ctx.strokeStyle = C.grid; ctx.beginPath(); ctx.moveTo(X(v), box.b); ctx.lineTo(X(v), box.b + 4); ctx.stroke();
      ctx.fillStyle = C.faint; ctx.fillText(o.xfmt ? o.xfmt(v) : String(v), X(v), box.b + 7);
    });
    ctx.strokeStyle = "#C9CCC9"; ctx.strokeRect(box.l, box.t, box.r - box.l, box.b - box.t);
    ctx.fillStyle = C.faint; ctx.fillText(o.xlabel, (box.l + box.r) / 2, h - 16);
    ctx.fillStyle = C.ink; ctx.textAlign = "left"; ctx.font = '600 12.5px "Noto Sans", Arial, sans-serif';
    ctx.fillText(o.title, box.l, 9);
    return { box, X, Y };
  }
  function line(g, f, xs, ys, color, width, dash) {
    const { ctx } = g, { box } = f;
    ctx.save();
    ctx.beginPath(); ctx.rect(box.l, box.t, box.r - box.l, box.b - box.t); ctx.clip();
    ctx.beginPath();
    for (let i = 0; i < xs.length; i++) { const x = f.X(xs[i]), y = f.Y(ys[i]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.strokeStyle = color; ctx.lineWidth = width || 2; ctx.lineJoin = "round"; ctx.setLineDash(dash || []);
    ctx.stroke(); ctx.restore();
  }
  const fmt = (v, d) => v.toFixed(d);
  const pow10 = (v) => "10" + String(Math.round(Math.log10(v))).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);

  /* =====================================================================
     1. Spectral ordering (live Figure 3)
     ===================================================================== */
  const K = 128, ks = Array.from({ length: K }, (_, i) => i + 1);
  const SIGNAL = {
    low: (k) => 1 / (1 + (k / 6) ** 2),
    band: (k) => 0.05 + Math.exp(-((k - 70) ** 2) / 200)
  };
  const NOISE = {
    white: () => 1,
    matched: (k, c) => c,
    red: (k) => 1 / (1 + (k / 3) ** 2)
  };
  const ord = { t: 0.03, signal: "low", noise: "white" };

  function ranges(mask) {              // describe which modes satisfy rho >= 1
    const out = []; let start = null;
    for (let i = 0; i <= K; i++) {
      if (i < K && mask[i]) { if (start === null) start = i + 1; }
      else if (start !== null) { out.push(start === i ? String(start) : start + "–" + i); start = null; }
    }
    return out;
  }
  const NOTES = {
    "low|white": "White noise against a decaying spectrum: the ratio c<sub>k</sub>/q<sub>k</sub> falls with frequency, so low frequencies stay estimable longest. This is the familiar coarse-to-fine picture.",
    "band|white": "A band-pass signal under white noise: the last modes to disappear sit near k ≈ 70. The Gaussian argument is unchanged; its conclusion about spatial scale is different.",
    "low|matched": "Noise matched to the signal, q<sub>k</sub> = c<sub>k</sub>: every mode has the same signal-to-noise ratio and no frequency ordering exists at any time.",
    "band|matched": "Noise matched to the signal, q<sub>k</sub> = c<sub>k</sub>: every mode has the same signal-to-noise ratio and no frequency ordering exists at any time.",
    "low|red": "Red noise that decays faster than the signal: c<sub>k</sub>/q<sub>k</sub> now rises with frequency, so fine scales are recovered first. The same data, a different noise geometry, the reverse ordering.",
    "band|red": "Red noise puts little power at high frequency, so the band and everything above it stay visible while the lowest modes are lost first."
  };

  function drawOrder() {
    const a2 = Math.exp(-BETA * ord.t), s2 = 1 - a2;
    const c = ks.map(SIGNAL[ord.signal]);
    const q = ks.map((k, i) => NOISE[ord.noise](k, c[i]));
    const rho = ks.map((_, i) => a2 * c[i] / (s2 * q[i]));
    const h = rho.map((r) => r / (1 + r));
    const deff = h.reduce((s, v) => s + v, 0);
    const vis = ranges(rho.map((r) => r >= 1));

    $("#ord-t-out").textContent = fmt(ord.t, 3);
    $("#ord-a2").textContent = fmt(a2, 3);
    $("#ord-s2").textContent = fmt(s2, 3);
    $("#ord-deff").textContent = fmt(deff, 1) + " / " + K;
    $("#ord-vis").textContent = vis.length === 0 ? "none" : (vis.length === 1 && vis[0] === "1–" + K ? "all" : "k = " + vis.join(", "));
    $("#ord-note").innerHTML = NOTES[ord.signal + "|" + ord.noise];

    let g = prep($("#ord-power"));
    if (g) {
      const f = frame(g, { x: [1, K], y: [1e-5, 2], ylog: true, xticks: [1, 32, 64, 96, 128], yticks: [1e-4, 1e-3, 1e-2, 1e-1, 1], yfmt: pow10, xlabel: "Frequency index k", title: "Signal power against the noise floor" });
      // shade modes where the signal is above the noise
      g.ctx.fillStyle = C.wash;
      ks.forEach((k, i) => { if (rho[i] >= 1) g.ctx.fillRect(f.X(k - 0.5 < 1 ? 1 : k - 0.5), f.box.t, f.X(Math.min(k + 0.5, K)) - f.X(Math.max(k - 0.5, 1)), f.box.b - f.box.t); });
      line(g, f, ks, q.map((v) => Math.max(s2 * v, 1e-9)), C.steel, 2, [6, 4]);
      line(g, f, ks, c.map((v) => Math.max(a2 * v, 1e-9)), C.accent, 2.4);
    }
    g = prep($("#ord-h"));
    if (g) {
      const f = frame(g, { x: [1, K], y: [0, 1], xticks: [1, 32, 64, 96, 128], yticks: [0, 0.25, 0.5, 0.75, 1], xlabel: "Frequency index k", title: "Fraction of prior variance explained" });
      line(g, f, [1, K], [0.5, 0.5], C.faint, 1.2, [4, 4]);
      g.ctx.fillStyle = C.wash;
      g.ctx.beginPath(); g.ctx.moveTo(f.X(1), f.Y(0));
      ks.forEach((k, i) => g.ctx.lineTo(f.X(k), f.Y(h[i])));
      g.ctx.lineTo(f.X(K), f.Y(0)); g.ctx.closePath(); g.ctx.fill();
      line(g, f, ks, h, C.accent, 2.4);
    }
  }

  function seg(id, key) {
    const el = $(id);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      ord[key] = b.dataset.v;
      el.querySelectorAll("button").forEach((x) => { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      drawOrder();
    });
  }
  seg("#ord-signal", "signal"); seg("#ord-noise", "noise");
  $("#ord-t").addEventListener("input", (e) => { ord.t = Number(e.target.value); drawOrder(); });

  /* =====================================================================
     2. Posterior mean vs. posterior draw (live Figure 8)
     ===================================================================== */
  const N = 256;
  // seeded generator so the first view is the same for every visitor
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let rand = rng(20260909);
  function gauss(n) { const o = new Float64Array(n); for (let i = 0; i < n; i += 2) { const u = Math.max(rand(), 1e-12), v = rand(), r = Math.sqrt(-2 * Math.log(u)); o[i] = r * Math.cos(2 * Math.PI * v); if (i + 1 < n) o[i + 1] = r * Math.sin(2 * Math.PI * v); } return o; }

  // Real orthonormal Fourier basis on N points: constant, cos/sin pairs, Nyquist.
  // Using real coordinates avoids treating conjugate coefficients as independent.
  const freq = new Float64Array(N), basis = [];
  for (let j = 0; j < N; j++) {
    const row = new Float64Array(N);
    if (j === 0) { freq[j] = 0; row.fill(1 / Math.sqrt(N)); }
    else if (j === N - 1) { freq[j] = N / 2; for (let s = 0; s < N; s++) row[s] = (s % 2 ? -1 : 1) / Math.sqrt(N); }
    else {
      const k = Math.ceil(j / 2), a = Math.sqrt(2 / N); freq[j] = k;
      for (let s = 0; s < N; s++) row[s] = a * (j % 2 ? Math.cos(2 * Math.PI * k * s / N) : Math.sin(2 * Math.PI * k * s / N));
    }
    basis.push(row);
  }
  const cj = Array.from(freq, (k) => 1 / (1 + (k / 5) ** 2));
  const cSum = cj.reduce((s, v) => s + v, 0);
  function synth(coef) {
    const out = new Float64Array(N);
    for (let j = 0; j < N; j++) { const a = coef[j]; if (a === 0) continue; const row = basis[j]; for (let s = 0; s < N; s++) out[s] += a * row[s]; }
    return out;
  }
  const rec = { xi: gauss(N), eps: gauss(N), zeta: gauss(N), showObs: true };
  let clean = null;
  const sliderToT = (u) => 0.005 * Math.pow(200, u);      // log scale, 0.005 … 1
  const pos = Array.from({ length: N + 1 }, (_, i) => i / N);
  const wrap = (a) => { const o = Array.from(a); o.push(a[0]); return o; };

  function drawRecon() {
    const t = sliderToT(Number($("#rec-t").value));
    const a2 = Math.exp(-BETA * t), s2 = 1 - a2, al = Math.sqrt(a2), sg = Math.sqrt(s2);
    const yc = new Float64Array(N), mc = new Float64Array(N), dc = new Float64Array(N);
    let vSum = 0;
    for (let j = 0; j < N; j++) {
      const x0 = Math.sqrt(cj[j]) * rec.xi[j];
      const y = al * x0 + sg * rec.eps[j];                  // noisy coordinate
      const v = a2 * cj[j] + s2;                            // its variance
      const m = al * cj[j] / v * y;                         // posterior mean
      const V = cj[j] * s2 / v;                             // posterior variance
      yc[j] = y / al; mc[j] = m; dc[j] = m + Math.sqrt(V) * rec.zeta[j]; vSum += V;
    }
    if (!clean) clean = synth(Float64Array.from(cj, (c, j) => Math.sqrt(c) * rec.xi[j]));
    const kept = 1 - vSum / cSum;
    $("#rec-t-out").textContent = fmt(t, 3);
    $("#rec-kept").textContent = fmt(100 * kept, 1) + "%";
    $("#rec-meter").style.width = (100 * kept) + "%";

    const g = prep($("#rec-plot")); if (!g) return;
    const f = frame(g, { x: [0, 1], y: [-0.95, 0.95], xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [-0.8, -0.4, 0, 0.4, 0.8], yfmt: (v) => fmt(v, 1), xfmt: (v) => fmt(v, 1), xlabel: "Position s", title: "One clean signal, one observation, two answers" });
    if (rec.showObs) {
      const obs = synth(yc); g.ctx.save();
      g.ctx.beginPath(); g.ctx.rect(f.box.l, f.box.t, f.box.r - f.box.l, f.box.b - f.box.t); g.ctx.clip();
      g.ctx.fillStyle = C.obs;
      for (let s = 0; s < N; s++) { g.ctx.beginPath(); g.ctx.arc(f.X(s / N), f.Y(obs[s]), 1.5, 0, 6.3); g.ctx.fill(); }
      g.ctx.restore();
    }
    line(g, f, pos, wrap(synth(dc)), C.steel, 1.3);
    line(g, f, pos, wrap(clean), C.ink, 1.6);
    line(g, f, pos, wrap(synth(mc)), C.accent, 2.6);
  }
  $("#rec-t").addEventListener("input", drawRecon);
  $("#rec-signal").addEventListener("click", () => { rec.xi = gauss(N); clean = null; drawRecon(); });
  $("#rec-noise").addEventListener("click", () => { rec.eps = gauss(N); drawRecon(); });
  $("#rec-draw").addEventListener("click", () => { rec.zeta = gauss(N); drawRecon(); });
  $("#rec-obs").addEventListener("change", (e) => { rec.showObs = e.target.checked; drawRecon(); });

  /* ---------- redraw when a panel becomes visible or the layout changes ---------- */
  function redraw() { drawOrder(); drawRecon(); }
  document.addEventListener("panel:show", redraw);
  let raf = 0;
  window.addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(redraw); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redraw);
  redraw();
})();
