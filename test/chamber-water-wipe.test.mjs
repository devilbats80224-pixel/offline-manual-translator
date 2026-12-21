import test from 'node:test';
import assert from 'node:assert/strict';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {readVerifiedCleaningClause} from '../src/verified-maintenance-phrases.mjs';
const terms=parseGlossary(defaultTerms('fab'));
const hit='Wipe down the affected chamber area using a DI-water-dampened UltraSOLV® HT6098 sponge.';
test('controlled affected-area wipe preserves source liquid, moisture, brand, spelling, and identifier',async()=>{
 const shaped='Wipe-down the affected Chamber area using the DI water dampened UltraSOLV™ HT 6098\nsponge.';
 let n=0;
 const a=await renderText(shaped,terms,async()=>{n++; return '';},{maintenanceContext:true});
 assert.equal(n,0);
 assert.equal(a.text,'用去離子水沾濕的無塵清潔海綿（UltraSOLV™ HT 6098）擦拭 Chamber 受影響的區域。');
 assert.equal(readVerifiedCleaningClause(hit),'用去離子水沾濕的無塵清潔海綿（UltraSOLV® HT6098）擦拭 Chamber 受影響的區域。');
});
test('plain water stays plain, including with DI in a separate unit',async()=>{
 const plain=hit.replace('DI-water-','water-');
 const r=await renderText(plain,terms,async()=>{throw Error('should not call model');},{maintenanceContext:true,nativePageLines:['Use DI water on a separate plate.',plain]});
 assert.match(r.text,/用水沾濕/u);
 assert.doesNotMatch(r.text,/去離子水/u);
});
test('do not flatten restrictions, timed steps, other liquids, or shape and material',()=>{
 for(const s of [
  'Do not '+hit, hit.replace('dampened','saturated'),hit.replace('DI-water','IPA'),
  hit.replace('sponge','brush'),hit.replace('sponge.','sponge for 30 s.'),
  hit.replace('Wipe down','Step 14: Wipe down'),hit.replace('affected','entire'),
  hit.replace('sponge.','sponge before inspection.')
 ]) assert.equal(readVerifiedCleaningClause(s),null);
});

test('reuses the same verified wipe phrase when part number comes before sponge brand',async()=>{
 const line='Wipe-down the affected Chamber area using the DI water dampened HT 6098 UltraSOLV™ sponge.';
 let called=0;
 const r=await renderText(line,terms,async()=>{called++;return '';},{maintenanceContext:true});
 assert.equal(called,0);
 assert.equal(r.text,'用去離子水沾濕的無塵清潔海綿（UltraSOLV™ HT 6098）擦拭 Chamber 受影響的區域。');
 assert.equal(r.issue,undefined);
 assert.equal(readVerifiedCleaningClause(line.replace('DI water','water')),'用水沾濕的無塵清潔海綿（UltraSOLV™ HT 6098）擦拭 Chamber 受影響的區域。');
 assert.equal(readVerifiedCleaningClause(line.replace('dampened','saturated')),null);
 assert.equal(readVerifiedCleaningClause(line.replace('HT 6098','HT 6098 and HT 6099')),null);
 assert.equal(readVerifiedCleaningClause(line.replace('sponge.','brush.')),null);
});
