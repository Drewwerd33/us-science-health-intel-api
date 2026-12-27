import { HandlerResult, PubMedRecord } from '../types';
import { clampLimit, fetchWithRetry } from '../utils/http';

export interface PubMedParams {
  query?: string;
  limit?: number | string;
}

export async function searchPubMed(params: PubMedParams = {}): Promise<HandlerResult<PubMedRecord>> {
  const query = (params.query || 'crispr').trim();
  const limit = clampLimit(params.limit, 10, 25);

  const searchQs = new URLSearchParams({
    db: 'pubmed',
    term: query,
    retmax: String(limit),
    retmode: 'json',
    sort: 'relevance',
  });
  const sRes = await fetchWithRetry(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?${searchQs.toString()}`,
    {},
    { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0' },
  );
  const sJson = (await sRes.json()) as { esearchresult?: { idlist?: string[] } };
  const ids = sJson.esearchresult?.idlist ?? [];
  if (ids.length === 0) {
    return { source: 'ncbi_pubmed_eutils', data: [] };
  }

  const sumQs = new URLSearchParams({
    db: 'pubmed',
    id: ids.join(','),
    retmode: 'json',
  });
  const sumRes = await fetchWithRetry(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?${sumQs.toString()}`,
    {},
    { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0' },
  );
  const sumJson = (await sumRes.json()) as { result?: Record<string, Record<string, unknown>> };
  const result = sumJson.result ?? {};

  const data: PubMedRecord[] = ids
    .map((id) => {
      const item = result[id];
      if (!item) return null;
      const authorsRaw = Array.isArray(item.authors) ? (item.authors as Array<{ name?: string }>) : [];
      const articleIds = Array.isArray(item.articleids) ? (item.articleids as Array<{ idtype?: string; value?: string }>) : [];
      const doiObj = articleIds.find((a) => a.idtype === 'doi');
      return {
        pmid: id,
        title: String(item.title ?? '').trim(),
        authors: authorsRaw.map((a) => a.name ?? '').filter(Boolean).slice(0, 10),
        journal: String(item.fulljournalname ?? item.source ?? ''),
        pubDate: String(item.pubdate ?? ''),
        doi: doiObj?.value ?? null,
        url: `https://pubmed.ncbi.nlm.nih.gov/${id}/`,
      };
    })
    .filter((x): x is PubMedRecord => x !== null);

  return { source: 'ncbi_pubmed_eutils', data };
}
