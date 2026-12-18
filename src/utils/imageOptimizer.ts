/**
 * Resizes and compresses an uploaded image file in-browser into a lightweight WebP/JPEG data URL.
 * Used automatically when Firebase Storage is not enabled yet so app logos and screenshots
 * can still be saved safely inside Cloud Firestore documents (< 1 MiB limit).
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension: number,
  quality = 0.82
): Promise<string> {
  if (typeof document === 'undefined') {
    throw new Error('Image compression requires a browser environment.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to decode image file.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || maxDimension) * scale));
    const height = Math.max(1, Math.round((img.height || maxDimension) * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function estimateDataUrlBytes(url: string): number {
  if (!url.startsWith('data:')) return 0;
  return url.length;
}
