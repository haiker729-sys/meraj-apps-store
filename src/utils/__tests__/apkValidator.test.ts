import { describe, expect, it } from 'vitest';
import { validateApkFile, validateImageFile } from '../apkValidator';

/**
 * Builds a minimal valid ZIP container in memory with a local file header,
 * Central Directory entry, and End of Central Directory (EOCD) record.
 */
function buildMinimalZipFile(entryName: string, fileName = 'test.apk'): File {
  const nameBytes = new TextEncoder().encode(entryName);

  // Local file header (30 + nameBytes.length)
  const localSize = 30 + nameBytes.length;
  // Central directory header (46 + nameBytes.length)
  const cdSize = 46 + nameBytes.length;
  // EOCD (22 bytes)
  const eocdSize = 22;

  const buffer = new ArrayBuffer(localSize + cdSize + eocdSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Local File Header signature PK\x03\x04
  view.setUint32(0, 0x04034b50, true);
  view.setUint16(4, 20, true);
  view.setUint16(26, nameBytes.length, true);
  bytes.set(nameBytes, 30);

  // Central Directory Header signature PK\x01\x02
  const cdOffset = localSize;
  view.setUint32(cdOffset, 0x02014b50, true);
  view.setUint16(cdOffset + 4, 20, true);
  view.setUint16(cdOffset + 6, 20, true);
  view.setUint16(cdOffset + 28, nameBytes.length, true);
  bytes.set(nameBytes, cdOffset + 46);

  // EOCD signature PK\x05\x06
  const eocdOffset = localSize + cdSize;
  view.setUint32(eocdOffset, 0x06054b50, true);
  view.setUint16(eocdOffset + 8, 1, true);
  view.setUint16(eocdOffset + 10, 1, true);
  view.setUint32(eocdOffset + 12, cdSize, true);
  view.setUint32(eocdOffset + 16, cdOffset, true);

  return new File([bytes], fileName, {
    type: 'application/vnd.android.package-archive',
  });
}

describe('APK and image validators', () => {
  it('accepts a valid APK container with AndroidManifest.xml', async () => {
    const validApk = buildMinimalZipFile('AndroidManifest.xml', 'paisa-manager.apk');
    const result = await validateApkFile(validApk);
    expect(result.valid).toBe(true);
    expect(result.hasZipMagic).toBe(true);
    expect(result.hasManifestEntry).toBe(true);
  });

  it('rejects files without .apk extension', async () => {
    const zipFile = buildMinimalZipFile('AndroidManifest.xml', 'archive.zip');
    const result = await validateApkFile(zipFile);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/Only \.apk/i);
  });

  it('rejects non-ZIP binaries disguised with .apk extension', async () => {
    const fakeApk = new File(['NOT_A_ZIP_BINARY_DATA_1234567890'], 'fake.apk', {
      type: 'application/octet-stream',
    });
    const result = await validateApkFile(fakeApk);
    expect(result.valid).toBe(false);
    expect(result.hasZipMagic).toBe(false);
  });

  it('rejects ZIP archives lacking AndroidManifest.xml', async () => {
    const plainZipAsApk = buildMinimalZipFile('README.txt', 'not-android.apk');
    const result = await validateApkFile(plainZipAsApk);
    expect(result.valid).toBe(false);
    expect(result.hasZipMagic).toBe(true);
    expect(result.hasManifestEntry).toBe(false);
  });

  it('enforces max APK size restriction', async () => {
    const validApk = buildMinimalZipFile('AndroidManifest.xml', 'oversized.apk');
    const result = await validateApkFile(validApk, 10); // 10 byte cap
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/exceeds/i);
  });

  it('validates allowed image MIME types and size limits', () => {
    const png = new File([new Uint8Array([137, 80, 78, 71])], 'icon.png', {
      type: 'image/png',
    });
    expect(validateImageFile(png, 1024 * 1024, 'Logo').valid).toBe(true);

    const svg = new File(['<svg></svg>'], 'icon.svg', { type: 'image/svg+xml' });
    expect(validateImageFile(svg, 1024 * 1024, 'Logo').valid).toBe(false);
  });
});
