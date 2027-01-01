import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {build} from 'esbuild';
const root=new URL('../',import.meta.url),source=await readFile(new URL('build.mjs',root),'utf8');
test('actual semantic recipe bundle stays closed while ordinary visual continuation is separately fingerprinted',async()=>{
 const begin=source.indexOf('const domainRecipeSources=new Map();'),end=source.indexOf('for(const name of [...domainRecipeSources.keys()]',begin);
 assert.ok(begin>=0&&end>begin);
 const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
 const run=new AsyncFunction('build','readFile',source.slice(begin,end)+'return [...domainRecipeSources.keys()].sort();');
 const modules=await run(build,(p,encoding)=>readFile(new URL(p,root),encoding));
 assert.ok(modules.includes('publisher-equipment-ui-relations'));
 assert.ok(!modules.includes('ordinary-reviewed-operational-continuation'));
 assert.match(source,/'ordinary-visual-completion','ordinary-reviewed-operational-continuation'/u);
 const ordinary=await readFile(new URL('src/ordinary-visual-completion.mjs',root),'utf8');
 assert.match(ordinary,/import \{sourceBoundReviewedOperationalContinuation\} from '\.\/ordinary-reviewed-operational-continuation\.mjs'/u);
});
