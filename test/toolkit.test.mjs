import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isolate, isolateNumbers, hasArabic, arabicCount, toArabicIndic, toWesternDigits, pdfLayerRuns, auditRtl } from '../src/index.js';

test('isolate wraps with FSI/PDI', () => assert.equal(isolate('1701×1278'), '\u20681701×1278\u2069'));
test('isolate ltr uses LRI', () => assert.ok(isolate('v1.2', 'ltr').startsWith('\u2066')));
test('isolateNumbers fixes dimension in Arabic sentence', () => {
  const out = isolateNumbers('الأبعاد 1701×1278 بكسل');
  assert.ok(out.includes('\u20661701×1278\u2069'));
});
test('isolateNumbers is idempotent', () => {
  const once = isolateNumbers('الحجم 12.5%');
  assert.equal(isolateNumbers(once), once);
});
test('hasArabic', () => { assert.ok(hasArabic('دواة')); assert.ok(!hasArabic('Dawat 123')); });
test('arabicCount grammar', () => {
  assert.equal(arabicCount(0), 'مجاني');
  assert.equal(arabicCount(1), 'نقطة واحدة');
  assert.equal(arabicCount(2), 'نقطتان');
  assert.equal(arabicCount(5), '5 نقاط');
  assert.equal(arabicCount(10), '10 نقاط');
  assert.equal(arabicCount(11), '11 نقطة');
  assert.equal(arabicCount(100), '100 نقطة');
});
test('arabicCount rejects invalid', () => { assert.throws(() => arabicCount(-1)); assert.throws(() => arabicCount(1.5)); });
test('arabicCount custom forms', () => assert.equal(arabicCount(3, { few: 'صفحات' }), '3 صفحات'));
test('digit conversion roundtrip', () => {
  assert.equal(toArabicIndic('123'), '١٢٣');
  assert.equal(toWesternDigits('١٢٣'), '123');
  assert.equal(toWesternDigits(toArabicIndic('2026')), '2026');
});
test('pdfLayerRuns visual Arabic, logical digits', () => {
  const runs = pdfLayerRuns('دواة مسح المستند ١٢٣');
  assert.deepEqual(runs, [{ text: 'المستند مسح دواة', order: 'visual' }, { text: '١٢٣', order: 'logical' }]);
});
test('pdfLayerRuns mixed line', () => {
  const runs = pdfLayerRuns('صفحة 5 من 12');
  assert.equal(runs[0].order, 'visual'); assert.equal(runs[1].text, '5'); assert.equal(runs[1].order, 'logical');
});
test('auditRtl flags physical css', () => {
  const issues = auditRtl('<div dir="rtl" style="margin-left:8px">مرحبا</div>');
  assert.ok(issues.some(i => i.rule === 'physical-css'));
});
test('auditRtl flags unisolated dimension', () => {
  const issues = auditRtl('<div dir="rtl">الأبعاد 1701×1278</div>');
  assert.ok(issues.some(i => i.rule === 'unisolated-dimension'));
});
test('auditRtl flags missing dir', () => {
  assert.ok(auditRtl('<p>مرحبا بالعالم</p>').some(i => i.rule === 'missing-dir-rtl'));
});
test('auditRtl clean Arabic passes', () => {
  assert.deepEqual(auditRtl('<div dir="rtl" style="margin-inline-start:8px">الأبعاد <bdi>1701×1278</bdi></div>'), []);
});
