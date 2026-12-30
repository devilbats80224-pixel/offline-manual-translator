import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {guideContents} from '../scripts/stage-illustrated-sop.mjs';import {assertStaticSop} from '../scripts/static-sop-policy.mjs';import {inspectSopOnlyPackage} from './sop-only-package.mjs';
const official='https://devilbats80224-pixel.github.io/offline-manual-translator/',H=b=>createHash('sha256').update(b).digest('hex');
const actual=await guideContents(undefined,{includeCurrent:true}),files=new Map([...actual].map(([n,b])=>[n.slice(4),b])),manifest=Object.fromEntries([...actual].map(([n,b])=>[n,H(b)]));
const inspect=(f=files,m=manifest)=>inspectSopOnlyPackage(f,'translator',official,m);
test('actual current guide requires independently verified history and exact image union, not original single-page count',()=>{
 assert.throws(()=>assertStaticSop(files.get('index.html').toString(),files.get('style.css').toString(),official),/unapproved link/); // Old SOP-only check rejected real required history.
 const r=inspect();assert.deepEqual(r.pages,['index.html','history.html']);assert.ok(r.refs.get('index.html').length>0);assert.ok(r.refs.get('history.html').length>0);assert.equal(new Set([...r.refs.values()].flat()).size,r.names.filter(n=>n.startsWith('images/')).length);
});
test('unexpected links or assets and changed actual screenshot bytes cannot pass new package acceptance',()=>{
 for(const name of ['unexpected.html','images/unexpected.png']){const f=new Map(files);f.set(name,Buffer.from('untrusted'));const m={...manifest,['sop/'+name]:H(f.get(name))};assert.throws(()=>inspect(f,m));}
 for(const link of ['https://example.com/','missing.html']){const f=new Map(files);f.set('index.html',Buffer.from(f.get('index.html').toString().replace('href="history.html"','href="'+link+'"')));assert.throws(()=>inspect(f,{...manifest,'sop/index.html':H(f.get('index.html'))}),/unapproved link/);}
 const image=[...files.keys()].find(n=>n.startsWith('images/')),f=new Map(files);f.set(image,Buffer.from('changed'));assert.throws(()=>inspect(f),/manifest bytes/);
 const g=new Map(files);g.delete('history.html');assert.throws(()=>inspect(g));
});
