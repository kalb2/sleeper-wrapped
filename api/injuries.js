export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).send('Method not allowed');
  const season = String(req.query.season || '');
  if (!/^20\d{2}$/.test(season)) return res.status(400).send('Invalid season');
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 28000);
    const upstream = await fetch(`https://github.com/nflverse/nflverse-data/releases/download/injuries/injuries_${season}.csv`, {
      headers: { 'User-Agent': 'SleeperWrapped/1.0' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!upstream.ok) return res.status(upstream.status).send(`Injury dataset returned HTTP ${upstream.status}`);
    const csv = await upstream.text();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).send(csv);
  } catch (err) {
    return res.status(502).send(`Could not reach injury data source: ${String(err?.message || err)}`);
  }
}
