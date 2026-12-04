import { GlossaryTerm } from '../types/studio';

export interface TextToken {
  text: string;
  keyword: GlossaryTerm | null;
}

const WORD_CHAR_RE = /[A-Za-z0-9_]/;

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasValidBoundary(
  source: string,
  start: number,
  end: number,
  term: string
): boolean {
  const firstChar = term[0];
  const lastChar = term[term.length - 1];

  if (firstChar && WORD_CHAR_RE.test(firstChar) && start > 0) {
    if (WORD_CHAR_RE.test(source[start - 1])) {
      return false;
    }
  }

  if (lastChar && WORD_CHAR_RE.test(lastChar) && end < source.length) {
    if (WORD_CHAR_RE.test(source[end])) {
      return false;
    }
  }

  return true;
}

/**
 * Safely splits plain text into alternating plain-text and matched keyword tokens.
 * Handles special regex characters (C++, O(n log n), TCP/IP), overlapping keywords
 * (longest-match first, earliest start tie-breaker), and never parses HTML.
 */
export function tokenizeTextWithKeywords(
  text: string,
  keywords: GlossaryTerm[]
): TextToken[] {
  if (!text) return [];

  const validTerms = keywords.filter((k) => k.term.trim().length > 0);
  if (validTerms.length === 0) {
    return [{ text, keyword: null }];
  }

  // Sort longest term first so longer phrases take precedence over shorter substrings
  const sortedTerms = [...validTerms].sort(
    (a, b) => b.term.length - a.term.length
  );

  interface MatchSpan {
    start: number;
    end: number;
    keyword: GlossaryTerm;
  }

  const candidateSpans: MatchSpan[] = [];

  for (const kw of sortedTerms) {
    const cleanTerm = kw.term.trim();
    const regex = new RegExp(escapeRegex(cleanTerm), 'gi');
    let match: RegExpExecArray | null = null;
    while ((match = regex.exec(text)) !== null) {
      const start = match.index;
      const end = start + match[0].length;
      if (hasValidBoundary(text, start, end, cleanTerm)) {
        candidateSpans.push({ start, end, keyword: kw });
      }
      if (match[0].length === 0) {
        regex.lastIndex += 1;
      }
    }
  }

  if (candidateSpans.length === 0) {
    return [{ text, keyword: null }];
  }

  // Sort by longest length first, then earliest start index
  candidateSpans.sort((a, b) => {
    const lenDiff = b.end - b.start - (a.end - a.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  // Greedily pick non-overlapping spans
  const chosenSpans: MatchSpan[] = [];
  for (const span of candidateSpans) {
    const overlaps = chosenSpans.some(
      (chosen) => span.start < chosen.end && span.end > chosen.start
    );
    if (!overlaps) {
      chosenSpans.push(span);
    }
  }

  chosenSpans.sort((a, b) => a.start - b.start);

  const tokens: TextToken[] = [];
  let cursor = 0;

  for (const span of chosenSpans) {
    if (span.start > cursor) {
      tokens.push({
        text: text.slice(cursor, span.start),
        keyword: null,
      });
    }
    tokens.push({
      text: text.slice(span.start, span.end),
      keyword: span.keyword,
    });
    cursor = span.end;
  }

  if (cursor < text.length) {
    tokens.push({
      text: text.slice(cursor),
      keyword: null,
    });
  }

  return tokens;
}
