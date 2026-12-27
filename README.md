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

---

## US Intel API Suite (6 Live Workers · 34 REST Endpoints & MCP Tools)

Explore the full zero-API-key portfolio at the **[US Public Data Intel Hub](https://intel-hub.usb2bintel.workers.dev)** (live status: [`/status`](https://intel-hub.usb2bintel.workers.dev/status)):

| API | Domain | Live Docs | MCP Tools | GitHub |
|---|---|---|---|---|
| **US B2B Intel** | SEC 8-K/Form D/Form 4, USASpending, SAM.gov, FDA, ClinicalTrials | [Docs](https://us-b2b-intel-api.usb2bintel.workers.dev/docs) | 9 | [Repo](https://github.com/Drewwerd33/us-b2b-intel-api) |
| **US Legal Intel** | DOJ Press Releases, CFPB, CPSC Recalls, Federal Register, openFDA | [Docs](https://us-legal-intel-api.usb2bintel.workers.dev/docs) | 5 | [Repo](https://github.com/Drewwerd33/us-legal-intel-api) |
| **US Macro Intel** | US Treasury Debt & Rates, FDIC Banks/Failures, SEC XBRL, World Bank | [Docs](https://us-macro-intel-api.usb2bintel.workers.dev/docs) | 5 | [Repo](https://github.com/Drewwerd33/us-macro-intel-api) |
| **US Science & Health Intel** | PubMed, OpenAlex/Crossref, ClinicalTrials v2, CMS NPI, bioRxiv/medRxiv | [Docs](https://us-science-health-intel-api.usb2bintel.workers.dev/docs) | 5 | [Repo](https://github.com/Drewwerd33/us-science-health-intel-api) |
| **US Dev & OSS Intel** | NIST NVD CVEs, npm, PyPI, Crates.io, Docker Hub | [Docs](https://us-dev-oss-intel-api.usb2bintel.workers.dev/docs) | 5 | [Repo](https://github.com/Drewwerd33/us-dev-oss-intel-api) |
| **US Geo & Climate Intel** | NOAA/NWS Alerts, USGS Earthquakes, OpenFEMA, Weather, Census Geocode | [Docs](https://us-geo-climate-intel-api.usb2bintel.workers.dev/docs) | 5 | [Repo](https://github.com/Drewwerd33/us-geo-climate-intel-api) |
