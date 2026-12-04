import { describe, expect, it } from 'vitest';
import { trustProxySetting } from './app.config.js';

describe('trustProxySetting', () => {
  it.each([
    [undefined, 'loopback'],
    ['  ', 'loopback'],
    ['false', false],
    ['1', 1],
    [' 2 ', 2],
    ['10.0.0.0/8, loopback', '10.0.0.0/8, loopback'],
  ])('maps %j to %j', (input, expected) => {
    expect(trustProxySetting(input)).toBe(expected);
  });

  it('refuses to trust every client-supplied forwarding header', () => {
    expect(() => trustProxySetting('true')).toThrow(/spoof/);
  });
});
