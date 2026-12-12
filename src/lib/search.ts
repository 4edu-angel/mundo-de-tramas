import Fuse from "fuse.js";
import type { BookPageData, SearchResultItem } from "@/types/book";

interface IndexedPage {
  page: BookPageData;
  titleNorm: string;
  chapterNorm: string;
  descriptionNorm: string;
  keywordsNorm: string;
  transcriptionNorm: string;
}

export function normalizePortuguese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function extractSnippet(text: string, query: string, maxLength = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  const normClean = normalizePortuguese(clean);
  const tokens = normalizePortuguese(query)
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  let matchIndex = -1;
  for (const token of tokens) {
    const idx = normClean.indexOf(token);
    if (idx !== -1 && (matchIndex === -1 || idx < matchIndex)) {
      matchIndex = idx;
    }
  }

  if (matchIndex === -1) {
    return clean.length > maxLength ? `${clean.slice(0, maxLength - 1)}…` : clean;
  }

  const start = Math.max(0, matchIndex - 42);
  const end = Math.min(clean.length, start + maxLength);
  const prefix = start > 0 ? "…" : "";
  const suffix = end < clean.length ? "…" : "";
  return `${prefix}${clean.slice(start, end).trim()}${suffix}`;
}

export class RuleSearchEngine {
  private fuse: Fuse<IndexedPage>;
  private indexed: IndexedPage[];

  constructor(pages: BookPageData[]) {
    this.indexed = pages.map((page) => ({
      page,
      titleNorm: normalizePortuguese(page.title),
      chapterNorm: normalizePortuguese(page.chapter),
      descriptionNorm: normalizePortuguese(page.description),
      keywordsNorm: normalizePortuguese(page.keywords.join(" ")),
      transcriptionNorm: normalizePortuguese(page.transcription),
    }));

    this.fuse = new Fuse(this.indexed, {
      includeScore: true,
      includeMatches: true,
      ignoreLocation: true,
      threshold: 0.34,
      minMatchCharLength: 2,
      keys: [
        { name: "titleNorm", weight: 3.0 },
        { name: "chapterNorm", weight: 2.5 },
        { name: "keywordsNorm", weight: 2.2 },
        { name: "descriptionNorm", weight: 1.5 },
        { name: "transcriptionNorm", weight: 1.2 },
      ],
    });
  }

  public search(rawQuery: string, limit = 8): SearchResultItem[] {
    const query = normalizePortuguese(rawQuery);
    if (query.length < 2) return [];

    const fuseResults = this.fuse.search(query, { limit: limit * 2 });
    const seen = new Map<string, SearchResultItem>();

    for (const item of fuseResults) {
      const page = item.item.page;
      const rawScore = item.score ?? 0.5;
      const exactBonus =
        item.item.titleNorm.includes(query) ||
        item.item.keywordsNorm.includes(query) ||
        item.item.transcriptionNorm.includes(query)
          ? -0.25
          : 0;

      const score = Math.max(0, rawScore + exactBonus);
      const tokens = query.split(/\s+/).filter((t) => t.length >= 2);
      seen.set(page.id, {
        page,
        score,
        snippet: extractSnippet(page.transcription || page.description, rawQuery),
        matchedTerms: tokens,
      });
    }

    for (const entry of this.indexed) {
      if (
        !seen.has(entry.page.id) &&
        (entry.transcriptionNorm.includes(query) ||
          entry.keywordsNorm.includes(query) ||
          entry.titleNorm.includes(query))
      ) {
        seen.set(entry.page.id, {
          page: entry.page,
          score: 0.08,
          snippet: extractSnippet(
            entry.page.transcription || entry.page.description,
            rawQuery
          ),
          matchedTerms: query.split(/\s+/).filter((t) => t.length >= 2),
        });
      }
    }

    return Array.from(seen.values())
      .sort((a, b) => a.score - b.score || a.page.pageNumber - b.page.pageNumber)
      .slice(0, limit);
  }
}
