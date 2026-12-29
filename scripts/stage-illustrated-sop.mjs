import {currentGuideNames,minimalGuideNames,recycleGuideNames,guideNamesForManifest,guideHistoricalScenes,validateCurrentUtilityManifest,verifyGuideScreenshot} from './current-utility-guide-manifest.mjs';
import {launchHtml,stripLaunchHtml,launchHead} from './pages-launch-icons.mjs';
import {assertStaticSop} from './static-sop-policy.mjs';
import {retinaNames,validateRetinaGuideManifest,verifiedPriorCaptureRuntime} from './retina-guide-manifest.mjs';
import {createHash} from 'node:crypto';
import {readFile,readdir,lstat,mkdir,writeFile} from 'node:fs/promises';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const ORIGINAL_NAMES=Object.freeze(["01-input-desktop.png", "01-start-desktop.png", "02-preview-desktop.png", "03-region-desktop.png", "03-region-result-desktop.png", "04-export-desktop.png", "04-history-desktop.png", "01-input-mobile.png", "01-start-mobile.png", "02-preview-mobile.png", "03-region-mobile.png", "03-region-result-mobile.png", "04-export-mobile.png", "04-history-mobile.png"]);
const EXTRA_CAPTURE_NAMES=Object.freeze(["05-page-step-desktop.png", "05-auto-start-desktop.png", "06-memory-desktop.png", "06-public-desktop.png", "05-completion-desktop.png", "05-page-desktop.png", "06-reading-desktop.png", "06-workspace-desktop.png", "05-page-step-mobile.png", "05-auto-start-mobile.png", "06-memory-mobile.png", "06-public-mobile.png", "05-completion-mobile.png", "05-page-mobile.png", "06-reading-mobile.png", "06-workspace-mobile.png"]);
const NAMES=ORIGINAL_NAMES.filter(n=>!["02-preview-desktop.png", "02-preview-mobile.png", "06-workspace-desktop.png", "06-workspace-mobile.png"].includes(n));
const EXTRA_NAMES=EXTRA_CAPTURE_NAMES.filter(n=>!["02-preview-desktop.png", "02-preview-mobile.png", "06-workspace-desktop.png", "06-workspace-mobile.png"].includes(n));
const ALL_NAMES=Object.freeze([...NAMES,...EXTRA_NAMES]);
const PUBLIC_NAMES=Object.freeze(['01-input','01-start','03-region','03-region-result','04-export','04-history','05-completion','05-page','06-reading'].flatMap(s=>['desktop','mobile'].map(m=>s+'-'+m+'.png')));
const ADD_NAMES=Object.freeze(['01-chooser','03-region-drag'].flatMap(s=>['desktop','mobile'].map(m=>s+'-'+m+'.png')));
const CURRENT_NAMES=Object.freeze([...ALL_NAMES,...ADD_NAMES]);
const expectedShell='be57debf5a0a2c41e965fad49fd8282dd1fed731fcaee5fb06fb5f9ac7688ea5';
// Exact deployed compact PDF shell (PR240) plus its isolated core reference route.
const currentPdfShellPins=new Set([expectedShell,'a36122f75974184c59b871c7fc15c13bb7b0450642a421638ee8c1309974aafa','3064f4e651c0ceb4b2c5eebc049b4424aad5f4c1b7f41207e9f0ec9e09162b27','aae8f9d7c5420d098020b0b35a7fb2f2209bd061141bb126bbd3eff20f5804ac','bc13fc8fa43caa9899e588d9fad3f2e4a40809dafa5bcab0c878d658740e7ac2']);
const expectedCapture='ba19c9dd01085b9e20101f9a156c09f75d9f502ff303bc5e9bfb042d7c31a554';
export const guideFiles=Object.freeze(['sop/index.html','sop/style.css',...CURRENT_NAMES.map(n=>'sop/images/'+n)]);
export const retinaGuideFiles=Object.freeze(['sop/index.html','sop/style.css',...retinaNames.map(n=>'sop/images/'+n)]);
export const currentUtilityGuideFiles=Object.freeze([...retinaGuideFiles,'sop/history.html',...currentGuideNames.map(n=>'sop/images/'+n)]);
export const minimalUtilityGuideFiles=Object.freeze([...retinaGuideFiles,'sop/history.html',...minimalGuideNames.map(n=>'sop/images/'+n)]);
export const recycleUtilityGuideFiles=Object.freeze([...retinaGuideFiles,'sop/history.html',...recycleGuideNames.map(n=>'sop/images/'+n)]);
const H=b=>createHash('sha256').update(b).digest('hex'),root=fileURLToPath(new URL('../',import.meta.url));

