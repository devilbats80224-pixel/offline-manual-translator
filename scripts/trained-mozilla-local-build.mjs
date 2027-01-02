import {readFile,realpath} from 'node:fs/promises';import {join,resolve,dirname} from 'node:path';import {createHash} from 'node:crypto';
import {portableManifestBytes} from '../src/portable-private-model.mjs';
const H=b=>createHash('sha256').update(b).digest('hex');
// Private candidate assets are explicitly supplied by the existing local
// custody manifest. Never obtain trained weights or original corpus through
// a public URL, nor place this build in the public dist root.
export async function prepareTrainedMozillaLocalBuild(manifestPath){
 if(!manifestPath)throw Error('local trained-model manifest required');const manifest=JSON.parse(await readFile(manifestPath,'utf8'));if(manifest.schema!=='trained-mozilla-private-build-v1'||manifest.publicDistribution!==false||manifest.engineRevision!=='1de4a085d3a7afb625c51a60aabb5ad298e4059f')throw Error('trained model private custody');
 return prepareTrainedMozillaBuild(manifest,false);
}
export async function prepareTrainedMozillaPublicBuild(){
 const raw=JSON.parse(await readFile('src/trained-mozilla-public-release-assets.json','utf8'));
 if(raw.schema!=='trained-mozilla-public-release-v1'||raw.publicDistribution!==true||raw.engineRevision!=='1de4a085d3a7afb625c51a60aabb5ad298e4059f'||raw.sourceManualOriginalsIncluded!==false||raw.unapprovedDraftsIncluded!==false)throw Error('trained model public release manifest');
 const root=resolve('model-cache/trained-mozilla-public'),entry=r=>{if(!/^[a-z0-9.-]+$/u.test(r.file))throw Error('Invalid public model asset filename');return {...r,path:resolve(root,r.file)};};
 return prepareTrainedMozillaBuild({...raw,glue:entry(raw.glue),assets:Object.fromEntries(Object.entries(raw.assets).map(([n,r])=>[n,entry(r)]))},true);
}
async function prepareTrainedMozillaBuild(manifest,publicMode){
 const required=['mozilla-wasm','mozilla-model','mozilla-lex','mozilla-srcvocab','mozilla-trgvocab','mozilla-native-index'];if(Object.keys(manifest.assets).length!==required.length||required.some(x=>!manifest.assets[x]))throw Error('trained model asset manifest extent');const checked=async r=>{const f=await realpath(r.path),b=await readFile(f);if(b.length!==r.bytes||H(b)!==r.sha256)throw Error('trained private artifact identity mismatch');return{f,b};};
 const glue=await checked(manifest.glue);let js=glue.b.toString('utf8');const old='var global_object = this;';if(js.split(old).length!==2||!js.includes('function loadBergamot(Module)'))throw Error('trained glue official closure mismatch');js=js.replace(old,'var global_object = globalThis;');
 const entries={};let nativeIndex;for(const name of required){const a=await checked(manifest.assets[name]);entries[name]=a.f;if(name==='mozilla-native-index')nativeIndex=JSON.parse(a.b.toString('utf8'));}
 const authority=nativeIndex?.effectiveCanonicalAuthority,actualAssociation=await readFile(resolve('src/reviewed-accepted-page-associations.json')),actualPositive=await readFile(resolve('src/positive-approved-semantic-reference-index.json'));
 if(authority?.schema!=='current-effective-canonical-native-positive-v1'||authority.associationFileSHA!==H(actualAssociation)||authority.positiveIndexSHA!==H(actualPositive))throw Error('private trained native current canonical authority mismatch');
 if(publicMode&&(manifest.associationFileSHA!==authority.associationFileSHA||manifest.positiveIndexSHA!==authority.positiveIndexSHA))throw Error('trained public model exact approved authority mismatch');
 const pins={schema:manifest.schema,assets:Object.fromEntries(required.map(n=>[n,{bytes:manifest.assets[n].bytes,sha256:manifest.assets[n].sha256}]))};
 const plugin={name:'trained-mozilla-private-local-only',setup(api){api.onResolve({filter:/^\.\/engine-wasm-core\.mjs$/},()=>({path:resolve('src/engine-trained-mozilla-core.mjs')}));api.onResolve({filter:/^trained-mozilla-build-(?:glue|pins)$/},x=>({path:x.path,namespace:'trained-mozilla-private'}));api.onLoad({filter:/.*/,namespace:'trained-mozilla-private'},x=>({loader:'js',contents:x.path.endsWith('glue')?js+'\nexport {loadBergamot};':'export default '+JSON.stringify(pins)}));}};
 const portableDescriptor={engineRevision:manifest.engineRevision,associationFileSHA:authority.associationFileSHA,positiveIndexSHA:authority.positiveIndexSHA,assets:pins.assets};
 portableDescriptor.manifestSHA=H(portableManifestBytes(portableDescriptor));
 return {pins,entries,plugin,portableDescriptor,nativeIndex,manifest,notice:publicMode?'核對的半導體專業翻譯語料與關聯庫。Mozilla upstream model and runtime MPL-2.0, source revision 1de4a085d3a7afb625c51a60aabb5ad298e4059f; corresponding source and notices: https://github.com/devilbats80224-pixel/offline-manual-translator/tree/main/docs/vendor/mozilla-native. Source-scoped domain choices, not universal translation claims.':'Private local trained Mozilla FP32 candidate. Mozilla translations source revision 1de4a085d3a7afb625c51a60aabb5ad298e4059f; model weights not for public distribution.'};
}
