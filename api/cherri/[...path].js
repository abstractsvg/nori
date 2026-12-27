const UPSTREAMS = [
  'https://tidal.xf8n.lol',
  'https://hifi.geeked.wtf',
  'https://eu-central.monochrome.tf',
  'https://us-west.monochrome.tf',
  'https://api.monochrome.tf',
  'https://maus.qqdl.site',
  'https://vogel.qqdl.site',
  'https://katze.qqdl.site',
  'https://hund.qqdl.site',
  'https://monochrome-api.samidy.com',
  'https://tidal.kinoplus.online',
  'https://wolf.qqdl.site',
];

export default async function handler(req, res) {
  const rawUrl = req.url || '/';
  const suffix = rawUrl.replace(/^\/api\/cherri/, '') || '/';

  for (const base of UPSTREAMS) {
    try {
      const upstream = await fetch(`${base}${suffix}`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(6500),
      });
      if (!upstream.ok) continue;
      const body = Buffer.from(await upstream.arrayBuffer());
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
      res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
      res.status(upstream.status).send(body);
      return;
    } catch {
      // Try next mirror
    }
  }

  res.status(502).json({ error: 'All cherri-v3 upstream mirrors unavailable' });
}
