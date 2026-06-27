const cache = new Map<string, Promise<string>>();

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

const colorDistance = (a: [number, number, number], b: [number, number, number]) => {
  const dr = a[0] - b[0];
  const dg = a[1] - b[1];
  const db = a[2] - b[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
};

const quickSubjectCutout = (src: string) =>
  new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const width = image.naturalWidth || image.width;
      const height = image.naturalHeight || image.height;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        reject(new Error("Canvas is not available."));
        return;
      }

      ctx.drawImage(image, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const { data } = imageData;
      const step = Math.max(1, Math.floor(Math.min(width, height) / 80));
      const samples: [number, number, number][] = [];

      for (let x = 0; x < width; x += step) {
        [0, height - 1].forEach((y) => {
          const index = (y * width + x) * 4;
          samples.push([data[index], data[index + 1], data[index + 2]]);
        });
      }
      for (let y = 0; y < height; y += step) {
        [0, width - 1].forEach((x) => {
          const index = (y * width + x) * 4;
          samples.push([data[index], data[index + 1], data[index + 2]]);
        });
      }

      const background = samples.reduce<[number, number, number]>(
        (sum, sample) => [sum[0] + sample[0], sum[1] + sample[1], sum[2] + sample[2]],
        [0, 0, 0],
      ).map((value) => value / Math.max(1, samples.length)) as [number, number, number];

      const centerX = width / 2;
      const centerY = height / 2;
      const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
      const visited = new Uint8Array(width * height);
      const queue: number[] = [];
      const pushIfBackground = (x: number, y: number) => {
        if (x < 0 || y < 0 || x >= width || y >= height) return;
        const point = y * width + x;
        if (visited[point]) return;
        const index = point * 4;
        const pixel: [number, number, number] = [data[index], data[index + 1], data[index + 2]];
        if (colorDistance(pixel, background) > 58) return;
        visited[point] = 1;
        queue.push(point);
      };

      for (let x = 0; x < width; x += 1) {
        pushIfBackground(x, 0);
        pushIfBackground(x, height - 1);
      }
      for (let y = 0; y < height; y += 1) {
        pushIfBackground(0, y);
        pushIfBackground(width - 1, y);
      }

      for (let index = 0; index < queue.length; index += 1) {
        const point = queue[index];
        const x = point % width;
        const y = Math.floor(point / width);
        pushIfBackground(x + 1, y);
        pushIfBackground(x - 1, y);
        pushIfBackground(x, y + 1);
        pushIfBackground(x, y - 1);
      }

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const index = (y * width + x) * 4;
          if (visited[y * width + x]) {
            data[index + 3] = 0;
            continue;
          }
          const pixel: [number, number, number] = [data[index], data[index + 1], data[index + 2]];
          const distance = colorDistance(pixel, background);
          const centerDistance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2) / maxDistance;
          const centerBias = 1 - Math.min(1, centerDistance);
          const threshold = 62 - centerBias * 28;
          const alpha = Math.max(0, Math.min(255, ((distance - threshold) / 24) * 255 + centerBias * 44));
          data[index + 3] = alpha > 52 ? Math.round(alpha) : 0;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = () => reject(new Error("Failed to load image for quick cutout."));
    image.src = src;
  });

const runAiCutoutInWorker = (src: string, timeoutMs = 60000) =>
  new Promise<string>((resolve, reject) => {
    const worker = new Worker(new URL("./backgroundRemoval.worker.ts", import.meta.url), { type: "module" });
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const timeout = window.setTimeout(() => {
      worker.terminate();
      reject(new Error("AI cutout timed out."));
    }, timeoutMs);

    worker.onmessage = (event: MessageEvent<{ dataUrl?: string; error?: string; id: string; ok: boolean }>) => {
      if (event.data.id !== id) return;
      window.clearTimeout(timeout);
      worker.terminate();
      if (event.data.ok && event.data.dataUrl) {
        resolve(event.data.dataUrl);
        return;
      }
      reject(new Error(event.data.error ?? "AI cutout failed."));
    };

    worker.onerror = (event) => {
      window.clearTimeout(timeout);
      worker.terminate();
      reject(new Error(event.message || "AI cutout worker failed."));
    };

    worker.postMessage({ id, src });
  });

const cropTransparentEdges = (src: string) =>
  new Promise<string>((resolve) => {
    const image = new Image();
    image.onload = () => {
      const width = image.naturalWidth || image.width;
      const height = image.naturalHeight || image.height;
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) {
        resolve(src);
        return;
      }
      ctx.drawImage(image, 0, 0, width, height);
      const { data } = ctx.getImageData(0, 0, width, height);
      let minX = width;
      let minY = height;
      let maxX = 0;
      let maxY = 0;
      let found = false;

      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const alpha = data[(y * width + x) * 4 + 3];
          if (alpha > 12) {
            found = true;
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      if (!found) {
        resolve(src);
        return;
      }

      const padding = Math.round(Math.max(width, height) * 0.08);
      const cropX = Math.max(0, minX - padding);
      const cropY = Math.max(0, minY - padding);
      const cropWidth = Math.min(width - cropX, maxX - minX + padding * 2);
      const cropHeight = Math.min(height - cropY, maxY - minY + padding * 2);
      const output = document.createElement("canvas");
      output.width = Math.max(1, cropWidth);
      output.height = Math.max(1, cropHeight);
      const outputCtx = output.getContext("2d");
      if (!outputCtx) {
        resolve(src);
        return;
      }
      outputCtx.drawImage(canvas, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      resolve(output.toDataURL("image/png"));
    };
    image.onerror = () => resolve(src);
    image.src = src;
  });

export const removeImageBackground = (imageUrl: string) => {
  if (cache.has(imageUrl)) {
    return cache.get(imageUrl)!;
  }

  const task = rasterizeImage(imageUrl)
    .then((rasterizedUrl) => {
      return runAiCutoutInWorker(rasterizedUrl)
        .catch(() => quickSubjectCutout(rasterizedUrl))
        .then((dataUrl) => cropTransparentEdges(dataUrl));
    });

  cache.set(imageUrl, task);
  return task;
};
