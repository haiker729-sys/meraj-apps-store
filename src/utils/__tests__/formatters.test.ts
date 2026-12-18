import { describe, expect, it } from 'vitest';
import {
  buildApkDownloadFileName,
  formatBytes,
  formatCompactNumber,
  isValidPackageName,
  sanitizeDownloadUrl,
  slugify,
} from '../formatters';

describe('formatters & security validators', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatBytes(0)).toBe('0 B');
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024 * 1024 * 14.25)).toBe('14.3 MB');
  });

  it('formats compact download counts', () => {
    expect(formatCompactNumber(0)).toBe('0');
    expect(formatCompactNumber(1250)).toBe('1,250');
    expect(formatCompactNumber(15400)).toBe('15.4K');
    expect(formatCompactNumber(2_500_000)).toBe('2.5M');
  });

  it('slugifies app names cleanly', () => {
    expect(slugify('Paisa Manager Pro!')).toBe('paisa-manager-pro');
    expect(slugify('  My__Cool  App 2  ')).toBe('my-cool-app-2');
  });

  it('validates Android package names', () => {
    expect(isValidPackageName('com.meraj.paisamanager')).toBe(true);
    expect(isValidPackageName('in.co.meraj.app_1')).toBe(true);
    expect(isValidPackageName('invalidpackage')).toBe(false);
    expect(isValidPackageName('123.invalid.pkg')).toBe(false);
  });

  it('rejects fake, insecure, or javascript download URLs and accepts valid HTTPS URLs', () => {
    expect(sanitizeDownloadUrl('#')).toBeNull();
    expect(sanitizeDownloadUrl('')).toBeNull();
    expect(sanitizeDownloadUrl('javascript:alert(1)')).toBeNull();
    expect(sanitizeDownloadUrl('http://untrusted.example.org/app.apk')).toBeNull();
    expect(sanitizeDownloadUrl('https://example.com/app.apk')).toBeNull();
    expect(
      sanitizeDownloadUrl('https://firebasestorage.googleapis.com/v0/b/app/o/release.apk')
    ).toBe('https://firebasestorage.googleapis.com/v0/b/app/o/release.apk');
    expect(
      sanitizeDownloadUrl('http://127.0.0.1:9199/v0/b/test/o/app.apk')
    ).toBe('http://127.0.0.1:9199/v0/b/test/o/app.apk');
  });

  it('builds deterministic APK download filenames', () => {
    expect(buildApkDownloadFileName('Paisa Manager', '1.2.3')).toBe(
      'paisa-manager-v1.2.3.apk'
    );
  });
});
