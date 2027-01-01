import {zipSync,strToU8,strFromU8} from 'fflate';
import {createLocalStructuredDocument} from './local-structured-document.mjs';
const ns={office:'urn:oasis:names:tc:opendocument:xmlns:office:1.0',text:'urn:oasis:names:tc:opendocument:xmlns:text:1.0',table:'urn:oasis:names:tc:opendocument:xmlns:table:1.0',draw:'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',presentation:'urn:oasis:names:tc:opendocument:xmlns:presentation:1.0',style:'urn:oasis:names:tc:opendocument:xmlns:style:1.0',fo:'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',svg:'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0',xlink:'http://www.w3.org/1999/xlink'};
const mime={odt:'application/vnd.oasis.opendocument.text',ods:'application/vnd.oasis.opendocument.spreadsheet',odp:'application/vnd.oasis.opendocument.presentation'};
const is=(n,s,k)=>n?.namespaceURI===ns[s]&&n.localName===k;
const a=(n,s,k)=>n?.getAttributeNS(ns[s],k)??null;
const find=(n,s,k)=>Array.from(n?.getElementsByTagNameNS?.(ns[s],k)??[]);
const children=n=>Array.from(n?.children??[]);
const textParagraph=n=>is(n,'text','p')||is(n,'text','h');
const serialized=n=>new XMLSerializer().serializeToString(n);
const num=s=>/^\d+$/u.test(s??'')&&Number.isSafeInteger(+s)&&+s>0?+s:1;
const size=s=>/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:cm|mm|in|pt|pc|px|%)$/iu.test(s??'')?s:null;
const physical=s=>{const m=(s??'').match(/^(-?\d+(?:\.\d+)?)(cm|mm|in|pt|pc|px)$/u);return m?+m[1]*({cm:96/2.54,mm:96/25.4,in:96,pt:96/72,pc:16,px:1})[m[2]]:null;};
const paint=s=>/^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/iu.test(s??'')?s:null;
const pathSafe=s=>typeof s==='string'&&s.length>0&&!/[:\\?#%\u0000-\u001f]/u.test(s)&&!s.startsWith('/')&&!s.split('/').includes('..')?s.replace(/^\.\//u,''):null;
const imageType=p=>/\.png$/iu.test(p)?'image/png':/\.jpe?g$/iu.test(p)?'image/jpeg':/\.gif$/iu.test(p)?'image/gif':/\.webp$/iu.test(p)?'image/webp':/\.bmp$/iu.test(p)?'image/bmp':null;
function styleBook(docs){const by=new Map();for(const d of docs)for(const n of find(d,'style','style')){const name=a(n,'style','name');if(name)by.set(name,n);}
 function apply(out,name,seen=new Set()){if(!name||seen.has(name)||!by.has(name))return;seen.add(name);const n=by.get(name);apply(out,a(n,'style','parent-style-name'),seen);for(const p of children(n)){
  for(const [key,prop] of [['font-size','fontSize'],['margin-left','marginLeft'],['margin-right','marginRight'],['margin-top','marginTop'],['margin-bottom','marginBottom'],['text-indent','textIndent'],['min-height','minHeight'],['padding','padding']]){const v=size(a(p,'fo',key));if(v)out.style[prop]=v;}
  for(const [key,prop] of [['color','color'],['background-color','backgroundColor']]){const v=paint(a(p,'fo',key));if(v)out.style[prop]=v;}
  if(['bold','normal'].includes(a(p,'fo','font-weight')))out.style.fontWeight=a(p,'fo','font-weight');if(['italic','normal','oblique'].includes(a(p,'fo','font-style')))out.style.fontStyle=a(p,'fo','font-style');
  const align=a(p,'fo','text-align');if(['center','left','right','justify','start','end'].includes(align))out.style.textAlign=align;
  if(a(p,'style','text-underline-style')&&a(p,'style','text-underline-style')!=='none')out.style.textDecoration='underline';
  const font=a(p,'fo','font-family')??a(p,'style','font-name');if(font&&/^[\p{L}\p{N}\s.,_'"-]+$/u.test(font))out.style.fontFamily=font;
  const w=size(a(p,'style','column-width')),h=size(a(p,'style','row-height'));if(w)out.style.width=w;if(h)out.style.height=h;
  const border=a(p,'fo','border');if(border&&/^(?:none|\d+(?:\.\d+)?(?:cm|mm|in|pt|px) (?:solid|dashed|dotted|double) #[0-9a-f]{6})$/iu.test(border))out.style.border=border;
 }}return apply;
}
function paragraphOwner(n){
 const pieces=[],parts=[],styles=[];let safe=true;
 const read=(v,style='')=>{
  if(v.nodeType===3||v.nodeType===4){pieces.push(v.data);parts.push(v);styles.push(style);return;}
  if(textParagraph(v)&&v!==n){safe=false;return;}
  if(is(v,'text','span'))style+='|'+(a(v,'text','style-name')??'');
  else if(is(v,'text','s')){pieces.push(' '.repeat(num(a(v,'text','c'))));safe=false;return;}
  else if(is(v,'text','tab')){pieces.push('\t');safe=false;return;}
  else if(is(v,'text','line-break')){pieces.push('\n');safe=false;return;}
  else if(v!==n){safe=false;if(is(v,'draw','frame')||is(v,'office','annotation'))return;}
  for(const z of Array.from(v.childNodes??[]))read(z,style);
 };read(n);
 const source=pieces.join('');const native=safe&&parts.length>0&&new Set(styles).size===1&&parts.map(z=>z.data).join('')===source;
 return {source,native,parts};
}
export function odfLayout(bytes,type,{zip,xml}){
 const ar=zip(bytes);if(!ar['content.xml']||!ar.mimetype||strFromU8(ar.mimetype).trim()!==mime[type])throw Error('ODF 文件類型與原始封裝不符。');
 const content=xml(ar['content.xml'],'content.xml'),sty=ar['styles.xml']?xml(ar['styles.xml'],'styles.xml'):null;
 const root=children(find(content,'office','body')[0]).find(n=>is(n,'office',type==='odt'?'text':type==='ods'?'spreadsheet':'presentation'));if(!root)throw Error('無法讀取 ODF 文件正文。');
 const apply=styleBook([sty,content].filter(Boolean)),ownerRows=new Map();
 const isFormula=n=>{for(let x=n;x&&x!==root;x=x.parentNode)if(is(x,'table','table-cell')&&(a(x,'table','formula')||['float','currency','percentage','boolean','date','time'].includes(a(x,'office','value-type'))))return true;return false;};
 const build=(node,add)=>{for(const p of [...find(node,'text','p'),...find(node,'text','h')].sort((a,b)=>a.compareDocumentPosition(b)&2?1:-1)){
   if(isFormula(p))continue;const owner=paragraphOwner(p);if(!owner.source.trim())continue;const original=owner.parts.map(n=>n.data),clone=p.cloneNode(true);let snap=serialized(p);
   const row=add(owner.source,{identity:[ownerRows.size,a(p,'text','style-name')],native:owner.native,current:()=>p.ownerDocument===content&&content.documentElement.contains(p)&&serialized(p)===snap,set(value){
    if(!owner.native)return false;for(let i=0;i<owner.parts.length;i++)owner.parts[i].data=value===null?original[i]:i===0?value:'';snap=serialized(p);return true;
   }});ownerRows.set(p,{row,clone});
  }return node;};
 const sections=(type==='odt'?[root]:children(root).filter(n=>is(n,type==='ods'?'table':'draw',type==='ods'?'table':'page'))).map((node,i)=>({label:type==='odt'?'ODF 文字文件':(type==='ods'?'工作表 ':'投影片 ')+(a(node,type==='ods'?'table':'draw','name')??i+1),build:add=>build(node,add)}));
 function draw(host,model,h){
  const make=tag=>h.dom.createElement(tag);
  function inline(out,n){
   if(n.nodeType===3||n.nodeType===4){out.append(h.dom.createTextNode(n.data));return;}
   if(is(n,'text','span')||is(n,'text','a')){const span=make('span');apply(span,a(n,'text','style-name'));for(const c of Array.from(n.childNodes))inline(span,c);out.append(span);return;}
   if(is(n,'text','line-break')){out.append(make('br'));return;}if(is(n,'text','tab')){out.append(h.dom.createTextNode('\t'));return;}
   if(is(n,'text','s')){out.append(h.dom.createTextNode(' '.repeat(num(a(n,'text','c')))));return;}
   if(is(n,'draw','frame')||is(n,'draw','image')){blocks(out,n);return;}
   for(const c of Array.from(n.childNodes??[]))inline(out,c);
  }
  function paragraph(out,p){const tag=is(p,'text','h')?'h3':'p',el=make(tag),known=ownerRows.get(p);apply(el,a(p,'text','style-name'));el.style.whiteSpace='pre-wrap';
   if(known){const row=known.row,version=h.side==='source'?known.clone:p;
    if(h.side==='target'&&row.target!==null&&!row.placed){for(const c of Array.from(known.clone.childNodes))inline(el,c);const note=make('span');note.className='office-preview-unpositioned';note.textContent='［完整譯文，原有樣式位置待核對］'+row.target;el.append(note);h.held('mixed-style-or-protected-reading');}
    else for(const c of Array.from(version.childNodes))inline(el,c);
   }else for(const c of Array.from(p.childNodes))inline(el,c);
   out.append(el);
  }
  function table(out,node){const t=make('table');t.className='office-preview-table';const body=make('tbody');
   for(const r of find(node,'table','table-row')){
    // Nested tables own their own rows; only this table's native rows.
    let parent=r.parentElement;while(parent&&!is(parent,'table','table'))parent=parent.parentElement;if(parent!==node)continue;
    const tr=make('tr'),repeat=num(a(r,'table','number-rows-repeated'));if(repeat>1){tr.title='原稿重複 '+repeat+' 列';h.held('odf-repeated-row-view');}
    for(const cell of children(r)){
     if(is(cell,'table','covered-table-cell'))continue;if(!is(cell,'table','table-cell'))continue;
     const td=make('td'),cols=num(a(cell,'table','number-columns-spanned')),rs=num(a(cell,'table','number-rows-spanned')),rep=num(a(cell,'table','number-columns-repeated'));td.colSpan=cols;td.rowSpan=rs;if(td.colSpan!==cols||td.rowSpan!==rs)h.held('odf-native-span-preview');
     if(rep>1){td.title='原稿重複 '+rep+' 欄';h.held('odf-repeated-column-view');}apply(td,a(cell,'table','style-name'));
     if(!children(cell).length&&a(cell,'office','value')!==null)td.textContent=a(cell,'office','value');
     else for(const c of children(cell))blocks(td,c);tr.append(td);
    }body.append(tr);
   }t.append(body);out.append(t);
  }
  function blocks(out,node){
   if(textParagraph(node)){paragraph(out,node);return;}if(is(node,'table','table')){table(out,node);return;}
   if(is(node,'draw','image')){const path=pathSafe(a(node,'xlink','href')),m=path&&imageType(path);if(m&&ar[path])h.image(out,ar[path],m,{maxWidth:'100%',maxHeight:'100%'});else h.held('odf-embedded-graphic-held');return;}
   if(is(node,'draw','frame')){const el=make('div');const w=size(a(node,'svg','width')),hh=size(a(node,'svg','height')),xx=size(a(node,'svg','x')),yy=size(a(node,'svg','y'));if(w)el.style.width=w;if(hh)el.style.minHeight=hh;if(type==='odp'&&xx&&yy){el.style.position='absolute';el.style.left=xx;el.style.top=yy;}else if(xx||yy)h.held('odf-floating-frame-approximate');for(const c of children(node))blocks(el,c);out.append(el);return;}
   if(is(node,'text','list')){const list=make('ul');for(const item of children(node)){const li=make('li');for(const c of children(item))blocks(li,c);list.append(li);}out.append(list);return;}
   if(is(node,'draw','object')||is(node,'draw','plugin')||is(node,'presentation','animations')){h.held('odf-active-or-vector-held');return;}
   if(is(node,'draw','page')){const slide=make('section');slide.className='office-preview-slide';slide.style.overflow='visible';slide.style.position='relative';const master=[...find(sty,'style','master-page'),...find(content,'style','master-page')].find(x=>a(x,'style','name')===a(node,'draw','master-page-name')); const layout=[...find(sty,'style','page-layout'),...find(content,'style','page-layout')].find(x=>a(x,'style','name')===a(master,'style','page-layout-name'));const props=find(layout,'style','page-layout-properties')[0];const hh=size(a(props,'fo','page-height')),ww=size(a(props,'fo','page-width'));const frames=find(node,'draw','frame'),bounds=(axis,extent)=>Math.max(0,...frames.map(f=>{const p=physical(a(f,'svg',axis)),z=physical(a(f,'svg',extent));return p===null||z===null?0:p+z;}));if(hh)slide.style.minHeight=hh;else {const y=bounds('y','height');if(y)slide.style.minHeight=y+'px';}if(ww)slide.style.width=ww;else{const x=bounds('x','width');if(x)slide.style.width=x+'px';}slide.style.maxWidth='none';for(const c of children(node))blocks(slide,c);out.append(slide);h.held('odf-slide-master-approximate');return;}
   for(const c of children(node))blocks(out,c);
  }
  blocks(host,model);
 }
 const sourceHasUnknown=()=>find(root,'draw','image').some(n=>{const path=pathSafe(a(n,'xlink','href'));return !path||!imageType(path)||!ar[path];})||find(root,'draw','object').length>0||find(root,'draw','plugin').length>0;
 return createLocalStructuredDocument({format:type,sections,draw,sourceHasUnknown,coverageHeld:['odf-native-pagination-approximate'],notes:'ODF 本機原文／譯文預覽，保留實際文字、表格、投影片與可讀的檔內圖片；未驗證的複雜樣式保留原文，完整譯文另列。原始封裝不變更。',write(){const output={mimetype:[ar.mimetype,{level:0}]};for(const [k,v] of Object.entries(ar))if(k!=='mimetype')output[k]=k==='content.xml'?strToU8(serialized(content)):v;return {blob:new Blob([zipSync(output,{level:6})],{type:mime[type]})};}});
}
