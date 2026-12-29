/**
 * arabic-rtl-toolkit — zero-dependency helpers for Arabic document apps.
 * MIT © Islam Shaaban
 */
const LRI = '\u2066', RLI = '\u2067', FSI = '\u2068', PDI = '\u2069';
const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Wrap a token so bidi reordering cannot flip it inside Arabic text.
 *  Fixes the classic defect: "الأبعاد 1701×1278" rendering as 1278×1701. */
export function isolate(token, dir = 'auto') {
  const open = dir === 'ltr' ? LRI : dir === 'rtl' ? RLI : FSI;
  return `${open}${token}${PDI}`;
}
/** Isolate every dimension/number token (1701×1278, 12.5%, v1.2.3, 2026-12-29) in a string. */
export function isolateNumbers(text) {
  return String(text).replace(/(\d[\d.,:×xX/-]*\d|\d+%?)/g, (m, _g, offset, whole) =>
    /[\u2066\u2067\u2068]/.test(whole.slice(Math.max(0, offset - 12), offset)) ? m : isolate(m, 'ltr'));
}
export function hasArabic(text) { return ARABIC_RE.test(String(text)); }

/** Arabic count grammar for points/credits/items.
 *  0 مجاني · 1 نقطة واحدة · 2 نقطتان · 3–10 نقاط · 11+ نقطة */
export function arabicCount(n, forms = {}) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError(`invalid count: ${n}`);
  const f = { zero: 'مجاني', one: 'نقطة واحدة', two: 'نقطتان', few: 'نقاط', many: 'نقطة', ...forms };
  if (n === 0) return f.zero;
  if (n === 1) return f.one;
  if (n === 2) return f.two;
  if (n <= 10) return `${n} ${f.few}`;
  return `${n} ${f.many}`;
}

const EASTERN = '٠١٢٣٤٥٦٧٨٩';
export function toArabicIndic(input) {
  return String(input).replace(/[0-9]/g, (d) => EASTERN[d]);
}
export function toWesternDigits(input) {
  return String(input).replace(/[٠-٩]/g, (d) => String(EASTERN.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
}

/** Order words for an invisible searchable-PDF text layer.
 *  Measured rule: Arabic words positioned in VISUAL order extract correctly;
 *  a single logical-order string extracts fully reversed. Digits stay logical.
 *  Returns positioned runs [{text, order}] for the caller to draw at x offsets. */
export function pdfLayerRuns(line) {
  const words = String(line).trim().split(/\s+/).filter(Boolean);
  const runs = [];
  let buffer = [];
  const flush = () => { if (buffer.length) { runs.push({ text: buffer.reverse().join(' '), order: 'visual' }); buffer = []; } };
  for (const w of words) {
    if (/[\u0621-\u064A\u066E-\u06D3]/.test(w)) buffer.push(w); // Arabic letters only; digits stay logical
    else { flush(); runs.push({ text: w, order: 'logical' }); }
  }
  flush();
  return runs;
}

/** Audit an HTML string for common RTL defects. Returns [{rule, match, hint}]. */
export function auditRtl(html) {
  const src = String(html); const issues = [];
  const physical = /\b(margin|padding|border)-(left|right)\b|\btext-align\s*:\s*(left|right)\b|\b(left|right)\s*:/g;
  for (const m of src.matchAll(physical)) issues.push({ rule: 'physical-css', match: m[0], hint: 'use logical properties (inline-start/inline-end, start/end)' });
  const bareNumber = /(?<![\u2066\u2067\u2068\d>])(\d+\s*[×x]\s*\d+)(?![\u2069])/g;
  for (const m of src.matchAll(bareNumber)) if (hasArabic(src)) issues.push({ rule: 'unisolated-dimension', match: m[1], hint: 'wrap with isolate() / <bdi> so it cannot flip in RTL' });
  if (hasArabic(src) && !/dir\s*=\s*["']rtl["']/i.test(src)) issues.push({ rule: 'missing-dir-rtl', match: '', hint: 'set dir="rtl" on the Arabic container' });
  if (/<(button|a)\b[^>]*>\s*<\/\1>/i.test(src)) issues.push({ rule: 'empty-control', match: '', hint: 'icon-only controls need an Arabic aria-label' });
  return issues;
}
export default { isolate, isolateNumbers, hasArabic, arabicCount, toArabicIndic, toWesternDigits, pdfLayerRuns, auditRtl };