// The illustrated guide covers the PDF workflow. Office-only additions are
// not a new PDF guide revision: these exact reviewed hidden controls and
// scoped CSS can be projected away, with EVERY original PDF byte retained.
// Any visible/current PDF UI change still requires an actual new guide.
export function pdfGuideShellCompatible(bytes){
 try{
  if(!Buffer.isBuffer(bytes))return false;
  if(currentPdfShellPins.has(H(bytes)))return true;
  const text=bytes.toString('utf8');if(!Buffer.from(text).equals(bytes))return false;
  const remove=(input,start,end,sha)=>{
   const a=input.indexOf(start),z=input.indexOf(end,a+start.length);
   if(a<0||a!==input.lastIndexOf(start)||z<a)return null;
   const at=z+end.length,value=input.slice(a,at);return H(Buffer.from(value))===sha?input.slice(0,a)+input.slice(at):null;
  };
  let projected=remove(text,'\n/* Local Office preview','\n\n','cff73108ec6598a49bab0283e2ad58b7bda2e31815f1e334a48bd0b3f11f2b84');
  if(projected===null)return false;
  projected=remove(projected,'<button id="office-compare-open" hidden disabled>','</button>','cb68f66a0b19520e00612f9b194268a0c4dfc71b8971e22c8fe9d8500903e593');if(projected===null)return false;
  projected=remove(projected,'<section id="office-compare" hidden ','</section>\n','fd46a85252794a5fdd734619c0f2f572784a4bbfafa9e7439f8e5f8c3e2eedd0');
  return projected!==null&&currentPdfShellPins.has(H(Buffer.from(projected)));
 }catch{return false;}
}
// Authenticate the current actual staged package separately from the historical
// guide capture. Only the authored static PDF shell is compared; a new engine
// or asset digest is not misrepresented as a newly captured screenshot.
export function currentPdfGuideRuntimeCompatible(runtime,bytes){
 try{
  if(!/^[a-f0-9]{40}$/u.test(runtime?.commit??'')||!Buffer.isBuffer(bytes)||H(bytes)!==runtime.index_sha256)return false;
  let html=bytes.toString('utf8');if(!Buffer.from(html).equals(bytes))return false;
  if(html.slice(0,2000).includes(launchHead)){const original=stripLaunchHtml(html);if(launchHtml(original)!==html)return false;html=original;}
  const marker='<template id="title-surprise-data">',end=html.indexOf(marker);if(end<0)return false;
  let prefix=html.slice(0,end+marker.length);
  for(const [name,placeholder] of [['paperflow-build','@@REPEAT_BUILD@@'],['paperflow-legacy-recipe','@@REPEAT_LEGACY@@']]){
   const pattern=new RegExp('<meta name="'+name+'" content="([a-f0-9]{64})">','gu'),matches=[...prefix.matchAll(pattern)];
   if(matches.length!==1)return false;prefix=prefix.replace(matches[0][0],'<meta name="'+name+'" content="'+placeholder+'">');
  }
  return pdfGuideShellCompatible(Buffer.from(prefix+'@@TITLE_SURPRISE@@</template>\n<script>@@APP@@</script>@@ASSETS@@</html>\n'));
 }catch{return false;}
}

