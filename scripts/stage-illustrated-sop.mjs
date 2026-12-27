import {createHash} from 'node:crypto';
import {readFile,readdir,lstat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ORIGINAL_NAMES=Object.freeze(["01-input-desktop.png", "01-start-desktop.png", "02-preview-desktop.png", "03-region-desktop.png", "03-region-result-desktop.png", "04-export-desktop.png", "04-history-desktop.png", "01-input-mobile.png", "01-start-mobile.png", "02-preview-mobile.png", "03-region-mobile.png", "03-region-result-mobile.png", "04-export-mobile.png", "04-history-mobile.png"]);
const EXTRA_CAPTURE_NAMES=Object.freeze(["05-page-step-desktop.png", "05-auto-start-desktop.png", "06-memory-desktop.png", "06-public-desktop.png", "05-completion-desktop.png", "05-page-desktop.png", "06-reading-desktop.png", "06-workspace-desktop.png", "05-page-step-mobile.png", "05-auto-start-mobile.png", "06-memory-mobile.png", "06-public-mobile.png", "05-completion-mobile.png", "05-page-mobile.png", "06-reading-mobile.png", "06-workspace-mobile.png"]);
const NAMES=ORIGINAL_NAMES.filter(n=>!["02-preview-desktop.png", "02-preview-mobile.png", "06-workspace-desktop.png", "06-workspace-mobile.png"].includes(n));
const EXTRA_NAMES=EXTRA_CAPTURE_NAMES.filter(n=>!["02-preview-desktop.png", "02-preview-mobile.png", "06-workspace-desktop.png", "06-workspace-mobile.png"].includes(n));
const ALL_NAMES=Object.freeze([...NAMES,...EXTRA_NAMES]);
const expectedShell='be57debf5a0a2c41e965fad49fd8282dd1fed731fcaee5fb06fb5f9ac7688ea5';
const expectedCapture='ba19c9dd01085b9e20101f9a156c09f75d9f502ff303bc5e9bfb042d7c31a554';
export const guideFiles=Object.freeze(['sop/index.html','sop/style.css',...ALL_NAMES.map(n=>'sop/images/'+n)]);
const H=b=>createHash('sha256').update(b).digest('hex'),root=fileURLToPath(new URL('../',import.meta.url));
export function validateUnobscuredPresentation(r){
 const q=r?.presentation;if(q?.schema!=='translator-actual-unobscured-guide-v1'||q.commit!=='949b50c49af4207673165b1eef4190b4f2f95fc6'||q.htmlSHA!==expectedCapture||q.syntheticOnly!==true||q.physicalPhone!==false||q.outwardRequests!==0||q.errors!==0||q.visibilityDiagnosticSHA!=='5d88784fe7c7c4e3e52128f28a41100fcf2c665a34d4e97b2911fea0c495c037'||q.verifiedTranslation!==true||q.regionPreviewOnly!==true||q.downloadNotClaimed!==true||!/^[0-9a-f]{64}$/.test(q.artifactSHA??'')||!/^[0-9a-f]{64}$/.test(q.originalSHA??'')||q.captures?.length!==ALL_NAMES.length)throw Error('Actual unobscured guide receipt missing');
 const expected={'01-input':[['#drop',null]],'01-start':[['#go',null]],'03-region':[['#region-mode',null]],'03-region-result':[['#region-undo',null]],'04-export':[['#save',null]],'04-history':[['#history-enabled',null]],'05-auto-start':[['#auto-start',null]],'05-completion':[['#count',null]],'05-page':[['#pdf-compare-page',1],['#pdf-compare-range',2]],'05-page-step':[['#page-step',null]],'06-memory':[['#memory-enabled',null]],'06-public':[['#public-auto',null]],'06-reading':[['#reading',1],['#workspace-save',2],['#workspace-open',3]]};
 const rows=new Map();for(const a of q.captures){const k=a.name,role=expected[k.replace(/-(desktop|mobile)\.png$/,'')],dim=k.endsWith('-mobile.png')?[390,664]:[1280,840],inside=b=>b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.x>=0&&b.y>=0&&b.width>0&&b.height>0&&b.x+b.width<=dim[0]+.01&&b.y+b.height<=dim[1]+.01;
 if(!ALL_NAMES.includes(k)||!role||rows.has(k)||JSON.stringify(a.dimensions)!==JSON.stringify(dim)||a.viewport?.width!==dim[0]||a.viewport?.height!==dim[1]||a.geometry?.length!==role.length)throw Error('Actual unobscured guide control set mismatch');
 for(const [i,b] of a.geometry.entries()){const f=b.frame,c=b.control,d=b.badge,l=b.leader;if(b.id!==role[i][0]||b.n!==role[i][1]||b.actualHit!==true||b.protectedClear!==true||!inside(f)||!inside(c)||f.x>c.x||f.y>c.y||f.x+f.width<c.x+c.width||f.y+f.height<c.y+c.height)throw Error('Actual unobscured guide geometry mismatch: '+k);
 if(b.n===null){if(d!==null||l!==null)throw Error('Unexpected single control marker');}
 else {const left=d?.x+d?.width<=f.x-7,right=d?.x>=f.x+f.width+7;if(!inside(d)||!inside(l)||!((d.width===22&&d.height===22&&l.width===8)||(k==='06-reading-mobile.png'&&b.id==='#workspace-open'&&d.width===20&&d.height===20&&l.width===7))||l.height!==2||Math.abs(l.y-d.y-d.height/2)>.01||!left&&!right||Math.abs(l.x-(left?d.x+d.width:f.x+f.width))>.01||Math.abs(l.x+l.width-(left?f.x:d.x))>.01)throw Error('Actual unobscured guide marker geometry mismatch: '+k);}
 }
 rows.set(k,a);
 }if(rows.size!==ALL_NAMES.length)throw Error('Actual unobscured guide coverage missing');return rows;
}
export async function guideContents(source=join(root,'illustrated-sop')){
 const info=await lstat(source);if(info.isSymbolicLink()||!info.isDirectory())throw Error('Invalid guide source');
 async function walk(rel=''){const result=[];for(const n of await readdir(join(source,rel))){const p=rel+n,st=await lstat(join(source,p));if(st.isSymbolicLink())throw Error('Guide symlink denied');if(st.isDirectory())result.push(...await walk(p+'/'));else if(st.isFile())result.push(p);else throw Error('Guide file denied');}return result;}
 const expected=['index.html','style.css','capture.json',...ALL_NAMES.map(n=>'images/'+n)].sort();
 if(JSON.stringify((await walk()).sort())!==JSON.stringify(expected))throw Error('Exact guide assets missing');
 const r=JSON.parse(await readFile(join(source,'capture.json'),'utf8'));
 if(r.schema!=='translator-illustrated-synthetic-v1'||r.syntheticOnly!==true||r.physicalPhone!==false||r.outwardRequests!==0||r.errors!==0||r.verifiedTranslation!==true||r.regionPreviewOnly!==true||r.downloadNotClaimed!==true||r.htmlSHA!==expectedCapture||r.sourceShellSHA!==expectedShell||r.deployedCommit!=='58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1')throw Error('Guide capture identity mismatch');
 const rows=new Map(r.captures.map(q=>[q.name,q]));if(rows.size!==ORIGINAL_NAMES.length||r.captures.length!==ORIGINAL_NAMES.length)throw Error('Guide image receipt count mismatch');
 const w=r.completeWorkflow;if(w?.schema!=='translator-complete-workflow-v1'||w.captureArtifactSHA!=='589bbce6ed91578d4673f5ade5a5e43efafbf6608efa3529b713b334fb661f3e'||w.setupArtifactSHA!=='5659e97ed5636443d718362ca55344c9fc6fc65ec4d9bc4bb968fff0d7f57a3f')throw Error('Complete workflow receipts missing');
 const a=w.workflow,b=w.setup;for(const q of [a,b])if(q?.htmlSHA!==expectedCapture||q.syntheticOnly!==true||q.physicalPhone!==false||q.outwardRequests!==0||q.errors!==0||q.downloadNotClaimed!==true)throw Error('Complete workflow identity mismatch');if(a.verifiedTranslation!==true||a.regionPreviewOnly!==true||b.verifiedTranslation!==false||b.schema!=='translator-setup-actual-controls-v1'||a.captures.length!==16||b.captures.length!==8)throw Error('Complete workflow stage mismatch');
 const checked=new Map(a.captures.map(q=>[q.name,q]));for(const q of b.captures){if(!checked.has(q.name)||q.control.width<=25||q.control.width>=350)throw Error('Exact named setup controls required');checked.set(q.name,q);}if(checked.size!==EXTRA_CAPTURE_NAMES.length||w.captures.length!==EXTRA_CAPTURE_NAMES.length)throw Error('Extra guide receipt count mismatch');for(const q of w.captures){if(!EXTRA_CAPTURE_NAMES.includes(q.name)||JSON.stringify(checked.get(q.name))!==JSON.stringify(q)||rows.has(q.name))throw Error('Extra guide receipt mismatch');rows.set(q.name,q);}
 const revised=validateUnobscuredPresentation(r);
 const files=new Map();for(const name of guideFiles){const b=await readFile(join(source,name.slice(4)));if(name.endsWith('.png')){const key=name.split('/').at(-1),q=revised.get(key),prior=rows.get(key),dim=name.endsWith('-mobile.png')?[390,664]:[1280,840];if(!prior||!q||q.bytes!==b.length||q.sha256!==H(b)||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==dim[0]||b.readUInt32BE(20)!==dim[1]||JSON.stringify(q.dimensions)!==JSON.stringify(dim))throw Error('Guide screenshot mismatch: '+name);}files.set(name,b);}
 const html=files.get('sop/index.html').toString();if(!html.includes('data-guide-state="verified-synthetic-screenshots"')||JSON.stringify([...html.matchAll(/<img[^>]+src="images\/([^"]+)"/g)].map(m=>m[1]).sort())!==JSON.stringify([...ALL_NAMES].sort()))throw Error('Guide HTML image refs mismatch');
 if((html.match(/class="operation-context/g)||[]).length!==26||(html.match(/<figcaption>手機操作：/g)||[]).length!==13||html.includes('iPhone 操作')||/<a[^>]+href="images\//u.test(html)||html.includes('class="focus ')||(html.match(/data-mark=/g)||[]).length!==0||(html.match(/class="context-zoom" type="checkbox"/g)||[]).length!==13)throw Error('Complete inline operation context and mobile heading required');
 const journey=html.indexOf('data-guide-section="workflow"'),detail=html.indexOf('data-guide-section="appendix"');if(!(journey>=0&&journey<html.indexOf('id="01-input"')&&['01-input','03-start','04-preview','05-region','06-check','07-export','02-setup','08-memory','09-public','10-workspace','11-history'].map(id=>html.indexOf('id="'+id+'"')).every((x,i,a)=>x>=0&&(i===0||x>a[i-1]))&&html.indexOf('id="07-export"')<detail&&detail<html.indexOf('id="02-setup"')))throw Error('Complete workflow must precede control details');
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
