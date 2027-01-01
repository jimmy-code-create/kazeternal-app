export interface PreparedImage {
  blob: Blob;
  width: number;
  height: number;
  mime: string;
}

export interface ImageBox {
  width: number;
  height: number;
  aspectRatio: string;
}

export const MAX_IMAGE_EDGE = 1600;
export const IMAGE_JPEG_QUALITY = 0.82;
export const KEEP_ORIGINAL_MAX_BYTES = 1.2 * 1024 * 1024;

/** Fit an image inside a square edge limit while keeping its aspect ratio. */
export function scaledDimensions(width: number, height: number, maxEdge = MAX_IMAGE_EDGE): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { width: 1, height: 1 };
  }
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return { width: Math.round(width), height: Math.round(height) };
  const ratio = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

/** Bounding box for an image message, bounded by maxWidth and maxHeight. */
export function imageBox(width: number, height: number, maxWidth = 280, maxHeight = 340): ImageBox {
  const hasSize = Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0;
  const safeW = hasSize ? width : 4;
  const safeH = hasSize ? height : 3;
  const ratio = Math.min(maxWidth / safeW, maxHeight / safeH);
  const boxW = Math.max(1, Math.round(safeW * ratio));
  const boxH = Math.max(1, Math.round(safeH * ratio));
  return { width: boxW, height: boxH, aspectRatio: `${boxW} / ${boxH}` };
}

async function loadBitmap(blob: Blob): Promise<{ width: number; height: number; source: CanvasImageSource; close?: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' } as ImageBitmapOptions);
      return { width: bitmap.width, height: bitmap.height, source: bitmap, close: () => bitmap.close() };
    } catch {
      // Fall back to an HTMLImageElement below.
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image could not be read'));
      img.src = url;
    });
    return {
      width: image.naturalWidth || image.width,
      height: image.naturalHeight || image.height,
      source: image,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

/**
 * Downscale and compress a photo for upload.
 * Small JPEG/WebP images are kept as-is; large photos are resized to maxEdge and encoded as JPEG.
 */
export async function prepareImage(blob: Blob, maxEdge = MAX_IMAGE_EDGE, quality = IMAGE_JPEG_QUALITY): Promise<PreparedImage> {
  if (!blob || blob.size === 0) throw new Error('The selected image is empty.');
  if (blob.type === 'image/gif') {
    const loaded = await loadBitmap(blob);
    loaded.close?.();
    return { blob, width: loaded.width, height: loaded.height, mime: blob.type };
  }
  const loaded = await loadBitmap(blob);
  try {
    const hasOriginalSize = loaded.width <= maxEdge && loaded.height <= maxEdge;
    const keepType = blob.type === 'image/jpeg' || blob.type === 'image/webp';
    if (hasOriginalSize && keepType && blob.size <= KEEP_ORIGINAL_MAX_BYTES) {
      return { blob, width: loaded.width, height: loaded.height, mime: blob.type };
    }
    const size = scaledDimensions(loaded.width, loaded.height, maxEdge);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image could not be prepared');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size.width, size.height);
    ctx.drawImage(loaded.source, 0, 0, size.width, size.height);
    const mime = 'image/jpeg';
    const out = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Image could not be prepared'))), mime, quality);
    });
    return { blob: out, width: size.width, height: size.height, mime };
  } finally {
    loaded.close?.();
  }
}
