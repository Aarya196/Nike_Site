export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const lerp = (start, end, amount) => start + (end - start) * amount;

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const padFrame = (index) => String(index).padStart(3, "0");

export const frameUrl = (index) =>
  `./ezgif-307bda620992d0a4-jpg/ezgif-frame-${padFrame(index)}.jpg`;

export const onReady = (callback) => {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", callback, { once: true });
    return;
  }

  callback();
};
