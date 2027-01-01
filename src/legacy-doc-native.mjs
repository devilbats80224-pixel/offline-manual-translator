// Word97 single-piece, source-owned native text relocation. Unsupported
// subdocuments, active objects, and unproven offset-bearing tables are held.
import CFB from './vendor/cfb-legacy-office/index.mjs';
import {nativeOriginalReadable} from './native-original-readable.mjs';
import {documents,readOfficeSourceUnit} from './office-source-registry.mjs';
const check=x=>{if(!x)throw Error('舊版 Word 含尚未驗證的原生結構，無法安全匯出原格式。');};
const dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),u16=(b,p)=>dv(b).getUint16(p,true),u32=(b,p)=>dv(b).getUint32(p,true),w32=(b,p,v)=>dv(b).setUint32(p,v,true);
const bytes=x=>new Uint8Array(x),equal=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),pair=i=>154+i*8;
const permitted=new Set([0,1,6,12,13,15,24,30,31,32,33,55,63,64,71,86,90]),caches=[55,63,64,86,90];
// MS-DOC FcCompressed explicitly maps these exceptions, not arbitrary codepages.
const cp1252={128:0x20ac,130:0x201a,131:0x192,132:0x201e,133:0x2026,134:0x2020,135:0x2021,136:0x2c6,137:0x2030,138:0x160,139:0x2039,140:0x152,142:0x17d,145:0x2018,146:0x2019,147:0x201c,148:0x201d,149:0x2022,150:0x2013,151:0x2014,152:0x2dc,153:0x2122,154:0x161,155:0x203a,156:0x153,158:0x17e,159:0x178};
function parse(data){
 const raw=bytes(data);check(equal([...raw.slice(0,8)],[208,207,17,224,161,177,26,225]));
 const c=CFB.read(raw,{type:'array'}),root=c.FullPaths[0];check(c.FileIndex[0]?.type===5);
 const allowed=['WordDocument','0Table','1Table','\u0005SummaryInformation','\u0005DocumentSummaryInformation','\u0001CompObj'];
 check(c.FileIndex.every((e,i)=>e.type===0||i===0||e.type===1&&c.FullPaths[i]===root+'ObjectPool/'||e.type===2&&allowed.includes(c.FullPaths[i].slice(root.length))&&c.FullPaths[i].startsWith(root)));
 const get=n=>{const ix=c.FullPaths.indexOf(root+n);check(ix>=0&&c.FileIndex[ix].type===2);return {ix,b:bytes(c.FileIndex[ix].content)};};
 const word=get('WordDocument'),w=word.b;check(w.length>=898&&u16(w,0)===0xa5ec&&u16(w,2)===0xc1&&[0x0200,0x1200].includes(u16(w,10))&&u16(w,32)===14&&u16(w,62)===22&&u16(w,152)===93);
 // fExtChar and fWhichTblStm only; no encryption, template or glossary input.
 const tab=get(u16(w,10)&0x1000?'1Table':'0Table'),t=tab.b,cp=u32(w,76),min=u32(w,24),max=u32(w,28);
 check(cp>0&&cp<=0x7fffffff&&min>=898&&max<=w.length&&u32(w,64)<=w.length);
 for(const i of [4,5,6,7,8,9,10])check(u32(w,64+i*4)===0);
 const field=i=>({off:u32(w,pair(i)),len:u32(w,pair(i)+4)});
 for(let i=0;i<93;i++){if(i===87)continue;const f=field(i);if(f.len)check(permitted.has(i)&&f.off+f.len<=t.length);}
 for(const i of [6,12,13,33]){const a=field(i);for(const j of permitted){if(j===i)continue;const b=field(j);if(b.len)check(a.off+a.len<=b.off||b.off+b.len<=a.off);}}
 if(field(24).len)check(field(24).len===2&&u16(t,field(24).off)===0x40ff);
 const clx=field(33),d=t.subarray(clx.off,clx.off+clx.len);check(d.length===21&&d[0]===2&&u32(d,1)===16&&u32(d,5)===0&&u32(d,9)===cp&&u16(d,19)===0);
 const fc=u32(d,15),compressed=!!(fc&0x40000000),width=compressed?1:2;check(!(fc&0x80000000)&&(compressed?(fc&0x3fffffff)/2:fc)===min&&max-min===cp*width);
 let source='';for(let p=min;p<max;p+=width)source+=String.fromCharCode(compressed?(cp1252[w[p]]??w[p]):u16(w,p));
 check(source.endsWith('\r')&&!/[\u0000-\u0006\u0008-\u000c\u000e-\u001f]/u.test(source));
 const cpAt=x=>{check(x>=min&&x<=max&&(x-min)%width===0);return (x-min)/width;};
 const groups=[],usedPages=new Set(),allBounds=new Set([0,cp]),pap=[];
 for(const id of [12,13]){const f=field(id),n=(f.len-4)/8;check(Number.isInteger(n)&&n>0);const bounds=[];for(let i=0;i<=n;i++)bounds.push(cpAt(u32(t,f.off+i*4)));check(bounds[0]===0&&bounds[n]===cp&&bounds.every((v,i)=>!i||v>bounds[i-1]));
 const pages=[];for(let i=0;i<n;i++){const p=u32(t,f.off+(n+1+i)*4)*512;check(p>=max||p+512<=min);check(p+512<=w.length&&p>=898&&!usedPages.has(p));usedPages.add(p);const runs=w[p+511];check(runs>0&&(runs+1)*4<=511);const b=[];for(let j=0;j<=runs;j++)b.push(cpAt(u32(w,p+j*4)));check(b[0]===bounds[i]&&b[runs]===bounds[i+1]&&b.every((v,j)=>!j||v>b[j-1]));b.forEach(v=>allBounds.add(v));if(id===13)pap.push(...b.slice(0,-1));pages.push({p,b});}groups.push({f,bounds,pages});}
 const sed=field(6),sn=(sed.len-4)/16;check(Number.isInteger(sn)&&sn>0);const sec=[];for(let i=0;i<=sn;i++)sec.push(u32(t,sed.off+i*4));check(sec[0]===0&&sec[sn]===cp&&sec.every((v,i)=>!i||v>sec[i-1]));sec.forEach(v=>allBounds.add(v));
 pap.push(cp);const owners=[];for(let i=0;i<pap.length-1;i++){const start=pap[i],end=pap[i+1]-1,mark=source[end],text=source.slice(start,end);check(['\r','\x07'].includes(mark)&&!/[\r\x07]/u.test(text));if(text)owners.push(Object.freeze({index:owners.length,start,end,text,role:mark==='\x07'?'cell':'paragraph',editable:![...allBounds].some(v=>v>start&&v<end)}));}
 return {raw,c,word,tab,w,t,cp,source,clx,groups,sed,sec,owners};
}
function serialize(a,edits){
 if(!edits.length)return a.raw.slice();
 const selected=new Map();for(const e of edits){const o=a.owners[e.index];check(o&&o.editable&&o.text===e.source&&typeof e.target==='string'&&!/[\u0000-\u001f]/u.test(e.target)&&e.target.length>0&&!selected.has(o.index));selected.set(o.index,e.target);}
 let text='',last=0,delta=0;const ranges=[];for(const o of a.owners){if(!selected.has(o.index))continue;const v=selected.get(o.index);text+=a.source.slice(last,o.start)+v;last=o.end;delta+=v.length-(o.end-o.start);ranges.push({...o,delta});}text+=a.source.slice(last);
 const map=x=>{let d=0;for(const r of ranges){if(x<=r.start)break;check(x>=r.end);d=r.delta;}return x+d;};
 const start=a.w.length+(a.w.length%2),end=start+text.length*2;check(Number.isSafeInteger(end)&&end<=0x3fffffff&&text.length<=0x7fffffff);
 const w=new Uint8Array(end),t=a.t.slice();w.set(a.w);for(let i=0;i<text.length;i++)dv(w).setUint16(start+2*i,text.charCodeAt(i),true);const fc=x=>start+2*map(x);
 for(const g of a.groups){g.bounds.forEach((x,i)=>w32(t,g.f.off+i*4,fc(x)));for(const p of g.pages)p.b.forEach((x,i)=>w32(w,p.p+i*4,fc(x)));}
 a.sec.forEach((x,i)=>w32(t,a.sed.off+i*4,map(x)));w32(t,a.clx.off+9,text.length);w32(t,a.clx.off+15,start);w32(w,24,start);w32(w,28,end);w32(w,64,end);w32(w,76,text.length);
 for(const i of caches){w32(w,pair(i),0);w32(w,pair(i)+4,0);}
 const c={...a.c,FullPaths:a.c.FullPaths.slice(),FileIndex:a.c.FileIndex.map(e=>({...e}))};for(const [entry,data] of [[a.word,w],[a.tab,t]]){c.FileIndex[entry.ix].content=data;c.FileIndex[entry.ix].size=data.length;}return bytes(CFB.write(c,{type:'array'}));
}
export function createNativeDocSource(data){const a=parse(data),owners=Object.freeze(a.owners);return Object.freeze({owners,serialize(edits){return serialize(a,edits);}});}
export function createLegacyDocPreviewBinding(bytes,edition){
 if(typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))return null;let native;try{native=createNativeDocSource(bytes);}catch{return null;}
 let invalid=false,finalized=null;const rows=[];
 return Object.freeze({
 paragraph(part,role,text,unit){try{const want=native.owners[rows.length];check(part==='word/document.xml'&&want&&want.role===role&&want.text===text&&(!/[A-Za-z]/u.test(text)||unit&&readOfficeSourceUnit(unit)?.source===text));rows.push({want,unit});return want.editable;}catch{invalid=true;return null;}},
 unsupported(){invalid=true;},
 finalize(doc){if(finalized||invalid||rows.length!==native.owners.length||!documents.get(doc)?.current())return;
 const units=doc.sections.flatMap(s=>s.units),mapped=rows.map(r=>r.unit).filter(Boolean);if(units.length!==mapped.length||new Set(mapped).size!==units.length||units.some(u=>!mapped.includes(u)))return;
 const exporter=async()=>{check(doc.fileDigest===edition&&documents.get(doc)?.current()&&(units.length>0||nativeOriginalReadable(doc)));const edits=[];for(const {want,unit} of rows){if(!unit)continue;const c=readOfficeSourceUnit(unit);check(c?.source===want.text);if(c.placement==='native-draft-set'){check(want.editable&&typeof c.target==='string'&&unit.tr===c.target);edits.push({index:want.index,source:want.text,target:c.target});}else check(c.placement==='original'&&(!c.target||c.target===want.text));}return {blob:new Blob([native.serialize(edits)],{type:'application/msword'}),layout:[]};};
 doc.export=exporter;doc.outputExtension='doc';doc.legacyOriginalType='doc';Object.defineProperty(doc,'sameFormatExportAvailable',{configurable:true,get:()=>documents.get(doc)?.current()===true&&doc.export===exporter&&rows.every(({want,unit})=>{if(!unit)return true;const r=readOfficeSourceUnit(unit);return r?.source===want.text&&(r.placement==='original'&&(!r.target||r.target===want.text)||want.editable&&r.placement==='native-draft-set'&&typeof r.target==='string'&&unit.tr===r.target);})});finalized={doc,exporter};},
 isFinalized(doc){return finalized?.doc===doc&&doc.export===finalized.exporter&&documents.get(doc)?.current()===true;}
 });
}
