import { ClinicalTrialRecord, HandlerResult } from '../types';
import { clampLimit, fetchWithRetry } from '../utils/http';

export interface ClinicalTrialsParams {
  query?: string;
  condition?: string;
  status?: string;
  limit?: number | string;
}

interface RawStudy {
  protocolSection?: {
    identificationModule?: { nctId?: string; briefTitle?: string; officialTitle?: string };
    statusModule?: { overallStatus?: string };
    designModule?: { phases?: string[] };
    conditionsModule?: { conditions?: string[] };
    sponsorCollaboratorsModule?: { leadSponsor?: { name?: string } };
    contactsLocationsModule?: { locations?: Array<{ facility?: string; city?: string; state?: string; country?: string }> };
  };
}

export async function searchClinicalTrials(
  params: ClinicalTrialsParams = {},
): Promise<HandlerResult<ClinicalTrialRecord>> {
  const limit = clampLimit(params.limit, 10, 25);
  const qs = new URLSearchParams({ pageSize: String(limit) });
  if (params.query?.trim()) qs.set('query.term', params.query.trim());
  if (params.condition?.trim()) qs.set('query.cond', params.condition.trim());
  if (params.status?.trim()) qs.set('filter.overallStatus', params.status.trim().toUpperCase());
  if (!params.query?.trim() && !params.condition?.trim()) {
    qs.set('query.term', 'oncology');
  }

  const url = `https://clinicaltrials.gov/api/v2/studies?${qs.toString()}`;
  const res = await fetchWithRetry(url, {}, { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0' });
  const json = (await res.json()) as { studies?: RawStudy[] };

  const data: ClinicalTrialRecord[] = (json.studies ?? []).map((s) => {
    const p = s.protocolSection ?? {};
    const nctId = p.identificationModule?.nctId ?? '';
    const locs = (p.contactsLocationsModule?.locations ?? [])
      .slice(0, 5)
      .map((l) => [l.facility, l.city, l.state, l.country].filter(Boolean).join(', '));
    return {
      nctId,
      title: p.identificationModule?.briefTitle ?? p.identificationModule?.officialTitle ?? '',
      status: p.statusModule?.overallStatus ?? 'UNKNOWN',
      phases: p.designModule?.phases ?? [],
      conditions: p.conditionsModule?.conditions ?? [],
      sponsor: p.sponsorCollaboratorsModule?.leadSponsor?.name ?? null,
      locations: locs,
      url: nctId ? `https://clinicaltrials.gov/study/${nctId}` : '',
    };
  });

  return { source: 'clinicaltrials_gov_v2', data };
}
