import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {readFileSync} from 'node:fs';import {registerHooks} from 'node:module';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {createContextualReviewEntry,contextualReviewPack,contextualPageDigest,contextualUnitNeighbors} from '../src/private-contextual-reviewed-batch.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const hook=registerHooks({load(url,ctx,next){if(!url.endsWith('.wasm'))return next(url,ctx);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});const {openLayout}=await import('../src/layout.mjs');hook.deregister();
const source='A synthetic projection system is calibrated at 250μm after installation. Verify the optical field before automatic exposure.';
// ASCII synthetic original uses the printed unit um; the draft preserves it.
const printed=source.replace('μm','um'),target='合成投影系統安裝後在 250um 進行校正。自動曝光前須確認光學視場。';
const second='Use the synthetic optical alignment reference at 125um before inspecting the projection field.',secondTarget='檢查投影視場前，使用 125um 的合成光學對準基準。',literal='HT123456';
const examples=[[printed,target],[second,secondTarget]];
const make=async(changed=false)=>{const doc=await PDFDocument.create(),page=doc.addPage([900,540]),font=await doc.embedFont(StandardFonts.Helvetica);doc.setCreationDate(new Date('2020-01-01'));doc.setModificationDate(new Date('2020-01-01'));
 page.drawText(changed?'IMPORTANT:':'OBJECTIVE:',{x:40,y:470,font,size:12});
 page.drawText(printed,{x:40,y:400,font,size:12});
 page.drawText(literal,{x:40,y:340,font,size:12});
 page.drawText(second,{x:40,y:260,font,size:12});page.drawText('VACUUM CHAMBER:',{x:40,y:200,font,size:12});return Buffer.from(await doc.save());};
const bytes=await make(),edition=sha(bytes),doc=await openLayout(new File([bytes],'synthetic-local-context.pdf'),undefined,{identify:true});let pack,conflict,semanticPack;
try{const sec=doc.sections[0],pageSha=await contextualPageDigest(sec),entries=[];for(const [source,translation] of examples){const i=sec.units.findIndex(u=>u.text===source),unit=sec.units[i];assert.ok(unit,'synthetic native grouped source exact');
 const e=await createContextualReviewEntry({scope:'fab:document-'+edition,source,translation,association:{edition,page:1,rotation:0,pageSha,boxes:unit.boxes.map(b=>[b.x,b.y,b.w,b.h]),neighbors:await contextualUnitNeighbors(doc,sec,i)}});assert.ok(e);entries.push(e);}pack=await contextualReviewPack(entries);assert.ok(pack);const semantic=[];for(const e of entries){const a=e.association;const row=await createContextualReviewEntry({scope:e.scope,source:e.source,translation:e.translation,semanticOnly:true,association:{edition:a.edition,page:a.page,rotation:a.rotation,pageSha:await contextualPageDigest(sec,3),boxes:a.boxes,neighbors:a.neighbors,sourceReviewSha:'c'.repeat(64),group:null}});assert.ok(row);semantic.push(row);}semanticPack=await contextualReviewPack(semantic);assert.ok(semanticPack);const b=entries[0].association,changed=await createContextualReviewEntry({scope:entries[0].scope,source:printed,translation:target+'請核對。',association:{edition,page:b.page,rotation:b.rotation,pageSha:b.pageSha,boxes:b.boxes,neighbors:b.neighbors}});assert.ok(changed);conflict=await contextualReviewPack([changed,entries[1]]);assert.ok(conflict); }finally{await doc.closeComparison();}
export {bytes,edition,pack,semanticPack,conflict,examples,literal,make};
