import { describe, it, expect } from 'vitest';
import { isFreshStepUp, STEP_UP_CLOCK_SKEW_S } from '../src/routes.js';
import { loadIdpConfig } from '../src/config.js';

const su = loadIdpConfig().stepUp;
const NOW = 1_800_000_000;
const ok = { acr: su.acr.mfa, amr: ['otp', 'totp', 'mfa'], authTime: NOW - 10 };

describe('fresh MFA step-up claims (V4.3 section 74)', () => {
  it('accepts a fresh MFA login and a small clock difference', () => {
    expect(isFreshStepUp(ok, su, NOW)).toBe(true);
    expect(isFreshStepUp({ ...ok, authTime: NOW + STEP_UP_CLOCK_SKEW_S }, su, NOW)).toBe(true);
  });
  it.each([
    ['missing auth_time', { authTime: undefined }],
    ['malformed auth_time', { authTime: Number.NaN }],
    ['auth_time as text', { authTime: String(NOW) as unknown as number }],
    ['auth_time in milliseconds', { authTime: NOW * 1000 }],
    ['future auth_time', { authTime: NOW + STEP_UP_CLOCK_SKEW_S + 1 }],
    ['expired authentication', { authTime: NOW - su.freshnessSeconds - 1 }],
    ['basic assurance', { acr: su.acr.basic }],
    ['no MFA method', { amr: ['otp'] }],
    ['no amr', { amr: undefined }],
  ])('refuses %s', (_n, change) => {
    expect(isFreshStepUp({ ...ok, ...change }, su, NOW)).toBe(false);
  });
});
