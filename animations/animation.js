import { FrameLoader, connectLoaderUI } from "./loader.js";
import { clamp, lerp, onReady, prefersReducedMotion } from "../utils/helpers.js";
import { initReveals, initParallax } from "./scroll.js";
import { initCursor } from "../ui/cursor.js";
import { initNavbar } from "../ui/navbar.js";
import { initMagneticButtons, initTiltCards } from "../ui/buttons.js";

class SequenceRenderer {
  constructor({ canvas, section, heroCopy, totalFrames }) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: true });
    this.section = section;
    this.heroCopy = heroCopy;
    this.totalFrames = totalFrames;
    this.loader = new FrameLoader({
      totalFrames,
      onProgress: (progress) => this.loaderUI.setProgress(progress),
    });
    this.loaderUI = connectLoaderUI();
    this.currentFrame = 1;
    this.targetFrame = 1;
    this.lastDrawnFrame = 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.mouseX = 0;
    this.mouseY = 0;
    this.reducedMotion = prefersReducedMotion();
  }

  async init() {
    this.resize();
    this.bind();
    await this.loader.preloadCritical();
    this.loader.preloadAround(1, 36);
    this.loaderUI.complete();
    this.render();
  }

  bind() {
    window.addEventListener("resize", () => this.resize(), { passive: true });
    window.addEventListener("scroll", () => this.updateTarget(), { passive: true });
    window.addEventListener(
      "pointermove",
      (event) => {
        this.mouseX = (event.clientX / window.innerWidth - 0.5) * 2;
        this.mouseY = (event.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
    this.updateTarget();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(rect.width * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * this.dpr));
    this.context.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.lastDrawnFrame = 0;
  }

  updateTarget() {
    const rect = this.section.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const progress = clamp(-rect.top / scrollable, 0, 1);
    const easedProgress = this.reducedMotion ? Math.round(progress) : progress;
    this.targetFrame = 1 + easedProgress * (this.totalFrames - 1);

    if (this.heroCopy) {
      const opacity = clamp(1 - progress * 2.4, 0, 1);
      const lift = progress * -60;
      this.heroCopy.style.opacity = opacity;
      this.heroCopy.style.transform = `translate3d(0, ${lift}px, 0)`;
    }

    this.loader.preloadAround(Math.round(this.targetFrame), 28);
  }

  drawImage(image, opacity = 1) {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const imageRatio = image.width / image.height;
    const canvasRatio = width / height;
    const isPortrait = canvasRatio < 0.75;
    const scale = isPortrait
      ? Math.min((width / image.width) * 2.1, (height / image.height) * 0.88)
      : canvasRatio > imageRatio
        ? width / image.width
        : height / image.height;
    const drawWidth = image.width * scale;
    const drawHeight = image.height * scale;
    const x = (width - drawWidth) / 2 + this.mouseX * 8;
    const y =
      (height - drawHeight) / 2 +
      this.mouseY * 5 +
      (isPortrait ? Math.min(18, height * 0.02) : Math.min(42, height * 0.05));

    this.context.save();
    this.context.globalAlpha = opacity;
    this.context.filter = "contrast(1.04) saturate(1.04)";
    this.context.drawImage(image, x, y, drawWidth, drawHeight);
    this.context.restore();
  }

  drawFrame(frameValue) {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const baseFrame = clamp(Math.floor(frameValue), 1, this.totalFrames);
    const nextFrame = clamp(baseFrame + 1, 1, this.totalFrames);
    const blend = clamp(frameValue - baseFrame, 0, 1);
    const baseImage = this.loader.images.get(baseFrame);
    const nextImage = this.loader.images.get(nextFrame);

    if (!baseImage) {
      this.loader.load(baseFrame).then(() => (this.lastDrawnFrame = 0));
      return false;
    }

    this.context.clearRect(0, 0, width, height);
    this.drawImage(baseImage, 1);

    if (nextImage && nextFrame !== baseFrame) {
      this.drawImage(nextImage, blend);
    } else if (nextFrame !== baseFrame) {
      this.loader.load(nextFrame).catch(() => undefined);
    }

    return true;
  }

  render() {
    const frameGap = this.targetFrame - this.currentFrame;
    const maxStep = this.reducedMotion ? this.totalFrames : 1;
    const nextStep = clamp(lerp(0, frameGap, 0.16), -maxStep, maxStep);
    this.currentFrame += nextStep;

    if (Math.abs(frameGap) < 0.08) {
      this.currentFrame = this.targetFrame;
    }

    const frame = clamp(Math.round(this.currentFrame), 1, this.totalFrames);

    if (frame !== this.lastDrawnFrame || Math.abs(this.mouseX) > 0.01 || Math.abs(this.mouseY) > 0.01) {
      if (this.drawFrame(this.currentFrame)) {
        this.lastDrawnFrame = frame;
      }
    }

    requestAnimationFrame(() => this.render());
  }
}

onReady(() => {
  initNavbar();
  initCursor();
  initMagneticButtons();
  initTiltCards();
  initReveals();
  initParallax();

  const canvas = document.querySelector("[data-sequence-canvas]");
  const section = document.querySelector("[data-sequence-section]");

  if (canvas && section) {
    const renderer = new SequenceRenderer({
      canvas,
      section,
      heroCopy: document.querySelector("[data-hero-copy]"),
      totalFrames: 240,
    });
    renderer.init();
  }
});
