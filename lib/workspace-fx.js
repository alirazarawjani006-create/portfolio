/* "Workspace" effects that lean into the design-tool concept:
   - Pen-tool trail: moving the mouse over the hero lays down Bézier anchors with handles,
     like drawing with Illustrator's pen tool. The path retracts from its tail as anchors expire.
   - Smart guides: when a section heading scrolls in, Figma-style guides snap to it and
     measure the gap to the content below in px, then fade away. */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs) => {
  const el = document.createElementNS(NS, tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  return el;
};

/* ---------- Pen-tool trail (hero, desktop only) ---------- */
export function initPenTrail(AR) {
  const { $, reduce, fine } = AR;
  const hero = $(".hero");
  if (!hero || reduce || !fine) return;

  const SPACING = 70;  // px the pointer travels before a new anchor drops
  const LIFE = 1600;   // ms an anchor lives
  const MAX = 9;       // anchors kept at most

  const svg = svgEl("svg", { class: "pen-trail", "aria-hidden": "true" });
  const path = svgEl("path", { class: "pen-trail__path" });
  const rubber = svgEl("path", { class: "pen-trail__rubber" });
  const handles = svgEl("g", { class: "pen-trail__handles" });
  const anchors = svgEl("g", { class: "pen-trail__anchors" });
  svg.append(path, rubber, handles, anchors);
  hero.appendChild(svg);

  let pts = []; // { x, y, t, el }
  let mx = 0, my = 0, inside = false, visible = true, running = false;

  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);

  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mx = e.clientX - r.left; my = e.clientY - r.top; inside = true;
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(mx - last.x, my - last.y) > SPACING) addPoint(mx, my);
    if (!running) { running = true; requestAnimationFrame(tick); }
  }, { passive: true });
  hero.addEventListener("pointerleave", () => (inside = false));

  function addPoint(x, y) {
    const el = svgEl("rect", { class: "pen-trail__anchor", width: 7, height: 7, x: x - 3.5, y: y - 3.5 });
    anchors.appendChild(el);
    gsap.fromTo(el, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.35, ease: "back.out(3)" });
    pts.push({ x, y, t: performance.now(), el });
    if (pts.length > MAX) pts.shift().el.remove();
  }

  // Catmull-Rom tangent at point i, used both for the curve and the visible handles
  const tangent = (i) => {
    const p0 = pts[Math.max(0, i - 1)], p2 = pts[Math.min(pts.length - 1, i + 1)];
    return { x: (p2.x - p0.x) / 6, y: (p2.y - p0.y) / 6 };
  };

  function tick() {
    const now = performance.now();
    while (pts.length && now - pts[0].t > LIFE) {
      const p = pts.shift();
      gsap.to(p.el, { scale: 0, opacity: 0, duration: 0.25, onComplete: () => p.el.remove() });
    }

    let d = "";
    handles.replaceChildren();
    if (pts.length > 1) {
      d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], ta = tangent(i), tb = tangent(i + 1);
        d += ` C${a.x + ta.x},${a.y + ta.y} ${b.x - tb.x},${b.y - tb.y} ${b.x},${b.y}`;
      }
      // handles on the newest anchor, like the pen tool shows while drawing
      const p = pts[pts.length - 1], t = tangent(pts.length - 1);
      [[p.x - t.x * 1.6, p.y - t.y * 1.6], [p.x + t.x * 1.6, p.y + t.y * 1.6]].forEach(([hx, hy]) => {
        handles.append(svgEl("line", { x1: p.x, y1: p.y, x2: hx, y2: hy }), svgEl("circle", { cx: hx, cy: hy, r: 3 }));
      });
    }
    path.setAttribute("d", d);
    const last = pts[pts.length - 1];
    rubber.setAttribute("d", inside && last ? `M${last.x},${last.y} L${mx},${my}` : "");

    if (pts.length && visible) requestAnimationFrame(tick);
    else { running = false; path.setAttribute("d", ""); rubber.setAttribute("d", ""); handles.replaceChildren(); }
  }
}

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
