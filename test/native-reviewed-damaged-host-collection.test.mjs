import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {denseOwnDataArray} from '../src/source-graphic-inventory.mjs';
import {reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes} from '../src/native-reviewed-fixed-bytes.mjs';
// This exercises the actual collection admission/ledger code at its private
// reader seam. It intentionally supplies no carrier, PDF, or paint authority.
test('complete registered multi-page host scope refuses caller subsets, reordered pages and replay before any renderer opens',async()=>{
 const raw=await readFile(new URL('../src/native-reviewed-damaged-host.mjs',import.meta.url),'utf8'),code=raw.replace(/^import .*?;$/gm,'').replace(/^export /gm,'');
 const doc={fileDigest:'a'.repeat(64),sections:[]},views=[],bodies=[],brands=new WeakMap();
 for(let p=1;p<=3;p++){
  const unit={orig:'source'+p,text:'source'+p,tr:null,boxes:[{x:1,y:2,w:3,h:4,noOverlay:false,text:'source'+p}]},body={label:'p'+p,lines:[unit.orig],result:[unit.orig],unresolved:[true]},view={groups:[],splitGroups:[{sourceSHA:'logical'+p,targetSHA:'target'+p,members:[{page:p,ordinal:1,originalSourceSHA:'raw'+p,logicalSourceSHA:'logical'+p}]}],result:['中文'+p]};
  doc.sections.push({label:body.label,p,units:[unit]});views.push({page:p,view});bodies.push(body);brands.set(view,{doc,body});
 }
 const reader=(v,d,b)=>brands.get(v)?.doc===d&&brands.get(v)?.body===b?v:null;
 const {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarriers,readReviewedDamagedHostBoundOmission}=new Function('readNativeMainBodyProjection','denseOwnDataArray','reviewedFixedBytes','copyReviewedFixedBytes','equalReviewedFixedBytes',code+'\nreturn {createReviewedDamagedHostCollection,readReviewedDamagedHostBoundCarriers,readReviewedDamagedHostBoundOmission};')(reader,denseOwnDataArray,reviewedFixedBytes,copyReviewedFixedBytes,equalReviewedFixedBytes);
 const c=createReviewedDamagedHostCollection();for(let i=0;i<3;i++)assert.ok(c.register(doc,bodies[i],views[i].view,async()=>null));
 let live=true,opens=0;const cover={selection:null,pages:views.slice(),current:()=>live};
 const token=c.captureMany(doc,null,cover,()=>true);assert.ok(token);assert.deepEqual(token.pages.map(p=>p.page),[1,2,3]);
 assert.equal(c.captureMany(doc,null,{...cover,pages:views.slice(0,2)},()=>true),null);
 assert.equal(c.captureMany(doc,null,{...cover,pages:[views[1],views[0],views[2]]},()=>true),null);
 assert.equal(c.captureMany({...doc},null,cover,()=>true),null);
 const source=new Uint8Array(8),base={source,sourceSha:doc.fileDigest,open:()=>{opens++;}};
 assert.equal(await token.prepare({...base,ordinaryByPage:[{page:1,ordinals:[]},{page:2,ordinals:[]}]}),null);
 assert.equal(await token.prepare({...base,ordinaryByPage:[{page:1,ordinals:[]},{page:2,ordinals:[]},{page:3,ordinals:[]}]}),null);
 assert.equal(opens,0);assert.equal(readReviewedDamagedHostBoundCarriers({current:()=>true},doc,source),null);assert.equal(readReviewedDamagedHostBoundOmission({current:()=>true},doc,source,1),null);
 live=false;assert.equal(token.current(),false);live=true;assert.equal(token.current(),false);
});
test('whole app cover keeps every current registered damaged page and refuses unrelated independent group',async()=>{
 const source=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),a=source.indexOf('const reviewedDamagedBodyViews='),b=source.indexOf('function clearMainBodyProjection(',a);assert.ok(a>=0&&b>a);
 const paragraphs=new WeakMap(),splits=new WeakMap(),registrations=new WeakMap(),j={sections:[],doc:{sections:[]}};
 for(let p=1;p<=3;p++){const body={label:'p'+p};j.sections.push(body);j.doc.sections.push({label:body.label,p});splits.set(body,[{}]);}
 j.doc.nativeReviewedDamagedBodyViewCurrent=(body,view)=>registrations.get(body)===view&&view.current();
 j.doc.registerNativeReviewedDamagedBodyView=(body,view)=>(registrations.set(body,view),true);
 const main=()=>({groups:[],splitGroups:[{members:[{}]}],current:()=>true});
 const coverFor=new Function('mainBodyProjection','nativeParagraphReadings','nativeSplitClipReadings',source.slice(a,b)+'\nreturn prepareReviewedDamagedExportCover;')(main,paragraphs,splits);
 const cover=coverFor(j,null);assert.ok(cover?.current());assert.deepEqual(cover.pages.map(p=>p.page),[1,2,3]);assert.equal(cover.selection,null);assert.equal(coverFor(j,null),cover);assert.equal(cover.page,undefined);
 const single=coverFor(j,2);assert.equal(single.page,2);assert.equal(single.selection,2);assert.equal(single.view,cover.pages[1].view);assert.ok(cover.current());
 paragraphs.set(j.sections[2],[{}]);assert.equal(cover.current(),false);paragraphs.delete(j.sections[2]);assert.equal(cover.current(),false);assert.ok(single.current());
});
