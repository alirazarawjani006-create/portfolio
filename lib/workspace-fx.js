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
