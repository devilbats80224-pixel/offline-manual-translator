import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {prepareVerifiedPublicExcerpt,verifiedPublicSource} from '../src/verified-public-query.mjs';

const exact='4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f';
const other='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042';
const sections=()=>Array.from({length:15},(_,i)=>({units:({
 0:['ASML Job Cheat Sheet','Job Definition'],
 2:['Wafer Layout','Cell Structure','Edge Exclusion limits the usable wafer area.'],
 3:['Alignment Definition','Optical and Global Alignment','Optical Prealignment'],
 11:['Strategy Selection','Reticle Alignment Method']
})[i]?.map(text=>({text}))??[]}));

test('the structurally matching public wafer-layout guide gets only the applicable lithography meanings',()=>{
 const s=sections(), result=reviewedCorpusTerms(s);
 assert.equal(result.get('edge exclusion'),'晶圓邊緣排除區');
 assert.equal(result.get('global alignment'),'全域對準');
 assert.equal(result.has('enhanced global alignment'),false);
 s[0].units[0].text='ASML Stepper Training';
 assert.equal(reviewedCorpusTerms(s).has('edge exclusion'),false);
 const spoof=sections(); spoof[11].units[0].text='General logistics and plans';
 assert.equal(reviewedCorpusTerms(spoof).has('global alignment'),false);
});

test('anonymous browser search is authorized for the tested Cornell edition, not a similar file or a fabricated passage',()=>{
 const s=sections();
 assert.match(verifiedPublicSource(exact)??'',/^https:\/\/www\.cnfusers\.cornell\.edu\//);
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:exact,sections:s,page:3,text:s[2].units[2].text})?.page,3);
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:other,sections:s,page:3,text:s[2].units[2].text}),null);
 assert.equal(prepareVerifiedPublicExcerpt({documentDigest:exact,sections:s,page:3,text:'Reticle Alignment Method'}),null);
});
