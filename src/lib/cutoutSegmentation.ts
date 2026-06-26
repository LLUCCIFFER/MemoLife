import { removeBackground } from "@imgly/background-removal";

const cache = new Map<string, Promise<string>>();

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read cutout blob."));
    reader.readAsDataURL(blob);
  });

const rasterizeImage = (src: string) =>
  new Promise<string>((resolve, reject) => {
    const image = new Image();
    if (!src.startsWith("data:")) {
      image.crossOrigin = "anonymous";
    }
    image.onload = () => {
      const maxSize = 1280;
      const scale = Math.min(1, maxSize / Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height));
      const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale));
      const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas is not available."));
        return;
      }
      ctx.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Failed to load image for cutout."));
    image.src = src;
  });

export const removeImageBackground = (imageUrl: string) => {
  if (cache.has(imageUrl)) {
    return cache.get(imageUrl)!;
  }

  const task = rasterizeImage(imageUrl)
    .then((rasterizedUrl) =>
      removeBackground(rasterizedUrl, {
        device: "cpu",
        progress: () => {
          // The UI shows a compact busy state; detailed model-download progress is intentionally quiet.
        },
      }),
    )
    .then((blob: Blob) => blobToDataUrl(blob));

  cache.set(imageUrl, task);
  return task;
};
