import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {assertStaticSop} from '../scripts/static-sop-policy.mjs';
const png=/^images\/[a-z0-9]+(?:-[a-z0-9]+)*\.png$/u;
const state=/data-guide-state="(?:current-minimal-public-preview|current-controls-historical-preview)"/u;
const H=b=>createHash('sha256').update(b).digest('hex');
// Verify the exact staged package, not a hand-curated list of screenshots.
// The current translator index legitimately has an independently verified
// historical guide; neither this nor the older single-index package admits
// another local HTML, external destination, script or unlisted asset.
export function inspectSopOnlyPackage(files,project,official,manifest){
 const names=[...files.keys()].sort(),history=files.has('history.html'),pages=history?['index.html','history.html']:['index.html'];
 assert.ok(files.has('index.html')&&files.has('style.css')&&names.every(n=>pages.includes(n)||n==='style.css'||png.test(n)),'unexpected guide files');
 assert.ok(!history||project==='translator'&&state.test(files.get('index.html').toString('utf8')),'unexpected historical guide');
 if(project==='translator'){
  assert.deepEqual(Object.keys(manifest??{}).sort(),names.map(n=>'sop/'+n).sort(),'exact staged guide manifest names');
  for(const n of names)assert.equal(H(files.get(n)),manifest['sop/'+n],'staged guide manifest bytes '+n);
 }
 const images=new Set(names.filter(n=>png.test(n))),used=new Set(),refs=new Map();
 for(const n of pages){const html=files.get(n).toString('utf8');assertStaticSop(html,files.get('style.css').toString('utf8'),official,{historicalGuide:history&&n==='index.html'});
  const list=[...html.matchAll(/<img[^>]+src="(images\/[^"]+)"/gu)].map(m=>m[1]);assert.ok(list.length>0&&list.every(x=>images.has(x)),n+' exact referenced images');
  for(const x of list)used.add(x);refs.set(n,list);
  if(history&&n==='index.html')assert.ok(html.includes('href="history.html"'),'current guide must link its historical proof');
 }
 assert.deepEqual([...used].sort(),[...images].sort(),'guide package must account for every actual image');
 return {names,pages,refs,history};
}
