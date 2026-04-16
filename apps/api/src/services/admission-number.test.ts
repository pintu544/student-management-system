import { describe, expect, it } from 'vitest';

import { formatAdmissionNumber } from './admission-number';

describe('formatAdmissionNumber', () => {
  it('uses the expected PUYYYY-0001 format', () => {
    expect(formatAdmissionNumber(2026, 7)).toBe('PU2026-0007');
  });
});
