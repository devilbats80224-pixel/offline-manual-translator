import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
const edition='c044b568e506cb860df010c9dc283fcc44587e9f0a73510e56ed851748ec69fe';
test('Lam 9600 exact public edition reuses a sourced 360-grit tip name and not lookalike IDs',()=>{
 const heading={units:[{text:'LAM 9600 METAL ETCH'}]};
 const pages=[heading,...Array.from({length:5},()=>({units:[]}))];
 const terms=reviewedCorpusTerms(pages,edition);
 assert.equal(terms.get('ht174936d-1'),'360 Grit 鑽石研磨頭（ScrubTIP®）');
 for(const k of ['ht174936d','ht174936d-10','ht174980d-1','ht174836d-1'])assert.equal(terms.has(k),false,k);
 const oxide=[{units:[{text:'LAM 9600 OXIDE ETCH'}]},...pages.slice(1)];
 assert.equal(reviewedCorpusTerms(oxide,edition).has('ht174936d-1'),false);
 const ptx=[{units:[{text:'LAM 9600 PTX'}]},...pages.slice(1)];
 assert.equal(reviewedCorpusTerms(ptx,edition).has('ht174936d-1'),false);
 assert.equal(reviewedCorpusTerms(pages,'3b4c5d049ec50a503afe9a433796409d278b45cea4843f46334073a5c8fe1db4').has('ht174936d-1'),false);
 assert.equal(reviewedCorpusTerms(pages.slice(0,5),edition).has('ht174936d-1'),false);
});
