# US Science, Biomedical & Healthcare Intel API (`us-science-health-intel-api`)

Live, zero-API-key **REST + Streamable HTTP MCP** API on Cloudflare Workers for biomedical literature, scholarly citations, clinical trials, US NPI healthcare providers, and preprints.

- **Live Base URL:** https://us-science-health-intel-api.usb2bintel.workers.dev
- **Interactive Docs:** https://us-science-health-intel-api.usb2bintel.workers.dev/docs
- **Streamable HTTP MCP:** https://us-science-health-intel-api.usb2bintel.workers.dev/mcp
- **OpenAPI 3.1:** https://us-science-health-intel-api.usb2bintel.workers.dev/openapi.json
- **MCP Server Card:** https://us-science-health-intel-api.usb2bintel.workers.dev/.well-known/mcp/server-card.json

## 5 Live Endpoints & 5 MCP Tools
- `GET /v1/pubmed/search` (`search_pubmed`) — NCBI PubMed E-utilities
- `GET /v1/openalex/works` (`search_openalex_works`) — OpenAlex scholarly works (automatic Crossref fallback)
- `GET /v1/clinical-trials/search` (`search_clinical_trials`) — ClinicalTrials.gov v2
- `GET /v1/npi/providers` (`search_npi_providers`) — CMS NPPES NPI Registry v2.1
- `GET /v1/biorxiv/preprints` (`search_biorxiv_preprints`) — bioRxiv & medRxiv preprints
