export const prerender = false;

import nodemailer from 'nodemailer';
import { generateNabidka } from '../../lib/nabidky/generator';

export async function POST({ request }: { request: Request }) {
  const data = await request.json();

  const host = import.meta.env.SMTP_HOST;
  const port = Number(import.meta.env.SMTP_PORT);
  const user = import.meta.env.SMTP_USER;
  const pass = import.meta.env.SMTP_PASS;
  const from = import.meta.env.SMTP_FROM;

  if (!host || !user || !pass) {
    return Response.json({ error: 'SMTP not configured' }, { status: 500 });
  }

  let modelName = '';
  let nabidkaUrl = '';
  try {
    const params = {
      typ_tc:         data.typ_tc         ?? 'Vzduch-voda',
      ohrev_tuv:      data.ohrev_tuv      ?? 'Ne',
      topny_system:   data.topny_system   ?? 'Podlahové topení',
      tepelna_ztrata: data.tepelna_ztrata ?? '10 kW',
    };
    modelName  = generateNabidka(params).modelName;
    const d    = Buffer.from(JSON.stringify(params)).toString('base64url');
    nabidkaUrl = `https://uspornevytapeni.cz/api/nabidka/?d=${d}`;
  } catch (err) {
    console.error('Generator error:', err);
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const rows: [string, string][] = [
    ['Typ objektu',     data.typ_objektu   ?? '–'],
    ['Ohřev TUV',       data.ohrev_tuv     ?? '–'],
    ['Topný systém',    data.topny_system  ?? '–'],
    ['Typ TČ',          data.typ_tc        ?? '–'],
    ['Tepelná ztráta',  data.tepelna_ztrata ?? '–'],
    ['Vytápěná plocha', data.plocha        ?? '–'],
    ['Model (návrh)',   modelName          || '–'],
    ['Jméno',           data.jmeno         ?? '–'],
    ['E-mail',          data.email         ?? '–'],
    ['Telefon',         data.telefon       ?? '–'],
    ['Obec',            data.obec          ?? '–'],
  ];

  const textBody = [
    'Nová cenová kalkulace z webu',
    '============================',
    ...rows.map(([k, v]) => `${k.padEnd(18)}${v}`),
    nabidkaUrl ? `\nNabídka online:   ${nabidkaUrl}` : '',
    `\nSouhlas s obch. sděleními: ${data.souhlas_obchodni ? 'Ano' : 'Ne'}`,
  ].filter(Boolean).join('\n').trim();

  const tableRows = rows.map(([k, v]) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#666;white-space:nowrap;font-size:13px;vertical-align:top">${k}</td><td style="padding:4px 0;font-weight:600;font-size:13px">${v}</td></tr>`
  ).join('');

  const htmlBody = `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="font-family:Arial,sans-serif;color:#1a1a1a;background:#f5f5f5;padding:24px">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)">
  <div style="background:#1B3A5C;padding:20px 28px">
    <p style="margin:0;color:#fff;font-size:11px;text-transform:uppercase;letter-spacing:.08em;opacity:.7">Nov&#225; popt&#225;vka</p>
    <h1 style="margin:4px 0 0;color:#fff;font-size:20px">Cenov&#225; kalkulace T&#268;</h1>
  </div>
  <div style="padding:24px 28px">
    <table style="border-collapse:collapse;width:100%">${tableRows}</table>
    ${nabidkaUrl ? `<div style="margin-top:24px;text-align:center"><a href="${nabidkaUrl}" style="display:inline-block;padding:12px 28px;background:#C41E2A;color:#fff;text-decoration:none;font-weight:700;font-size:14px;border-radius:6px">Zobrazit nab&#237;dku &rarr;</a></div>` : ''}
    <p style="margin-top:20px;font-size:11px;color:#999">Souhlas s obch. sd&#283;len&#237;mi: ${data.souhlas_obchodni ? 'Ano' : 'Ne'}</p>
  </div>
</div></body></html>`;

  try {
    await transporter.sendMail({
      from: `"Úsporné vytápění" <${from}>`,
      to: 'info@uspornevytapeni.cz',
      replyTo: data.email,
      subject: `Kalkulace TČ: ${data.jmeno} (${data.obec})${modelName ? ` – ${modelName}` : ''}`,
      text: textBody,
      html: htmlBody,
    });
  } catch (err) {
    console.error('SMTP error:', err);
    return Response.json({ error: 'Email send failed' }, { status: 500 });
  }

  return Response.json({ success: true });
}
