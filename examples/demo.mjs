import { isolateNumbers, arabicCount, pdfLayerRuns, auditRtl } from '../src/index.js';
console.log(isolateNumbers('الأبعاد 1701×1278 بكسل، الحجم 12.5%'));
for (const n of [0, 1, 2, 5, 12, 100]) console.log(n, '→', arabicCount(n));
console.log(pdfLayerRuns('دواة مسح المستند ١٢٣'));
console.log(auditRtl('<div style="margin-left:8px">الأبعاد 1701×1278</div>'));
