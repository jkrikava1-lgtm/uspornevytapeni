export const prerender = false;

import { generateNabidka, dnesISO } from '../../lib/nabidky/generator';

function parseInput(data: Record<string, string>) {
  return {
    typ_tc:         data.typ_tc         ?? 'Vzduch-voda',
    ohrev_tuv:      data.ohrev_tuv      ?? 'Ne',
    topny_system:   data.topny_system   ?? 'Podlahové topení',
    tepelna_ztrata: data.tepelna_ztrata ?? '10 kW',
    datum:          data.datum,
  };
}

// GET /api/nabidka/?d=BASE64 — odkaz pro email
export async function GET({ url }: { url: URL }) {
  const d = url.searchParams.get('d');
  if (!d) return new Response('Missing d param', { status: 400 });

  try {
    const data = JSON.parse(Buffer.from(d, 'base64url').toString('utf-8'));
    const { html } = generateNabidka(parseInput(data));
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  } catch (err) {
    console.error('Generator error (GET):', err);
    return new Response('Generování selhalo', { status: 500 });
  }
}

// POST /api/nabidka/ — volané z formuláře (blob URL), bez toolbaru
export async function POST({ request }: { request: Request }) {
  const data = await request.json();

  try {
    const { html } = generateNabidka({ ...parseInput(data), datum: dnesISO(), toolbar: false });
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  } catch (err) {
    console.error('Generator error (POST):', err);
    return Response.json({ error: 'Generování selhalo' }, { status: 500 });
  }
}
