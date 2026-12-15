export const prerender = false;

import { generateNabidka } from '../../lib/nabidky/generator';

export async function POST({ request }: { request: Request }) {
  const data = await request.json();

  try {
    const { html } = generateNabidka({
      typ_tc:         data.typ_tc         ?? 'Vzduch-voda',
      ohrev_tuv:      data.ohrev_tuv      ?? 'Ne',
      topny_system:   data.topny_system   ?? 'Podlahové topení',
      tepelna_ztrata: data.tepelna_ztrata ?? '10 kW',
    });

    return new Response(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (err) {
    console.error('Generator error:', err);
    return Response.json({ error: 'Generování selhalo' }, { status: 500 });
  }
}
