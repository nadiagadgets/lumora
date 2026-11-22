/** Draws the current frame of a video onto a canvas and returns a small JPEG data URL. */
export function frameToDataUrl(video: HTMLVideoElement, maxWidth = 640): string {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) throw new Error("no-frame");
  const scale = Math.min(1, maxWidth / w);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  // Throws a SecurityError when the host does not allow cross-origin reads.
  return canvas.toDataURL("image/jpeg", 0.78);
}

/** Loads a video link off-screen, seeks to a moment and captures that frame as a thumbnail. */
export function captureFrame(url: string, atSeconds = 1.5): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";

    let done = false;
    const finish = (fn: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      video.removeAttribute("src");
      video.load();
      fn();
    };
    const timer = setTimeout(() => finish(() => reject(new Error("timeout"))), 20000);

    video.addEventListener("loadedmetadata", () => {
      const duration = Number.isFinite(video.duration) ? video.duration : atSeconds * 2;
      video.currentTime = Math.min(atSeconds, Math.max(0, duration * 0.5));
    });
    video.addEventListener("seeked", () => {
      try {
        const data = frameToDataUrl(video);
        finish(() => resolve(data));
      } catch (e) {
        finish(() => reject(e));
      }
    });
    video.addEventListener("error", () => finish(() => reject(new Error("load-failed"))));
    video.src = url;
  });
}
