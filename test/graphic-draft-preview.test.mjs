import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareGraphicDraftPreview,bindGraphicDraftPreview,readGraphicDraftPreview,graphicDraftExteriorScopes,exactGraphicDraftDelta} from '../src/graphic-draft-preview.mjs';
import {imagePlacementDisposition} from '../src/image-review.mjs';
const label=(text='Clean roller 5 mm')=>({kind:'label',confidence:95,text,rect:{x:10,y:10,w:40,h:15},box:[10,10,50,25],figure:[0,0,100,100]});
const target=(text='清潔滾輪 5 mm')=>({text,review:false,caution:false});
test('new exact current screen-clear graphic reading becomes private preview-only candidate, not trusted approval',()=>{
 const entry=label(),draft=target(),labels=[entry],source=entry.text;
 assert.equal(imagePlacementDisposition(entry,draft,null,0),'unverified');
 const token=prepareGraphicDraftPreview({entry,draft,labels,ordinal:0,maintenance:true,current:()=>true});assert.ok(token);
 const notes={lines:[source],result:[draft.text],unresolved:[false],labelBoxes:[]};
 assert.equal(bindGraphicDraftPreview(notes,[token]),true);assert.equal(readGraphicDraftPreview(notes).rows.length,1);assert.deepEqual(notes.labelBoxes,[]);assert.equal(readGraphicDraftPreview(JSON.parse(JSON.stringify(notes))),null);
 notes.result[0]='錯誤';assert.equal(readGraphicDraftPreview(notes),null);notes.result[0]=draft.text;assert.equal(readGraphicDraftPreview(notes),null);
});
test('unknown ownership, source/target/literal/geometry conflict and observed restore hold',()=>{
 const entry=label(),draft=target(),labels=[entry],args={entry,draft,labels,ordinal:0,maintenance:true,current:()=>true};
 assert.equal(prepareGraphicDraftPreview({...args,draft:target('清潔滾輪 6 mm')}),null);
 assert.equal(prepareGraphicDraftPreview({...args,draft:{...draft,review:true}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,entry:{...entry,confidence:81}}),null);
 assert.equal(prepareGraphicDraftPreview({...args,labels:[entry,label('other')]}),null);
 let live=true;const token=prepareGraphicDraftPreview({...args,current:()=>live});assert.ok(token);live=false;
 const notes={lines:[entry.text],result:[draft.text],unresolved:[false],labelBoxes:[]};assert.equal(bindGraphicDraftPreview(notes,[token]),false);live=true;assert.equal(bindGraphicDraftPreview(notes,[token]),false);
});

test('exact actual full RGBA delta only inside owned rect, exterior unchanged',()=>{
 const before=new Uint8ClampedArray(5*5*4),after=before.slice(),region=[1,1,4,4];
 after[(2*5+2)*4]=17;assert.equal(exactGraphicDraftDelta(before,after,5,5,region),true);
 after[0]=1;assert.equal(exactGraphicDraftDelta(before,after,5,5,region),false);
 assert.equal(exactGraphicDraftDelta(before,before,5,5,region),false);
 assert.equal(graphicDraftExteriorScopes(5,5,[0,0,5,5]),null);
});
