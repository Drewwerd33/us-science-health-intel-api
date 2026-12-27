export function renderLandingHtml(origin: string): string {
  const mcpUrl = `${origin}/mcp`;
  const claudeCfg = JSON.stringify({ mcpServers: { 'us-science-health-intel': { url: mcpUrl } } }, null, 2);
  const cursorCfg = JSON.stringify({ mcpServers: { 'us-science-health-intel': { type: 'http', url: mcpUrl } } }, null, 2);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>US Science, Biomedical &amp; Healthcare Intel API — v1.0.0</title>
  <style>
    :root { --bg:#0b1120; --card:#111827; --border:#1f2937; --ink:#f8fafc; --muted:#94a3b8; --accent:#2dd4bf; }
    * { box-sizing:border-box; }
    body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:var(--bg); color:var(--ink); line-height:1.5; }
    .wrap { max-width:1040px; margin:0 auto; padding:32px 20px 64px; }
    h1 { margin:0 0 8px; font-size:28px; }
    .sub { color:var(--muted); margin:0 0 24px; }
    .pill { display:inline-block; font-size:12px; padding:3px 10px; border-radius:999px; background:#134e4a; color:#99f6e4; margin-right:8px; font-weight:600; }
    .card { background:var(--card); border:1px solid var(--border); border-radius:12px; padding:20px; margin-bottom:20px; }
    .grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:14px; }
    button { background:var(--accent); color:#042f2e; border:none; border-radius:8px; padding:8px 14px; font-weight:700; cursor:pointer; }
    button.sec { background:#1e293b; color:var(--ink); border:1px solid #334155; }
    input, select { background:#0f172a; color:var(--ink); border:1px solid #334155; border-radius:8px; padding:8px 10px; font-size:14px; }
    pre { background:#020617; border:1px solid var(--border); border-radius:8px; padding:14px; overflow:auto; font-size:12.5px; color:#e2e8f0; max-height:420px; }
    a { color:var(--accent); }
    .row { display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:12px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div>
      <span class="pill">v1.0.0 LIVE</span>
      <span class="pill">5 REST Endpoints</span>
      <span class="pill">5 MCP Tools</span>
      <span class="pill">300s Edge Cache</span>
    </div>
    <h1>US Science, Biomedical &amp; Healthcare Intel API</h1>
    <p class="sub">Zero-API-key PubMed literature, OpenAlex/Crossref scholarly works, ClinicalTrials.gov v2 studies, CMS NPPES NPI providers, and bioRxiv/medRxiv preprints over REST &amp; Streamable HTTP MCP.</p>
    <div class="row">
      <a href="/openapi.json">OpenAPI 3.1 Spec</a>
      <span>&middot;</span>
      <a href="/health">Health Check</a>
      <span>&middot;</span>
      <a href="/.well-known/mcp/server-card.json">MCP Server Card</a>
      <span>&middot;</span>
      <a href="https://github.com/Drewwerd33/us-science-health-intel-api" target="_blank" rel="noreferrer">GitHub Repo</a>
    </div>

    <section class="card">
      <h2>Try It Live Explorer</h2>
      <div class="row">
        <select id="ep">
          <option value="/v1/pubmed/search?query=crispr&limit=5">GET /v1/pubmed/search?query=crispr&amp;limit=5</option>
          <option value="/v1/openalex/works?query=crispr&limit=5">GET /v1/openalex/works?query=crispr&amp;limit=5</option>
          <option value="/v1/clinical-trials/search?query=diabetes&limit=5">GET /v1/clinical-trials/search?query=diabetes&amp;limit=5</option>
          <option value="/v1/npi/providers?state=FL&specialty=Cardiology&limit=5">GET /v1/npi/providers?state=FL&amp;specialty=Cardiology&amp;limit=5</option>
          <option value="/v1/biorxiv/preprints?server=biorxiv&days=14&limit=5">GET /v1/biorxiv/preprints?server=biorxiv&amp;days=14&amp;limit=5</option>
        </select>
        <input id="customPath" style="flex:1;min-width:260px" value="/v1/pubmed/search?query=crispr&limit=5" />
        <button id="runBtn">Send Request</button>
      </div>
      <div id="meta" class="sub" style="margin-bottom:8px;font-size:13px">Click Send Request to test live data.</div>
      <pre id="out">{}</pre>
    </section>

    <section class="card">
      <h2>Connect via MCP (Streamable HTTP)</h2>
      <p class="sub">Endpoint: <code>${mcpUrl}</code></p>
      <div class="grid">
        <div>
          <div class="row" style="justify-content:space-between"><strong>Claude Desktop</strong><button class="sec" data-copy="claude">Copy</button></div>
          <pre id="claude">${claudeCfg}</pre>
        </div>
        <div>
          <div class="row" style="justify-content:space-between"><strong>Cursor</strong><button class="sec" data-copy="cursor">Copy</button></div>
          <pre id="cursor">${cursorCfg}</pre>
        </div>
      </div>
    </section>
  </div>
  <script>
    const ep = document.getElementById('ep');
    const customPath = document.getElementById('customPath');
    const out = document.getElementById('out');
    const meta = document.getElementById('meta');
    ep.addEventListener('change', () => { customPath.value = ep.value; });
    async function run() {
      const path = customPath.value.trim();
      meta.textContent = 'Loading ' + path + '...';
      const t0 = performance.now();
      const res = await fetch(path);
      const txt = await res.text();
      const ms = Math.round(performance.now() - t0);
      meta.textContent = 'HTTP ' + res.status + ' · X-Cache: ' + (res.headers.get('X-Cache') || 'N/A') + ' · ' + ms + 'ms';
      try { out.textContent = JSON.stringify(JSON.parse(txt), null, 2); } catch { out.textContent = txt; }
    }
    document.getElementById('runBtn').addEventListener('click', run);
    document.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.getAttribute('data-copy'));
        navigator.clipboard?.writeText(el.textContent || '');
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
      });
    });
  </script>
</body>
</html>`;
}
