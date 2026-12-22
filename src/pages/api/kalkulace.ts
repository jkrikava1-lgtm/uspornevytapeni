export const prerender = false;

import nodemailer from 'nodemailer';
import { generateNabidka, dnesISO } from '../../lib/nabidky/generator';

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
      datum:          dnesISO(), // uloží se do odkazu, aby nabídka neměnila datum při každém otevření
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

  const customerHtml = nabidkaUrl ? `<!DOCTYPE html><html><head><meta charset="UTF-8"></head><body style="font-family:Arial,sans-serif;color:#1a1a1a;background:#f5f5f5;padding:24px">
<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08)">
  <div style="background:#1B3A5C;padding:20px 28px">
    <h1 style="margin:0;color:#fff;font-size:20px">Va&#353;e p&#345;edb&#283;&#382;n&#225; nab&#237;dka</h1>
  </div>
  <div style="padding:24px 28px">
    <p style="margin:0 0 20px;font-size:14px">Dobr&#253; den, ${data.jmeno},</p>
    <p style="margin:0 0 24px;font-size:14px;line-height:1.6">d&#283;kujeme za v&#225;&#353; z&#225;jem o tepeln&#233; &#269;erpadlo MasterTherm. P&#345;ikl&#225;d&#225;me va&#353;i p&#345;edb&#283;&#382;nou cenovou nab&#237;dku.</p>
    <div style="text-align:center"><a href="${nabidkaUrl}" style="display:inline-block;padding:12px 28px;background:#C41E2A;color:#fff;text-decoration:none;font-weight:700;font-size:14px;border-radius:6px">Zobrazit nab&#237;dku &rarr;</a></div>
    <p style="margin-top:24px;font-size:13px;color:#666;line-height:1.6">Nab&#237;dka je p&#345;edb&#283;&#382;n&#225; a bude up&#345;esn&#283;na po osobn&#237; n&#225;v&#353;t&#283;v&#283; instalace. Rádi zodpov&#237;me ve&#353;ker&#233; dotazy.<br><br>S pozdravem,<br><strong>T&#253;m &#218;sporn&#233; vyt&#225;p&#283;n&#237;</strong><br>777 724 573 &middot; info@uspornevytapeni.cz</p>
  </div>
</div></body></html>` : '';

  try {
    await transporter.sendMail({
      from: `"Úsporné vytápění" <${from}>`,
      to: 'info@uspornevytapeni.cz',
      replyTo: data.email,
      subject: `Kalkulace TČ: ${data.jmeno} (${data.obec})${modelName ? ` – ${modelName}` : ''}`,
      text: textBody,
      html: htmlBody,
    });
    if (data.email && customerHtml) {
      await transporter.sendMail({
        from: `"Úsporné vytápění" <${from}>`,
        to: data.email,
        subject: `Vaše předběžná nabídka tepelného čerpadla${modelName ? ` – ${modelName}` : ''}`,
        html: customerHtml,
        text: `Dobrý den, ${data.jmeno},\n\ndíky za zájem o tepelné čerpadlo MasterTherm.\n\nVaši nabídku si můžete prohlédnout zde:\n${nabidkaUrl}\n\nS pozdravem,\nTým Úsporné vytápění\n777 724 573 · info@uspornevytapeni.cz`,
      });
    }
  } catch (err) {
    console.error('SMTP error:', err);
    return Response.json({ error: 'Email send failed' }, { status: 500 });
  }

  // Server-side GA4 Measurement Protocol – nezávisí na cookie souhlasu
  const gaMeasurementId = import.meta.env.GA_MEASUREMENT_ID;
  const gaApiSecret = import.meta.env.GA_API_SECRET;
  if (gaMeasurementId && gaApiSecret) {
    try {
      await fetch(`https://www.google-analytics.com/mp/collect?measurement_id=${gaMeasurementId}&api_secret=${gaApiSecret}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: `server.${Date.now()}`,
          events: [{
            name: 'kalkulace_odeslana',
            params: {
              typ_tc:         data.typ_tc         ?? '',
              typ_objektu:    data.typ_objektu    ?? '',
              tepelna_ztrata: data.tepelna_ztrata ?? '',
              topny_system:   data.topny_system   ?? '',
              model:          modelName           || '',
            },
          }],
        }),
      });
    } catch { /* tracking failure nesmí blokovat odpověď */ }
  }

  return Response.json({ success: true });
}
