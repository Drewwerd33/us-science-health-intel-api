export function buildOpenApiSpec(origin: string) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'US Science, Biomedical & Healthcare Intel API',
      version: '1.0.0',
      description:
        'Live, zero-API-key biomedical literature, scholarly works, clinical trials, US NPI healthcare providers, and bioRxiv/medRxiv preprints via REST & Streamable HTTP MCP.',
    },
    servers: [{ url: origin }],
    paths: {
      '/health': { get: { summary: 'Health check', responses: { '200': { description: 'OK' } } } },
      '/v1/pubmed/search': {
        get: {
          summary: 'Search NCBI PubMed articles',
          parameters: [
            { name: 'query', in: 'query', schema: { type: 'string', default: 'crispr' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 25 } },
          ],
          responses: { '200': { description: 'PubMed articles' } },
        },
      },
      '/v1/openalex/works': {
        get: {
          summary: 'Search OpenAlex scholarly works (Crossref fallback)',
          parameters: [
            { name: 'query', in: 'query', schema: { type: 'string', default: 'crispr' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 25 } },
          ],
          responses: { '200': { description: 'Scholarly works' } },
        },
      },
      '/v1/clinical-trials/search': {
        get: {
          summary: 'Search ClinicalTrials.gov v2 studies',
          parameters: [
            { name: 'query', in: 'query', schema: { type: 'string' } },
            { name: 'condition', in: 'query', schema: { type: 'string' } },
            { name: 'status', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 25 } },
          ],
          responses: { '200': { description: 'Clinical trial studies' } },
        },
      },
      '/v1/npi/providers': {
        get: {
          summary: 'Search CMS NPPES NPI Registry v2.1 healthcare providers',
          parameters: [
            { name: 'number', in: 'query', schema: { type: 'string' } },
            { name: 'first_name', in: 'query', schema: { type: 'string' } },
            { name: 'last_name', in: 'query', schema: { type: 'string' } },
            { name: 'organization_name', in: 'query', schema: { type: 'string' } },
            { name: 'specialty', in: 'query', schema: { type: 'string' } },
            { name: 'city', in: 'query', schema: { type: 'string' } },
            { name: 'state', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 50 } },
          ],
          responses: { '200': { description: 'NPI provider records' } },
        },
      },
      '/v1/biorxiv/preprints': {
        get: {
          summary: 'Search recent bioRxiv / medRxiv preprints',
          parameters: [
            { name: 'server', in: 'query', schema: { type: 'string', enum: ['biorxiv', 'medrxiv'], default: 'biorxiv' } },
            { name: 'days', in: 'query', schema: { type: 'integer', default: 14, minimum: 1, maximum: 30 } },
            { name: 'query', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, minimum: 1, maximum: 50 } },
          ],
          responses: { '200': { description: 'Preprint records' } },
        },
      },
    },
  };
}
