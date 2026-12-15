/* Smart guides: when a section heading scrolls in, Figma-style guides snap to it and
   measure the gap to the content below in px, then fade away. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ---------- Smart guides on section headings (every page) ---------- */
export function initSmartGuides(AR) {
  const { $$, reduce } = AR;
  if (reduce) return;

  $$(".section-head").forEach((head) => {
    ScrollTrigger.create({
      trigger: head, start: "top 82%", once: true,
      onEnter: () => {
        const next = head.nextElementSibling;
        const gap = next ? Math.round(next.getBoundingClientRect().top - head.getBoundingClientRect().bottom) : 0;
        const box = document.createElement("div");
        box.className = "guides";
        box.setAttribute("aria-hidden", "true");
        box.setAttribute("data-nostar", "");
        box.innerHTML = '<i class="guides__h"></i><i class="guides__v"></i>' +
          (gap > 8 ? `<span class="guides__measure" style="height:${gap}px"><b>${gap}</b></span>` : "");
        head.appendChild(box);

        const h = box.querySelector(".guides__h"), v = box.querySelector(".guides__v");
        const m = box.querySelector(".guides__measure"), tag = m && m.querySelector("b");
        const tl = gsap.timeline({ delay: 0.15, onComplete: () => box.remove() });
        tl.fromTo(h, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "expo.out" })
          .fromTo(v, { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: "expo.out" }, 0.08);
        if (m) tl.fromTo(m, { scaleY: 0 }, { scaleY: 1, duration: 0.5, ease: "expo.out" }, 0.3)
                 .fromTo(tag, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 0.55);
        tl.to(box, { opacity: 0, duration: 0.6, ease: "power2.in" }, "+=1.1");
      },
    });
  });
}

/* ---------- Ctrl+Z the website (every page) ----------
   Each undo strips one layer of the design, like stepping back through a file's history:
   motion → colour → typography → images → styles → content, ending on an empty artboard.
   Ctrl+Shift+Z / Ctrl+Y (⌘ on Mac) redoes. A History panel shows where you are. */
const STEPS = [ // undo order
  { cls: "u-motion", name: "Motion" },
  { cls: "u-colour", name: "Colour" },
  { cls: "u-type", name: "Typography" },
  { cls: "u-img", name: "Images" },
  { cls: "u-style", name: "Styles" },
  { cls: "u-blank", name: "Content" },
];

export function initUndo(AR) {
  const { $$ } = AR;
  const root = document.documentElement;
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const mod = mac ? "⌘" : "Ctrl+";
  let level = 0, hideT;

  const ui = document.createElement("div");
  ui.className = "undo-ui";
  ui.setAttribute("data-nostar", "");
  // build order, top to bottom, like a History panel
  const rows = ["New artboard", ...STEPS.map((s) => s.name).reverse()];
  ui.innerHTML = `
    <div class="undo-panel" role="region" aria-label="Design history">
      <div class="undo-panel__head"><span>History</span>
        <span><button type="button" data-act="undo" aria-label="Undo">↶</button><button type="button" data-act="redo" aria-label="Redo">↷</button></span></div>
      <ol>${rows.map((r, i) => `<li><button type="button" data-row="${i}"><i></i>${r}</button></li>`).join("")}</ol>
      <p class="undo-panel__foot">${mod}Z undo · ${mod}${mac ? "⇧Z" : "Shift+Z"} redo</p>
    </div>
    <div class="undo-empty" aria-hidden="true">
      <span class="undo-empty__tag">Artboard 01</span>
      <p>Nothing here yet.</p>
      <p class="undo-empty__hint">Press ${mod}${mac ? "⇧Z" : "Shift+Z"} to redo, or <button type="button" data-act="all">rebuild everything</button></p>
    </div>`;
  document.body.appendChild(ui);
  const panel = ui.querySelector(".undo-panel");
  const live = document.createElement("span");
  live.className = "sr-only"; live.setAttribute("aria-live", "polite"); ui.appendChild(live);

  function set(n, announce = true) {
    n = Math.max(0, Math.min(STEPS.length, n));
    if (n === level) { panel.classList.add("is-on"); nudge(); return; } // nothing more to undo/redo
    const prev = level; level = n;
    STEPS.forEach((s, i) => root.classList.toggle(s.cls, i < level));
    // motion layer: freeze/unfreeze every GSAP animation and CSS keyframe
    if ((level >= 1) !== (prev >= 1)) level >= 1 ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume();
    // panel: current row = rows.length - 1 - level
    const cur = rows.length - 1 - level;
    $$("li", panel).forEach((li, i) => { li.classList.toggle("is-cur", i === cur); li.classList.toggle("is-undone", i > cur); });
    panel.classList.add("is-on");
    clearTimeout(hideT);
    if (level === 0) hideT = setTimeout(() => panel.classList.remove("is-on"), 1800);
    if (announce) live.textContent = level > prev ? `Undid ${STEPS[level - 1].name}` : `Redid ${STEPS[level].name}`;
    ScrollTrigger.refresh();
  }
  function nudge() { panel.classList.remove("is-nudge"); void panel.offsetWidth; panel.classList.add("is-nudge"); }

  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return; // keep normal undo while typing
    if (t && t.closest && t.closest("[data-own-keys]")) return; // e.g. the post maker
    const k = e.key.toLowerCase();
    if (k === "z" && !e.shiftKey) { e.preventDefault(); set(level + 1); }
    else if ((k === "z" && e.shiftKey) || (k === "y" && !mac)) { e.preventDefault(); set(level - 1); }
  });
  ui.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.act === "undo") set(level + 1);
    else if (b.dataset.act === "redo") set(level - 1);
    else if (b.dataset.act === "all") set(0);
    else if (b.dataset.row != null) set(rows.length - 1 - +b.dataset.row);
  });
  // footer hint: works on touch screens too
  $$("[data-undo]").forEach((b) => {
    b.textContent = AR.fine ? `Psst… try ${mod}Z` : "↶ Undo this website";
    b.addEventListener("click", () => set(level + 1));
  });
}
