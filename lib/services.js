/* Services page: page intro (the package cards' hover selection box is pure CSS). */
import { gsap } from "gsap";

export function initServices(AR) {
  const { reduce } = AR;
  if (!reduce) {
    gsap.set(".ph-word", { yPercent: 110 });
    gsap.set(".ph-fade", { opacity: 0, y: 20 });
  }
  AR.onReady(() => {
    if (reduce) return;
    gsap.timeline()
      .to(".ph-word", { yPercent: 0, duration: 1.4, ease: "expo.out" })
      .to(".ph-fade", { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.3);
  });
}
