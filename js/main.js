/* Page behaviour: math rendering, navigation, pager, survey map,
   literature filter, figure lightbox, citation copy, hero wave. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- math ---------- */
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: "\\[", right: "\\]", display: true },
        { left: "\\(", right: "\\)", display: false }
      ],
      ignoredClasses: ["formula-field"],
      throwOnError: false
    });
  }

  /* ---------- mobile nav + current section ---------- */
  const nav = $("#site-nav"), toggle = $(".nav-toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
  });
  const links = $$("a", nav);
  const targets = links.map((a) => $(a.getAttribute("href")));
  function markCurrent() {
    const y = window.scrollY + 140;
    let cur = -1;
    targets.forEach((t, i) => { if (t && t.offsetTop <= y) cur = i; });
    links.forEach((a, i) => a.classList.toggle("is-current", i === cur));
  }
  window.addEventListener("scroll", markCurrent, { passive: true });
  markCurrent();

  /* ---------- pager ---------- */
  const choices = $$(".carousel-choice");
  const panels = choices.map((c) => document.getElementById(c.dataset.panel));
  let current = 0;
  function show(i) {
    current = (i + choices.length) % choices.length;
    choices.forEach((c, j) => {
      c.classList.toggle("is-active", j === current);
      c.setAttribute("aria-selected", String(j === current));
    });
    panels.forEach((p, j) => p.classList.toggle("is-active", j === current));
    $("#carousel-status").textContent = (current + 1) + " / " + choices.length;
    document.dispatchEvent(new CustomEvent("panel:show", { detail: panels[current].id }));
  }
  choices.forEach((c, i) => c.addEventListener("click", () => show(i)));
  $("#carousel-prev").addEventListener("click", () => show(current - 1));
  $("#carousel-next").addEventListener("click", () => show(current + 1));
  $(".carousel-controls").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { show(current + 1); choices[current].focus(); }
    if (e.key === "ArrowLeft") { show(current - 1); choices[current].focus(); }
  });
  $$("[data-goto]").forEach((a) => a.addEventListener("click", () => {
    show(panels.findIndex((p) => p.id === a.dataset.goto));
  }));

  /* ---------- survey map ---------- */
  const nodes = $$(".map-node"), details = $$(".map-detail");
  function pick(id) {
    nodes.forEach((n) => {
      const on = n.dataset.node === id;
      n.classList.toggle("is-active", on);
      n.setAttribute("aria-pressed", String(on));
    });
    details.forEach((d) => d.classList.toggle("is-active", d.dataset.node === id));
  }
  nodes.forEach((n) => {
    n.addEventListener("click", () => pick(n.dataset.node));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(n.dataset.node); }
    });
  });

  /* ---------- literature filter ---------- */
  const rows = $$(".lit-row"), chips = $$(".chip"), q = $("#lit-q");
  let tag = "all";
  function filter() {
    const term = q.value.trim().toLowerCase();
    let n = 0;
    rows.forEach((r) => {
      const ok = (tag === "all" || r.dataset.tags.split(" ").includes(tag)) &&
                 (!term || r.textContent.toLowerCase().includes(term));
      r.hidden = !ok;
      if (ok) n++;
    });
    $("#lit-n").textContent = n;
    $("#lit-empty").hidden = n > 0;
    $("#lit-list").hidden = n === 0;
  }
  chips.forEach((c) => c.addEventListener("click", () => {
    tag = c.dataset.tag;
    chips.forEach((x) => x.classList.toggle("is-on", x === c));
    filter();
  }));
  q.addEventListener("input", filter);

  /* ---------- lightbox ---------- */
  const box = $("#lightbox");
  $$(".shot button").forEach((b) => b.addEventListener("click", () => {
    const img = $("img", b);
    $("img", box).src = b.dataset.full;
    $("img", box).alt = img.alt;
    $("p", box).textContent = b.parentElement.querySelector("figcaption").textContent;
    if (box.showModal) box.showModal(); else window.open(b.dataset.full, "_blank");
  }));
  $(".lightbox-close").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });

  /* ---------- copy citation ---------- */
  const copyBtn = $("#copy-bib");
  copyBtn.addEventListener("click", async () => {
    const text = $("#bib").textContent;
    try { await navigator.clipboard.writeText(text); }
    catch (err) {
      const r = document.createRange(); r.selectNodeContents($("#bib"));
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
      document.execCommand("copy"); s.removeAllRanges();
    }
    copyBtn.textContent = "Copied";
    setTimeout(() => { copyBtn.textContent = "Copy citation"; }, 1600);
  });

  /* ---------- hero wave: a clean signal on the left acquires noise to the right ---------- */
  const cv = $("#hero-wave");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const low = [[1, 0.50, 0.0], [2, 0.26, 1.3], [3, 0.16, 2.1], [5, 0.09, 0.7]];
    const high = [];
    for (let i = 0; i < 14; i++) high.push([22 + i * 7.3, 0.5 + 0.5 * Math.sin(i * 2.4), i * 1.9, 0.6 + 0.11 * i]);
    let W = 0, H = 0;
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function draw(ms) {
      const t = ms / 1000;
      ctx.clearRect(0, 0, W, H);
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath();
        for (let px = 0; px <= W; px += 2) {
          const u = px / W, x = u * Math.PI * 2 * 2.2;
          let y = 0;
          for (const [k, a, p] of low) y += a * Math.sin(k * x + p + t * 0.25 * k);
          if (pass === 1) {
            const ramp = Math.pow(Math.max(0, (u - 0.25) / 0.75), 1.6);
            let nz = 0;
            for (const [k, a, p, w] of high) nz += a * Math.sin(k * x + p + t * w * 3);
            y = y * (1 - 0.55 * ramp) + 0.16 * ramp * nz;
          }
          const py = H / 2 - y * H * 0.36;
          if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.lineWidth = pass === 0 ? 1.2 : 1.4;
        ctx.strokeStyle = pass === 0 ? "rgba(38,48,59,.10)" : "rgba(172,43,55,.22)";
        ctx.stroke();
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }
    size();
    window.addEventListener("resize", () => { size(); if (reduceMotion) draw(0); });
    requestAnimationFrame(draw);
  }
})();
