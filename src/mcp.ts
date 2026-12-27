import { searchPubMed } from './handlers/pubmed';
import { searchOpenAlexWorks } from './handlers/openalex';
import { searchClinicalTrials } from './handlers/clinicalTrials';
import { searchNpiProviders } from './handlers/npiProviders';
import { searchBiorxivPreprints } from './handlers/biorxiv';

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'search_pubmed',
    description: 'Search NCBI PubMed biomedical literature (esearch + esummary) for titles, authors, journals, pubdates, DOIs, and PMIDs.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', default: 'crispr', description: 'PubMed search query' },
        limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
      },
    },
  },
  {
    name: 'search_openalex_works',
    description: 'Search OpenAlex scholarly works (with automatic Crossref fallback) for titles, publication years, citation counts, DOIs, open-access URLs, authors, and concepts.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', default: 'crispr', description: 'Scholarly search query' },
        limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
      },
    },
  },
  {
    name: 'search_clinical_trials',
    description: 'Search ClinicalTrials.gov v2 studies by keyword, medical condition, and recruitment status.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'General search term (e.g. diabetes, immunotherapy)' },
        condition: { type: 'string', description: 'Medical condition filter' },
        status: { type: 'string', description: 'Optional overall status (e.g. RECRUITING, COMPLETED)' },
        limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
      },
    },
  },
  {
    name: 'search_npi_providers',
    description: 'Search the official CMS NPPES NPI Registry v2.1 for US doctors, clinics, and healthcare organizations.',
    inputSchema: {
      type: 'object',
      properties: {
        number: { type: 'string', description: 'Exact 10-digit NPI number' },
        first_name: { type: 'string', description: 'Provider first name' },
        last_name: { type: 'string', description: 'Provider last name' },
        organization_name: { type: 'string', description: 'Organization/clinic name' },
        specialty: { type: 'string', description: 'Taxonomy/specialty description (e.g. Cardiology, Pediatrics)' },
        city: { type: 'string', description: 'City name' },
        state: { type: 'string', description: '2-letter US state code (e.g. FL, CA, NY)' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
    },
  },
  {
    name: 'search_biorxiv_preprints',
    description: 'Fetch recent biology and medicine preprints from bioRxiv or medRxiv (default last 14 days, optional keyword filter).',
    inputSchema: {
      type: 'object',
      properties: {
        server: { type: 'string', enum: ['biorxiv', 'medrxiv'], default: 'biorxiv' },
        days: { type: 'integer', minimum: 1, maximum: 30, default: 14 },
        query: { type: 'string', description: 'Optional keyword filter on title/abstract/category' },
        limit: { type: 'integer', minimum: 1, maximum: 50, default: 10 },
      },
    },
  },
];

export function buildServerCard(origin: string) {
  return {
    serverInfo: {
      name: 'us-science-health-intel-api',
      title: 'US Science, Biomedical & Healthcare Intel API',
      version: '1.0.0',
      description:
        'Live PubMed, OpenAlex/Crossref, ClinicalTrials.gov v2, CMS NPI providers & bioRxiv/medRxiv preprints via REST & MCP.',
    },
    transport: { type: 'streamable-http', endpoint: `${origin}/mcp` },
    capabilities: { tools: {} },
    tools: MCP_TOOLS,
  };
}

function sArg(args: Record<string, unknown>, k: string): string | undefined {
  const v = args[k];
  return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;
}
function nArg(args: Record<string, unknown>, k: string): number | undefined {
  const v = args[k];
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

async function executeTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case 'search_pubmed':
      return searchPubMed({ query: sArg(args, 'query'), limit: nArg(args, 'limit') });
    case 'search_openalex_works':
      return searchOpenAlexWorks({ query: sArg(args, 'query'), limit: nArg(args, 'limit') });
    case 'search_clinical_trials':
      return searchClinicalTrials({
        query: sArg(args, 'query'),
        condition: sArg(args, 'condition'),
        status: sArg(args, 'status'),
        limit: nArg(args, 'limit'),
      });
    case 'search_npi_providers':
      return searchNpiProviders({
        number: sArg(args, 'number'),
        firstName: sArg(args, 'first_name'),
        lastName: sArg(args, 'last_name'),
        organizationName: sArg(args, 'organization_name'),
        specialty: sArg(args, 'specialty'),
        city: sArg(args, 'city'),
        state: sArg(args, 'state'),
        limit: nArg(args, 'limit'),
      });
    case 'search_biorxiv_preprints':
      return searchBiorxivPreprints({
        server: sArg(args, 'server') === 'medrxiv' ? 'medrxiv' : 'biorxiv',
        days: nArg(args, 'days'),
        query: sArg(args, 'query'),
        limit: nArg(args, 'limit'),
      });
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function handleMcpRequest(request: Request, origin: string, corsHeaders: Record<string, string>): Promise<Response> {
  if (request.method === 'GET') {
    return new Response(
      JSON.stringify({
        ok: true,
        protocol: 'mcp-streamable-http',
        serverInfo: buildServerCard(origin).serverInfo,
        endpoint: `${origin}/mcp`,
        tools: MCP_TOOLS.map((t) => t.name),
      }),
      { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders } },
    );
  }
  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
  let body: { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return new Response(
      JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }),
      { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    );
  }

  // A JSON body of `null`, an array, or a primitive parses fine but is not a JSON-RPC request object.
  // Reject it with -32600 instead of dereferencing it (which threw and surfaced as a Cloudflare 1101 / HTTP 500).
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return new Response(
      JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request: body must be a single JSON-RPC request object' } }),
      { status: 400, headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders } },
    );
  }
  const id = body.id ?? null;
  const method = body.method ?? '';
  const reply = (result: unknown) =>
    new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders },
    });
  const rpcError = (code: number, message: string) =>
    new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders },
    });

  if (method === 'initialize') {
    return reply({
      protocolVersion: '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: { name: 'us-science-health-intel-api', version: '1.0.0' },
    });
  }
  if (method === 'notifications/initialized') return new Response(null, { status: 202, headers: corsHeaders });
  if (method === 'ping') return reply({});
  if (method === 'tools/list') return reply({ tools: MCP_TOOLS });
  if (method === 'tools/call') {
    const params = body.params ?? {};
    const toolName = typeof params.name === 'string' ? params.name : '';
    const toolArgs = (typeof params.arguments === 'object' && params.arguments !== null
      ? params.arguments
      : {}) as Record<string, unknown>;
    try {
      const started = Date.now();
      const result = await executeTool(toolName, toolArgs);
      const payload = { ok: true, source: result.source, count: result.data.length, latencyMs: Date.now() - started, data: result.data };
      return reply({ content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }], structuredContent: payload });
    } catch (err) {
      return reply({
        isError: true,
        content: [{ type: 'text', text: `Error executing ${toolName}: ${err instanceof Error ? err.message : String(err)}` }],
      });
    }
  }
  return rpcError(-32601, `Method not found: ${method}`);
}
