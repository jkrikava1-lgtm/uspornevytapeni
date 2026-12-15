
// ── CENY ────────────────────────────────────────────────────────
const ONLINE      = 10990;
const BOJLER_SM   = 32810;
const AKUM_100    = 10083;
const TROJCESTNY  = 1300;
const SERVOPOHON  = 2100;

const MONTAZ: Record<string, [number, number]> = {
  'ba-0':  [19900,  4900],
  'ba-1':  [24900,  6900],
  'ba-5':  [34900,  9900],
  'ba-6':  [39900, 12900],
  'aq-0':  [24900,  6900],
  'aq-1':  [29900,  8900],
  'aq-5':  [39900, 11900],
  'aq-6':  [44900, 14900],
};

// ── ZPK TABULKA (kolektor) ───────────────────────────────────────
const ZPK_TABLE: Array<[number, string, number]> = [
  [ 4, '3×50 m',    38500],
  [ 6, '4×60 m',    49500],
  [ 8, '5×65 m',    59500],
  [10, '5×80 m',    68500],
  [13, '6×90 m',    85500],
  [17, '7×100 m',  109500],
  [22, '9×100 m',  138500],
  [28, '11×100 m', 165500],
];

// ── GVS TABULKA (vrty) ──────────────────────────────────────────
const GVS_TABLE: Array<[number, string, number]> = [
  [ 4, '1×75 m',   67500],
  [ 6, '1×110 m',  85500],
  [ 8, '2×80 m',  107500],
  [10, '2×100 m', 127500],
  [13, '2×125 m', 152500],
  [17, '3×110 m', 192500],
  [22, '3×145 m', 237500],
  [28, '4×145 m', 302500],
];

function getKolData(kw: number): [string, number] {
  for (const [max, cfg, price] of ZPK_TABLE) {
    if (kw <= max) return [cfg, price];
  }
  return [ZPK_TABLE[ZPK_TABLE.length - 1][1], ZPK_TABLE[ZPK_TABLE.length - 1][2]];
}

function getVrtData(kw: number): [string, number] {
  for (const [max, cfg, price] of GVS_TABLE) {
    if (kw <= max) return [cfg, price];
  }
  return [GVS_TABLE[GVS_TABLE.length - 1][1], GVS_TABLE[GVS_TABLE.length - 1][2]];
}

// ── MODELY ──────────────────────────────────────────────────────
interface AqModel {
  name: string; spec: string;
  cop_bw: string; cop_ww: string;
  jistic: string; kompresor: string;
  rozmery: string; hmotnost: string;
  cena: number; zaruka: number;
  chlazeni: number | null; elektroměr: number; barva: number;
  ztrata_kw_default: number; prim_voda: number;
}

interface BaModel {
  name: string; spec: string;
  cop: string; jistic: string;
  rozmery: string; hmotnost: string;
  cena: number; zaruka: number;
  chlazeni: number; elektroměr: number; barva: number;
}

