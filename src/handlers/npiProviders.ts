import { ApiError, HandlerResult, NpiProviderRecord } from '../types';
import { clampLimit, fetchWithRetry } from '../utils/http';

export interface NpiProvidersParams {
  number?: string;
  firstName?: string;
  lastName?: string;
  organizationName?: string;
  specialty?: string;
  city?: string;
  state?: string;
  limit?: number | string;
}

interface RawNpiResult {
  number?: string;
  enumeration_type?: string;
  basic?: {
    first_name?: string;
    last_name?: string;
    organization_name?: string;
    credential?: string;
  };
  taxonomies?: Array<{ code?: string; desc?: string; primary?: boolean }>;
  addresses?: Array<{
    address_purpose?: string;
    address_1?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    telephone_number?: string;
  }>;
}

export async function searchNpiProviders(params: NpiProvidersParams = {}): Promise<HandlerResult<NpiProviderRecord>> {
  const limit = clampLimit(params.limit, 10, 50);
  const qs = new URLSearchParams({ version: '2.1', limit: String(limit) });

  // An NPI is exactly 10 digits. Reject anything else up front (REST 400 / MCP isError)
  // instead of forwarding it to NPPES and returning an empty 200 result.
  const numberRaw = params.number?.trim();
  if (numberRaw && !/^\d{10}$/.test(numberRaw)) {
    throw new ApiError('Invalid NPI number "' + numberRaw.slice(0, 40) + '": an NPI must be exactly 10 digits.', 400);
  }

  let hasSpecific = false;
  if (params.number?.trim()) { qs.set('number', params.number.trim()); hasSpecific = true; }
  if (params.firstName?.trim()) { qs.set('first_name', params.firstName.trim()); hasSpecific = true; }
  if (params.lastName?.trim()) { qs.set('last_name', params.lastName.trim()); hasSpecific = true; }
  if (params.organizationName?.trim()) { qs.set('organization_name', params.organizationName.trim()); hasSpecific = true; }
  if (params.specialty?.trim()) { qs.set('taxonomy_description', params.specialty.trim()); hasSpecific = true; }
  if (params.city?.trim()) { qs.set('city', params.city.trim()); hasSpecific = true; }
  if (params.state?.trim()) { qs.set('state', params.state.trim().toUpperCase()); }

  // CMS NPPES requires at least one non-state criterion
  if (!hasSpecific) {
    qs.set('taxonomy_description', 'Cardiology');
    if (!params.state?.trim()) qs.set('state', 'FL');
  }

  const url = `https://npiregistry.cms.hhs.gov/api/?${qs.toString()}`;
  const res = await fetchWithRetry(url, {}, { accept: 'application/json', userAgent: 'USScienceHealthIntelAPI/1.0' });
  const json = (await res.json()) as { results?: RawNpiResult[] };

  const data: NpiProviderRecord[] = (json.results ?? []).map((r) => {
    const b = r.basic ?? {};
    const name = b.organization_name || [b.first_name, b.last_name].filter(Boolean).join(' ');
    const tax = (r.taxonomies ?? []).find((t) => t.primary) ?? r.taxonomies?.[0];
    const addr = (r.addresses ?? []).find((a) => a.address_purpose === 'LOCATION') ?? r.addresses?.[0];
    return {
      npi: String(r.number ?? ''),
      enumerationType: r.enumeration_type ?? '',
      name,
      credential: b.credential ?? null,
      specialty: tax?.desc ?? null,
      taxonomyCode: tax?.code ?? null,
      address: addr?.address_1 ?? null,
      city: addr?.city ?? null,
      state: addr?.state ?? null,
      postalCode: addr?.postal_code ?? null,
      phone: addr?.telephone_number ?? null,
    };
  });

  return { source: 'cms_nppes_npi_v21', data };
}
