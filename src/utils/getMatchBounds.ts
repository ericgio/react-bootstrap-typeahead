import invariant from 'invariant';
import stripDiacritics from './stripDiacritics';

const CASE_INSENSITIVE = 'i';

interface MatchBounds {
  end: number;
  start: number;
}

// Export for testing.
export function escapeStringRegexp(str: string): string {
  invariant(typeof str === 'string', '`escapeStringRegexp` expected a string.');

  // Escape characters with special meaning either inside or outside character
  // sets. Use a simple backslash escape when it’s always valid, and a \unnnn
  // escape when the simpler form would be disallowed by Unicode patterns’
  // stricter grammar.
  return str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&').replace(/-/g, '\\x2d');
}

export default function getMatchBounds(
  subject: string,
  str: string
): MatchBounds | null {
  const search = new RegExp(
    escapeStringRegexp(stripDiacritics(str)),
    CASE_INSENSITIVE
  );

  const matches = search.exec(stripDiacritics(subject));

  if (!matches) {
    return null;
  }

  const matchStart = matches.index;
  const matchEnd = matchStart + matches[0].length;

  let start = 0;
  let end = 0;

  // Stripping diacritics can change the length of the string (eg: combining
  // marks are removed, ligatures and Hangul syllables are expanded), so walk
  // the subject one character at a time to map the indices of the match back
  // to the original string.
  for (let ii = 0, strippedIndex = 0; ii < subject.length; ) {
    const char = String.fromCodePoint(subject.codePointAt(ii) as number);
    const strippedLength = stripDiacritics(char).length;

    if (strippedLength && strippedIndex <= matchStart) {
      start = ii;
    }

    // Include any combining marks that directly follow the match.
    if (strippedIndex < matchEnd || (!strippedLength && end === ii)) {
      end = ii + char.length;
    }

    strippedIndex += strippedLength;
    ii += char.length;
  }

  return {
    end,
    start,
  };
}
