import test from 'node:test';import assert from 'node:assert/strict';
import {readAZP3OriginalUISourceRoster,validateAZP3OriginalUISourceRoster} from '../src/az-pecvd-p3-original-ui-source-roster.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import pairs from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
test('exact original AZ PECVD p3 merges all old and current roles without dropping an actual control or inventing an OEM action',()=>{
 const r=readAZP3OriginalUISourceRoster();assert.ok(r);
 const pick=x=>r.rows.find(q=>q.source===x);
 assert.deepEqual(pick('System State : Manual').priorBulkOrdinals,[1,2]);
 assert.deepEqual(pick('Sequencer State : Idle').priorBulkOrdinals,[6,7]);
 assert.equal(pick('Chamber Process Program Selection -').target,'腔室製程程式選擇 -');
 for(const label of ['Shuttle Cassettes','Cassette Lot Entry','Cassette A is Present, Clamp : Clamped','Cassette B is Absent, Release : Unclamped','Periodic Clean every','So Far'])assert.ok(pick(label).target);
 assert.ok(pairs.pairs.some(p=>p.sourceSHA===boundedSourceSHA256('Close Door')&&p.translation===pick('Close Door').target));
 assert.equal(pick('Previous Screen').target,'上一個畫面');assert.equal(pick('-Run').target,'執行');
 assert.equal(pick('250 MAINT CLEAN').target,'250 MAINT CLEAN');assert.equal(pick('Cleans-Service').target,null);
 assert.equal(r.rows.filter(x=>x.role==='printed-counter').length,4);assert.equal(r.rows.filter(x=>x.role==='preserve-source-program-value').length,2);
 assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.equal(r.automaticStore,false);assert.equal(r.semanticApproved,false);
 for(const change of [q=>q.owner.rgbaSHA='0'.repeat(64),q=>q.rows.splice(16,1),q=>q.rows[1].priorBulkOrdinals=[1],q=>q.rows.find(x=>x.source==='Cleans-Service').target='清潔',q=>q.rows.find(x=>x.source==='250 MAINT CLEAN').target='251 MAINT CLEAN',q=>q.rows[0].sourceRegion[0]++,q=>q.paintAuthority=true]){const stale=structuredClone(r);change(stale);assert.equal(validateAZP3OriginalUISourceRoster(stale),false);}
});
test('optional retained exact original asset independently authenticates all observed source crop regions',{skip:!process.env.AZ_PECVD_P3_ORIGINAL_ASSET},async()=>{
 const {readFile}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),{default:upng}=await import('@pdf-lib/upng'),UPNG=upng.default??upng;
 const h=b=>createHash('sha256').update(b).digest('hex'),r=readAZP3OriginalUISourceRoster(),bytes=await readFile(process.env.AZ_PECVD_P3_ORIGINAL_ASSET),png=UPNG.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)),rgba=new Uint8Array(UPNG.toRGBA8(png)[0]);
 assert.equal(png.width,r.owner.width);assert.equal(png.height,r.owner.height);assert.equal(h(rgba),r.owner.rgbaSHA);
 for(const x of r.rows){const [l,t,right,b]=x.sourceRegion,crop=new Uint8Array((right-l)*(b-t)*4);for(let y=t;y<b;y++)crop.set(rgba.subarray((y*png.width+l)*4,(y*png.width+right)*4),(y-t)*(right-l)*4);assert.equal(h(crop),x.sourceCropSHA);}
});
test('actual source owner consumes reconciled graphic readings before bulk OCR while one genuine unknown stays held',async()=>{
 const fresh=await import('../src/fresh-reviewed-graphic-source.mjs'),{imageCoverage,uploadCoverage}=await import('../src/upload-coverage.mjs');
 const {default:sources}=await import('../src/current-photo-source-reading-a1-third.json',{with:{type:'json'}}),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),r=readAZP3OriginalUISourceRoster(),e=sources.entries.find(x=>x.edition===r.edition&&x.page===r.page),pack=packs.find(x=>x.rawSHA===r.edition);
 const inventory={...e.inventory},raster=[e.objects[0].box.slice()],named=[{operatorIndex:r.owner.operatorIndex,width:r.owner.width,height:r.owner.height,anchor:r.owner.box.slice()}],sections=structuredClone(pack.nativeSkeleton),doc={fileDigest:r.edition,sections,scanIllustrations:()=>assert.fail('no repeat OCR'),graphicInventoryAt:()=>inventory,rasterAt:()=>raster,namedRasterOwnersAt:()=>named};
 const revision=['source-only'],req={doc,page:3,bytes:r.sourceBytes,current:()=>true,overridden:()=>false,revision};
 assert.equal(fresh.hasFreshReviewedUISourcePage(r.edition,3),true,'source route must be admitted before old bulk OCR');
 const note=fresh.readFreshReviewedGraphicSource(req);assert.ok(note?.current());
 const s=note.section,i=s.lines.indexOf('Cleans-Service');assert.equal(s.lines.length,28);assert.equal(s.imageReview.graphicSourceUnknown,1);assert.equal(s.unresolved[i],true);assert.equal(s.result[i],'Cleans-Service');
 const ui=fresh.readFreshReviewedUISourceCells(s,{doc,page:3});assert.ok(ui?.current());assert.equal(ui.cameraControlAdjacent,true);assert.equal(ui.owners[0].cells.length,22);assert.ok(ui.owners[0].cells.every(c=>c.source!==s.lines[i]));
 const cover=fresh.readFreshReviewedGraphicSourceCoverage(s,{doc,page:3,revision});assert.equal(cover.complete,false);assert.equal(cover.rows[i].literal,false);assert.equal(cover.rows[i].unresolved,true);const p=s.lines.indexOf('250 MAINT CLEAN');assert.equal(cover.rows[p].literal,true);assert.equal(fresh.hasCurrentFreshReviewedGraphicLiteral(s,{doc,page:3,index:p,source:s.lines[p],target:s.result[p]}),true);assert.equal(fresh.hasCurrentFreshReviewedGraphicLiteral(s,{doc,page:3,index:i,source:s.lines[i],target:s.result[i]}),false);
 const rows=imageCoverage(doc,3,s,revision);assert.equal(rows[i].state,'unresolved-target');assert.equal(rows[p].state,'exact-printed-literal');
 const all=uploadCoverage(doc,[],[null,null,s],{revision});assert.equal(all.graphicReadingReviewedPages?.includes(3)??false,false);
 assert.equal(fresh.readFreshReviewedGraphicSource({...req,bytes:r.sourceBytes+1}),null);
 assert.equal(fresh.readFreshReviewedGraphicSource({...req,overridden:x=>x==='Close Door'}),null);
 assert.equal(fresh.readFreshReviewedGraphicSourceCoverage(s,{doc,page:3,revision:['foreign']}),null);
 named[0].anchor[0]++;assert.equal(note.current(),false);
});
