import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('formatDate', () => {
  it('đổi 2026-11-05 thành 05/11/2026', () => {
    expect(formatDate('2026-11-05')).toBe('05/11/2026');
  });
});
