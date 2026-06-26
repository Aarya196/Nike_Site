import { frameUrl } from "../utils/helpers.js";

export class FrameLoader {
  constructor({ totalFrames, onProgress }) {
    this.totalFrames = totalFrames;
    this.onProgress = onProgress;
    this.images = new Map();
    this.pending = new Map();
    this.loadedCount = 0;
  }

  load(index) {
    const safeIndex = Math.min(Math.max(index, 1), this.totalFrames);

    if (this.images.has(safeIndex)) {
      return Promise.resolve(this.images.get(safeIndex));
    }

    if (this.pending.has(safeIndex)) {
      return this.pending.get(safeIndex);
    }

    const request = new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = async () => {
        this.loadedCount += 1;
        this.images.set(safeIndex, image);
        this.pending.delete(safeIndex);
        this.onProgress?.(this.loadedCount / this.totalFrames, safeIndex);
        resolve(image);
      };
      image.onerror = reject;
      image.src = frameUrl(safeIndex);
    });

    this.pending.set(safeIndex, request);
    return request;
  }

  preloadAround(center, radius = 16) {
    const start = Math.max(1, center - radius);
    const end = Math.min(this.totalFrames, center + radius);

    for (let index = start; index <= end; index += 1) {
      this.load(index).catch(() => undefined);
    }
  }

  preloadCritical() {
    const critical = [1, 2, 3, 4, 5, 6, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240];
    return Promise.all(critical.map((index) => this.load(index)));
  }
}

export const connectLoaderUI = () => {
  const loader = document.querySelector("[data-loader]");
  const bar = document.querySelector("[data-loader-bar]");
  const copy = document.querySelector("[data-loader-copy]");

  return {
    setProgress(progress) {
      if (bar) {
        bar.style.transform = `scaleX(${Math.min(progress, 1)})`;
      }

      if (copy) {
        copy.textContent = `Loading motion system ${Math.round(progress * 100)}%`;
      }
    },
    complete() {
      loader?.classList.add("is-hidden");
      document.body.classList.add("is-ready");
    },
  };
};