const AQUAMASTER: Record<string, AqModel> = {
  '9IP':  { name: 'AquaMaster-9IP',  spec: 'AquaMaster-9IP (0,5 - 3 kW)',   cop_bw: '1,55kW / 0,38kW / 4,03 při B0W35 (země/voda)',  cop_ww: '2,17kW / 0,39kW / 5,60 při W10W35 (voda/voda)',  jistic: '1× 16 A "B"', kompresor: 'Inverter / 1× 230 V', rozmery: '840x530x530 mm', hmotnost: '75 kg',  cena: 239990, zaruka: 12990, chlazeni: null,  elektroměr: 6990,  barva: 11990, ztrata_kw_default: 4,  prim_voda: 45000 },
  '17IP': { name: 'AquaMaster-17IP', spec: 'AquaMaster-17IP (1 - 5 kW)',    cop_bw: '2,57kW / 0,60kW / 4,27 při B0W35 (země/voda)',  cop_ww: '3,33kW / 0,59kW / 5,63 při W10W35 (voda/voda)',  jistic: '1× 16 A "B"', kompresor: 'Inverter / 1× 230 V', rozmery: '830x530x530 mm', hmotnost: '75 kg',  cena: 259990, zaruka: 12990, chlazeni: null,  elektroměr: 6990,  barva: 11990, ztrata_kw_default: 6,  prim_voda: 45000 },
  '22IP': { name: 'AquaMaster-22IP', spec: 'AquaMaster-22IP (2 - 8 kW)',    cop_bw: '5,23kW / 1,23kW / 4,25 při B0W35 (země/voda)',  cop_ww: '6,98kW / 1,23kW / 5,67 při W10W35 (voda/voda)',  jistic: '1× 20 A "B"', kompresor: 'Inverter / 1× 230 V', rozmery: '830x530x530 mm', hmotnost: '80 kg',  cena: 289990, zaruka: 12990, chlazeni: null,  elektroměr: 6990,  barva: 11990, ztrata_kw_default: 10, prim_voda: 45000 },
  '30IP': { name: 'AquaMaster-30IP', spec: 'AquaMaster-30IP (3 - 12 kW)',   cop_bw: '7,72kW / 1,67kW / 4,62 při B0W35 (země/voda)',  cop_ww: '9,91kW / 1,66kW / 5,99 při W10W35 (voda/voda)',  jistic: '3× 20 A "B"', kompresor: 'Inverter / 3× 400 V', rozmery: '1200x526x716 mm', hmotnost: '180 kg', cena: 339990, zaruka: 12990, chlazeni: 34990, elektroměr: 6990,  barva: 11990, ztrata_kw_default: 13, prim_voda: 45000 },
  '37IP': { name: 'AquaMaster-37IP', spec: 'AquaMaster-37IP (4 - 17 kW)',   cop_bw: '12,50kW / 2,88kW / 4,34 při B0W35 (země/voda)', cop_ww: '15,77kW / 2,88kW / 5,47 při W10W35 (voda/voda)', jistic: '3× 25 A "B"', kompresor: 'Inverter / 3× 400 V', rozmery: '1200x526x716 mm', hmotnost: '180 kg', cena: 379990, zaruka: 12990, chlazeni: 34990, elektroměr: 7990,  barva: 11990, ztrata_kw_default: 17, prim_voda: 45000 },
  '45IP': { name: 'AquaMaster-45IP', spec: 'AquaMaster-45IP (5 - 35 kW)',   cop_bw: '16,47kW / 3,79kW / 4,35 při B0W35 (země/voda)', cop_ww: '19,27kW / 3,72kW / 5,72 při W10W35 (voda/voda)', jistic: '3× 25 A "B"', kompresor: 'Inverter / 3× 400 V', rozmery: '1200x526x720 mm', hmotnost: '180 kg', cena: 409990, zaruka: 12990, chlazeni: 34990, elektroměr: 13990, barva: 11990, ztrata_kw_default: 20, prim_voda: 45000 },
};

const BOXAIR: Record<string, BaModel> = {
  '22IP': { name: 'BoxAir-22IP', spec: 'BoxAir-22IP (2 - 7 kW)',   cop: '4,5kW / 0,9kW / 4,9 při A7W35',  jistic: '3× 16 A "B"', rozmery: '914x1310x617 mm',  hmotnost: '120 kg', cena: 249990, zaruka: 12990, chlazeni: 10990, elektroměr: 13990, barva: 13990 },
  '26IP': { name: 'BoxAir-26IP', spec: 'BoxAir-26IP (4 - 14 kW)',  cop: '6,0kW / 1,2kW / 5,2 při A7W35',  jistic: '3× 20 A "B"', rozmery: '914x1310x617 mm',  hmotnost: '130 kg', cena: 289990, zaruka: 12990, chlazeni: 10990, elektroměr: 13990, barva: 13990 },
  '37IP': { name: 'BoxAir-37IP', spec: 'BoxAir-37IP (6 - 20 kW)',  cop: '9,7kW / 1,9kW / 4,9 při A7W35',  jistic: '3× 25 A "B"', rozmery: '1525x1313x620 mm', hmotnost: '165 kg', cena: 359990, zaruka: 12990, chlazeni: 10990, elektroměr: 13990, barva: 13990 },
  '45IP': { name: 'BoxAir-45IP', spec: 'BoxAir-45IP (8 - 25 kW)',  cop: '11,4kW / 2,4kW / 4,7 při A7W35', jistic: '3× 25 A "B"', rozmery: '1525x1313x620 mm', hmotnost: '185 kg', cena: 379990, zaruka: 12990, chlazeni: 10990, elektroměr: 13990, barva: 13990 },
  '60IP': { name: 'BoxAir-60IP', spec: 'BoxAir-60IP (7 - 30 kW)',  cop: '18,5kW / 3,7kW / 5,0 při A7W35', jistic: '3× 32 A "B"', rozmery: '1650x1313x620 mm', hmotnost: '275 kg', cena: 579990, zaruka: 19990, chlazeni: 10990, elektroměr: 13990, barva: 13990 },
};

