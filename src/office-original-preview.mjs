import {officeSheetWindow,officeSheetMergeWindow,excelRowCount,excelColumnCount} from './office-sheet-window.mjs';
// Local OOXML layout approximation. No export, PDF conversion, Office
// execution, remote resources or HTML injection. The original byte archive,
// actual editable XML nodes and independently completed unit translations
// remain distinct. Unsupported layout is explicitly reported, never called
// original-format proof.
const children=(n,name)=>Array.from(n?.children??[]).filter(c=>!name||c.localName===name);
const one=(n,name)=>children(n,name)[0]??null;
const desc=(n,name)=>Array.from(n?.getElementsByTagNameNS?.('*',name)??[]);
const at=(n,name)=>Array.from(n?.attributes??[]).find(a=>a.localName===name)?.value??null;
const number=(n,name,fallback=0)=>{const v=at(n,name);return v!==null&&Number.isFinite(Number(v))?Number(v):fallback;};
const positive=(n,lo,hi)=>Number.isFinite(n)&&n>=lo&&n<=hi;
const token=(n,name)=>{const a=one(n,name);return !!a&&!/^(0|false|off)$/iu.test(at(a,'val')??'1');};
const color=v=>/^[0-9a-f]{6}$/iu.test(v??'')?'#'+v:null;
const font=v=>typeof v==='string'&&v.length<=100&&/^[\p{L}\p{N}\s.,_-]+$/u.test(v)?v:null;
const twip=v=>v/15,emu=v=>v/9525;
const localPart=(owner,target)=>{
 if(typeof target!=='string'||target.startsWith('//')||/[:\\?#%\u0000-\u001f]/u.test(target))return null;
 const parts=target.startsWith('/')?[]:owner.split('/').slice(0,-1);
 for(const segment of target.split('/')){if(!segment||segment==='.')continue;if(segment==='..'){if(!parts.length)return null;parts.pop();}else parts.push(segment);}
 return parts.join('/');
};
const relName=owner=>owner.split('/').slice(0,-1).join('/')+'/_rels/'+owner.split('/').at(-1)+'.rels';
const dedup=xs=>[...new Set(xs)];
function nodePath(node){const out=[];for(let n=node;n?.parentNode;n=n.parentNode){const p=n.parentNode,i=Array.from(p.children??[]).indexOf(n);if(i<0)return null;out.unshift(i);}return out;}
function nodeAt(doc,path){return path?.reduce((n,i)=>n?.children?.[i]??null,doc)??null;}
const cellAddress=v=>{const m=typeof v==='string'&&v.match(/^([A-Z]{1,3})([1-9]\d{0,6})$/u);if(!m)return null;return {col:[...m[1]].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1,row:Number(m[2])-1};};
const pathType=path=>/\.(png)$/iu.test(path)?'image/png':/\.jpe?g$/iu.test(path)?'image/jpeg':/\.gif$/iu.test(path)?'image/gif':/\.webp$/iu.test(path)?'image/webp':null;
export function createOfficeOriginalLayoutPreview({archive,type,parseXml,working,orderedSlides=[]}={}){
 if(!['docx','pptx','xlsx'].includes(type)||!archive||typeof parseXml!=='function'||!(working instanceof Map))return null;
 const raw=Object.assign(Object.create(null),archive),originalDocs=new Map(),targetDocs=new Map(),assets=new Map(),tracked=new Map(),claimed=new WeakSet(),trackedParts=new Map();
 let mounted=null,revision=0;const sheetWindows=new Map(),sheetIndexes=new WeakMap();
 const docFor=(part,side)=>{
  if(!raw[part])return null;
  const cache=side==='target'?targetDocs:originalDocs;
  if(side==='target'&&working.has(part))return working.get(part);
  if(!cache.has(part))cache.set(part,parseXml(raw[part],part));
  return cache.get(part);
 };
 const relationCache=new Map(),rels=owner=>{if(relationCache.has(owner))return relationCache.get(owner);const map=new Map(),seen=new Set(),d=docFor(relName(owner),'source');for(const r of desc(d,'Relationship')){
  const id=at(r,'Id');if(!id)continue;if(seen.has(id)){map.delete(id);continue;}seen.add(id);
  const path=at(r,'TargetMode')==='External'?null:localPart(owner,at(r,'Target'));
  if(path&&raw[path])map.set(id,{path,type:at(r,'Type')??''});
 }relationCache.set(owner,map);return map;};
 const relationship=(owner,id)=>rels(owner).get(id)?.path??null;
 const asset=(owner,id,flags)=>{
  const path=relationship(owner,id),mime=path&&pathType(path);if(!mime||!raw[path]){flags.add('embedded-image-held');return null;}
  if(!assets.has(path))assets.set(path,URL.createObjectURL(new Blob([raw[path]],{type:mime})));return assets.get(path);
 };
 const invalidate=()=>{mounted?.observer?.disconnect();mounted=null;for(const url of assets.values())URL.revokeObjectURL(url);assets.clear();};
 function track(unit,{part,nodes}={}){
  if(!unit||typeof unit.text!=='string'||typeof part!=='string'||!Array.isArray(nodes)||!nodes.length||tracked.has(unit)||nodes.some(n=>!n||typeof n.textContent!=='string'))return false;
  const refs=nodes.slice(),paths=refs.map(nodePath),source=unit.text,td=working.get(part),sd=docFor(part,'source');
  // A structural locator is not native owner authority: the same path/text
  // from a different parsed document must never enter this preview.
  if(!td||!sd||trackedParts.has(part)&&trackedParts.get(part)!==td||!paths.every((p,i)=>p?.length&&nodeAt(td,p)===refs[i]))return false;
  const original=paths.map(p=>nodeAt(sd,p));
  const sourceExact=new Set(refs).size===refs.length&&!refs.some(n=>claimed.has(n))&&original.every((n,i)=>n?.localName===refs[i].localName&&n?.namespaceURI===refs[i].namespaceURI&&n?.textContent===refs[i].textContent)&&refs.map(n=>n.textContent).join('')===source;
  trackedParts.set(part,td);
  // A protected break or mixed source may have a complete semantic target
  // but no safe placement identity. Keep it in the denominator and never
  // credit source/target mapping for that mismatched structural unit.
  for(const n of refs)claimed.add(n);
  tracked.set(unit,{part,td,nodes:refs,paths,source,sourceExact,target:null});if(mounted&&mountedCurrent())refreshUnit(unit);return true;
 }
 const ownerCurrent=r=>working.get(r.part)===r.td&&r.paths.every((p,i)=>nodeAt(r.td,p)===r.nodes[i]);
 function notify(unit,accepted){
  const r=tracked.get(unit);if(!r)return false;
  if(!ownerCurrent(r)){if(mounted)mounted.valid=false;return false;}
  r.target=typeof accepted==='string'&&accepted!==r.source?accepted:null;revision++;
  if(mounted&&mountedCurrent()){
   const expected=new Set();for(const n of r.nodes)for(const text of mounted.targetMap.get(n)??[]){
    if(!mountedTextCurrent(mounted.after,text)){mounted.valid=false;continue;}expected.add(text);text.data=n.textContent??'';
   }
   if(mounted.valid&&drainMounted(expected))refreshUnit(unit);
  }
  return true;
 }
 const styleData=doc=>{
  const map=new Map();for(const st of desc(doc,'style')){const id=at(st,'styleId');if(id&&!map.has(id))map.set(id,st);}return map;
 };
 function renderSide(host,side,map,flags,viewport,moveWindow,windowed){
  const dom=host.ownerDocument;
  const el=(tag,cls)=>{const n=dom.createElement(tag);if(cls)n.className=cls;return n;};
  const textNode=(out,n)=>{const t=dom.createTextNode(n?.textContent??'');out.append(t);if(n){const a=map.get(n)??[];a.push(t);map.set(n,a);}return t;};
  const label=(out,text)=>{const n=el('p','office-preview-label');n.textContent=text;out.append(n);};
  const img=(out,owner,id,w,h)=>{
   const url=asset(owner,id,flags);if(!url)return null;const n=el('img','office-preview-image');n.src=url;n.alt='檔內圖片';
   if(positive(w,1,20000))n.style.width=w+'px';if(positive(h,1,20000))n.style.height=h+'px';out.append(n);return n;
  };
  const cssRun=(out,rPr,drawing=false)=>{
   if(!rPr)return;
   if(drawing?at(rPr,'b')==='1':token(rPr,'b'))out.style.fontWeight='bold';
   if(drawing?at(rPr,'i')==='1':token(rPr,'i'))out.style.fontStyle='italic';
   if(drawing?at(rPr,'u')&&at(rPr,'u')!=='none':token(rPr,'u'))out.style.textDecoration='underline';
   if(!drawing&&token(rPr,'strike'))out.style.textDecoration='line-through';
   const c=drawing?color(at(one(one(rPr,'solidFill'),'srgbClr'),'val')):color(at(one(rPr,'color'),'val'));if(c)out.style.color=c;
   const size=drawing?number(rPr,'sz')/100:number(one(rPr,'sz'),'val')/2;if(positive(size,4,200))out.style.fontSize=size+'pt';
   const f=font(drawing?at(one(rPr,'latin'),'typeface'):at(one(rPr,'rFonts'),'ascii')??at(one(rPr,'rFonts'),'eastAsia'));if(f)out.style.fontFamily=f;
  };
  const cssPara=(out,pPr,drawing=false)=>{
   const align=drawing?at(pPr,'algn'):at(one(pPr,'jc'),'val'),a={l:'left',r:'right',ctr:'center',left:'left',right:'right',center:'center',both:'justify',just:'justify'}[align];if(a)out.style.textAlign=a;
   if(!drawing){const sp=one(pPr,'spacing'),ind=one(pPr,'ind');for(const [k,prop] of [['before','marginTop'],['after','marginBottom']]){const v=twip(number(sp,k));if(positive(v,0,400))out.style[prop]=v+'px';}for(const [k,prop] of [['left','marginLeft'],['right','marginRight'],['firstLine','textIndent']]){const v=twip(number(ind,k));if(positive(v,-100,1200))out.style[prop]=v+'px';}}
  };
  const wordStyles=type==='docx'?styleData(docFor('word/styles.xml','source')):new Map();
  const inherit=(id,fn,depth=0,seen=new Set())=>{if(!id||depth>8||seen.has(id))return;const st=wordStyles.get(id);if(!st)return;seen.add(id);inherit(at(one(st,'basedOn'),'val'),fn,depth+1,seen);fn(st);};
  function wordInline(out,n,owner){
   if(n.localName==='del'||n.localName==='instrText')return;
   if(n.localName==='r'){
    const span=el('span','office-preview-run'),rPr=one(n,'rPr');inherit(at(one(rPr,'rStyle'),'val'),st=>cssRun(span,one(st,'rPr')));cssRun(span,rPr);
    for(const c of children(n))if(c.localName!=='rPr')wordInline(span,c,owner);out.append(span);return;
   }
   if(n.localName==='t'){textNode(out,n);return;}
   if(n.localName==='tab'){out.append(dom.createTextNode('\t'));return;}
   if(n.localName==='br'||n.localName==='cr'){out.append(el('br'));if(at(n,'type')==='page')flags.add('word-pagination-unverified');return;}
   if(n.localName==='drawing'||n.localName==='pict'){
    if(desc(n,'anchor').length)flags.add('word-floating-anchor');
    const b=desc(n,'blip')[0],ex=desc(n,'extent')[0];if(!b||!img(out,owner,at(b,'embed'),emu(number(ex,'cx')),emu(number(ex,'cy'))))flags.add('word-graphics-held');return;
   }
   if(['hyperlink','ins','sdt','sdtContent','smartTag','customXml'].includes(n.localName)){for(const c of children(n))wordInline(out,c,owner);return;}
   if(['fldSimple','fldChar','object','footnoteReference','endnoteReference','sym'].includes(n.localName))flags.add('word-field-or-inline-held');
  }
  const wordParagraph=(out,n,owner)=>{const p=el('p','office-preview-paragraph'),pr=one(n,'pPr');inherit(at(one(pr,'pStyle'),'val'),st=>{cssPara(p,one(st,'pPr'));cssRun(p,one(st,'rPr'));});cssPara(p,pr);cssRun(p,one(pr,'rPr'));for(const c of children(n))if(c.localName!=='pPr')wordInline(p,c,owner);out.append(p);};
  const wordBlocks=(out,n,owner)=>{
   for(const c of children(n)){
    if(c.localName==='p'){wordParagraph(out,c,owner);continue;}
    if(c.localName==='tbl'){
     const table=el('table','office-preview-table'),grid=one(c,'tblGrid');if(grid){const cols=el('colgroup');for(const q of children(grid,'gridCol')){const x=el('col'),w=twip(number(q,'w'));if(positive(w,1,3000))x.style.width=w+'px';cols.append(x);}table.append(cols);}
     const tbody=el('tbody'),active=new Map();
     for(const r of children(c,'tr')){const tr=el('tr'),next=new Map();let col=0;for(const tc of children(r,'tc')){
      const p=one(tc,'tcPr'),span=Math.max(1,Math.min(64,number(one(p,'gridSpan'),'val',1))),merge=one(p,'vMerge'),mode=at(merge,'val')??'continue';
      if(merge&&mode!=='restart'&&active.has(col)){const old=active.get(col);old.rowSpan++;next.set(col,old);if(desc(tc,'t').some(x=>x.textContent?.trim()))flags.add('word-merged-continuation-held');col+=span;continue;}
      if(merge&&mode!=='restart')flags.add('word-merged-cell-held');
      const td=el('td');td.colSpan=span;const fill=color(at(one(p,'shd'),'fill'));if(fill)td.style.backgroundColor=fill;wordBlocks(td,tc,owner);tr.append(td);if(merge)next.set(col,td);col+=span;
     }active.clear();for(const x of next)active.set(...x);tbody.append(tr);}table.append(tbody);out.append(table);continue;
    }
    if(['sdt','sdtContent','ins','body','hdr','ftr','footnote','endnote'].includes(c.localName)){wordBlocks(out,c,owner);continue;}
    if(!['sectPr','tcPr','tblPr','tblGrid','trPr'].includes(c.localName))flags.add('word-block-held');
   }
  };
  if(type==='docx'){
   const owner='word/document.xml',d=docFor(owner,side),body=desc(d,'body')[0];if(!body)throw Error('word body');
   const sheet=el('article','office-preview-word-page'),sect=one(body,'sectPr'),size=one(sect,'pgSz'),margin=one(sect,'pgMar'),w=twip(number(size,'w',12240));
   if(positive(w,300,3000))sheet.style.width=w+'px';for(const k of ['top','bottom','left','right']){const v=twip(number(margin,k,1440));if(positive(v,0,500))sheet.style['padding'+k[0].toUpperCase()+k.slice(1)]=v+'px';}
   flags.add('word-pagination-unverified');wordBlocks(sheet,body,owner);host.append(sheet);
   for(const part of Object.keys(raw).filter(n=>/^word\/(?:header\d+|footer\d+|footnotes|endnotes)\.xml$/u.test(n)).sort()){
    const supplementary=el('article','office-preview-word-page');label(supplementary,part.replace(/^word\//u,'').replace(/\.xml$/u,''));wordBlocks(supplementary,docFor(part,side)?.documentElement,part);host.append(supplementary);flags.add('word-header-footer-position-unverified');
   }
  }
  const pptParagraph=(out,n)=>{const p=el('p','office-preview-paragraph'),pr=one(n,'pPr');cssPara(p,pr,true);cssRun(p,one(pr,'defRPr'),true);for(const c of children(n)){if(c.localName==='br'){p.append(el('br'));continue;}if(!['r','fld'].includes(c.localName))continue;const sp=el('span','office-preview-run');cssRun(sp,one(c,'rPr'),true);for(const t of children(c,'t'))textNode(sp,t);p.append(sp);}out.append(p);};
  function pptShape(out,shape,owner,geometry){
   const tag=shape.localName;if(['nvGrpSpPr','grpSpPr'].includes(tag))return;
   const x=one(one(shape,'spPr'),'xfrm')??one(one(shape,'grpSpPr'),'xfrm')??one(shape,'xfrm'),o=one(x,'off'),e=one(x,'ext');
   const px=number(o,'x'),py=number(o,'y'),w=number(e,'cx'),h=number(e,'cy'),placed=!!x&&positive(w,1,50000000)&&positive(h,1,50000000)&&geometry.w>0&&geometry.h>0;
   const box=el('div',placed?'office-preview-slide-shape':'office-preview-unpositioned');if(placed){
    box.style.left=((px-geometry.x)/geometry.w*100)+'%';box.style.top=((py-geometry.y)/geometry.h*100)+'%';box.style.width=w/geometry.w*100+'%';box.style.height=h/geometry.h*100+'%';const rot=number(x,'rot')/60000;if(rot)box.style.transform='rotate('+rot+'deg)';
   }else flags.add('ppt-placeholder-position-held');
   const fill=color(at(one(one(one(shape,'spPr'),'solidFill'),'srgbClr'),'val'));if(fill)box.style.backgroundColor=fill;
   const line=color(at(one(one(one(one(shape,'spPr'),'ln'),'solidFill'),'srgbClr'),'val'));if(line)box.style.border='1px solid '+line;
   if(tag==='sp'||tag==='cxnSp'){
    const tx=one(shape,'txBody');if(tx)for(const p of children(tx,'p'))pptParagraph(box,p);else if(tag==='cxnSp')flags.add('ppt-connector-held');
    const geom=one(one(shape,'spPr'),'prstGeom');if(geom&&at(geom,'prst')!=='rect')flags.add('ppt-nonrectangular-shape-held');
   }else if(tag==='pic'){
    const b=desc(shape,'blip')[0],n=b&&img(box,owner,at(b,'embed'),0,0);if(n){n.style.width='100%';n.style.height='100%';n.style.objectFit='fill';if(desc(shape,'srcRect').length)flags.add('ppt-picture-crop-held');}
   }else if(tag==='grpSp'){
    const co=one(x,'chOff'),ce=one(x,'chExt'),g={x:number(co,'x'),y:number(co,'y'),w:number(ce,'cx'),h:number(ce,'cy')};if(!placed||!g.w||!g.h)flags.add('ppt-group-transform-held');
    else for(const child of children(shape))pptShape(box,child,owner,g);
   }else if(tag==='graphicFrame'){
    const t=desc(shape,'tbl')[0];if(!t)flags.add('ppt-chart-or-graphic-held');else{
     const table=el('table','office-preview-table'),tbody=el('tbody');for(const r of children(t,'tr')){const tr=el('tr');for(const c of children(r,'tc')){const td=el('td');td.colSpan=Math.max(1,Math.min(64,number(c,'gridSpan',1)));td.rowSpan=Math.max(1,Math.min(64,number(c,'rowSpan',1)));if(at(c,'hMerge')==='1'||at(c,'vMerge')==='1')continue;for(const p of children(one(c,'txBody'),'p'))pptParagraph(td,p);tr.append(td);}tbody.append(tr);}table.append(tbody);box.append(table);
    }
   }else flags.add('ppt-shape-held');
   out.append(box);
  }
  if(type==='pptx'){
   const pres=docFor('ppt/presentation.xml','source'),size=desc(pres,'sldSz')[0],geometry={x:0,y:0,w:number(size,'cx'),h:number(size,'cy')};if(!geometry.w||!geometry.h)throw Error('ppt size');
   const slides=orderedSlides.length?orderedSlides:Object.keys(raw).filter(p=>/^ppt\/slides\/slide\d+\.xml$/u.test(p)).sort((a,b)=>Number(a.match(/(\d+)\.xml$/)[1])-Number(b.match(/(\d+)\.xml$/)[1]));
   for(const [i,owner] of slides.entries()){
    const d=docFor(owner,side),tree=desc(d,'spTree')[0];if(!tree){flags.add('ppt-slide-held');continue;}const section=el('article','office-preview-slide-section');label(section,'投影片 '+(i+1));const slide=el('div','office-preview-slide');slide.style.aspectRatio=geometry.w+' / '+geometry.h;slide.style.width=emu(geometry.w)+'px';const bg=color(at(desc(desc(d,'bg')[0],'srgbClr')[0],'val'));if(bg)slide.style.backgroundColor=bg;
    if([...rels(owner).values()].some(r=>r.type.endsWith('/slideLayout')))flags.add('ppt-master-layout-unverified');
    for(const shape of children(tree))pptShape(slide,shape,owner,geometry);section.append(slide);
    const note=[...rels(owner).values()].find(r=>r.type.endsWith('/notesSlide'));if(note){const extra=el('div','office-preview-notes');label(extra,'講者備忘稿');for(const p of desc(docFor(note.path,side),'p'))if(/drawingml\/(?:2006\/)?main$/u.test(p.namespaceURI??''))pptParagraph(extra,p);section.append(extra);}
    host.append(section);
   }
  }
  if(type==='xlsx'){
   const workbook=docFor('xl/workbook.xml','source'),shared=desc(docFor('xl/sharedStrings.xml',side),'si'),styles=docFor('xl/styles.xml','source'),xfs=children(desc(styles,'cellXfs')[0],'xf'),fonts=children(desc(styles,'fonts')[0],'font'),fills=children(desc(styles,'fills')[0],'fill'),sheets=desc(workbook,'sheet');
   for(const [idx,sh] of sheets.entries()){
    const owner=relationship('xl/workbook.xml',at(sh,'id'));if(!owner){flags.add('xlsx-sheet-relationship-held');continue;}const d=docFor(owner,side),sheetData=desc(d,'sheetData')[0];if(!sheetData){flags.add('xlsx-sheet-held');continue;}
    const section=el('article','office-preview-sheet');label(section,at(sh,'name')??'工作表 '+(idx+1));const table=el('table','office-preview-table office-preview-grid'),colGroup=el('colgroup'),tbody=el('tbody');
    let index=sheetIndexes.get(d);if(!index){
     const cells=new Map(),rowMap=new Map(),merges=[],sourceFlags=new Set();let lastRow=0,lastCol=0;
     const valid=q=>q&&q.row>=0&&q.row<excelRowCount&&q.col>=0&&q.col<excelColumnCount;
     for(const r of children(sheetData,'row')){const ri=number(r,'r')-1;if(!Number.isSafeInteger(ri)||ri<0||ri>=excelRowCount){sourceFlags.add('xlsx-row-held');continue;}rowMap.set(ri,r);lastRow=Math.max(lastRow,ri);
      for(const c of children(r,'c')){const q=cellAddress(at(c,'r'));if(!valid(q)||q.row!==ri){sourceFlags.add('xlsx-cell-held');continue;}const key=q.row+':'+q.col;if(cells.has(key)){sourceFlags.add('xlsx-cell-held');continue;}cells.set(key,c);lastCol=Math.max(lastCol,q.col);}
     }
     for(const m of desc(d,'mergeCell')){const [a,b]=String(at(m,'ref')??'').split(':').map(cellAddress);if(!valid(a)||!valid(b)||b.row<a.row||b.col<a.col){sourceFlags.add('xlsx-merge-held');continue;}
      const rect={row:a.row,col:a.col,endRow:b.row,endCol:b.col};if(merges.some(q=>rect.row<=q.endRow&&q.row<=rect.endRow&&rect.col<=q.endCol&&q.col<=rect.endCol)){sourceFlags.add('xlsx-merge-held');continue;}
      merges.push(rect);lastRow=Math.max(lastRow,b.row);lastCol=Math.max(lastCol,b.col);
     }
     index={cells,rowMap,merges,lastRow,lastCol,sourceFlags};sheetIndexes.set(d,index);
    }
    const {cells,rowMap,merges,lastRow,lastCol,sourceFlags}=index;for(const f of sourceFlags)flags.add(f);
    const cols=desc(d,'col'),format=desc(d,'sheetFormatPr')[0],columnWidth=c=>{const def=cols.find(q=>number(q,'min')<=c+1&&number(q,'max')>=c+1),w=number(def,'width',number(format,'defaultColWidth',8.43));return Math.max(1,Math.round(w*7+5));},rowHeight=r=>Math.max(1,number(rowMap.get(r),'ht',number(format,'defaultRowHeight',15))*4/3);
    const anchor=sheetWindows.get(owner)??{row:0,col:0},view=officeSheetWindow({lastRow,lastCol,...anchor,rowHeight,columnWidth,viewportWidth:viewport.width,viewportHeight:viewport.height});
    if(!view){flags.add('xlsx-sheet-window-held');continue;}
    const {row:rowStart,col:colStart,endRow,endCol}=view;
    if(rowStart>0||colStart>0||endRow<lastRow||endCol<lastCol){
     windowed.add(owner);
     const nav=el('div','office-preview-sheet-navigation'),row=el('input'),col=el('input'),go=el('button');row.type=col.type='number';row.min=col.min='1';row.max=String(lastRow+1);col.max=String(lastCol+1);row.value=String(rowStart+1);col.value=String(colStart+1);
     label(nav,'目前列 '+(rowStart+1)+'–'+(endRow+1)+'／'+(lastRow+1)+'；欄 '+(colStart+1)+'–'+(endCol+1)+'／'+(lastCol+1));go.type='button';go.textContent='跳至指定列／欄';
     row.setAttribute?.('aria-label','工作表起始列');col.setAttribute?.('aria-label','工作表起始欄');go.onclick=()=>moveWindow(owner,Number(row.value)-1,Number(col.value)-1,lastRow,lastCol);
     nav.append(row,col,go);
     for(const [text,r,c,disabled] of [['上一區列',Math.max(0,rowStart-(endRow-rowStart+1)),colStart,rowStart===0],['下一區列',endRow+1,colStart,endRow===lastRow],['上一區欄',rowStart,Math.max(0,colStart-(endCol-colStart+1)),colStart===0],['下一區欄',rowStart,endCol+1,endCol===lastCol]]){const button=el('button');button.type='button';button.textContent=text;button.disabled=disabled;button.onclick=()=>moveWindow(owner,r,c,lastRow,lastCol);nav.append(button);}
     section.append(nav);
    }
    const covered=new Map(),windowMerges=new Map();
    for(const merge of merges){const projected=officeSheetMergeWindow(merge,view);if(!projected)continue;const {row,col,rows,cols:span,ownerRow,ownerCol}=projected,key=row+':'+col;windowMerges.set(key,{row:rows,col:span,owner:ownerRow+':'+ownerCol});for(let r=row;r<row+rows;r++)for(let c=col;c<col+span;c++)if(r!==row||c!==col)covered.set(r+':'+c,true);}
    for(let c=colStart;c<=endCol;c++){const col=el('col');col.style.width=columnWidth(c)+'px';colGroup.append(col);}
    for(let r=rowStart;r<=endRow;r++){const tr=el('tr');tr.style.height=rowHeight(r)+'px';for(let c=colStart;c<=endCol;c++){
     const key=r+':'+c;if(covered.has(key))continue;const td=el('td'),merge=windowMerges.get(key),cell=cells.get(merge?.owner??key);td.dataset.officeCell=merge?.owner??key;if(merge){td.rowSpan=merge.row;td.colSpan=merge.col;}
     if(cell){const xf=xfs[number(cell,'s')],f=fonts[number(xf,'fontId')],fill=fills[number(xf,'fillId')];if(f){
      if(token(f,'b'))td.style.fontWeight='bold';if(token(f,'i'))td.style.fontStyle='italic';const fc=color(String(at(one(f,'color'),'rgb')??'').slice(-6));if(fc)td.style.color=fc;const size=number(one(f,'sz'),'val');if(positive(size,4,200))td.style.fontSize=size+'pt';const name=font(at(one(f,'name'),'val'));if(name)td.style.fontFamily=name;
     }const bg=color(String(at(desc(fill,'fgColor')[0],'rgb')??'').slice(-6));if(bg)td.style.backgroundColor=bg;const align=one(xf,'alignment'),h=at(align,'horizontal');if(['left','right','center','justify'].includes(h))td.style.textAlign=h;if(at(align,'wrapText')==='1')td.style.whiteSpace='pre-wrap';
      const formula=one(cell,'f'),v=one(cell,'v'),t=at(cell,'t');if(formula){td.dataset.officeFormula='cached-only';if(v)textNode(td,v);else td.append(dom.createTextNode('（未儲存計算結果）'));}
      else if(t==='s'){const si=shared[Number(v?.textContent)];if(si)for(const q of desc(si,'t').filter(x=>x.parentNode?.localName!=='rPh'))textNode(td,q);else flags.add('xlsx-shared-string-held');}
      else if(t==='inlineStr'){for(const q of desc(one(cell,'is'),'t').filter(x=>x.parentNode?.localName!=='rPh'))textNode(td,q);}
      else if(v)textNode(td,v);
      if(xf&&number(xf,'numFmtId')>0&&t!=='s'&&t!=='inlineStr')flags.add('xlsx-number-format-unverified');
     }tr.append(td);
    }tbody.append(tr);}table.append(colGroup,tbody);const grid=el('div','office-preview-sheet-grid');grid.append(table);
    const drawing=desc(d,'drawing')[0],drawOwner=drawing&&relationship(owner,at(drawing,'id'));if(drawOwner){const dd=docFor(drawOwner,side);for(const anchor of children(dd?.documentElement)){
     if(anchor.localName!=='twoCellAnchor'){flags.add('xlsx-drawing-anchor-held');continue;}const a=one(anchor,'from'),b=one(anchor,'to'),sum=(start,end,size)=>{let n=0;for(let i=start;i<end;i++)n+=size(i);return n;},coord=(q,axis,size,start,max)=>{const ix=Number(one(q,axis)?.textContent),off=Number(one(q,axis+'Off')?.textContent);if(!Number.isInteger(ix)||ix<0||ix>max||!Number.isFinite(off))return null;return (ix>=start?sum(start,ix,size):-sum(ix,start,size))+emu(off);},x=coord(a,'col',columnWidth,colStart,excelColumnCount),y=coord(a,'row',rowHeight,rowStart,excelRowCount),right=coord(b,'col',columnWidth,colStart,excelColumnCount),bottom=coord(b,'row',rowHeight,rowStart,excelRowCount),blip=desc(anchor,'blip')[0];
     if([x,y,right,bottom].some(v=>v===null)||right<=x||bottom<=y||!blip){flags.add('xlsx-drawing-held');continue;}
     const width=sum(colStart,endCol+1,columnWidth),height=sum(rowStart,endRow+1,rowHeight);if(right<=0||bottom<=0||x>=width||y>=height)continue;
     const n=img(grid,drawOwner,at(blip,'embed'),right-x,bottom-y);if(n){n.style.position='absolute';n.style.left=x+'px';n.style.top=y+'px';}

    }}else if(drawing)flags.add('xlsx-drawing-held');
    section.append(grid);host.append(section);
   }
  }
 }
 // Browser DOM custody: mutations queued in the same task are drained
 // synchronously before receipt/readback. Only the exact target Text nodes
 // touched by a current unit update are permitted. Ancestor removals are
 // watched separately without reacting to unrelated sibling changes.
 const actualChildren=n=>Array.from(n?.childNodes??n?.children??[]);
 const mountedTextCurrent=(host,text)=>host?.isConnected===true&&text?.isConnected===true&&host.contains(text);
 function drainMounted(expected=null){
  const m=mounted;if(!m?.valid)return false;
  try{return m.checkRecords(m.observer?.takeRecords()??[],expected);}catch{return m.valid=false;}
 }
 function mountedCurrent(explicit=false){
  const m=mounted;if(!m?.valid)return false;
  try{
   if(m.before.isConnected!==true||m.after.isConnected!==true||m.before.ownerDocument!==m.dom||m.after.ownerDocument!==m.dom||m.before.parentNode!==m.beforeParent||m.after.parentNode!==m.afterParent||!drainMounted())return m.valid=false;
   // Controlled DOM/no-MutationObserver fallback: explicit readback checks
   // current actual text and root identity, not stale cached mapped counts.
   if(explicit){
    for(const [part,doc] of trackedParts)if(working.get(part)!==doc)return m.valid=false;
    // XML edits are outside the mounted HTML MutationObserver. Explicit
    // receipt/readback must also reject same-document owner replacement.
    for(const r of tracked.values())if(!ownerCurrent(r))return m.valid=false;
   }
   if(explicit){
    if(!m.observer&&[m.before,m.after].some((host,i)=>{const kids=actualChildren(host);return kids.length!==m.roots[i].length||kids.some((n,j)=>n!==m.roots[i][j]);}))return m.valid=false;
    // Native XML is not under the HTML MutationObserver: even the same
    // live owner can drift in value without a delivered preview notification.
    for(const [,r] of tracked){
     const sd=docFor(r.part,'source'),pairs=[[m.before,m.sourceMap,r.paths.map(p=>nodeAt(sd,p))],[m.after,m.targetMap,r.nodes]];
     for(const [host,map,nodes] of pairs)for(const n of nodes)for(const t of map.get(n)??[])if(!mountedTextCurrent(host,t)||t.data!==n?.textContent)return m.valid=false;
    }
   }
   return true;
  }catch{return m.valid=false;}
 }
 function mountCustody(before,after,sourceMap,targetMap,flags,windowed){
  const dom=before.ownerDocument,ancestors=new Set(),roots=[actualChildren(before),actualChildren(after)];
  for(const host of [before,after])for(let n=host.parentNode;n;n=n.parentNode)ancestors.add(n);
  const m={before,after,dom,beforeParent:before.parentNode,afterParent:after.parentNode,roots,sourceMap,targetMap,coverageHeld:Object.freeze(dedup([...flags]).sort()),windowed:windowed.size>0,unitStates:new Map(),totals:{sourceMapped:0,targetMapped:0,translatedUnits:0,translatedVisible:0},valid:true,observer:null,checkRecords(records,expected=null){
   if(!m.valid)return false;
   for(const record of records){
    if(record.type==='characterData'&&expected?.has(record.target)&&mountedTextCurrent(after,record.target))continue;
    if(record.type==='childList'&&ancestors.has(record.target)&&!before.contains(record.target)&&!after.contains(record.target)){
     const changed=[...record.addedNodes,...record.removedNodes];if(!changed.some(n=>n===before||n===after||ancestors.has(n)))continue;
    }
    return m.valid=false;
   }
   return true;
  }};
  const Observer=dom.defaultView?.MutationObserver??globalThis.MutationObserver;
  if(typeof Observer==='function'){
   m.observer=new Observer(records=>m.checkRecords(records));
   for(const host of [before,after])m.observer.observe(host,{childList:true,subtree:true,characterData:true,attributes:true});
   for(const parent of ancestors)m.observer.observe(parent,{childList:true});
  }
  return m;
 }
 // One actual mounted mapping census. Subsequent source-bound commits
 // update only their own receipt state; redraw/readback never rescan every
 // unit or re-render the entire Office document.
 function refreshUnit(unit){
  const r=tracked.get(unit);if(!mounted||!r)return;
  const previous=mounted.unitStates.get(unit),sd=docFor(r.part,'source'),originalNodes=r.paths.map(p=>nodeAt(sd,p));
  const sourceOK=r.sourceExact&&originalNodes.every(n=>n&&mounted.sourceMap.get(n)?.length&&mounted.sourceMap.get(n).every(t=>mountedTextCurrent(mounted.before,t)&&t.data===n.textContent))&&originalNodes.map(n=>n?.textContent??'').join('')===r.source;
  const targetOK=r.sourceExact&&ownerCurrent(r)&&r.nodes.every(n=>mounted.targetMap.get(n)?.length&&mounted.targetMap.get(n).every(t=>mountedTextCurrent(mounted.after,t)&&t.data===n.textContent));
  const translated=r.target!==null,visible=translated&&targetOK&&r.nodes.map(n=>n.textContent).join('')===r.target;
  const next={sourceMapped:Number(sourceOK),targetMapped:Number(targetOK),translatedUnits:Number(translated),translatedVisible:Number(visible)};
  for(const k of Object.keys(next))mounted.totals[k]+=next[k]-(previous?.[k]??0);
  mounted.unitStates.set(unit,next);
 }
 function receipt(){
  if(!mountedCurrent(true))return null;
  return Object.freeze({schema:'office-layout-preview-v1',type,revision,sourceUnits:tracked.size,...mounted.totals,coverageHeld:mounted.coverageHeld,windowed:mounted.windowed,originalFormatVerified:false,physicalAcceptance:'held'});
 }
 function renderOfficeComparison({before,after,current=()=>true,onWindowChange}={}){
  if(!before||!after||before===after||before.ownerDocument!==after.ownerDocument||before.isConnected!==true||after.isConnected!==true||typeof current!=='function'||!current())return null;
  if(mounted?.before===before&&mounted?.after===after){const exact=receipt();if(exact)return exact;}
  invalidate();const dom=before.ownerDocument,source=dom.createDocumentFragment(),target=dom.createDocumentFragment(),sourceMap=new WeakMap(),targetMap=new WeakMap(),flags=new Set(),windowed=new Set();
  const sizes=[before,after].map(n=>({width:n.clientWidth||n.getBoundingClientRect?.().width||dom.defaultView?.innerWidth||0,height:n.clientHeight||n.getBoundingClientRect?.().height||dom.defaultView?.innerHeight||0}));
  const sharedSize=k=>{const values=sizes.map(x=>x[k]).filter(n=>Number.isFinite(n)&&n>0);return values.length?Math.min(...values):0;},viewport={width:sharedSize('width'),height:sharedSize('height')};
  const moveWindow=(part,row,col,lastRow,lastCol)=>{if(!mountedCurrent()||!current()||!Number.isSafeInteger(row)||!Number.isSafeInteger(col)||row<0||col<0||row>lastRow||col>lastCol)return;sheetWindows.set(part,{row,col});invalidate();const next=renderOfficeComparison({before,after,current,onWindowChange});try{onWindowChange?.(next);}catch{}};
  try{renderSide(source,'source',sourceMap,flags,viewport,moveWindow,windowed);renderSide(target,'target',targetMap,flags,viewport,moveWindow,windowed);if(!current()){invalidate();return null;}before.replaceChildren(source);after.replaceChildren(target);mounted=mountCustody(before,after,sourceMap,targetMap,flags,windowed);for(const unit of tracked.keys())refreshUnit(unit);return receipt();}
  catch{invalidate();return null;}
 }
 return Object.freeze({track,notify,renderOfficeComparison,receipt,close:invalidate});
}
