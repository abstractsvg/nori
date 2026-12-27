import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 5173;

const sourcesJson = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'src/config/music-sources.json'), 'utf8')
);
const UPSTREAMS = Array.from(
  new Set([...(sourcesJson.tidalStreamBases ?? []), ...(sourcesJson.musicApiBases ?? [])])
).map((u) => u.replace(/\/+$/, ''));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

const server = http.createServer(async (req, res) => {
  const urlPath = req.url || '/';

  // Proxy /api/cherri/* to cherri-v3 upstream mirrors with automatic failover
  if (urlPath.startsWith('/api/cherri/')) {
    const suffix = urlPath.slice('/api/cherri'.length);
    for (const base of UPSTREAMS) {
      try {
        const upstreamRes = await fetch(`${base}${suffix}`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(6500),
        });
        if (!upstreamRes.ok) continue;
        const body = Buffer.from(await upstreamRes.arrayBuffer());
        res.writeHead(upstreamRes.status, {
          'Content-Type': upstreamRes.headers.get('content-type') || 'application/json',
          'Cache-Control': 'public, max-age=120',
        });
        res.end(body);
        return;
      } catch {
        // Try next mirror
      }
    }
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'All cherri-v3 upstream mirrors unavailable' }));
    return;
  }

  // Static file serving from dist/ with SPA fallback
  const cleanPath = urlPath.split('?')[0];
  let filePath = path.join(DIST_DIR, cleanPath === '/' ? 'index.html' : cleanPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`nori server running on http://0.0.0.0:${PORT}`);
});
