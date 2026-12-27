import { HandlerResult, OpenAlexWorkRecord } from '../types';
import { clampLimit, fetchWithRetry } from '../utils/http';

export interface OpenAlexParams {
  query?: string;
  limit?: number | string;
}

interface RawOpenAlexWork {
  id?: string;
  title?: string;
  display_name?: string;
  publication_year?: number;
  cited_by_count?: number;
  doi?: string | null;
  open_access?: { oa_url?: string | null };
  authorships?: Array<{ author?: { display_name?: string } }>;
  concepts?: Array<{ display_name?: string }>;
}

interface RawCrossrefItem {
  DOI?: string;
  URL?: string;
  title?: string[];
  'is-referenced-by-count'?: number;
  published?: { 'date-parts'?: number[][] };
  issued?: { 'date-parts'?: number[][] };
  author?: Array<{ given?: string; family?: string; name?: string }>;
  subject?: string[];
  link?: Array<{ URL?: string }>;
}

export async function searchOpenAlexWorks(params: OpenAlexParams = {}): Promise<HandlerResult<OpenAlexWorkRecord>> {
  const query = (params.query || 'crispr').trim();
  const limit = clampLimit(params.limit, 10, 25);

  // Try OpenAlex first; gracefully fall back to Crossref if shared egress IP hits OpenAlex 429 budget cap
  const oaUrl = `https://api.openalex.org/works?search=${encodeURIComponent(query)}&per-page=${limit}&mailto=contact@usb2bintel.workers.dev`;
  try {
    const res = await fetch(oaUrl, {
      headers: { Accept: 'application/json', 'User-Agent': 'USScienceHealthIntelAPI/1.0 (mailto:contact@usb2bintel.workers.dev)' },
    });
    if (res.ok) {
      const json = (await res.json()) as { results?: RawOpenAlexWork[] };
      const data: OpenAlexWorkRecord[] = (json.results ?? []).map((w) => ({
        id: w.id ?? '',
        title: w.display_name ?? w.title ?? '',
        publicationYear: typeof w.publication_year === 'number' ? w.publication_year : null,
        citedByCount: typeof w.cited_by_count === 'number' ? w.cited_by_count : 0,
        doi: w.doi ?? null,
        openAccessUrl: w.open_access?.oa_url ?? null,
        authors: (w.authorships ?? []).map((a) => a.author?.display_name ?? '').filter(Boolean).slice(0, 8),
        concepts: (w.concepts ?? []).map((c) => c.display_name ?? '').filter(Boolean).slice(0, 6),
      }));
      return { source: 'openalex_works', data };
    }
  } catch {
    // Fall through to Crossref
  }

  const crUrl = `https://api.crossref.org/works?query=${encodeURIComponent(query)}&rows=${limit}&mailto=contact@usb2bintel.workers.dev`;
  const crRes = await fetchWithRetry(
    crUrl,
    {},
    { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0 (mailto:contact@usb2bintel.workers.dev)' },
  );
  const crJson = (await crRes.json()) as { message?: { items?: RawCrossrefItem[] } };
  const data: OpenAlexWorkRecord[] = (crJson.message?.items ?? []).map((it) => {
    const year = it.published?.['date-parts']?.[0]?.[0] ?? it.issued?.['date-parts']?.[0]?.[0] ?? null;
    const authors = (it.author ?? [])
      .map((a) => a.name || [a.given, a.family].filter(Boolean).join(' '))
      .filter(Boolean)
      .slice(0, 8);
    return {
      id: it.URL ?? (it.DOI ? `https://doi.org/${it.DOI}` : ''),
      title: (it.title?.[0] ?? '').trim(),
      publicationYear: typeof year === 'number' ? year : null,
      citedByCount: typeof it['is-referenced-by-count'] === 'number' ? it['is-referenced-by-count'] : 0,
      doi: it.DOI ? `https://doi.org/${it.DOI}` : null,
      openAccessUrl: it.link?.[0]?.URL ?? it.URL ?? null,
      authors,
      concepts: (it.subject ?? []).slice(0, 6),
    };
  });

  return { source: 'crossref_works_fallback', data };
}
