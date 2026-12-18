import { describe, expect, it } from 'vitest';
import { mapStorageError } from '../../services/storageService';
import { estimateDataUrlBytes } from '../../utils/imageOptimizer';

describe('storageService helpers & imageOptimizer', () => {
  it('maps storage/unknown and 404 errors to actionable guidance', () => {
    const msg = mapStorageError({ code: 'storage/unknown', message: '404 Not Found' });
    expect(msg).toMatch(/Firebase Storage is not set up/i);
    expect(msg).toMatch(/HTTPS Download Link/i);
  });

  it('maps storage/unauthorized errors cleanly', () => {
    const msg = mapStorageError({ code: 'storage/unauthorized' });
    expect(msg).toMatch(/Storage upload denied/i);
  });

  it('estimates inline data URL sizes accurately', () => {
    expect(estimateDataUrlBytes('https://example.com/icon.png')).toBe(0);
    expect(estimateDataUrlBytes('data:image/webp;base64,AAAA')).toBe(27);
  });
});
