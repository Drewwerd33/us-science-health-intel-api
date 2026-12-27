import { BiorxivPreprintRecord, HandlerResult } from '../types';
import { clampLimit, fetchWithRetry } from '../utils/http';

export interface BiorxivParams {
  server?: 'biorxiv' | 'medrxiv';
  days?: number | string;
  query?: string;
  limit?: number | string;
}

interface RawPreprint {
  doi?: string;
  title?: string;
  authors?: string;
  date?: string;
  category?: string;
  version?: string;
  abstract?: string;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function searchBiorxivPreprints(
  params: BiorxivParams = {},
): Promise<HandlerResult<BiorxivPreprintRecord>> {
  const server: 'biorxiv' | 'medrxiv' = params.server === 'medrxiv' ? 'medrxiv' : 'biorxiv';
  const days = clampLimit(params.days, 14, 30);
  const limit = clampLimit(params.limit, 10, 50);

  const end = new Date();
  const start = new Date(end.getTime() - days * 86_400_000);
  const interval = `${isoDate(start)}/${isoDate(end)}`;
  const url = `https://api.biorxiv.org/details/${server}/${interval}/0/json`;

  const res = await fetchWithRetry(url, {}, { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0' });
  const json = (await res.json()) as { collection?: RawPreprint[] };
  const needle = params.query?.trim().toLowerCase();

  let items = json.collection ?? [];
  if (needle) {
    items = items.filter(
      (p) =>
        (p.title ?? '').toLowerCase().includes(needle) ||
        (p.abstract ?? '').toLowerCase().includes(needle) ||
        (p.category ?? '').toLowerCase().includes(needle),
    );
  }

  const data: BiorxivPreprintRecord[] = items.slice(0, limit).map((p) => {
    const doi = p.doi ?? '';
    return {
      server,
      doi,
      title: (p.title ?? '').trim(),
      authors: p.authors ?? '',
      date: p.date ?? '',
      category: p.category ?? '',
      version: p.version ?? '1',
      abstractExcerpt: (p.abstract ?? '').replace(/s+/g, ' ').trim().slice(0, 320),
      url: doi ? `https://www.${server}.org/content/${doi}v${p.version || '1'}` : '',
    };
  });

  return { source: `${server}_api_details`, data };
}
