// Native MS-PPT current persist graph, not a count of physical records.
// Presentation placeholders bind logical text to actual OutlineTextRefAtom
// and OfficeArt client anchors. Unsupported styled owners are reading-only.
import CFB from './vendor/cfb-legacy-office/index.mjs';
import {createLocalStructuredDocument} from './local-structured-document.mjs';
import {documents} from './office-source-registry.mjs';
const check=x=>{if(!x)throw Error('舊版 PPT 含尚未驗證的投影片、物件或來源結構，原始檔未更動。');};
const as=x=>new Uint8Array(x),dv=b=>new DataView(b.buffer,b.byteOffset,b.byteLength),u16=(b,p)=>dv(b).getUint16(p,true),u32=(b,p)=>dv(b).getUint32(p,true),i16=(b,p)=>dv(b).getInt16(p,true),w16=(b,p,x)=>dv(b).setUint16(p,x,true),w32=(b,p,x)=>dv(b).setUint32(p,x,true);
const concat=ps=>{const a=new Uint8Array(ps.reduce((n,x)=>n+x.length,0));let p=0;for(const x of ps){a.set(x,p);p+=x.length;}return a;};
const record=(b,o,limit=b.length)=>{check(Number.isSafeInteger(o)&&o>=0&&o+8<=limit);const flags=u16(b,o),type=u16(b,o+2),len=u32(b,o+4),end=o+8+len;check(end<=limit);return {o,body:o+8,end,type,flags,len,version:flags&15,instance:flags>>>4};};
const children=(b,r)=>{let a=[];for(let o=r.body;o<r.end;){const x=record(b,o,r.end);a.push(x);o=x.end;}return a;};
const nested=(b,r,fn)=>{fn(r);if(r.version===15)for(const x of children(b,r))nested(b,x,fn);};
const encode=(flags,type,data)=>{check(data.length<=0xffffffff);const h=new Uint8Array(8);w16(h,0,flags);w16(h,2,type);w32(h,4,data.length);return concat([h,data]);};
const string=(b,r)=>{const x=b.subarray(r.body,r.end),wide=r.type===4000;check(r.flags===0&&(!wide||x.length%2===0));let s='';for(let i=0;i<x.length;i+=wide?2:1){const c=wide?x[i]|x[i+1]<<8:x[i];check(c!==0);s+=String.fromCharCode(c);}return s;};
const string16=s=>{check(!s.includes('\0'));const b=new Uint8Array(s.length*2);for(let i=0;i<s.length;i++)w16(b,i*2,s.charCodeAt(i));return b;};
const idKey=(slideId,index)=>JSON.stringify([slideId,index]);
const one=(a,fn)=>{const x=a.filter(fn);check(x.length===1);return x[0];};
// MS-PPT 2.9.41/44: one implicit terminal paragraph character is not
// stored in TextCharsAtom. A single PF/CF run with uniform inherited
// style (or simple explicit bold/italic/underline) can retime its count
// without inventing style boundaries or changing the original properties.
function uniformStyle(b,source,deps){
 const count=source.length+1,retime=[],visual={};let style=false,spelling=false;
 for(const r of deps){
  if(r.flags!==0)return null;const x=b.subarray(r.body,r.end);
  if(r.type===0xfa1&&!style&&!spelling){style=true;if(![18,20].includes(x.length))return null;const mask=u32(x,14);
   if(u32(x,0)!==count||u16(x,4)!==0||u32(x,6)!==0||u32(x,10)!==count||(mask&~7)!==0||(mask===0?x.length!==18:x.length!==20))return null;
   const traits=mask?u16(x,18):0;if(traits&~mask)return null;
   retime.push({record:r,counts:[0,10]});Object.assign(visual,{...(mask&1?{fontWeight:traits&1?'bold':'normal'}:{}),...(mask&2?{fontStyle:traits&2?'italic':'normal'}:{}),...(mask&4?{textDecoration:traits&4?'underline':'none'}:{})});continue;
  }
  // MS-PPT 2.9.32/33/54/55: spelling-only status is recomputable;
  // never remap language, bidi, grammar or smart-tag positions.
  if(r.type===0xfaa&&!spelling){spelling=true;let sum=0,p=0;while(p<x.length){if(p+8>x.length)return null;const n=u32(x,p),mask=u32(x,p+4);p+=8;if(!n||sum+n>count||![0,1].includes(mask))return null;sum+=n;if(mask===1){if(p+2>x.length||u16(x,p)>3)return null;p+=2;}}
   if(sum!==count)return null;retime.push({record:r,spelling:true});continue;
  }
  return null;
 }
 return {retime,visual};
}
function parseNative(data){
 const raw=as(data);check([208,207,17,224,161,177,26,225].every((x,i)=>raw[i]===x));
 const c=CFB.read(raw,{type:'array'}),base=c.FullPaths[0],entries=c.FileIndex.map((e,i)=>({e,i,path:c.FullPaths[i]})),streams=entries.filter(x=>x.e.type===2);
 check(entries.every(x=>[0,2,5].includes(x.e.type))&&new Set(streams.map(x=>x.path)).size===streams.length&&streams.every(x=>['PowerPoint Document','Current User','\u0005SummaryInformation','\u0005DocumentSummaryInformation'].includes(x.path.slice(base.length))));
 const d=one(streams,x=>x.path===base+'PowerPoint Document'),u=one(streams,x=>x.path===base+'Current User'),doc=as(d.e.content),user=as(u.e.content);
 check(record(user,0).type===0xff6&&u32(user,12)===0xe391c05f);
 const active=u32(user,16),persist=new Map(),seen=new Set();let o=active,rootId=null,latest=null;
 while(o){check(!seen.has(o));seen.add(o);const e=record(doc,o);check(e.type===0xff5&&e.version===0&&e.len===28);const prev=u32(doc,e.body+8),dir=u32(doc,e.body+12),id=u32(doc,e.body+16);if(!latest){latest=e;rootId=id;}check(prev<o&&dir>prev&&dir<o);const p=record(doc,dir),ids=new Set();check(p.type===0x1772);
  for(let z=p.body;z<p.end;){check(z+4<=p.end);const x=u32(doc,z);z+=4;const first=x&0xfffff,n=x>>>20;check(n>0&&z+n*4<=p.end);for(let i=0;i<n;i++,z+=4){const k=first+i,pos=u32(doc,z);check(!ids.has(k)&&pos>=prev&&pos<dir);ids.add(k);record(doc,pos);if(!persist.has(k))persist.set(k,pos);}}o=prev;
 }
 check(latest&&persist.has(rootId));const root=record(doc,persist.get(rootId));check(root.type===1000&&root.version===15);
 const rc=children(doc,root),dAtom=one(rc,x=>x.type===1001),width=u32(doc,dAtom.body),height=u32(doc,dAtom.body+4);check(width>0&&height>0);
 const forbidden=new Set([0x409,0x40a,0xbc1,0xfc3,0xfcc,0xfcd,0xfce,0xfd1,0xfd3,0xfd7,0xfdf,0xfee,0xff2,0xff3,0xffb,0x1011]);
 // Only current persisted objects may grant preview/source ownership.
 const childIndex=new Map();function scan(r,fn){fn(r);if(r.version===15){const cs=children(doc,r);childIndex.set(r.o,cs);for(const x of cs)scan(x,fn);}}
 let additionalStyle=false;for(const pos of persist.values())scan(record(doc,pos),r=>{check(!forbidden.has(r.type));if([0xfae,0xfb3,0xfb5,0x426].includes(r.type))additionalStyle=true;if(r.type===0x3ff){const child=children(doc,r);check(child.length===1&&child[0].type===0x400);}if(r.type===0x400)check(r.flags===2&&r.len===12&&u32(doc,r.body)===0&&u32(doc,r.body+4)===0&&u32(doc,r.body+8)===2);});
 const list=one(rc,x=>x.type===0xff0&&x.instance===0),all=children(doc,list),slides=[];let current=null;
 for(let i=0;i<all.length;i++){
  const r=all[i];
  if(r.type===1011){check(r.len===20);const ref=u32(doc,r.body),id=u32(doc,r.body+12),s=record(doc,persist.get(ref));check(s.type===1006&&s.version===15);current={id,ref,s,texts:[],notes:[],noteRows:[]};slides.push(current);continue;}
  check(current&&r.type===3999&&r.len===4);const role=u32(doc,r.body),atom=all[++i];check(atom&&[4000,4008].includes(atom.type));const source=string(doc,atom),deps=[];
  while(all[i+1]&&![3999,1011].includes(all[i+1].type))deps.push(all[++i]);const plan=uniformStyle(doc,source,deps);current.texts.push({index:current.texts.length,role,atom,source,plan,editable:!!plan&&!additionalStyle});
 }
 check(slides.length&&new Set(slides.map(s=>s.id)).size===slides.length&&new Set(slides.map(s=>s.ref)).size===slides.length);
 for(const s of slides){const maps=new Map();nested(doc,s.s,r=>{if(r.type!==0xf004)return;const a=children(doc,r),boxes=a.filter(x=>x.type===0xf00d),anchors=a.filter(x=>x.type===0xf010);
  const shape=one(a,x=>x.type===0xf00a);check(shape.len===8);const flags=u32(doc,shape.body+4);check(!(flags&0x18));if(!boxes.length){check(!anchors.length&&((flags&5)===5||!!(flags&0x400)));return;}check(boxes.length===1&&anchors.length===1&&!(flags&0x1c3));const box=children(doc,boxes[0]),ref=one(box,x=>x.type===0xf9e);check(box.length===1&&ref.len===4);
  const index=u32(doc,ref.body),anchor=anchors[0],get=anchor.len===8?i16:null,step=2;check(get&&index<s.texts.length&&!maps.has(index));const top=get(doc,anchor.body),left=get(doc,anchor.body+step),right=get(doc,anchor.body+step*2),bottom=get(doc,anchor.body+step*3);check(right>left&&bottom>top);maps.set(index,{shapeId:u32(doc,shape.body),left,top,right,bottom});
 });check(maps.size===s.texts.length&&new Set([...maps.values()].map(x=>x.shapeId)).size===maps.size);for(const row of s.texts)row.geometry=maps.get(row.index);}
 const notesLists=rc.filter(x=>x.type===0xff0&&x.instance===2);check(notesLists.length<=1);
 if(notesLists.length){for(const r of children(doc,notesLists[0])){check(r.type===1011&&r.len===20);const id=u32(doc,r.body+12),ref=u32(doc,r.body),s=one(slides,x=>x.id===id),n=record(doc,persist.get(ref));check(n.type===1008&&n.version===15);const noteAtom=one(children(doc,n),x=>x.type===1009),slideAtom=one(children(doc,s.s),x=>x.type===1007);check(u32(doc,noteAtom.body)===s.id&&!s.notes.length);const linked=slideAtom.len===24&&u32(doc,slideAtom.body+16)===s.id,atoms=[];nested(doc,n,x=>{if([4000,4008].includes(x.type))atoms.push(x);});
  const candidates=[];nested(doc,n,x=>{if(x.type!==0xf004)return;const a=children(doc,x),boxes=a.filter(y=>y.type===0xf00d),clients=a.filter(y=>y.type===0xf011),anchors=a.filter(y=>y.type===0xf010),shapes=a.filter(y=>y.type===0xf00a);if(boxes.length!==1||clients.length!==1||anchors.length!==1||anchors[0].len!==8||shapes.length!==1||shapes[0].len!==8||(u32(doc,shapes[0].body+4)&0x18))return;
   const pro=children(doc,clients[0]);if(pro.length!==1||pro[0].type!==0xbc3||pro[0].len!==8||doc[pro[0].body+4]!==0x0c)return;const box=children(doc,boxes[0]),head=box[0],atom=box[1];
   if(head?.type!==3999||head.flags!==0||head.len!==4||u32(doc,head.body)!==2||![4000,4008].includes(atom?.type))return;const source=string(doc,atom),plan=uniformStyle(doc,source,box.slice(2));candidates.push({atom,source,plan,shapeId:u32(doc,shapes[0].body)});
  });const unique=linked&&candidates.length===1&&atoms.length===1&&candidates[0].atom.o===atoms[0].o;
  for(const [index,atom] of atoms.entries()){const source=string(doc,atom),v=unique?candidates[0]:null;s.notes.push(source);s.noteRows.push({index,atom,source,plan:v?.plan??null,editable:!!v?.plan&&!additionalStyle,shapeId:v?.shapeId??null,ref,n});}}}
 return {c,d,u,doc,user,active,latest,rootId,root,list,slides,width,height,childIndex};
}
export function createNativePptSource(data){
 const immutable=as(data).slice(),a=parseNative(immutable),slides=Object.freeze(a.slides.map(s=>Object.freeze({id:s.id,ref:s.ref,notes:Object.freeze(s.notes.slice()),texts:Object.freeze(s.texts.map(({index,role,source,editable,geometry})=>Object.freeze({index,role,source,editable,geometry:Object.freeze({...geometry})})))})));
 return Object.freeze({width:a.width,height:a.height,slides,
 noteOwner(slideId,index){const n=a.slides.find(s=>s.id===slideId)?.noteRows[index];return n?Object.freeze({editable:n.editable,shapeId:n.shapeId,visual:Object.freeze({...n.plan?.visual})}):null;},
 shapeStyle(slideId,index){const row=a.slides.find(s=>s.id===slideId)?.texts[index];return Object.freeze({...row?.plan?.visual});},
 serialize(edits){const selected=new Map(),replaced=new Map(),notes=new Map(),rows=new Map(a.slides.flatMap(s=>[...s.texts.map(x=>[idKey(s.id,x.index),x]),...s.noteRows.map(x=>[JSON.stringify([s.id,'note',x.index]),x])]));
 for(const e of edits){const k=e.note===true?JSON.stringify([e.slideId,'note',e.index]):idKey(e.slideId,e.index),r=rows.get(k);check(r?.editable&&r.source===e.source&&typeof e.target==='string'&&e.target.length>0&&!selected.has(r.atom.o));selected.set(r.atom.o,e.target);replaced.set(r.atom.o,encode(0,4000,string16(e.target)));for(const t of r.plan.retime){const d=t.spelling?new Uint8Array(10):a.doc.slice(t.record.body,t.record.end);if(t.spelling){w32(d,0,e.target.length+1);w32(d,4,1);}else for(const p of t.counts)w32(d,p,e.target.length+1);replaced.set(t.record.o,encode(t.record.flags,t.record.type,d));}if(r.n)notes.set(r.ref,r.n);}
 if(!selected.size)return immutable.slice();
 const original=r=>a.doc.subarray(r.o,r.end),rebuild=r=>{if(replaced.has(r.o))return replaced.get(r.o);if(r.version!==15)return original(r);const old=a.childIndex.get(r.o);check(old);const newChildren=old.map(rebuild);return newChildren.some((x,i)=>x.byteLength!==old[i].len+8||x.buffer!==a.doc.buffer)?encode(r.flags,r.type,concat(newChildren)):original(r);};
 const objects=[];if(a.slides.some(s=>s.texts.some(t=>selected.has(t.atom.o))))objects.push({id:a.rootId,data:rebuild(a.root)});for(const [id,n] of notes)objects.push({id,data:rebuild(n)});
 objects.sort((a,b)=>a.id-b.id);let dirOffset=a.doc.length;const dirBody=new Uint8Array(objects.length*8);objects.forEach(({id,data},i)=>{check(id<=0xfffff&&dirOffset<=0xffffffff);w32(dirBody,i*8,(1<<20)|id);w32(dirBody,i*8+4,dirOffset);dirOffset+=data.length;});check(dirOffset<=0xffffffff);
 const dir=encode(0,0x1772,dirBody),editOffset=dirOffset+dir.length,editBody=a.doc.slice(a.latest.body,a.latest.end);check(editOffset<=0xffffffff);w32(editBody,8,a.active);w32(editBody,12,dirOffset);const updated=concat([a.doc,...objects.map(o=>o.data),dir,encode(a.latest.flags,a.latest.type,editBody)]),user=a.user.slice();w32(user,16,editOffset);
 const c={...a.c,FullPaths:a.c.FullPaths.slice(),FileIndex:a.c.FileIndex.map(x=>({...x}))};c.FileIndex[a.d.i].content=updated;c.FileIndex[a.d.i].size=updated.length;c.FileIndex[a.u.i].content=user;c.FileIndex[a.u.i].size=user.length;return as(CFB.write(c,{type:'array'}));
 }});
}
export function nativePptLayout(bytes,edition){
 check(typeof edition==='string'&&/^[a-f0-9]{64}$/u.test(edition));const src=createNativePptSource(bytes),rows=[];let doc;
 const sections=src.slides.map((s,i)=>({label:'PPT 第 '+(i+1)+' 張',build(add){const shapes=s.texts.map(t=>{const row=add(t.source,{identity:[s.id,t.index,t.geometry.shapeId],native:t.editable});rows.push({row,s,t});return {row,t};}),notes=s.notes.map((text,j)=>{const note=src.noteOwner(s.id,j),row=add(text,{identity:[s.id,'speaker-note',j,note?.shapeId],native:note?.editable===true});rows.push({row,s,t:null,noteIndex:j,source:text});return {row,note};});return {shapes,notes,slideId:s.id};}}));
 const model= createLocalStructuredDocument({format:'ppt',sections,outputExtension:'ppt',coverageHeld:['ppt-native-master-font-preview-approximation'],
 notes:'以原生 PPT 持久化投影片及文字形狀位置預覽，保留實際投影片順序與講者備忘稿。母片字型及複雜樣式近似呈現；含未驗證的混合樣式、語言資訊或備忘稿來源時不開放原格式儲存。',
 draw(host,m,h){const d=h.dom,section=d.createElement('article'),slide=d.createElement('div');section.className='office-preview-slide-section';slide.className='office-preview-slide';slide.style.aspectRatio=src.width+' / '+src.height;slide.style.width='100%';
 for(const {row,t} of m.shapes){const g=t.geometry,box=d.createElement('div');box.className='office-preview-slide-shape';Object.assign(box.style,{left:g.left/src.width*100+'%',top:g.top/src.height*100+'%',width:(g.right-g.left)/src.width*100+'%',height:(g.bottom-g.top)/src.height*100+'%',whiteSpace:'pre-wrap'});const text=d.createElement('span');Object.assign(text.style,src.shapeStyle(m.slideId,t.index));text.textContent=h.value(row).replace(/\r/g,'\n');box.append(text);slide.append(box);if(h.side==='target'&&row.target!==null&&!row.placed){const p=d.createElement('div');p.className='office-preview-unpositioned';p.textContent='［樣式位置待核對］'+row.target;section.append(p);}}
 section.prepend(slide);if(m.notes.length){const label=d.createElement('h4');label.textContent='講者備忘稿';section.append(label);for(const {row,note} of m.notes){const p=d.createElement('p');Object.assign(p.style,note?.visual??{});h.reading(row,p);section.append(p);}}host.append(section);},
 async write(){check(doc.fileDigest===edition&&documents.get(doc)?.current()&&rows.every(({row})=>row.target===null||row.placed));const edits=rows.filter(({row})=>row.placed&&row.target!==null).map(({row,s,t,noteIndex,source})=>t?({slideId:s.id,index:t.index,source:t.source,target:row.target}):({slideId:s.id,note:true,index:noteIndex,source,target:row.target}));return {blob:new Blob([src.serialize(edits)],{type:'application/vnd.ms-powerpoint'}),layout:[]};}
 });
 doc=model;Object.defineProperty(doc,'sameFormatExportAvailable',{get(){return doc.fileDigest===edition&&documents.get(doc)?.current()===true&&rows.every(({row})=>row.target===null||row.placed);}});return doc;
}
