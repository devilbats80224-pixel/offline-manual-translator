import {createHash} from 'node:crypto';
import {readFile,readdir,lstat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const NAMES=Object.freeze(["01-input-desktop.png", "01-start-desktop.png", "02-preview-desktop.png", "03-region-desktop.png", "03-region-result-desktop.png", "04-export-desktop.png", "04-history-desktop.png", "01-input-mobile.png", "01-start-mobile.png", "02-preview-mobile.png", "03-region-mobile.png", "03-region-result-mobile.png", "04-export-mobile.png", "04-history-mobile.png"]);
const expectedShell='be57debf5a0a2c41e965fad49fd8282dd1fed731fcaee5fb06fb5f9ac7688ea5';
const expectedCapture='ba19c9dd01085b9e20101f9a156c09f75d9f502ff303bc5e9bfb042d7c31a554';
export const guideFiles=Object.freeze(['sop/index.html','sop/style.css',...NAMES.map(n=>'sop/images/'+n)]);
const H=b=>createHash('sha256').update(b).digest('hex'),root=fileURLToPath(new URL('../',import.meta.url));
export async function guideContents(source=join(root,'illustrated-sop')){
 const info=await lstat(source);if(info.isSymbolicLink()||!info.isDirectory())throw Error('Invalid guide source');
 async function walk(rel=''){const result=[];for(const n of await readdir(join(source,rel))){const p=rel+n,st=await lstat(join(source,p));if(st.isSymbolicLink())throw Error('Guide symlink denied');if(st.isDirectory())result.push(...await walk(p+'/'));else if(st.isFile())result.push(p);else throw Error('Guide file denied');}return result;}
 const expected=['index.html','style.css','capture.json',...NAMES.map(n=>'images/'+n)].sort();
 if(JSON.stringify((await walk()).sort())!==JSON.stringify(expected))throw Error('Exact guide assets missing');
 const r=JSON.parse(await readFile(join(source,'capture.json'),'utf8'));
 if(r.schema!=='translator-illustrated-synthetic-v1'||r.syntheticOnly!==true||r.physicalPhone!==false||r.outwardRequests!==0||r.errors!==0||r.verifiedTranslation!==true||r.regionPreviewOnly!==true||r.downloadNotClaimed!==true||r.htmlSHA!==expectedCapture||r.sourceShellSHA!==expectedShell||r.deployedCommit!=='58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1')throw Error('Guide capture identity mismatch');
 const rows=new Map(r.captures.map(q=>[q.name,q]));if(rows.size!==NAMES.length||r.captures.length!==NAMES.length)throw Error('Guide image receipt count mismatch');
 const files=new Map();for(const name of guideFiles){const b=await readFile(join(source,name.slice(4)));if(name.endsWith('.png')){const q=rows.get(name.split('/').at(-1)),dim=name.endsWith('-mobile.png')?[390,664]:[1280,840];if(!q||q.bytes!==b.length||q.sha256!==H(b)||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==dim[0]||b.readUInt32BE(20)!==dim[1]||JSON.stringify(q.dimensions)!==JSON.stringify(dim))throw Error('Guide screenshot mismatch: '+name);}files.set(name,b);}
 const html=files.get('sop/index.html').toString();if(!html.includes('data-guide-state="verified-synthetic-screenshots"')||JSON.stringify([...html.matchAll(/<img[^>]+src="images\/([^"]+)"/g)].map(m=>m[1]).sort())!==JSON.stringify([...NAMES].sort()))throw Error('Guide HTML image refs mismatch');
 if((html.match(/class="focus"/g)||[]).length!==7||(html.match(/<figcaption>手機操作：/g)||[]).length!==7||html.includes('iPhone 操作'))throw Error('Readable desktop crop and mobile heading required');
 return files;
}
export async function stageIllustratedGuide(output,{source=join(root,'illustrated-sop'),shell=join(root,'src/shell.html')}={}){
 const files=await guideContents(source);
 if(H(await readFile(shell))!==expectedShell)throw Error('Guide UI source changed; capture updated guide before deployment');
 const target=join(output,'sop');await mkdir(target);await mkdir(join(target,'images'));
 for(const [name,b] of files){await writeFile(join(output,name),b,{flag:'wx'});if(!(await readFile(join(output,name))).equals(b))throw Error('Guide package readback mismatch');}
 const old=JSON.parse(await readFile(join(output,'build.json'),'utf8'));if(old.illustrated_sop)throw Error('Guide manifest already exists');
 const next={...old,illustrated_sop:Object.fromEntries([...files].map(([name,data])=>[name,H(data)]))};
 await writeFile(join(output,'build.json'),JSON.stringify(next)+'\n');
 return next.illustrated_sop;
}
export async function verifyIllustratedGuideReadback(output,base,{fetcher=fetch}={}){
 const expected=JSON.parse(await readFile(join(output,'build.json'),'utf8'));
 const get=async name=>{const r=await fetcher(base.replace(/\/$/,'')+'/'+name+'?v='+expected.commit,{redirect:'error'});if(!r.ok)throw Error('Guide HTTP '+r.status+' '+name);return Buffer.from(await r.arrayBuffer());};
 const live=JSON.parse((await get('build.json')).toString()),m=expected.illustrated_sop;
 if(live.commit!==expected.commit||!m||JSON.stringify(live.illustrated_sop)!==JSON.stringify(m)||JSON.stringify(Object.keys(m).sort())!==JSON.stringify([...guideFiles].sort()))throw Error('Guide live release manifest mismatch');
 for(const name of guideFiles){const local=await readFile(join(output,name)),shown=await get(name);if(H(local)!==m[name]||!shown.equals(local))throw Error('Guide deployed bytes mismatch: '+name);}
 return guideFiles.length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if(process.argv[2]==='--readback')console.log('Verified illustrated assets',await verifyIllustratedGuideReadback(resolve(process.argv[3]),process.argv[4]));
 else console.log('Staged illustrated assets',Object.keys(await stageIllustratedGuide(resolve(process.argv[2]))).length);
}
