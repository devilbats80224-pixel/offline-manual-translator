import test from 'node:test';
import assert from 'node:assert/strict';
import {bindRecoveredNativeDisplayShows as bind,captureRecoveredRecordedBBoxes} from '../src/native-recovered-display-binding.mjs';
import {reviewedSingletonSelectedRawSHAs as hashes} from '../src/pdf-native-scoped-omission.mjs';
const ops={dependency:13,showText:14,paintImageXObject:6,paintInlineImageXObject:7,paintImageMaskXObject:8,paintImageXObjectRepeat:9,paintInlineImageXObjectGroup:10,paintImageMaskXObjectGroup:11,paintImageMaskXObjectRepeat:12};
const glyph=s=>[[{unicode:s,width:500,fontChar:s,isSpace:false}]];
const source=()=>({fnArray:[13,15,14,6,14],argsArray:[[['font']],[1,0,0,1,2,3],glyph('A'),[['image']],glyph('B')]}),display=()=>({fnArray:[15,13,7,13,14,14],argsArray:[[1,0,0,1,2,3],[['font']],[['display-image']],[['other']],glyph('A'),glyph('B')]});
function fixture(){const a=source(),b=display(),groups=[[2],[4]],h=hashes(a,ops,groups),args={sourceList:a,displayList:b,ops,groups,hashes:h};return {a,b,args};}
test('exact selected multiple source rows bind completed display raw identities, not source ordinal image',()=>{
 const f=fixture(),r=bind(f.args);assert.ok(r);assert.equal(f.b.fnArray[2]===ops.showText,false);assert.deepEqual(r.groups,[[4],[5]]);assert.equal(r.count,6);assert.equal(r.paintAuthority,false);assert.equal(r.sameList(f.b),true);
 for(const mutate of [b=>b.argsArray[0][4]++,b=>b.argsArray[4][0][0].width++,b=>b.fnArray[3]=99,b=>b.argsArray[5][0][0].unicode='C']){const x=fixture();mutate(x.b);assert.equal(bind(x.args),null);}
 const f2=fixture(),r2=bind(f2.args);assert.ok(r2);assert.equal(r2.sameList(display()),false);assert.equal(r2.current(),false);
 const f3=fixture(),r3=bind(f3.args);assert.ok(r3);f3.a.argsArray[1][4]++;assert.equal(r3.current(),false);f3.a.argsArray[1][4]--;assert.equal(r3.current(),false);
 const f4=fixture(),r4=bind(f4.args);assert.ok(r4);const old=f4.b.argsArray[5];f4.b.argsArray[5]=glyph('C');assert.equal(r4.current(),false);f4.b.argsArray[5]=old;assert.equal(r4.current(),false);
});

test('actual recorded buffer custody is sticky across equal-reference mutation and replacement',()=>{
 const buffer=new ArrayBuffer(12),record={length:3,buffer},page={recordedBBoxes:record};
 const proof=captureRecoveredRecordedBBoxes(page,record,3);assert.ok(proof);assert.equal(proof.current(),true);
 const bytes=new Uint8Array(buffer);bytes[5]=1;assert.equal(proof.current(),false);bytes[5]=0;assert.equal(proof.current(),false);
 const next=captureRecoveredRecordedBBoxes(page,record,3);assert.ok(next);page.recordedBBoxes={...record};assert.equal(next.current(),false);page.recordedBBoxes=record;assert.equal(next.current(),false);
});
