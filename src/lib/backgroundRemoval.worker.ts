import { removeBackground } from "@imgly/background-removal";

interface CutoutWorkerRequest {
  id: string;
  src: string;
}

interface CutoutWorkerResponse {
  dataUrl?: string;
  error?: string;
  id: string;
  ok: boolean;
}

const blobToDataUrl = async (blob: Blob) => {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return `data:${blob.type || "image/png"};base64,${btoa(binary)}`;
};

self.onmessage = async (event: MessageEvent<CutoutWorkerRequest>) => {
  const { id, src } = event.data;
  try {
    const blob = await removeBackground(src, {
      device: "cpu",
      model: "isnet_quint8",
      output: {
        format: "image/png",
      },
    });
    const dataUrl = await blobToDataUrl(blob);
    self.postMessage({ dataUrl, id, ok: true } satisfies CutoutWorkerResponse);
  } catch (error) {
    self.postMessage({
      error: error instanceof Error ? error.message : "Background removal failed.",
      id,
      ok: false,
    } satisfies CutoutWorkerResponse);
  }
};
