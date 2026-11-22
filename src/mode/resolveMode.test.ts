import { describe, expect, it } from 'vitest';
import { resolveMode, searchForMode } from './resolveMode';

describe('resolveMode', () => {
  it('prefers the URL param over storage', () => {
    expect(resolveMode('?mode=inaccessible', 'accessible')).toBe('inaccessible');
    expect(resolveMode('?mode=accessible', 'inaccessible')).toBe('accessible');
  });

  it('falls back to storage, then the default', () => {
    expect(resolveMode('', 'inaccessible')).toBe('inaccessible');
    expect(resolveMode('', null)).toBe('accessible');
  });

  it('ignores invalid values', () => {
    expect(resolveMode('?mode=broken', 'nope')).toBe('accessible');
    expect(resolveMode('?mode=broken', 'inaccessible')).toBe('inaccessible');
  });
});

describe('searchForMode', () => {
  it('omits the param for the default mode', () => {
    expect(searchForMode('?mode=inaccessible', 'accessible')).toBe('');
    expect(searchForMode('?q=apples&mode=inaccessible', 'accessible')).toBe('?q=apples');
  });

  it('sets the param for the inaccessible mode and keeps other params', () => {
    expect(searchForMode('', 'inaccessible')).toBe('?mode=inaccessible');
    expect(searchForMode('?q=apples', 'inaccessible')).toBe('?q=apples&mode=inaccessible');
  });
});
