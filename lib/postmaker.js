/* Post maker: visitors build a 1080×1080 post from six elements and download it as a PNG.
   One model (in export pixels) is drawn onto a canvas, both in the editor and for the
   download, so what you see is exactly what you get. Elements snap to the centre and
   the safe margins, with smart guides, so layouts stay tidy. Nothing is uploaded. */
import { gsap } from "gsap";

const SIZE = 1080, M = 80, SNAP = 14;
const SITE = "alirazarawjani006-create.github.io/portfolio";
const ORDER = ["shape", "photo", "headline", "text", "sticker"]; // bottom → top
const NAMES = { bg: "Background", photo: "Photo", shape: "Shape", headline: "Headline", text: "Text", sticker: "Sticker" };

const PALETTES = [
  { name: "Ink", bg: "#0a0a0b", ink: "#edeae3", accent: "#ff5a1f", alt: "#2a2a30" },
  { name: "Paper", bg: "#efede7", ink: "#0a0a0b", accent: "#ff5a1f", alt: "#d9d4c7" },
  { name: "Orange", bg: "#ff5a1f", ink: "#0a0a0b", accent: "#edeae3", alt: "#ff8352" },
  { name: "Forest", bg: "#0f2a22", ink: "#e8efe4", accent: "#c8f169", alt: "#1f4a3b" },
  { name: "Lilac", bg: "#d9ceff", ink: "#1b1340", accent: "#ff5a1f", alt: "#bba9f7" },
  { name: "Navy", bg: "#0c1a2e", ink: "#f2ead8", accent: "#d4a24c", alt: "#1d3352" },
];
// shapes and stickers are drawn in a 100×100 box, then scaled to the element
const SHAPES = {
  circle: "M50 0A50 50 0 1 1 50 100A50 50 0 1 1 50 0Z",
  arch: "M0 100V50A50 50 0 0 1 100 50V100Z",
  blob: "M50 4C68 2 86 10 94 28C102 46 96 70 82 84C66 99 40 100 22 88C5 77-2 54 6 34C13 16 31 6 50 4Z",
  arrow: "M0 36H58V10L100 50L58 90V64H0Z",
};
const STAR = "M50 0C52.5 27.5 72.5 47.5 100 50C72.5 52.5 52.5 72.5 50 100C47.5 72.5 27.5 52.5 0 50C27.5 47.5 47.5 27.5 50 0Z";
const BURST = (() => {
  let d = "";
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 42 : 50;
    d += `${i ? "L" : "M"}${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
  }
  return d + "Z";
})();
const STICKERS = { star: "Star", new: "New", sale: "Sale", off: "50% off" };
const ROLES = { accent: "Accent", alt: "Soft", ink: "Ink" };
const TEXT = {
  headline: { font: (s) => `600 ${s}px "Bricolage Grotesque", sans-serif`, ls: -0.045, lh: 0.95, upper: false },
  text: { font: (s) => `500 ${s}px "JetBrains Mono", monospace`, ls: 0.06, lh: 1.4, upper: true },
};

const LAYOUTS = [
  { shape: { x: 620, y: 120, w: 340, h: 340, kind: "circle" }, photo: { x: 560, y: 100, w: 440, h: 540 },
    headline: { x: 80, y: 560, w: 880, size: 124, align: "left" }, text: { x: 80, y: 930, w: 800, size: 28, align: "left" },
    sticker: { x: 820, y: 760, w: 170, h: 170 } },
  { shape: { x: 240, y: 150, w: 600, h: 600, kind: "circle" }, photo: { x: 340, y: 90, w: 400, h: 400 },
    headline: { x: 80, y: 340, w: 920, size: 118, align: "center" }, text: { x: 80, y: 830, w: 920, size: 28, align: "center" },
    sticker: { x: 850, y: 80, w: 150, h: 150 } },
  { shape: { x: 560, y: 500, w: 440, h: 500, kind: "arch" }, photo: { x: 80, y: 520, w: 420, h: 420 },
    headline: { x: 80, y: 90, w: 900, size: 132, align: "left" }, text: { x: 80, y: 400, w: 600, size: 28, align: "left" },
    sticker: { x: 830, y: 90, w: 170, h: 170 } },
  { shape: { x: -120, y: 600, w: 620, h: 620, kind: "blob" }, photo: { x: 520, y: 600, w: 480, h: 360 },
    headline: { x: 440, y: 110, w: 560, size: 100, align: "left" }, text: { x: 440, y: 470, w: 560, size: 26, align: "left" },
    sticker: { x: 100, y: 110, w: 210, h: 210 } },
];

export function initPostMaker(AR) {
  const { $, $$, reduce } = AR;
  const root = $("#post-maker");
  if (!root) return;
  const board = $("[data-pm-board]", root), canvas = $("canvas", board), ctx = canvas.getContext("2d");
  const selEl = $(".pm__sel", board), selTag = $("b", selEl), handle = $(".pm__h", selEl);
  const gV = $(".pm__guide--v", board), gH = $(".pm__guide--h", board);
  const chipsEl = $("[data-pm-chips]", root), propsEl = $("[data-pm-props]", root);
  const mctx = document.createElement("canvas").getContext("2d"); // for measuring text

  const L0 = LAYOUTS[0];
  const state = { pal: 0, layout: 0, sel: "headline" };
  const els = {
    shape: { on: true, role: "accent", ...L0.shape },
    photo: { on: false, img: null, ...L0.photo },
    headline: { on: true, text: "Big ideas,\nbold posts.", ...L0.headline },
    text: { on: true, text: "Grand opening · 20 December", ...L0.text },
    sticker: { on: true, kind: "star", ...L0.sticker },
  };
  let scale = 1;

  /* ---------- drawing ---------- */
  const setLS = (c, px) => { if ("letterSpacing" in c) c.letterSpacing = `${px}px`; };
  function layoutText(k) {
    const e = els[k], f = TEXT[k];
    mctx.font = f.font(e.size); setLS(mctx, f.ls * e.size);
    const raw = f.upper ? e.text.toUpperCase() : e.text, lines = [];
    raw.split("\n").forEach((par) => {
      let line = "";
      par.split(/ +/).forEach((w) => {
        const t = line ? line + " " + w : w;
        if (line && mctx.measureText(t).width > e.w) { lines.push(line); line = w; } else line = t;
      });
      lines.push(line);
    });
    const widths = lines.map((l) => mctx.measureText(l).width);
    const m = mctx.measureText("Hg");
    const asc = m.fontBoundingBoxAscent ?? e.size * 0.8, desc = m.fontBoundingBoxDescent ?? e.size * 0.2;
    const lh = f.lh * e.size;
    return { lines, widths, lh, asc, desc, h: lines.length * lh, maxW: Math.max(0, ...widths) };
  }
  function box(k) {
    const e = els[k];
    if (TEXT[k]) {
      const t = layoutText(k), w = Math.max(t.maxW, 20);
      return { x: e.align === "center" ? e.x + (e.w - w) / 2 : e.x, y: e.y, w, h: t.h };
    }
    return { x: e.x, y: e.y, w: e.w, h: e.h };
  }
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function path100(c, d, x, y, w, h) {
    c.save(); c.translate(x, y); c.scale(w / 100, h / 100); c.fill(new Path2D(d)); c.restore();
  }
  function label(c, txt, size, y, color) {
    c.font = `700 ${size}px "Bricolage Grotesque", sans-serif`; setLS(c, -0.02 * size);
    c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, y);
  }
  const DRAW = {
    shape(c, e, p) { c.fillStyle = p[e.role]; path100(c, SHAPES[e.kind], e.x, e.y, e.w, e.h); },
    photo(c, e) {
      if (!e.img) return;
      const iw = e.img.naturalWidth, ih = e.img.naturalHeight, s = Math.max(e.w / iw, e.h / ih);
      c.save(); rr(c, e.x, e.y, e.w, e.h, 28); c.clip();
      c.drawImage(e.img, e.x + (e.w - iw * s) / 2, e.y + (e.h - ih * s) / 2, iw * s, ih * s); c.restore();
    },
    headline(c, e, p) { drawText(c, "headline", p.ink, 1); },
    text(c, e, p) { drawText(c, "text", p.ink, 0.78); },
    sticker(c, e, p) {
      const r = e.w / 2;
      c.save(); c.translate(e.x + r, e.y + e.h / 2);
      if (e.kind === "star") { c.fillStyle = p.accent; path100(c, STAR, -r, -e.h / 2, e.w, e.h); }
      else if (e.kind === "new") {
        c.rotate(-0.21); c.fillStyle = p.accent; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
        label(c, "NEW", r * 0.56, r * 0.04, p.bg);
      } else if (e.kind === "sale") {
        c.rotate(-0.14); c.fillStyle = p.accent; rr(c, -r, -r * 0.42, 2 * r, r * 0.84, r * 0.42); c.fill();
        label(c, "SALE", r * 0.46, r * 0.03, p.bg);
      } else {
        c.rotate(0.12); c.fillStyle = p.accent; path100(c, BURST, -r, -r, 2 * r, 2 * r);
        label(c, "50%", r * 0.5, -r * 0.13, p.bg); label(c, "OFF", r * 0.3, r * 0.33, p.bg);
      }
      c.restore();
    },
  };
  function drawText(c, k, color, alpha) {
    const e = els[k], f = TEXT[k], t = layoutText(k);
    c.save(); c.font = f.font(e.size); setLS(c, f.ls * e.size); c.fillStyle = color; c.globalAlpha = alpha;
    c.textBaseline = "alphabetic"; c.textAlign = e.align === "center" ? "center" : "left";
    const x = e.align === "center" ? e.x + e.w / 2 : e.x;
    t.lines.forEach((l, i) => c.fillText(l, x, e.y + i * t.lh + (t.lh - (t.asc + t.desc)) / 2 + t.asc));
    c.restore();
  }
  function paint(c) {
    const p = PALETTES[state.pal];
    c.fillStyle = p.bg; c.fillRect(0, 0, SIZE, SIZE);
    ORDER.forEach((k) => els[k].on && DRAW[k](c, els[k], p));
    // small credit line, in the editor too, so the download holds no surprise
    c.save(); c.font = `500 16px "JetBrains Mono", monospace`; setLS(c, 1.5); c.fillStyle = p.ink; c.globalAlpha = 0.45;
    c.textAlign = "right"; c.textBaseline = "alphabetic"; c.fillText(`MADE AT ${SITE.toUpperCase()}`, SIZE - 36, SIZE - 34); c.restore();
  }

  function render() {
    const cssW = board.clientWidth; if (!cssW) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = cssW / SIZE;
    const px = Math.round(cssW * dpr);
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    ctx.setTransform(px / SIZE, 0, 0, px / SIZE, 0, 0);
    paint(ctx);
    placeSel();
  }
  function placeSel() {
    const k = state.sel;
    if (k === "bg" || !els[k] || !els[k].on) { selEl.hidden = true; return; }
    const b = box(k);
    selEl.hidden = false;
    Object.assign(selEl.style, { left: b.x * scale + "px", top: b.y * scale + "px", width: b.w * scale + "px", height: b.h * scale + "px" });
    selTag.textContent = `${NAMES[k]}  ${Math.round(b.w)}×${Math.round(b.h)}`;
  }

  /* ---------- side panel ---------- */
  const CHIPS = ["bg", "photo", "shape", "headline", "text", "sticker"];
  chipsEl.innerHTML = CHIPS.map((k) => `<button type="button" class="pm__chip" data-k="${k}"><i></i>${NAMES[k]}</button>`).join("");
  const file = document.createElement("input");
  file.type = "file"; file.accept = "image/*"; file.hidden = true; root.appendChild(file);

  function select(k) { state.sel = k; renderChips(); renderProps(); render(); }
  function renderChips() {
    $$(".pm__chip", chipsEl).forEach((b) => {
      const k = b.dataset.k;
      b.classList.toggle("is-on", k === "bg" || els[k].on);
      b.classList.toggle("is-sel", k === state.sel);
    });
  }
  const opt = (attr, val, txt, on) => `<button type="button" class="pm__opt${on ? " is-on" : ""}" data-${attr}="${val}">${txt}</button>`;
  function renderProps() {
    const k = state.sel, e = els[k];
    let h = `<span class="pm__label mono">${NAMES[k]}</span>`;
    if (k === "bg") {
      h += `<div class="pm__opts">${PALETTES.map((p, i) => `<button type="button" class="pm__swatch${i === state.pal ? " is-on" : ""}" data-pal="${i}" title="${p.name}" aria-label="${p.name} colours" style="--a:${p.bg};--b:${p.accent};--c:${p.ink}"></button>`).join("")}</div>`;
    } else if (TEXT[k]) {
      h += `<textarea rows="${k === "headline" ? 3 : 2}" data-text aria-label="${NAMES[k]} text" maxlength="120"></textarea>
        <label class="pm__range mono">Size<input type="range" data-size min="${k === "headline" ? 48 : 16}" max="${k === "headline" ? 200 : 60}" value="${Math.round(e.size)}"></label>
        <div class="pm__opts">${opt("align", "left", "Left", e.align === "left")}${opt("align", "center", "Centre", e.align === "center")}</div>`;
    } else if (k === "shape") {
      h += `<div class="pm__opts">${Object.keys(SHAPES).map((s) => opt("kind", s, s[0].toUpperCase() + s.slice(1), e.kind === s)).join("")}</div>
        <div class="pm__opts">${Object.entries(ROLES).map(([r, n]) => opt("role", r, n, e.role === r)).join("")}</div>`;
    } else if (k === "sticker") {
      h += `<div class="pm__opts">${Object.entries(STICKERS).map(([s, n]) => opt("kind", s, n, e.kind === s)).join("")}</div>`;
    } else if (k === "photo") {
      h += `<div class="pm__opts">${opt("upload", "1", e.img ? "Change photo" : "Add a photo", false)}</div>
        <p class="pm__note">Your photo stays on your device. Nothing is uploaded.</p>`;
    }
    if (k !== "bg") h += `<div class="pm__opts">${opt("toggle", "1", e.on ? "Hide" : "Show", false)}</div>`;
    propsEl.innerHTML = h;
    const ta = $("[data-text]", propsEl);
    if (ta) ta.value = e.text;
  }
  chipsEl.addEventListener("click", (ev) => {
    const b = ev.target.closest(".pm__chip"); if (!b) return;
    const k = b.dataset.k;
    if (k === "photo" && !els.photo.img) { state.sel = "photo"; renderProps(); file.click(); return; }
    if (k !== "bg") els[k].on = true; // picking a hidden element brings it back
    select(k);
  });
  propsEl.addEventListener("input", (ev) => {
    const e = els[state.sel];
    if (ev.target.matches("[data-text]")) e.text = ev.target.value;
    else if (ev.target.matches("[data-size]")) {
      const old = e.size; e.size = +ev.target.value; e.w = Math.max(e.w * (e.size / old), 120);
    }
    render();
  });
  propsEl.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const e = els[state.sel], d = b.dataset;
    if (d.pal != null) state.pal = +d.pal;
    else if (d.kind) e.kind = d.kind;
    else if (d.role) e.role = d.role;
    else if (d.align) e.align = d.align;
    else if (d.upload) { file.click(); return; }
    else if (d.toggle) e.on = !e.on;
    renderChips(); renderProps(); render();
  });
  file.addEventListener("change", () => {
    const f = file.files && file.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { els.photo.img = img; els.photo.on = true; select("photo"); };
    img.src = URL.createObjectURL(f);
    file.value = "";
  });

  /* ---------- dragging, resizing, snapping ---------- */
  function hit(x, y) {
    for (let i = ORDER.length - 1; i >= 0; i--) {
      const k = ORDER[i]; if (!els[k].on || (k === "photo" && !els.photo.img)) continue;
      const b = box(k), pad = 12;
      if (x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad) return k;
    }
    return "bg";
  }
  // snaps a box's left/centre/right (or top/middle/bottom) to the margins and the centre line
  function snap(pos, size) {
    const targets = [M, SIZE / 2, SIZE - M];
    let best = null;
    [0, size / 2, size].forEach((off) => targets.forEach((t) => {
      const d = t - (pos + off);
      if (Math.abs(d) < SNAP && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, t };
    }));
    return best ? { pos: pos + best.d, line: best.t } : { pos, line: null };
  }
  function guide(el, at) { el.style.opacity = at == null ? 0 : 1; if (at != null) el.style[el === gV ? "left" : "top"] = at * scale + "px"; }

  let drag = null;
  board.addEventListener("pointerdown", (ev) => {
    if (ev.button > 0) return;
    const r = board.getBoundingClientRect();
    const x = (ev.clientX - r.left) / scale, y = (ev.clientY - r.top) / scale;
    const resizing = ev.target === handle;
    const k = resizing ? state.sel : hit(x, y);
    if (k !== state.sel) select(k);
    if (k === "bg") return;
    const e = els[k], b = box(k);
    drag = { k, resizing, sx: ev.clientX, sy: ev.clientY, x: e.x, y: e.y, w: e.w, h: e.h, size: e.size, bx: b.x - e.x, bw: b.w, bh: b.h };
    board.setPointerCapture(ev.pointerId);
    board.classList.add("is-drag");
    ev.preventDefault();
  });
  board.addEventListener("pointermove", (ev) => {
    if (!drag) {
      if (AR.fine) { const r = board.getBoundingClientRect(); board.style.cursor = hit((ev.clientX - r.left) / scale, (ev.clientY - r.top) / scale) === "bg" ? "default" : "move"; }
      return;
    }
    const e = els[drag.k], dx = (ev.clientX - drag.sx) / scale, dy = (ev.clientY - drag.sy) / scale;
    if (drag.resizing) {
      const f = Math.max(0.25, Math.min(4, (drag.bw + dx) / drag.bw));
      e.w = drag.w * f;
      if (e.h != null && !TEXT[drag.k]) e.h = drag.h * f;
      if (drag.size) e.size = Math.max(14, drag.size * f);
    } else {
      const sx = snap(drag.x + drag.bx + dx, drag.bw), sy = snap(drag.y + dy, drag.bh);
      e.x = Math.max(-drag.bw + 60, Math.min(SIZE - 60, sx.pos)) - drag.bx;
      e.y = Math.max(-drag.bh + 60, Math.min(SIZE - 60, sy.pos));
      guide(gV, sx.line); guide(gH, sy.line);
    }
    render();
  });
  const end = () => {
    if (!drag) return;
    drag = null; board.classList.remove("is-drag"); guide(gV, null); guide(gH, null);
    renderProps();
  };
  board.addEventListener("pointerup", end);
  board.addEventListener("pointercancel", end);
  board.addEventListener("keydown", (ev) => {
    const k = state.sel; if (k === "bg") return;
    const step = ev.shiftKey ? 40 : 10, e = els[k];
    const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[ev.key];
    if (mv) { e.x += mv[0]; e.y += mv[1]; ev.preventDefault(); render(); }
    else if (ev.key === "Delete" || ev.key === "Backspace") { e.on = false; ev.preventDefault(); renderChips(); renderProps(); render(); }
  });

  /* ---------- actions ---------- */
  $("[data-pm-shuffle]", root).addEventListener("click", () => {
    state.layout = (state.layout + 1) % LAYOUTS.length;
    const L = LAYOUTS[state.layout];
    Object.entries(L).forEach(([k, v]) => {
      const e = els[k], nums = {};
      Object.entries(v).forEach(([p, val]) => (typeof val === "number" ? (nums[p] = val) : (e[p] = val)));
      if (reduce) Object.assign(e, nums);
      else gsap.to(e, { ...nums, duration: 0.7, ease: "expo.inOut", onUpdate: render });
    });
    renderProps(); render();
  });
  function exportBlob() {
    const c = document.createElement("canvas"); c.width = c.height = SIZE;
    paint(c.getContext("2d"));
    return new Promise((res) => c.toBlob(res, "image/png"));
  }
  $("[data-pm-download]", root).addEventListener("click", async () => {
    const blob = await exportBlob(); if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "my-post.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    AR.toast("Saved as my-post.png");
  });
  $("[data-pm-share]", root).addEventListener("click", async () => {
    const msg = `I made this post on Ali Raza's portfolio. Make yours: https://${SITE}/#post-maker`;
    try {
      const blob = await exportBlob();
      const f = new File([blob], "my-post.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: msg }); return; }
    } catch (err) { if (err && err.name === "AbortError") return; }
    // desktop: no file sharing, so open WhatsApp with the link and ask them to attach the PNG
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    AR.toast("Download the PNG, then attach it in WhatsApp");
  });

  /* ---------- start ---------- */
  renderChips(); renderProps();
  new ResizeObserver(render).observe(board);
  Promise.all([
    document.fonts.load('600 100px "Bricolage Grotesque"', "Aa"),
    document.fonts.load('700 100px "Bricolage Grotesque"', "Aa"),
    document.fonts.load('500 30px "JetBrains Mono"', "Aa"),
  ]).catch(() => {}).then(render);
  render();
}
