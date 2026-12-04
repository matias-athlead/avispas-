// Devuelve lo recaudado en la campaña de GoFundMe (cache 20 s en el CDN de Vercel).
const CAMPAIGN = 'uniraid-2027-y72jq';
const URL = `https://www.gofundme.com/f/${CAMPAIGN}`;

module.exports = async (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return res.status(405).json({ error: 'method not allowed' });
    }
    try {
        // Parámetro único + no-cache: GoFundMe cachea su página hasta 15 min en su CDN.
        const r = await fetch(`${URL}?_=${Date.now()}`, {
            cache: 'no-store',
            headers: {
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache',
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
                'Accept': 'text/html',
                'Accept-Language': 'es-ES,es;q=0.9'
            }
        });
        if (!r.ok) throw new Error(`GoFundMe ${r.status}`);
        const html = await r.text();
        const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
        if (!m) throw new Error('no data');
        const state = JSON.parse(m[1]).props.pageProps.__APOLLO_STATE__;
        const f = Object.values(state).find(o => o && o.__typename === 'Fundraiser' && o.slug === CAMPAIGN);
        if (!f) throw new Error('fundraiser not found');

        res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=40');
        res.status(200).json({
            raised: f.currentAmount?.amount ?? 0,
            // GoFundMe muestra a veces un objetivo automático ("SYSTEM") más bajo; usamos el que fijamos nosotros.
            goal: f.userDefinedGoalAmount?.amount || f.goalAmount?.amount || 0,
            currency: f.currentAmount?.currencyCode || 'EUR',
            donations: f.donationCount ?? 0,
            updated: new Date().toISOString()
        });
    } catch (e) {
        res.setHeader('Cache-Control', 's-maxage=15');
        res.status(502).json({ error: String(e.message || e) });
    }
};
