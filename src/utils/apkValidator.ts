import {
  ACCEPTED_IMAGE_MIME_TYPES,
  MAX_APK_SIZE_BYTES,
  MAX_APK_SIZE_MB,
} from '../config/constants';
import type { ApkValidationResult } from '../types/app';
import { formatBytes } from './formatters';

const ZIP_LOCAL_HEADER = [0x50, 0x4b, 0x03, 0x04] as const;
const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;

function readSliceAsBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === 'function') {
    return blob.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file slice'));
    reader.readAsArrayBuffer(blob);
  });
}

function containsAndroidManifestInCentralDir(buffer: ArrayBuffer): boolean {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let offset = 0;

  while (offset + 46 <= bytes.length) {
    if (view.getUint32(offset, true) !== CENTRAL_DIR_SIGNATURE) {
      break;
    }
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const nameStart = offset + 46;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > bytes.length) break;

    const entryName = new TextDecoder('utf-8', { fatal: false }).decode(
      bytes.subarray(nameStart, nameEnd)
    );
    if (entryName === 'AndroidManifest.xml') {
      return true;
    }
    offset = nameEnd + extraLen + commentLen;
  }

  return false;
}

async function detectAndroidManifest(file: File): Promise<boolean> {
  // Search last 66 KB for ZIP End of Central Directory (EOCD) record
  const tailSize = Math.min(file.size, 65557);
  const tailStart = file.size - tailSize;
  const tailBuffer = await readSliceAsBuffer(file.slice(tailStart, file.size));
  const tailView = new DataView(tailBuffer);

  let cdSize = 0;
  let cdOffset = -1;
  for (let i = tailBuffer.byteLength - 22; i >= 0; i -= 1) {
    if (tailView.getUint32(i, true) === EOCD_SIGNATURE) {
      cdSize = tailView.getUint32(i + 12, true);
      cdOffset = tailView.getUint32(i + 16, true);
      break;
    }
  }

  if (cdOffset >= 0 && cdSize > 0 && cdOffset + cdSize <= file.size) {
    // Guard against malformed huge central dir allocations (> 16 MB)
    if (cdSize <= 16 * 1024 * 1024) {
      const cdBuffer = await readSliceAsBuffer(file.slice(cdOffset, cdOffset + cdSize));
      if (containsAndroidManifestInCentralDir(cdBuffer)) {
        return true;
      }
    }
  }

  return false;
}

export async function computeFileSha256(file: File): Promise<string | undefined> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return undefined;
  // Skip hashing extremely large binaries (> 100 MB) in browser memory to keep mobile browsers responsive
  if (file.size > 100 * 1024 * 1024) return undefined;

  try {
    const buffer = await readSliceAsBuffer(file);
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return undefined;
  }
}

/**
 * Strictly validates an Android APK file before uploading:
 * 1. Verifies `.apk` extension
 * 2. Enforces non-empty size & configured MAX_APK_SIZE_BYTES limit
 * 3. Checks ZIP PK\x03\x04 magic signature
 * 4. Verifies `AndroidManifest.xml` exists inside the APK ZIP Central Directory
 */
export async function validateApkFile(
  file: File,
  maxSizeBytes = MAX_APK_SIZE_BYTES
): Promise<ApkValidationResult> {
  const sizeFormatted = formatBytes(file.size);

  if (!file.name.toLowerCase().endsWith('.apk')) {
    return {
      valid: false,
      error: 'Invalid file type. Only .apk Android package files are allowed.',
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: false,
      hasManifestEntry: false,
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected APK file is empty (0 bytes).',
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: false,
      hasManifestEntry: false,
    };
  }

  if (file.size > maxSizeBytes) {
    const limitMb = Math.round(maxSizeBytes / (1024 * 1024));
    return {
      valid: false,
      error: `APK size (${sizeFormatted}) exceeds the maximum allowed limit of ${limitMb || MAX_APK_SIZE_MB} MB.`,
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: false,
      hasManifestEntry: false,
    };
  }

  if (file.size < 22) {
    return {
      valid: false,
      error: 'File is too small to be a valid Android APK archive.',
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: false,
      hasManifestEntry: false,
    };
  }

  const headerBuffer = await readSliceAsBuffer(file.slice(0, 4));
  const header = new Uint8Array(headerBuffer);
  const hasZipMagic = ZIP_LOCAL_HEADER.every((byte, index) => header[index] === byte);

  if (!hasZipMagic) {
    return {
      valid: false,
      error: 'Invalid APK binary signature. Expected a valid Android ZIP/APK container.',
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: false,
      hasManifestEntry: false,
    };
  }

  const hasManifestEntry = await detectAndroidManifest(file);
  if (!hasManifestEntry) {
    return {
      valid: false,
      error: 'Missing AndroidManifest.xml inside package archive. Please upload a compiled Android APK.',
      sizeBytes: file.size,
      sizeFormatted,
      hasZipMagic: true,
      hasManifestEntry: false,
    };
  }

  const sha256 = await computeFileSha256(file);

  return {
    valid: true,
    sizeBytes: file.size,
    sizeFormatted,
    hasZipMagic: true,
    hasManifestEntry: true,
    sha256,
  };
}

export function validateImageFile(
  file: File,
  maxBytes: number,
  label = 'Image'
): { valid: boolean; error?: string } {
  if (!ACCEPTED_IMAGE_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `${label} must be a PNG, JPEG, or WebP image.`,
    };
  }
  if (file.size <= 0) {
    return { valid: false, error: `${label} file cannot be empty.` };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `${label} (${formatBytes(file.size)}) exceeds the ${formatBytes(maxBytes)} limit.`,
    };
  }
  return { valid: true };
}
