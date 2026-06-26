import { prefersReducedMotion } from "../utils/helpers.js";

export const initReveals = () => {
  const items = document.querySelectorAll(".reveal");

  if (prefersReducedMotion()) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  items.forEach((item) => observer.observe(item));
};

export const initParallax = () => {
  if (prefersReducedMotion()) return;

  const panels = document.querySelectorAll(".image-panel img, .gallery-item img, .split__media img");
  let ticking = false;

  const update = () => {
    panels.forEach((panel) => {
      const rect = panel.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const viewportCenter = window.innerHeight / 2;
      const delta = (center - viewportCenter) / window.innerHeight;
      panel.style.transform = `translateY(${delta * -18}px) scale(1.045)`;
    });
    ticking = false;
  };

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );

  update();
};