export function validateUnobscuredPresentation(r){
 const q=r?.presentation;if(q?.schema!=='translator-actual-unobscured-guide-v1'||q.commit!=='949b50c49af4207673165b1eef4190b4f2f95fc6'||q.htmlSHA!==expectedCapture||q.syntheticOnly!==true||q.physicalPhone!==false||q.outwardRequests!==0||q.errors!==0||q.visibilityDiagnosticSHA!=='5d88784fe7c7c4e3e52128f28a41100fcf2c665a34d4e97b2911fea0c495c037'||q.verifiedTranslation!==true||q.regionPreviewOnly!==true||q.downloadNotClaimed!==true||!/^[0-9a-f]{64}$/.test(q.artifactSHA??'')||!/^[0-9a-f]{64}$/.test(q.originalSHA??'')||q.captures?.length!==ALL_NAMES.length)throw Error('Actual unobscured guide receipt missing');
 const expected={'01-input':[['#drop',null]],'01-start':[['#go',null]],'03-region':[['#region-mode',null]],'03-region-result':[['#region-undo',null]],'04-export':[['#save',null]],'04-history':[['#history-enabled',null]],'05-auto-start':[['#auto-start',null]],'05-completion':[['#count',null]],'05-page':[['#pdf-compare-page',1],['#pdf-compare-range',2]],'05-page-step':[['#page-step',null]],'06-memory':[['#memory-enabled',null]],'06-public':[['#public-auto',null]],'06-reading':[['#reading',1],['#workspace-save',2],['#workspace-open',3]]};
 return validateGuideRows(q.captures,ALL_NAMES,expected);
}
function validateGuideRows(captures,names,expected){
 const rows=new Map();for(const a of captures){const k=a.name,role=expected[k.replace(/-(desktop|mobile)\.png$/,'')],dim=k.endsWith('-mobile.png')?[390,664]:[1280,840],inside=b=>b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)&&b.x>=0&&b.y>=0&&b.width>0&&b.height>0&&b.x+b.width<=dim[0]+.01&&b.y+b.height<=dim[1]+.01;
 if(!names.includes(k)||!role||rows.has(k)||JSON.stringify(a.dimensions)!==JSON.stringify(dim)||a.viewport?.width!==dim[0]||a.viewport?.height!==dim[1]||a.geometry?.length!==role.length)throw Error('Actual unobscured guide control set mismatch');
 for(const [i,b] of a.geometry.entries()){const f=b.frame,c=b.control,d=b.badge,l=b.leader;if(b.id!==role[i][0]||b.n!==role[i][1]||b.actualHit!==true||b.protectedClear!==true||!inside(f)||!inside(c)||f.x>c.x||f.y>c.y||f.x+f.width<c.x+c.width||f.y+f.height<c.y+c.height)throw Error('Actual unobscured guide geometry mismatch: '+k);
 if(b.n===null){if(d!==null||l!==null)throw Error('Unexpected single control marker');}
 else {const left=d?.x+d?.width<=f.x-7,right=d?.x>=f.x+f.width+7;if(!inside(d)||!inside(l)||!((d.width===22&&d.height===22&&l.width===8)||(k==='06-reading-mobile.png'&&b.id==='#workspace-open'&&d.width===20&&d.height===20&&l.width===7))||l.height!==2||Math.abs(l.y-d.y-d.height/2)>.01||!left&&!right||Math.abs(l.x-(left?d.x+d.width:f.x+f.width))>.01||Math.abs(l.x+l.width-(left?f.x:d.x))>.01)throw Error('Actual unobscured guide marker geometry mismatch: '+k);}
 }
 rows.set(k,a);
 }if(rows.size!==names.length)throw Error('Actual unobscured guide coverage missing');return rows;
}
export function validateCurrentPublicManual(r){
 const p=r?.currentPublicManual, q=p?.capture, a=p?.addendum;
 if(p?.captureArtifactSHA!=='56d4c0e2757d3136e0ce7a645a954f148b4b607f28dfa8b7d9d42cc2854b99d8'||p?.addendumArtifactSHA!=='60857c3f5f01c97bf1e6342e1ab673a877c975882c38c1a783cee72e7c05ab0f'||q?.schema!=='translator-actual-approved-public-manual-guide-v1'||q.commit!=='e0a066199709efc5f710af17db5d84e65309f492'||a?.schema!=='translator-actual-approved-public-manual-guide-region-addendum-v1'||a.commit!=='b26563c7f17eb4f9bbfe9ce0a1a21a42f87be17c')throw Error('Actual public manual capture identity mismatch');
 for(const x of [q,a]){
  if(x.originalSHA!=='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61'||x.sourcePages!==8||x.sourceName!=='amat-dps-200mm-chamber.pdf'||x.publicPublisherSource!==true||x.deployedCommit!=='58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1'||x.htmlSHA!==expectedCapture||x.physicalPhone!==false||x.outwardRequests!==0||x.errors!==0||x.verifiedWholeTranslation!==false||x.regionPreviewOnly!==true||x.downloadNotClaimed!==true||x.visibilityDiagnosticSHA!=='5d88784fe7c7c4e3e52128f28a41100fcf2c665a34d4e97b2911fea0c495c037'||x.actual?.length!==2)throw Error('Actual public manual source or completion mismatch');
  for(const [i,y] of x.actual.entries())if(y.mode!==['desktop','mobile'][i]||y.wholeMode!==true||y.sourcePages!==8||y.body!=='正文 8 / 8'||y.image!=='圖片頁面 0 / 8'||y.reachedWhole!==true||y.firstBodyChinese!==true||y.renderPath!=='direct'||y.regionPreview!==true||y.downloadNotClaimed!==true||(x===q?y.sliderMoved!==true:y.actualNativeSelection!==true))throw Error('Actual public manual operation mismatch');
 }
 const roles={'01-input':[['#queue',null]],'01-start':[['#go',null]],'03-region':[['#region-mode',null]],'03-region-result':[['#region-undo',null]],'04-export':[['#save',null]],'04-history':[['#history-enabled',null]],'05-completion':[['#count',null]],'05-page':[['#pdf-compare-page',1],['#pdf-compare-range',2]],'06-reading':[['#reading',1],['#workspace-save',2],['#workspace-open',3]],'01-chooser':[['#drop',null]]};
 if(q.captures?.length!==18||a.captures?.length!==4||new Set(a.captures.map(c=>c.name)).size!==4)throw Error('Actual public manual screenshot set mismatch');
 const rows=validateGuideRows(q.captures,PUBLIC_NAMES,roles),chooser=ADD_NAMES.filter(n=>n.startsWith('01-chooser'));
 for(const [key,y] of validateGuideRows(a.captures.filter(c=>chooser.includes(c.name)),chooser,roles))rows.set(key,y);
 for(const y of a.captures.filter(c=>c.name.startsWith('03-region-drag'))){const dim=y.name.endsWith('-mobile.png')?[390,664]:[1280,840],g=y.actualNativeSelection;if(!ADD_NAMES.includes(y.name)||rows.has(y.name)||JSON.stringify(y.dimensions)!==JSON.stringify(dim)||JSON.stringify(g?.viewport)!==JSON.stringify(dim)||g?.actualMode!==true||g?.insideStage!==true||g?.cssBorder!=='rgb(0, 123, 103)'||![g.x,g.y,g.width,g.height].every(Number.isFinite)||g.x<0||g.y<0||g.width<=80||g.height<=35||g.x+g.width>dim[0]||g.y+g.height>dim[1])throw Error('Actual public manual native selection mismatch');rows.set(y.name,y);}
 if(rows.size!==22)throw Error('Actual public manual coverage mismatch');return rows;
}

