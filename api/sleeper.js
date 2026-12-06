export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const path = typeof req.query.path === 'string' ? req.query.path : '';
  // Allow only the read-only Sleeper API routes used by this app.
  if (!path.startsWith('/') || path.includes('..') || path.includes('://')) {
    return res.status(400).json({ error: 'Invalid Sleeper API path' });
  }
  const allowed = /^\/league\/\d+(?:\/(?:users|rosters|drafts|matchups\/\d+|transactions\/\d+|winners_bracket|losers_bracket))?$/.test(path)
    || /^\/draft\/\d+\/picks$/.test(path)
    || /^\/players\/nfl$/.test(path)
    || /^\/state\/nfl$/.test(path)
    || /^\/stats\/nfl\/regular\/\d{4}\/\d+$/.test(path);
  if (!allowed) return res.status(400).json({ error: 'Sleeper API path not allowed' });
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28000);
    const upstream = await fetch(`https://api.sleeper.app/v1${path}`, {
      headers: { Accept: 'application/json', 'User-Agent': 'SleeperWrapped/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    const body = await upstream.text();
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    return res.status(upstream.status).send(body);
  } catch (err) {
    return res.status(502).json({ error: 'Could not reach Sleeper upstream', detail: String(err?.message || err) });
  }
}