// ── VÝBĚR MODELU ────────────────────────────────────────────────
const AQ_RANGES: Array<[number, string]> = [[4,'9IP'],[6,'17IP'],[10,'22IP'],[13,'30IP'],[17,'37IP'],[28,'45IP']];
const BA_RANGES: Array<[number, string]> = [[7,'22IP'],[14,'26IP'],[20,'37IP'],[25,'45IP'],[30,'60IP']];

function selectAqModel(kw: number): string {
  for (const [max, key] of AQ_RANGES) if (kw <= max) return key;
  return '45IP';
}

function selectBaModel(kw: number): string {
  for (const [max, key] of BA_RANGES) if (kw <= max) return key;
  return '60IP';
}

// ── HELPERS ─────────────────────────────────────────────────────
function fmt(n: number): string { return n.toLocaleString('cs-CZ').replace(/\s/g, ' '); }

function fmtCop(cop: string): string {
  const s = cop.split(' při')[0].split(' at ')[0].trim();
  return s.replace(/kW/g, ' kW').replace(/  kW/g, ' kW');
}

function fmtRozmery(r: string): string {
  const nums = r.match(/\d+/g) || [];
  return nums.map(n => Number(n).toLocaleString('cs-CZ')).join(' × ') + ' mm';
}

function today(): string {
  const d = new Date();
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`;
}

// ── ASSETS ──────────────────────────────────────────────────────
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// setSiteOrigin kept for API compatibility (no longer needed)
export function setSiteOrigin(_origin: string) {}

function loadAsset(name: string): string {
  const p = join(process.cwd(), 'public', 'images', 'nabidky', name);
  return readFileSync(p).toString('base64');
}

// ── SCHEMA / SOURCE MAPPING ──────────────────────────────────────
export type Source = 'kolektor' | 'vrt' | 'voda' | 'ba';

export interface KalkulaceInput {
  typ_tc: string;      // 'Vzduch-voda' | 'Voda-voda' | 'Země-voda, vrt' | 'Země-voda, plošný kolektor'
  ohrev_tuv: string;   // 'Ano' | 'Ne'
  topny_system: string; // 'Podlahové topení' | 'Radiátory' | 'Více topných okruhů'
  tepelna_ztrata: string; // '10 kW' | 'Nevím'
  toolbar?: boolean;   // zobrazit tlačítko Tisk/PDF (default: true)
}

function getSchema(input: KalkulaceInput): number {
  const tuv = input.ohrev_tuv === 'Ano';
  const akum = input.topny_system === 'Radiátory' || input.topny_system === 'Více topných okruhů';
  if (!tuv && !akum) return 0;
  if (!tuv && akum)  return 1;
  if (tuv  && !akum) return 5;
  return 6;
}

function getSource(input: KalkulaceInput): Source {
  if (input.typ_tc === 'Vzduch-voda') return 'ba';
  if (input.typ_tc === 'Voda-voda')   return 'voda';
  if (input.typ_tc === 'Země-voda, vrt') return 'vrt';
  return 'kolektor';
}

function parseZtrata(input: KalkulaceInput): number {
  if (input.tepelna_ztrata === 'Nevím') return 10;
  const m = input.tepelna_ztrata.match(/(\d+)/);
  return m ? Number(m[1]) : 10;
}

// ── HTML TEMPLATES ───────────────────────────────────────────────
const CSS = `
@page { size: A4; margin: 0; }
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 10pt; color: #1a1a1a; background: #fff; line-height: 1.35; overflow-wrap: break-word; word-break: break-word; }
@media screen { body { background: #bbb; padding: 24px 16px 60px; } .page { background: #fff; max-width: 210mm; width: 210mm; margin: 0 auto; padding: 15mm 18mm 15mm 18mm; box-shadow: 0 4px 24px rgba(0,0,0,.2); overflow: hidden; } }
.e { display: inline; outline: none; border-radius: 2px; min-width: 2px; white-space: pre-wrap; word-break: break-word; }
.e:empty::before { content: attr(data-ph); color: #bbb; font-style: italic; font-weight: 400; pointer-events: none; }
@media screen { .e:hover { background: #eef4ff; box-shadow: 0 0 0 1px #93b8e0; cursor: text; } .e:focus { background: #e0ecff; box-shadow: 0 0 0 2px #3b82f6; cursor: text; } td.ed { cursor: text; outline: none; } td.ed:hover { background: #f4f8ff !important; outline: 1px dashed #93b8e0; } td.ed:focus { background: #e8f1ff !important; outline: 2px solid #3b82f6; } }
@media print { .e:empty::before { display: none; } td.ed:hover, td.ed:focus { background: inherit !important; outline: none; } }
.toolbar { position: fixed; top: 16px; right: 16px; display: flex; gap: 8px; z-index: 999; }
.toolbar button { border: none; padding: 8px 18px; font-size: 9pt; font-weight: 600; border-radius: 4px; cursor: pointer; letter-spacing: .02em; }
.btn-print { background: #1B3A5C; color: #fff; }
.btn-print:hover { background: #C41E2A; }
.edit-hint { position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%); background: rgba(27,58,92,.9); color: #fff; font-size: 8pt; padding: 6px 20px; border-radius: 20px; white-space: nowrap; pointer-events: none; }
@media print { .toolbar, .edit-hint { display: none; } }
.header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 4px; margin-bottom: 6px; border-bottom: 2px solid #C41E2A; }
.header img.logo { height: 50px; }
.header-right { text-align: right; font-size: 9pt; color: #444; line-height: 1.65; }
.top-row { margin-bottom: 7px; padding-bottom: 7px; border-bottom: 2px solid #1B3A5C; text-align: center; }
.nabidka-heading h1 { font-size: 14pt; font-weight: 800; color: #1B3A5C; line-height: 1.2; letter-spacing: -.01em; }
.spec-blok { display: flex; gap: 12px; margin-bottom: 6px; }
.spec-left { flex: 1; }
.spec-left h2 { font-size: 7.5pt; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: #C41E2A; margin-bottom: 7px; }
.spec-dl { display: grid; grid-template-columns: minmax(0, max-content) 1fr; font-size: 9.5pt; }
.spec-dl dt { color: #444; padding: 1px 10px 1px 0; border-bottom: 1px solid #eee; }
.spec-dl dd { font-weight: 600; padding: 1px 0; border-bottom: 1px solid #eee; }
.spec-photo { flex-shrink: 0; display: flex; align-self: stretch; }
.spec-photo img { height: 100%; width: auto; max-width: 200px; object-fit: contain; }
.polozky { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
.g-label td { padding: 5px 0 2px; font-size: 7.5pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #C41E2A; border-bottom: 1.5px solid #C41E2A; }
.item td { padding: 3px 0; border-bottom: 1px solid #f0f0f0; vertical-align: top; }
.item td.name { width: 58%; }
.item td.price { width: 25%; text-align: right; color: #666; font-size: 9.5pt; }
.item td.total { width: 17%; text-align: right; font-weight: 600; }
.orig { text-decoration: line-through; color: #666; }
.badge { display: inline-block; background: #C41E2A; color: #fff; font-size: 6.5pt; font-weight: 700; padding: 1px 4px; border-radius: 2px; margin-left: 3px; vertical-align: middle; }
.zdarma { color: #2a7a2a; font-weight: 700; }
.sum-bez td { padding: 4px 0 2px; font-size: 10pt; font-weight: 700; color: #1B3A5C; border-top: 2px solid #1B3A5C; text-align: right; }
.sum-bez td:first-child { text-align: left; }
.sum-dph td { padding: 3px 0 0; font-size: 13pt; font-weight: 700; color: #C41E2A; text-align: right; }
.sum-dph td:first-child { text-align: left; }
.poznamka { margin-top: 6px; font-size: 7.5pt; color: #666; line-height: 1.6; border-top: 1px solid #eee; padding-top: 4px; }
.footer-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; margin-top: 6px; padding-top: 6px; border-top: 1px solid #e0e0e0; }
.footer-item h3 { font-size: 7.5pt; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #1B3A5C; margin-bottom: 2px; }
.footer-item p { font-size: 9pt; color: #333; line-height: 1.4; }
.meta-tbl-row { border-top: 1px solid #e0e0e0; padding-top: 5px; margin-top: 6px; }
.meta-tbl { font-size: 9pt; display: flex; flex-direction: row; gap: 16px; }
.meta-tbl .meta-row { display: flex; gap: 5px; }
.meta-tbl .lbl { color: #888; }
.meta-tbl .val { font-weight: 600; color: #333; }
.podpis-row { display: grid; grid-template-columns: 1fr 1fr; gap: 5px 14px; align-items: flex-end; margin-top: 6px; padding-top: 5px; border-top: 1px solid #e0e0e0; }
.podpis-text { font-size: 9pt; color: #333; line-height: 1.5; }
.podpis-text strong { color: #1B3A5C; display: block; font-size: 10pt; }
.podpis-imgs { display: flex; align-items: flex-end; gap: 8px; }
.podpis-imgs img.podpis { height: 140px; filter: brightness(0.3); }
.podpis-imgs img.razitko { height: 120px; opacity: .9; }
@media print { .footer-grid, .podpis-row { page-break-inside: avoid; } html, body { width: 100%; margin: 0; padding: 0; } .page { overflow: visible; width: 100%; padding: 5mm 8mm 5mm 8mm; box-shadow: none; margin: 0; max-width: none; } }
`;

function htmlShell(title: string, body: string, toolbar = true): string {
  return `<!DOCTYPE html>
<html lang="cs">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>${CSS}</style>
</head>
<body>
${toolbar ? '<div class="toolbar"><button class="btn-print" onclick="window.print()">&#128438; Tisk / PDF</button></div>' : ''}
<div class="edit-hint">Klikni kdekoliv a uprav libovolný text nebo číslo</div>
<div class="page">${body}</div>
</body>
</html>`;
}

function headerHtml(logo: string): string {
  return `<div class="header">
  <img class="logo" src="data:image/png;base64,${logo}" alt="Úsporné vytápění">
  <div class="header-right">Dělnická 395, 506 01 Jičín &middot; IČ: 28783115 &middot; DIČ: CZ28783115<br>777 724 573 &middot; info@uspornevytapeni.cz &middot; www.uspornevytapeni.cz</div>
</div>
<div class="top-row"><div class="nabidka-heading"><h1>Předběžná cenová nabídka na tepelné čerpadlo Master Therm</h1></div></div>`;
}

function footerHtml(datum: string, podpis: string, razitko: string, poznamka: string): string {
  return `<p class="poznamka ed" contenteditable="true" spellcheck="false">${poznamka}</p>
<div class="footer-grid">
  <div class="footer-item"><h3>Servis</h3><p class="ed" contenteditable="true" spellcheck="false">Záruční i pozáruční servis zajišťuje firma Master Therm.</p></div>
  <div class="footer-item"><h3>Hranice dodávky</h3><p class="ed" contenteditable="true" spellcheck="false">Rozsah dodávky bude upřesněn po osobní návštěvě v SoD.</p></div>
  <div class="footer-item"><h3>Záruční podmínky</h3><p>Všeobecné záruční podmínky Master Therm</p></div>
  <div class="footer-item"><h3>Dodací lhůta</h3><p class="ed" contenteditable="true" spellcheck="false">6 týdnů od podpisu SoD, pokud není v SoD stanoveno jinak.</p></div>
</div>
<div class="meta-tbl-row">
  <div class="meta-tbl">
    <div class="meta-row"><span class="lbl">Datum:</span><span class="val e" contenteditable="true" spellcheck="false">${datum}</span></div>
    <div class="meta-row"><span class="lbl">Platnost nabídky:</span><span class="val">7 dní</span></div>
  </div>
</div>
<div class="podpis-row">
  <div class="podpis-text ed" contenteditable="true" spellcheck="false"><strong>Jakub Křikava</strong>Úsporné vytápění s.r.o.<br>obchodní a montážní zastoupení MasterTherm s.r.o.<br>777 724 573 &middot; j.krikava@uspornevytapeni.cz</div>
  <div class="podpis-imgs"><img class="podpis" src="data:image/png;base64,${podpis}" alt="Podpis"><img class="razitko" src="data:image/png;base64,${razitko}" alt="Razítko"></div>
</div>`;
}

function priceRows(schema: number, akumCena: number, bojlerCena: number, trojCena: number, servoCena: number): string {
  let rows = '';
  if (schema === 1 || schema === 6) {
    rows += `<tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Akumulační nádoba 100 l</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(akumCena)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(akumCena)}&thinsp;Kč</td></tr>`;
  }
  if (schema === 5 || schema === 6) {
    rows += `<tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Smaltovaný zásobník TUV s výměníkem 300 l</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(bojlerCena)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(bojlerCena)}&thinsp;Kč</td></tr>`;
  }
  return rows;
}

function ostatniRows(schema: number, trojCena: number, servoCena: number): string {
  if (schema !== 5 && schema !== 6) return '';
  return `<tr class="g-label"><td colspan="3">Ostatní materiál</td></tr>
<tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Ventil trojcestný SF-25-E</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(trojCena)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(trojCena)}&thinsp;Kč</td></tr>
<tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Servopohon pro trojcestný ventil</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(servoCena)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(servoCena)}&thinsp;Kč</td></tr>`;
}

// ── AQ GENERATOR ────────────────────────────────────────────────
function generateAq(input: KalkulaceInput, toolbar: boolean): string {
  const schema = getSchema(input);
  const source = getSource(input) as 'kolektor' | 'vrt' | 'voda';
  const kw = parseZtrata(input);
  const mkey = selectAqModel(kw);
  const m = AQUAMASTER[mkey];
  const isVoda = source === 'voda';
  const isSmall = mkey === '9IP' || mkey === '17IP' || mkey === '22IP';

  const logo    = loadAsset('logo.png');
  const product = loadAsset(isSmall ? 'aqm_small.png' : 'aqm_large.png');
  const podpis  = loadAsset('podpis.png');
  const razitko = loadAsset('razitko.png');

  const cenaSleva = Math.round(m.cena * 0.75);
  const [montazStroj, montazElektro] = MONTAZ[`aq-${schema}`];

  let primNazev = '';
  let primCena = 0;
  if (source === 'kolektor') {
    const [cfg, price] = getKolData(kw);
    primNazev = `Plošný kolektor GEROtop ${cfg}`;
    primCena = price;
  } else if (source === 'vrt') {
    const [cfg, price] = getVrtData(kw);
    primNazev = `Geotermální vrty GEROtop ${cfg}`;
    primCena = price;
  } else {
    primNazev = 'Primární okruh – voda/voda';
    primCena = m.prim_voda;
  }

  let total = cenaSleva + primCena + montazStroj + montazElektro;
  if (schema === 1 || schema === 6) total += AKUM_100;
  if (schema === 5 || schema === 6) total += BOJLER_SM + TROJCESTNY + SERVOPOHON;
  const totalDph = Math.round(total * 1.12);

  const poznamka = source === 'kolektor'
    ? 'Cena neobsahuje výkopové práce, terénní úpravy ani zednické práce. DPH bude účtováno podle platných daňových předpisů. Montáž provádí certifikovaná montážní firma na základě schématu MasterTherm tepelná čerpadla s.r.o.'
    : source === 'vrt'
    ? 'Cena neobsahuje hloubení vrtů nad rámec kalkulace ani zednické práce. DPH bude účtováno podle platných daňových předpisů. Montáž provádí certifikovaná montážní firma na základě schématu MasterTherm tepelná čerpadla s.r.o.'
    : 'Cena neobsahuje hloubení studní ani zednické práce. DPH bude účtováno podle platných daňových předpisů. Montáž provádí certifikovaná montážní firma na základě schématu MasterTherm tepelná čerpadla s.r.o.';

  const modelName = m.name.replace('AquaMaster-', 'AquaMaster ');
  const copDisplay = fmtCop(isVoda ? m.cop_ww : m.cop_bw);
  const copLabel = isVoda ? 'W10/W35' : 'B0/W35';

  const body = `
${headerHtml(logo)}
<div class="spec-blok">
  <div class="spec-photo"><img src="data:image/png;base64,${product}" alt="${modelName}"></div>
  <div class="spec-left">
    <h2>Specifikace tepelného čerpadla</h2>
    <dl class="spec-dl">
      <dt>Výrobce</dt><dd class="e" contenteditable="true" spellcheck="false">MasterTherm tepelná čerpadla s.r.o.</dd>
      <dt>Typ</dt><dd class="e" contenteditable="true" spellcheck="false">${m.spec.replace('AquaMaster-', 'AquaMaster ')}</dd>
      <dt>Systém</dt><dd class="e" contenteditable="true" spellcheck="false">${isVoda ? 'VODA / VODA' : 'ZEMĚ / VODA'}</dd>
      <dt>Výkon / příkon / COP (${copLabel})</dt><dd class="e" contenteditable="true" spellcheck="false">${copDisplay}</dd>
      <dt>Jistič</dt><dd class="e" contenteditable="true" spellcheck="false">${m.jistic}</dd>
      <dt>Teplota topné vody</dt><dd class="e" contenteditable="true" spellcheck="false">max. 75 °C</dd>
      <dt>Rozměry (v × š × h)</dt><dd class="e" contenteditable="true" spellcheck="false">${fmtRozmery(m.rozmery)}</dd>
      <dt>Napájení / kompresor</dt><dd class="e" contenteditable="true" spellcheck="false">${m.kompresor}</dd>
      <dt>Chladivo</dt><dd class="e" contenteditable="true" spellcheck="false">R290 (propan)</dd>
    </dl>
  </div>
</div>
<table class="polozky"><tbody>
  <tr class="g-label"><td colspan="3">Sestava</td></tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Tepelné čerpadlo MasterTherm ${modelName}</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(m.cena)}&thinsp;Kč</span><span class="badge">-25%</span></td>
    <td class="total ed" contenteditable="true" spellcheck="false">${fmt(cenaSleva)}&thinsp;Kč</td>
  </tr>
  ${priceRows(schema, AKUM_100, BOJLER_SM, TROJCESTNY, SERVOPOHON)}
  <tr class="g-label"><td colspan="3">Primární okruh</td></tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">${primNazev}</td>
    <td class="price ed" contenteditable="true" spellcheck="false">${fmt(primCena)}&thinsp;Kč</td>
    <td class="total ed" contenteditable="true" spellcheck="false">${fmt(primCena)}&thinsp;Kč</td>
  </tr>
  <tr class="g-label"><td colspan="3">Volitelná výbava</td></tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Záruka 7 let</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(m.zaruka)}&thinsp;Kč</span><span class="badge">-100%</span></td>
    <td class="total"><span class="zdarma">ZDARMA</span></td>
  </tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Master Therm ON-LINE</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(ONLINE)}&thinsp;Kč</span><span class="badge">-100%</span></td>
    <td class="total"><span class="zdarma">ZDARMA</span></td>
  </tr>
  ${ostatniRows(schema, TROJCESTNY, SERVOPOHON)}
  <tr class="g-label"><td colspan="3">Montáž (do 5 m)</td></tr>
  <tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Montáž strojovny (vč. ostatního materiálu)</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(montazStroj)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(montazStroj)}&thinsp;Kč</td></tr>
  <tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Montáž elektroinstalace (vč. ostatního materiálu)</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(montazElektro)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(montazElektro)}&thinsp;Kč</td></tr>
  <tr class="sum-bez"><td colspan="2" contenteditable="true" spellcheck="false">CELKEM BEZ DPH</td><td contenteditable="true" spellcheck="false">${fmt(total)}&thinsp;Kč</td></tr>
  <tr class="sum-dph"><td colspan="2" contenteditable="true" spellcheck="false">CELKEM S DPH 12&thinsp;%</td><td contenteditable="true" spellcheck="false">${fmt(totalDph)}&thinsp;Kč</td></tr>
</tbody></table>
${footerHtml(today(), podpis, razitko, poznamka)}`;

  return htmlShell(`Nabídka – ${modelName}`, body, toolbar);
}

// ── BA GENERATOR ────────────────────────────────────────────────
function generateBa(input: KalkulaceInput, toolbar: boolean): string {
  const schema = getSchema(input);
  const kw = parseZtrata(input);
  const mkey = selectBaModel(kw);
  const m = BOXAIR[mkey];

  const productFile = mkey === '22IP' || mkey === '26IP' ? 'ba_small.png' : mkey === '60IP' ? 'ba_60.png' : 'ba_large.png';
  const logo    = loadAsset('logo.png');
  const podpis  = loadAsset('podpis.png');
  const razitko = loadAsset('razitko.png');
  const product = loadAsset(productFile);

  const cenaSleva = Math.round(m.cena * 0.75);
  let [montazStroj, montazElektro] = MONTAZ[`ba-${schema}`];
  if (mkey === '60IP') montazStroj += 5000;

  let total = cenaSleva + montazStroj + montazElektro;
  if (schema === 1 || schema === 6) total += AKUM_100;
  if (schema === 5 || schema === 6) total += BOJLER_SM + TROJCESTNY + SERVOPOHON;
  const totalDph = Math.round(total * 1.12);

  const poznamka = 'Cena neobsahuje stavební přípravu pro instalaci ani zednické práce. DPH bude účtováno podle platných daňových předpisů. Montáž provádí certifikovaná montážní firma na základě schématu MasterTherm tepelná čerpadla s.r.o.';
  const modelName = m.name.replace('BoxAir-', 'BoxAir ');

  const body = `
${headerHtml(logo)}
<div class="spec-blok">
  <div class="spec-photo"><img src="data:image/png;base64,${product}" alt="${modelName}"></div>
  <div class="spec-left">
    <h2>Specifikace tepelného čerpadla</h2>
    <dl class="spec-dl">
      <dt>Výrobce</dt><dd class="e" contenteditable="true" spellcheck="false">MasterTherm tepelná čerpadla s.r.o.</dd>
      <dt>Typ</dt><dd class="e" contenteditable="true" spellcheck="false">${m.spec.replace('BoxAir-', 'BoxAir ')}</dd>
      <dt>Systém</dt><dd class="e" contenteditable="true" spellcheck="false">VZDUCH / VODA</dd>
      <dt>Provedení</dt><dd class="e" contenteditable="true" spellcheck="false">kompaktní (jednodílná, venkovní)</dd>
      <dt>Výkon / příkon / COP (A7/W35)</dt><dd class="e" contenteditable="true" spellcheck="false">${fmtCop(m.cop)}</dd>
      <dt>Jistič</dt><dd class="e" contenteditable="true" spellcheck="false">${m.jistic}</dd>
      <dt>Teplota topné vody</dt><dd class="e" contenteditable="true" spellcheck="false">max. 75 °C</dd>
      <dt>Venkovní teplota</dt><dd class="e" contenteditable="true" spellcheck="false">od +30 °C do –20 °C</dd>
      <dt>Rozměry (v × š × h)</dt><dd class="e" contenteditable="true" spellcheck="false">${fmtRozmery(m.rozmery)}</dd>
      <dt>Napájení / kompresor</dt><dd class="e" contenteditable="true" spellcheck="false">Inverter BLDC / 3×400 V</dd>
      <dt>Chladivo</dt><dd class="e" contenteditable="true" spellcheck="false">R290 (propan)</dd>
    </dl>
  </div>
</div>
<table class="polozky"><tbody>
  <tr class="g-label"><td colspan="3">Sestava</td></tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Tepelné čerpadlo MasterTherm ${modelName}</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(m.cena)}&thinsp;Kč</span><span class="badge">-25%</span></td>
    <td class="total ed" contenteditable="true" spellcheck="false">${fmt(cenaSleva)}&thinsp;Kč</td>
  </tr>
  ${priceRows(schema, AKUM_100, BOJLER_SM, TROJCESTNY, SERVOPOHON)}
  <tr class="g-label"><td colspan="3">Volitelná výbava</td></tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Záruka 7 let</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(m.zaruka)}&thinsp;Kč</span><span class="badge">-100%</span></td>
    <td class="total"><span class="zdarma">ZDARMA</span></td>
  </tr>
  <tr class="item">
    <td class="name ed" contenteditable="true" spellcheck="false">Master Therm ON-LINE</td>
    <td class="price"><span class="orig ed" contenteditable="true" spellcheck="false">${fmt(ONLINE)}&thinsp;Kč</span><span class="badge">-100%</span></td>
    <td class="total"><span class="zdarma">ZDARMA</span></td>
  </tr>
  ${ostatniRows(schema, TROJCESTNY, SERVOPOHON)}
  <tr class="g-label"><td colspan="3">Montáž (do 5 m)</td></tr>
  <tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Montáž strojovny (vč. ostatního materiálu)</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(montazStroj)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(montazStroj)}&thinsp;Kč</td></tr>
  <tr class="item"><td class="name ed" contenteditable="true" spellcheck="false">Montáž elektroinstalace (vč. ostatního materiálu)</td><td class="price ed" contenteditable="true" spellcheck="false">${fmt(montazElektro)}&thinsp;Kč</td><td class="total ed" contenteditable="true" spellcheck="false">${fmt(montazElektro)}&thinsp;Kč</td></tr>
  <tr class="sum-bez"><td colspan="2" contenteditable="true" spellcheck="false">CELKEM BEZ DPH</td><td contenteditable="true" spellcheck="false">${fmt(total)}&thinsp;Kč</td></tr>
  <tr class="sum-dph"><td colspan="2" contenteditable="true" spellcheck="false">CELKEM S DPH 12&thinsp;%</td><td contenteditable="true" spellcheck="false">${fmt(totalDph)}&thinsp;Kč</td></tr>
</tbody></table>
${footerHtml(today(), podpis, razitko, poznamka)}`;

  return htmlShell(`Nabídka – ${modelName}`, body, toolbar);
}

// ── EXPORT ──────────────────────────────────────────────────────
export function generateNabidka(input: KalkulaceInput): { html: string; modelName: string } {
  const toolbar = input.toolbar !== false;
  const source = getSource(input);
  const kw = parseZtrata(input);
  if (source === 'ba') {
    const mkey = selectBaModel(kw);
    return { html: generateBa(input, toolbar), modelName: BOXAIR[mkey].name.replace('BoxAir-', 'BoxAir ') };
  } else {
    const mkey = selectAqModel(kw);
    return { html: generateAq(input, toolbar), modelName: AQUAMASTER[mkey].name.replace('AquaMaster-', 'AquaMaster ') };
  }
}
