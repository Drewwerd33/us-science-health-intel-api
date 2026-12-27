export interface Env {
  AUTH_ENABLED?: string;
  APP_VERSION?: string;
  API_KEYS?: string;
  RAPIDAPI_PROXY_SECRET?: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface ApiSuccessResponse<T> {
  ok: true;
  source: string;
  count: number;
  latencyMs: number;
  data: T[];
}

export interface ApiErrorResponse {
  ok: false;
  error: string;
  status: number;
}

export interface HandlerResult<T> {
  source: string;
  data: T[];
}

export interface PubMedRecord {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  doi: string | null;
  url: string;
}

export interface OpenAlexWorkRecord {
  id: string;
  title: string;
  publicationYear: number | null;
  citedByCount: number;
  doi: string | null;
  openAccessUrl: string | null;
  authors: string[];
  concepts: string[];
}

export interface ClinicalTrialRecord {
  nctId: string;
  title: string;
  status: string;
  phases: string[];
  conditions: string[];
  sponsor: string | null;
  locations: string[];
  url: string;
}

export interface NpiProviderRecord {
  npi: string;
  enumerationType: string;
  name: string;
  credential: string | null;
  specialty: string | null;
  taxonomyCode: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  phone: string | null;
}

export interface BiorxivPreprintRecord {
  server: 'biorxiv' | 'medrxiv';
  doi: string;
  title: string;
  authors: string;
  date: string;
  category: string;
  version: string;
  abstractExcerpt: string;
  url: string;
}
