import test from 'node:test';
import assert from 'node:assert/strict';
import {PDFDocument,PDFName} from 'pdf-lib';
import {planBoundedNativeHanOutline,appendBoundedNativeHanOutline} from '../src/pdf-native-chinese-carrier.mjs';
import {proveNativeLogicalRoleCarrierPreservation} from '../src/native-original-resource-preservation.mjs';
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join(''),N=PDFName.of;
// Invented geometry only, not a claim this shape is the actual Han glyph.
const outline={glyph:'或',path:'M2 2L7 2C8 3 8 6 7 7L2 7Z',basis:{x:0,y:10,size:10},advance:1,box:[2,3,20,22],placement:{x:4,y:8,size:10}};
test('bounded closed vector geometry is source-only and forbids outlying control points and foreign commands',()=>{
 const p=planBoundedNativeHanOutline(outline);assert.ok(p);assert.equal(p.paintAuthority,false);assert.equal(p.commands,5);
 const smaller=planBoundedNativeHanOutline({...outline,placement:{...outline.placement,size:7}});assert.ok(smaller);assert.equal(smaller.paintAuthority,false);assert.equal(smaller.scale,.7);
 for(const path of ['M2 2L7 2C100 3 8 6 7 7L2 7Z','M2 2L7 2C8 3 8 6 7 7L2 7','M2 2L7 2M8 3L8 6Z','M2 2Q7 2 7 7Z','M2 2L7 2L7 7Z q','M2 2L7 2L7 7Z<image/>','M2 2C7 2 7 7 Z','M2 2L7 2L7 7ZZ'])assert.equal(planBoundedNativeHanOutline({...outline,path}),null);
 for(const bad of [{glyph:'或及'},{glyph:'A'},{advance:4},{placement:{...outline.placement,size:0}},{box:[2,3,10,22]}])assert.equal(planBoundedNativeHanOutline({...outline,...bad}),null);
});
test('append one fresh vector stream preserving all old resources and pages; modified source/target/current refuse',async()=>{
 const d=await PDFDocument.create();for(let i=0;i<2;i++){const p=d.addPage([40,30]);p.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));p.node.set(N('Resources'),d.context.obj({Font:{}}));}const visiblePdf=await d.save({useObjectStreams:false}),visibleSha=await sha(visiblePdf),args={visiblePdf,visibleSha,pageNumber:1,outline,current:()=>true};
 const p=await appendBoundedNativeHanOutline(args);assert.ok(p);assert.equal(p.binding.paintAuthority,false);assert.equal(p.binding.candidateSHA,await sha(p.bytes));
 assert.ok(await proveNativeLogicalRoleCarrierPreservation({clean:visiblePdf,cleanSha:visibleSha,candidate:p.bytes,selectedPage:1,current:()=>true}));
 for(const bad of [{visibleSha:'0'.repeat(64)},{pageNumber:3},{current:()=>false},{outline:{...outline,glyph:'A'}}])assert.equal(await appendBoundedNativeHanOutline({...args,...bad}),null);
 const mutable={...outline,placement:{...outline.placement}};let calls=0;assert.equal(await appendBoundedNativeHanOutline({...args,outline:mutable,current:()=>{if(++calls===2)mutable.placement.x+=1;return true;}}),null);
});
test('authenticated generic provider has exact signed face and all reusable role glyphs; full material target vector is bounded',async()=>{
 const {nativeConnectiveOutlineCustody,readAuthenticatedNativeConnectiveOutline}=await import('../src/native-connective-outline-provider.mjs'),{nativeRetainedRoleGlyphs}=await import('../src/native-connective-roles.mjs'),{planAuthenticatedNativeRetainedTextOutline,appendAuthenticatedNativeRetainedTextOutlines}=await import('../src/pdf-native-chinese-carrier.mjs');
 const c=nativeConnectiveOutlineCustody();assert.equal(c.entries,nativeRetainedRoleGlyphs.length);assert.equal(c.entries,141);assert.equal(c.schema,'signed-noto-tc-regular-retained-outline-v2');assert.equal(c.parserSHA,'8336aabf764cb08c818555a2fd2545e4fed10837146de927564875c93b3c4f83');assert.equal(c.faceSHA,'bbdb8e4537b05d0e7a45d168c7c618912f429d7e96d5e46815017133ad8a4684');assert.equal(readAuthenticatedNativeConnectiveOutline('晶'),null);assert.ok(readAuthenticatedNativeConnectiveOutline('或'));
 const row={box:[2,2,180,30],localized:'UltraSOLV® 無塵泡棉擦拭片',placement:{x:4,y:10,size:8},ink:'#000000',traits:{bold:false,italic:false},retainedNativeLiteral:true};assert.ok(planAuthenticatedNativeRetainedTextOutline(row));for(const change of [{localized:'晶'},{retainedNativeLiteral:false},{ink:'#ff0000'},{traits:{bold:true,italic:false}},{box:[2,2,8,15]}])assert.equal(planAuthenticatedNativeRetainedTextOutline({...row,...change}),null);
 const d=await PDFDocument.create(),pg=d.addPage([200,40]);pg.node.set(N('Contents'),d.context.obj([d.context.register(d.context.flateStream('q Q'))]));pg.node.set(N('Resources'),d.context.obj({Font:{}}));const visiblePdf=await d.save({useObjectStreams:false}),visibleSha=await sha(visiblePdf),r=await appendAuthenticatedNativeRetainedTextOutlines({visiblePdf,visibleSha,pageNumber:1,rows:[row],wrapOriginal:true,current:()=>true});assert.ok(r);assert.equal(r.binding.paintAuthority,false);assert.ok(await proveNativeLogicalRoleCarrierPreservation({clean:visiblePdf,cleanSha:visibleSha,candidate:r.bytes,selectedPage:1,current:()=>true}));
});
test('preview device alignment moves whole origin/baseline at most half a device pixel; holds rather than crossing owner',async()=>{
 const {alignAuthenticatedRetainedPreviewRow}=await import('../src/pdf-native-chinese-carrier.mjs');
 const row={box:[2,2,40,30],localized:'或',placement:{x:4.286,y:10.86,size:11.75},ink:'#000000',traits:{bold:false,italic:false},retainedNativeLiteral:true};
 const result=alignAuthenticatedRetainedPreviewRow(row,[1,0,0,-1,0,40]);assert.ok(result);assert.deepEqual(result.placement,{x:4,y:11,size:11.75});assert.deepEqual(result.traits,row.traits);assert.deepEqual(result.box,row.box);assert.equal(result.localized,row.localized);
 const fractional=alignAuthenticatedRetainedPreviewRow(row,[1.8,0,0,-1.8,0,72]);assert.ok(fractional);assert.ok(Math.abs(fractional.placement.x-row.placement.x)*1.8<=.5&&Math.abs(fractional.placement.y-row.placement.y)*1.8<=.5);
 assert.equal(alignAuthenticatedRetainedPreviewRow(row,[0,1,-1,0,0,40]),null);assert.equal(alignAuthenticatedRetainedPreviewRow({...row,box:[4.1,2,40,30]},[1,0,0,-1,0,40]),null);
});