export async function guideContents(source=join(root,'illustrated-sop'),{expectedRuntime=verifiedPriorCaptureRuntime,includeCurrent=false}={}){
 const info=await lstat(source);if(info.isSymbolicLink()||!info.isDirectory())throw Error('Invalid guide source');
 async function walk(rel=''){const result=[];for(const n of await readdir(join(source,rel))){const p=rel+n,st=await lstat(join(source,p));if(st.isSymbolicLink())throw Error('Guide symlink denied');if(st.isDirectory())result.push(...await walk(p+'/'));else if(st.isFile())result.push(p);else throw Error('Guide file denied');}return result;}
 const names=(await walk()).sort(),r=JSON.parse(await readFile(join(source,'capture.json'),'utf8'));
 if(r.schema==='translator-retina-guide-manifest-v2'){
  const expected=['index.html','style.css','capture.json',...retinaNames.map(n=>'images/'+n)].sort();
  const manifest=names.includes('current-ui-capture.json')?JSON.parse(await readFile(join(source,'current-ui-capture.json'),'utf8')):null;
  const currentNames=guideNamesForManifest(manifest);
  const currentExpected=[...expected,'current-ui.html','current-ui-capture.json',...currentNames.map(n=>'images/'+n)].sort();
  const hasCurrent=JSON.stringify(names)===JSON.stringify(currentExpected);
  if(!hasCurrent&&JSON.stringify(names)!==JSON.stringify(expected))throw Error('Exact retina guide assets missing');
  if(includeCurrent&&!hasCurrent)throw Error('Current utility guide assets missing');
  const rows=validateRetinaGuideManifest(r,{expectedShell,expectedRuntime}),files=new Map();
  for(const name of retinaGuideFiles){
   const b=await readFile(join(source,name.slice(4)));if(name.endsWith('.png')){
    const q=rows.get(name.split('/').at(-1));
    if(!q||q.bytes!==b.length||q.sha256!==H(b)||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==q.dimensions[0]||b.readUInt32BE(20)!==q.dimensions[1])throw Error('Retina guide screenshot mismatch: '+name);
   }files.set(name,b);
  }
  const html=files.get('sop/index.html').toString('utf8');
  if(hasCurrent&&H(files.get('sop/index.html'))!=='e3c9f5064e91c2a3623849d24ec85a1bdd6fc7e5d0fb47b307f630a2e76a1484')throw Error('Historical guide HTML changed');
  assertStaticSop(html,files.get('sop/style.css').toString('utf8'),'https://devilbats80224-pixel.github.io/offline-manual-translator/');
  if(!html.includes('data-guide-state="verified-actual-public-manual"')||JSON.stringify([...html.matchAll(/<img[^>]+src="images\/([^"]+)"/g)].map(m=>m[1]).sort())!==JSON.stringify([...retinaNames].sort()))throw Error('Retina guide HTML image refs mismatch');
  if((html.match(/class="operation-context/g)||[]).length!==retinaNames.length||(html.match(/<figcaption>手機操作：/g)||[]).length!==retinaNames.length/2||html.includes('iPhone 操作')||/<a[^>]+href="images\//u.test(html)||html.includes('class="focus ')||(html.match(/data-mark=/g)||[]).length!==0||(html.match(/class="context-zoom" type="checkbox"/g)||[]).length!==retinaNames.length/2+5)throw Error('Retina guide inline operation context required');
  const ordered=['01-input','03-start','04-preview','05-region','06-check','07-export','02-setup','08-memory','09-public','10-workspace','11-history'].map(id=>html.indexOf('id="'+id+'"'));
  if(ordered.some((x,i)=>x<0||(i>0&&x<=ordered[i-1]))||!(html.indexOf('data-guide-section="workflow"')>=0&&html.indexOf('data-guide-section="workflow"')<ordered[0]&&ordered[5]<html.indexOf('data-guide-section="appendix"')&&html.indexOf('data-guide-section="appendix"')<ordered[6]))throw Error('Complete retina workflow must precede control details');
  if(includeCurrent){
   const current=validateCurrentUtilityManifest(manifest),newHtml=await readFile(join(source,'current-ui.html'));
   const text=newHtml.toString('utf8');
   assertStaticSop(text,files.get('sop/style.css').toString('utf8'),'https://devilbats80224-pixel.github.io/offline-manual-translator/',{historicalGuide:true});
   const refs=[...text.matchAll(/<img[^>]+src="images\/([^"]+)"/g)].map(m=>m[1]).sort();
   const actualV2=['translator-current-utility-guide-manifest-v2','translator-current-utility-guide-manifest-v3','translator-current-utility-guide-manifest-v4'].includes(manifest.schema);
   const disposition=actualV2?text.includes('data-guide-state="current-minimal-public-preview"')&&text.includes('新版公開手冊預覽')&&text.includes('不代表全部譯文已核對')&&text.includes('歷史框選示範'):text.includes('data-guide-state="current-controls-historical-preview"')&&text.includes('沒有執行翻譯引擎')&&text.includes('歷史公開手冊');
   if(!disposition||!text.includes(manifest.capture.sourceCommit.slice(0,20)+'<br>'+manifest.capture.sourceCommit.slice(20))||!text.includes('href="history.html"')||JSON.stringify(refs)!==JSON.stringify([...currentNames,...guideHistoricalScenes].sort()))throw Error('Current guide disposition or screenshot reference mismatch');
   // Leave the exact historical source in Git and verify its original hash above.
   // The published historical view carries an explicit label so a direct URL cannot masquerade as current UI.
   const historical=html.replace('<header class="hero">','<header class="hero"><p class="warn">歷史畫面：保留既有公開手冊實際操作與來源版本；本頁不是現行介面。</p>').replace('以下說明現行工具的操作','以下保留當時工具的操作');
   if(historical===html||historical.includes('以下說明現行工具的操作'))throw Error('Historical guide label missing');
   assertStaticSop(historical,files.get('sop/style.css').toString('utf8'),'https://devilbats80224-pixel.github.io/offline-manual-translator/');
   files.set('sop/history.html',Buffer.from(historical));files.set('sop/index.html',newHtml);
   for(const name of currentNames)files.set('sop/images/'+name,verifyGuideScreenshot(name,await readFile(join(source,'images',name)),current.get(name)));
  }
  return files;
 }
 const expected=['index.html','style.css','capture.json',...CURRENT_NAMES.map(n=>'images/'+n)].sort();
 if(JSON.stringify(names)!==JSON.stringify(expected))throw Error('Exact guide assets missing');
 if(r.schema!=='translator-illustrated-synthetic-v1'||r.syntheticOnly!==true||r.physicalPhone!==false||r.outwardRequests!==0||r.errors!==0||r.verifiedTranslation!==true||r.regionPreviewOnly!==true||r.downloadNotClaimed!==true||r.htmlSHA!==expectedCapture||r.sourceShellSHA!==expectedShell||r.deployedCommit!=='58e5d4a32ffdad385015d7143e3fc9f6ec4f54c1')throw Error('Guide capture identity mismatch');
 const rows=new Map(r.captures.map(q=>[q.name,q]));if(rows.size!==ORIGINAL_NAMES.length||r.captures.length!==ORIGINAL_NAMES.length)throw Error('Guide image receipt count mismatch');
 const w=r.completeWorkflow;if(w?.schema!=='translator-complete-workflow-v1'||w.captureArtifactSHA!=='589bbce6ed91578d4673f5ade5a5e43efafbf6608efa3529b713b334fb661f3e'||w.setupArtifactSHA!=='5659e97ed5636443d718362ca55344c9fc6fc65ec4d9bc4bb968fff0d7f57a3f')throw Error('Complete workflow receipts missing');
 const a=w.workflow,b=w.setup;for(const q of [a,b])if(q?.htmlSHA!==expectedCapture||q.syntheticOnly!==true||q.physicalPhone!==false||q.outwardRequests!==0||q.errors!==0||q.downloadNotClaimed!==true)throw Error('Complete workflow identity mismatch');if(a.verifiedTranslation!==true||a.regionPreviewOnly!==true||b.verifiedTranslation!==false||b.schema!=='translator-setup-actual-controls-v1'||a.captures.length!==16||b.captures.length!==8)throw Error('Complete workflow stage mismatch');
 const checked=new Map(a.captures.map(q=>[q.name,q]));for(const q of b.captures){if(!checked.has(q.name)||q.control.width<=25||q.control.width>=350)throw Error('Exact named setup controls required');checked.set(q.name,q);}if(checked.size!==EXTRA_CAPTURE_NAMES.length||w.captures.length!==EXTRA_CAPTURE_NAMES.length)throw Error('Extra guide receipt count mismatch');for(const q of w.captures){if(!EXTRA_CAPTURE_NAMES.includes(q.name)||JSON.stringify(checked.get(q.name))!==JSON.stringify(q)||rows.has(q.name))throw Error('Extra guide receipt mismatch');rows.set(q.name,q);}
 const revised=validateUnobscuredPresentation(r),actual=validateCurrentPublicManual(r);
 const files=new Map();for(const name of guideFiles){const b=await readFile(join(source,name.slice(4)));if(name.endsWith('.png')){const key=name.split('/').at(-1),q=actual.get(key)??revised.get(key),prior=actual.get(key)??rows.get(key),dim=name.endsWith('-mobile.png')?[390,664]:[1280,840];if(!prior||!q||q.bytes!==b.length||q.sha256!==H(b)||b.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||b.readUInt32BE(16)!==dim[0]||b.readUInt32BE(20)!==dim[1]||JSON.stringify(q.dimensions)!==JSON.stringify(dim))throw Error('Guide screenshot mismatch: '+name);}files.set(name,b);}
 const html=files.get('sop/index.html').toString();assertStaticSop(html,files.get('sop/style.css').toString('utf8'),'https://devilbats80224-pixel.github.io/offline-manual-translator/');if(!html.includes('data-guide-state="verified-actual-public-manual"')||JSON.stringify([...html.matchAll(/<img[^>]+src="images\/([^"]+)"/g)].map(m=>m[1]).sort())!==JSON.stringify([...CURRENT_NAMES].sort()))throw Error('Guide HTML image refs mismatch');
 if((html.match(/class="operation-context/g)||[]).length!==30||(html.match(/<figcaption>手機操作：/g)||[]).length!==15||html.includes('iPhone 操作')||/<a[^>]+href="images\//u.test(html)||html.includes('class="focus ')||(html.match(/data-mark=/g)||[]).length!==0||(html.match(/class="context-zoom" type="checkbox"/g)||[]).length!==15)throw Error('Complete inline operation context and mobile heading required');
 const journey=html.indexOf('data-guide-section="workflow"'),detail=html.indexOf('data-guide-section="appendix"');if(!(journey>=0&&journey<html.indexOf('id="01-input"')&&html.indexOf('id="06-check"')<html.indexOf('id="07-export"')&&html.indexOf('id="07-export"')<detail&&detail<html.indexOf('id="08-memory"')))throw Error('Complete workflow must precede control details');
 return files;
}
// Resolve the same exact staged root for both package acceptance and production CD.
// A guide is a historical capture, not a prerequisite for a different product HTML hash.
// The current package retains its own exact build identity, separately from the guide runtime.
export async function guideRuntimeForOutput(output,source=join(root,'illustrated-sop')){
 return await guideCaptureRuntime(output,source,JSON.parse(await readFile(join(output,'build.json'),'utf8')));
}
async function guideCaptureRuntime(output,source,old){
 const runtime={commit:old.commit,index_sha256:old.index_sha256},receipt=JSON.parse(await readFile(join(source,'capture.json'),'utf8'));
 if(!/^[0-9a-f]{40}$/u.test(runtime.commit??'')||!/^[0-9a-f]{64}$/u.test(runtime.index_sha256??''))throw Error('Current independent runtime identity missing');
 if(receipt.schema!=='translator-retina-guide-manifest-v2')return runtime;
 // Unit staging at the exact previously independently verified runtime has no extra copy.
 // Any other package must verify its own complete current HTML; this is independent of the old capture.
 let currentHTML=null;
 try{currentHTML=await readFile(join(output,'index.html'));}catch(error){if(error?.code!=='ENOENT'||runtime.index_sha256!==verifiedPriorCaptureRuntime.index_sha256)throw error;}
 if(currentHTML&&H(currentHTML)!==runtime.index_sha256)throw Error('Current independent runtime bytes mismatch');
 return verifiedPriorCaptureRuntime;
}
export async function stageIllustratedGuide(output,{source=join(root,'illustrated-sop')}={}){
 const old=JSON.parse(await readFile(join(output,'build.json'),'utf8'));if(old.illustrated_sop)throw Error('Guide manifest already exists');
 const expectedRuntime=await guideCaptureRuntime(output,source,old);
 const receipt=JSON.parse(await readFile(join(source,'capture.json'),'utf8'));
 const files=await guideContents(source,{expectedRuntime,includeCurrent:receipt.schema==='translator-retina-guide-manifest-v2'});
 const target=join(output,'sop');await mkdir(target);await mkdir(join(target,'images'));
 for(const [name,b] of files){await writeFile(join(output,name),b,{flag:'wx'});if(!(await readFile(join(output,name))).equals(b))throw Error('Guide package readback mismatch');}
 const next={...old,illustrated_sop:Object.fromEntries([...files].map(([name,data])=>[name,H(data)]))};
 await writeFile(join(output,'build.json'),JSON.stringify(next)+'\n');
 return next.illustrated_sop;
}
export async function verifyIllustratedGuideReadback(output,base,{fetcher=fetch}={}){
 const expected=JSON.parse(await readFile(join(output,'build.json'),'utf8'));
 const get=async name=>{const r=await fetcher(base.replace(/\/$/,'')+'/'+name+'?v='+expected.commit,{redirect:'error'});if(!r.ok)throw Error('Guide HTTP '+r.status+' '+name);return Buffer.from(await r.arrayBuffer());};
 const live=JSON.parse((await get('build.json')).toString()),m=expected.illustrated_sop;
 const names=m&&Object.keys(m).sort(),matched=[guideFiles,retinaGuideFiles,currentUtilityGuideFiles,minimalUtilityGuideFiles,recycleUtilityGuideFiles].find(list=>JSON.stringify(names)===JSON.stringify([...list].sort()));
 if(live.commit!==expected.commit||!m||!matched||JSON.stringify(live.illustrated_sop)!==JSON.stringify(m))throw Error('Guide live release manifest mismatch');
 for(const name of matched){const local=await readFile(join(output,name)),shown=await get(name);if(H(local)!==m[name]||!shown.equals(local))throw Error('Guide deployed bytes mismatch: '+name);}
 return matched.length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if(process.argv[2]==='--readback')console.log('Verified illustrated assets',await verifyIllustratedGuideReadback(resolve(process.argv[3]),process.argv[4]));
 else console.log('Staged illustrated assets',Object.keys(await stageIllustratedGuide(resolve(process.argv[2]))).length);
}
