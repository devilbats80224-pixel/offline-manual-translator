// Stage only byte-identical live runtime assets for a future genuine docs-only Pages release.
// Invoker must hold the normal main-only production concurrency group, verified scope, and guide gates.
import {createHash} from 'node:crypto';
import {mkdir,writeFile,stat} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';
import {Readable,Transform} from 'node:stream';
import {join} from 'node:path';
import {validateLiveManifest} from './sop-release-observe.mjs';
const ROOT='https://devilbats80224-pixel.github.io/offline-manual-translator/';
const ASSETS=Object.freeze({ 'index.html':'index_sha256','sop-pdf.html':'sop_pdf_sha256','sop-full.html':'sop_full_sha256','sop-contextual-session-v1.mjs':'sop_contextual_session_sha256'});
const keyset=['commit',...Object.values(ASSETS)];
const runtimeOnly=m=>Object.fromEntries(keyset.map(k=>[k,m[k]]));
async function get(fetcher,name){
 const url=ROOT+name,r=await fetcher(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(180000)});
 if(!r.ok||r.redirected||r.url!==url||!r.body)throw Error('Official runtime read failed: '+name);
 return r;
}
async function current(fetcher){
 const r=await get(fetcher,'build.json');let size=0,buf=[];
 for await(const b of Readable.fromWeb(r.body)){size+=b.length;if(size>32768)throw Error('Runtime manifest unbounded');buf.push(b);}
 const m=JSON.parse(Buffer.concat(buf).toString());if(!validateLiveManifest('translator',m))throw Error('Invalid official runtime identity');return runtimeOnly(m);
}
export async function stagePinnedTranslatorRuntime({dest,expectedRuntime,fetcher=fetch}){
 // Snapshot exact data properties before any awaited fetch; a mutable caller cannot switch pins mid-stage.
 if(!expectedRuntime||typeof expectedRuntime!=='object'||Array.isArray(expectedRuntime)||Object.keys(expectedRuntime).length!==keyset.length)throw Error('Exact observed runtime required');
 const data=keyset.map(k=>Object.getOwnPropertyDescriptor(expectedRuntime,k));
 if(data.some(d=>!d||!Object.hasOwn(d,'value')||typeof d.value!=='string'))throw Error('Exact observed runtime required');
 const pin=Object.freeze(Object.fromEntries(keyset.map((k,i)=>[k,data[i].value])));
 if(!validateLiveManifest('translator',pin))throw Error('Exact observed runtime required');
 const matches=m=>JSON.stringify(pin)===JSON.stringify(runtimeOnly(m));
 if(!matches(await current(fetcher)))throw Error('Official runtime changed before stage');
 await mkdir(dest); // no overwrite/merge into an existing directory
 for(const [name,key] of Object.entries(ASSETS)){
  const r=await get(fetcher,name),h=createHash('sha256');let n=0;
  const meter=new Transform({transform(chunk,_enc,done){n+=chunk.length;if(n>250*1024*1024)return done(new Error('Official runtime asset exceeds bound'));h.update(chunk);done(null,chunk);}});
  const file=join(dest,name);await pipeline(Readable.fromWeb(r.body),meter,createWriteStream(file,{flags:'wx',mode:0o600}));
  if(n<1||(await stat(file)).size!==n||h.digest('hex')!==pin[key])throw Error('Official runtime SHA mismatch: '+name);
 }
 if(!matches(await current(fetcher)))throw Error('Official runtime changed during stage');
 await writeFile(join(dest,'build.json'),JSON.stringify(pin)+'\n',{flag:'wx',mode:0o600});
 // The existing stageIllustratedGuide appends only guide manifest; it cannot alter these runtime identities.
 return Object.freeze({runtime:pin,assetNames:Object.freeze(Object.keys(ASSETS)),publicationAuthorized:false});
}
