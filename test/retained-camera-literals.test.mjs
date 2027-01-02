import test from 'node:test';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import proof from '../src/public-retained-searchable-fo07-six-source-proof.json' with {type:'json'};
import {readExactRetainedCameraLiterals} from '../src/retained-camera-literals.mjs';
const p=packs.find(x=>x.rawSHA===proof.edition);
const fixture=page=>({q:structuredClone(proof.pages.find(q=>q.page===page)),oldImage:structuredClone(p.images[page-1])});
test('six real Fo07 original-photo inventories preserve every camera literal, no fabricated target or search authority',()=>{
 for(const [page,n]of [[4,3],[10,2],[11,0],[12,3],[16,3],[17,4]]){const a=fixture(page),r=readExactRetainedCameraLiterals(a);assert.ok(r);assert.equal(r.length,n);assert.ok(r.every(v=>v.visibleTarget===false&&v.searchAuthority===false));}
});
test('reject changed photo/stamp, foreign asset, source/target changes, incomplete camera inventory, or nonnumeric source text',()=>{
 for(const mutate of [a=>a.q.cameraLiteralOriginal[0].xref=999,a=>a.q.cameraLiteralOriginal[0].sourceStampPixelBox=[0,0,1,1],a=>a.q.cameraLiteralOriginal[0].afterStampRGBASHA='a'.repeat(64),a=>a.q.photos[0].changedPixels=1,a=>a.q.cameraLiteralOriginal[0].source='PRESSURE',a=>a.q.cameraLiteralOriginal[0].searchAuthority=true,a=>a.q.cameraLiteralOriginal.pop(),a=>a.oldImage.result[0]='translated',a=>a.q.sourcePhotoReview.pop()]){const a=fixture(4);mutate(a);assert.equal(readExactRetainedCameraLiterals(a),null);}
});

test('a genuine-looking source hash of an unrelated numerical fraction is still not a camera date/time',()=>{const a=fixture(4),r=a.q.cameraLiteralOriginal[0],v='1/2',h=createHash('sha256').update(v).digest('hex');r.source=v;r.sourceSHA=h;r.resultSHA=h;a.oldImage.lines[0]=v;a.oldImage.result[0]=v;assert.equal(readExactRetainedCameraLiterals(a),null);});

test('source-bound photographed month-label camera date is a literal, not a missed translation',()=>{
 const bind=(v)=>{const a=fixture(4),r=a.q.cameraLiteralOriginal[0],h=createHash('sha256').update(v).digest('hex');r.source=v;r.sourceSHA=h;r.resultSHA=h;a.oldImage.lines[0]=v;a.oldImage.result[0]=v;return a;};
 assert.ok(readExactRetainedCameraLiterals(bind('FEB 28 2007')));
 for(const v of ['FEG 28 2007','FER 28 2007','FEB 28 2007Ś','FEB 32 2007','FEB 00 2007','FEB 28 200'])assert.equal(readExactRetainedCameraLiterals(bind(v)),null);
});

test('a partly glare-obscured original numeric date keeps the visible year, partial month, day and time without inventing a digit',()=>{
 const a=fixture(4),r=a.q.cameraLiteralOriginal[0],bind=v=>{const h=createHash('sha256').update(v).digest('hex');r.source=v;r.sourceSHA=h;r.resultSHA=h;a.oldImage.lines[0]=v;a.oldImage.result[0]=v;return readExactRetainedCameraLiterals(a);};
 assert.ok(bind('2007/0…/28 16:33'));
 for(const v of ['2007/0X/28 16:33','2007/0…/28 RESET','1/0…/28 16:33'])assert.equal(bind(v),null);
});
