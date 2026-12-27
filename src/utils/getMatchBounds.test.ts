import getMatchBounds, { escapeStringRegexp } from './getMatchBounds';

describe('getMatchBounds', () => {
  it('handles a normal string', () => {
    const bounds = getMatchBounds('This is a string.', 'This is');

    expect(bounds?.start).toBe(0);
    expect(bounds?.end).toBe(7);
  });

  it('returns null when there is no match', () => {
    expect(getMatchBounds('foo', 'bar')).toBe(null);
  });

  it('is case-insensitive', () => {
    const bounds = getMatchBounds('This String Has Caps.', 'string has');

    expect(bounds?.start).toBe(5);
    expect(bounds?.end).toBe(15);
  });

  it('handles diacritical marks in the search string', () => {
    const bounds = getMatchBounds('Schön ist, was schön lässt.', 'schö');

    expect(bounds?.start).toBe(0);
    expect(bounds?.end).toBe(4);
  });

  it('matches composed diacritical marks', () => {
    const bounds = getMatchBounds('Schön ist, was schön lässt.', 'was schon');

    expect(bounds?.start).toBe(11);
    expect(bounds?.end).toBe(20);
  });

  it('matches combined diacritical marks', () => {
    const bounds = getMatchBounds(
      'Scho\u0308n ist, was scho\u0308n la\u0308sst.',
      'was schon'
    );

    expect(bounds?.start).toBe(12);
    expect(bounds?.end).toBe(22);
  });

  it('includes a trailing combining mark in the match', () => {
    const bounds = getMatchBounds('Scho\u0308n ist', 'scho');

    expect(bounds?.start).toBe(0);
    expect(bounds?.end).toBe(5);
  });

  it('matches Hangul syllables', () => {
    expect(getMatchBounds('서울특별시', '특별')).toEqual({ end: 4, start: 2 });
    expect(getMatchBounds('한국 Seoul', 'seoul')).toEqual({
      end: 8,
      start: 3,
    });
  });

  it('matches strings containing ligatures', () => {
    expect(getMatchBounds('Bœuf bourguignon', 'bour')).toEqual({
      end: 9,
      start: 5,
    });
    expect(getMatchBounds('Æsir Boulevard', 'boul')).toEqual({
      end: 9,
      start: 5,
    });
    expect(getMatchBounds('Bœuf bourguignon', 'boe')).toEqual({
      end: 2,
      start: 0,
    });
  });

  it('matches strings containing combined Japanese sound marks', () => {
    expect(getMatchBounds('か\u3099っこう school', 'school')).toEqual({
      end: 12,
      start: 6,
    });
  });
});

describe('escapeStringRegexp', () => {
  it('tests string escaping', () => {
    expect(escapeStringRegexp('\\ ^ $ * + ? . ( ) | { } [ ]')).toBe(
      '\\\\ \\^ \\$ \\* \\+ \\? \\. \\( \\) \\| \\{ \\} \\[ \\]'
    );
  });

  it('escapes `-` in a way compatible with PCRE', () => {
    expect(escapeStringRegexp('foo - bar')).toBe('foo \\x2d bar');
  });
});
