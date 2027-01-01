import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

// Source-project the actual read-only package witness, not the unrelated
// font acquisition/paint-source graph. The browser still invokes the same
// production runtime loader and checks the exact production DOM and raw font
// hashes. No source/paint/Save authority is introduced by this probe.
export async function buildHostedNativeFontProbe(){
 const source=await readFile(new URL('../src/native-reviewed-serif-fonts.mjs',import.meta.url),'utf8');
 const exact=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+start.length);assert.ok(a>=0&&b>a&&source.indexOf(start,a+1)<0,'exact production font witness boundary');return source.slice(a,b);};
 const imports=source.split('\n').filter(line=>line.startsWith('import ')&&['native-reviewed-serif-fonts.json','reviewed-complete-native-source-groups.json','native-reviewed-serif-scope.mjs','bounded-source-sha.mjs'].some(name=>line.includes("'./"+name+"'"))).map(line=>line.replace("'./","'./src/"));
 assert.equal(imports.length,4);
 const constants=exact('const roles=','export function reviewedNativeSerifRoute(');
 const implementation=exact('function projectNodes(','const reserved=new WeakSet();').replace('export async function inspectNativeReviewedSerifAssets(','async function inspectNativeReviewedSerifAssets(');
 assert.ok(implementation.includes('await sha(bytes)!==pin.sha')&&implementation.includes('nodesCurrent(doc,assets)')&&implementation.includes('sourceOnly:true,paintAuthority:false'));
 const contents=["import {ensureHostedNativeAsset} from './src/hosted-shared-runtime.mjs';",...imports,constants,implementation,'globalThis.nativeLazyTestProbe={ensureHostedNativeAsset,inspectNativeReviewedSerifAssets};'].join('\n');
 const result=await build({stdin:{contents,resolveDir:fileURLToPath(new URL('../',import.meta.url))},bundle:true,write:false,platform:'browser',format:'iife',metafile:true});
 // Closed dependency ownership, not a hard byte threshold: no PDF/model,
 // acquisition, layout or source catalogue may enter this read-only probe.
 // The production runtime now also verifies the exact public legacy-office
 // WASM pin. The closed probe may include only that small immutable JSON
 // descriptor, not the converter, WASM/model bytes or a parser.
 const expected=new Set(['src/hosted-shared-runtime.mjs','src/legacy-office-pins.json','src/native-reviewed-serif-fonts.json','src/reviewed-complete-native-source-groups.json','src/native-reviewed-serif-scope.mjs','src/bounded-source-sha.mjs','<stdin>']);
 const inputs=Object.keys(result.metafile.inputs),fflate=inputs.filter(x=>/\/fflate\/esm\/browser\.js$/u.test(x));
 assert.equal(fflate.length,1);assert.deepEqual(new Set(inputs.filter(x=>!fflate.includes(x))),expected);
 assert.equal(result.outputFiles.length,1);return result.outputFiles[0].text;
}
