import {unzipSync,zipSync,strToU8,strFromU8} from 'fflate';
import {PDFDocument} from 'pdf-lib';
import {all,pdfjs} from './read.mjs';
const limit=160*1024*1024;
const childs=(a,n)=>Array.from(a.children).filter(x=>x.localName===n);
const at=(a,n)=>Array.from(a.attributes).find(x=>x.localName===n)?.value;
const wr=(n,v)=>{n.textContent=v;if(/^\s|\s$/u.test(v))n.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');};
function xml(bytes,name){
  const text=strFromU8(bytes);
  if(/<!DOCTYPE|<!ENTITY/iu.test(text))throw Error('拒絕含外部 XML 宣告：'+name);
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('XML 無法解析：'+name);
  return doc;
}
function zip(buf){
  let bytes=0;
  return unzipSync(new Uint8Array(buf),{filter:m=>{
    if(m.name.length>512||m.name.split('/').includes('..'))throw Error('Office 檔含異常路徑。');
    if((bytes+=m.originalSize)>limit)throw Error('Office 檔解壓超過 160 MB。');
    return true;
  }});
}
function group(rows,label,N){
  const out=[];
  for(let i=0;i<rows.length;i+=N)out.push({label:label+' · '+String(i+1)+'–'+Math.min(i+N,rows.length),units:rows.slice(i,i+N)});
  return out;
}
const latin=t=>/[A-Za-z]/u.test(t);
const mime='application/vnd.openxmlformats-officedocument.';
function office(buffer,type){
  const ar=zip(buffer), updates=new Map(), chunks=[];
  const rules=type==='docx'?/^word\/(document|header\d+|footer\d+|footnotes|endnotes)\.xml$/u:/^xl\/(sharedStrings|worksheets\/[^/]+)\.xml$/u;
  const required=type==='docx'?'word/document.xml':'xl/workbook.xml';
  if(!ar[required]||!ar['[Content_Types].xml'])throw Error('不是完整的 '+type.toUpperCase()+' 文件。');
  for(const name of Object.keys(ar).filter(x=>rules.test(x)).sort()) {
    const doc=xml(ar[name],name), items=[];
    if(type==='docx'){
      for(const p of all(doc,'p')){
        // Join adjacent text nodes with identical run styling only.
        let spans=[],prev=null;
        for(const r of childs(p,'r')){
          const props=childs(r,'rPr')[0];
          const style=props?new XMLSerializer().serializeToString(props):'';
          let ts=childs(r,'t');
          for(const t of ts){
            if(prev===style&&spans.length)spans.at(-1).push(t);
            else spans.push([t]);
            prev=style;
          }
          if(!ts.length||r.children.length>ts.length+(props?1:0))prev=null;
        }
        // Handles text inside hyperlinks, drawing text boxes and tracked insertions.
        const claimed=new Set(spans.flat());
        for(const t of all(p,'t'))if(!claimed.has(t)&&t.closest('p')===p&&!t.closest('del'))spans.push([t]);
        for(const ts of spans){
          const text=ts.map(t=>t.textContent).join('');
          if(latin(text))items.push({text,put(v){wr(ts[0],v);for(const t of ts.slice(1))wr(t,'');}});
        }
      }
    }else if(name==='xl/sharedStrings.xml'){
      for(const si of all(doc,'si')){
        const ts=all(si,'t').filter(t=>!t.closest('rPh'));
        for(const t of ts)if(latin(t.textContent))items.push({text:t.textContent,put:v=>wr(t,v)});
      }
    }else{
      for(const cell of all(doc,'c')){
        // Preserve all numeric/string formula cells and cached calculation values.
        if(childs(cell,'f').length)continue;
        if(at(cell,'t')==='inlineStr'){
          const is=childs(cell,'is')[0];if(!is)continue;
          for(const t of all(is,'t').filter(x=>!x.closest('rPh')))if(latin(t.textContent))items.push({text:t.textContent,put:v=>wr(t,v)});
        } else if(at(cell,'t')==='str'){
          const v=childs(cell,'v')[0];if(v&&latin(v.textContent))items.push({text:v.textContent,put:x=>wr(v,x)});
        }
      }
    }
    if(items.length)updates.set(name,doc);
    const label=name==='word/document.xml'?'Word 正文':name==='xl/sharedStrings.xml'?'Excel 共用文字':name;
    chunks.push(...group(items,label, type==='docx'?10:18));
  }
  if(!chunks.length)throw Error('找不到可翻的英文文字；圖片上的文字不屬於文件文字層。');
  return {
    sections:chunks, notes:type==='docx'?'保留現有段落、圖、表格和段落樣式。不同字體的文字會分開翻譯；翻後較長時，Word 可能重新換行、換頁。':'保留工作表、圖片、儲存格、公式與格式。Excel 的欄寬不會被重寫；長譯文可能需要手動調整欄寬。',
    async export(){for(const [n,doc] of updates)ar[n]=strToU8(new XMLSerializer().serializeToString(doc));return new Blob([zipSync(ar,{level:6})],{type:mime+(type==='docx'?'wordprocessingml.document':'spreadsheetml.sheet')});}
  };
}
const pipePDF=()=>({isEvalSupported:false,useWasm:false,useSystemFonts:true,stopAtErrors:true});
async function pdf(buffer,progress){
  const documentBuffer=buffer.slice(0);
  const task=pdfjs.getDocument({...pipePDF(),data:new Uint8Array(buffer)});
  const pd=await task.promise;
  const missing=[],sections=[];
  try {
    if(pd.numPages>400)throw Error('PDF 超過 400 頁，請先分冊。');
    for(let p=1;p<=pd.numPages;p++){
      const pg=await pd.getPage(p);
      const view=pg.getViewport({scale:1});
      if((pg.rotate??0)!==0)throw Error('第 '+p+' 頁使用旋轉紙張；此版不能可靠保留該頁排版。');
      const raw=await pg.getTextContent();
      const units=[];
      let line=[];
      function flush(){
        if(!line.length)return;
        const start=line[0], end=line.at(-1);
        let str=start.str;
        for(let i=1;i<line.length;i++){
          const a=line[i];
          if(str&&!/\s$/u.test(str)&&!/^\s/u.test(a.str))str+=' ';
          str+=a.str;
        }
        const t=str.trim(), h=Math.max(...line.map(k=>Math.hypot(k.transform[2],k.transform[3]),1));
        if(latin(t)&&t.length&&start.dir!=='rtl') {
          if(line.some(k=>Math.abs(k.transform[1])>0.2||Math.abs(k.transform[2])>0.2))throw Error('第 '+p+' 頁有旋轉文字，無法安全自動覆蓋。');
          const endpos=Math.max(...line.map(k=>k.transform[4]+k.width));
          const firstpos=Math.min(...line.map(k=>k.transform[4]));
          units.push({text:t,orig:t,x:firstpos,y:start.transform[5],w:Math.max(endpos-firstpos,1),h,tr:null,put(s){this.tr=s;}});
        }
        line=[];
      }
      for(const k of raw.items){
        if(typeof k.str!=='string')continue;
        const prior=line.at(-1);
        if(prior&&(Math.abs(prior.transform[5]-k.transform[5])>2 || k.transform[4]<prior.transform[4]-2 || k.transform[4]>prior.transform[4]+prior.width+Math.max(11,prior.height*1.5)))flush();
        if(k.str.trim())line.push(k);
        if(k.hasEOL)flush();
      }
      flush();
      if(!raw.items.some(x=>x.str?.trim()))missing.push(p);
      sections.push({label:'PDF 第 '+p+' 頁',p,view,units});
      progress?.(p,pd.numPages);pg.cleanup();
    }
  }finally{await task.destroy();}
  if(missing.length)throw Error('第 '+missing.join('、')+' 頁沒有可選文字。掃描頁先用公司核准的 OCR 轉成文字版再匯入；不會少翻頁面。');
  if(!sections.some(x=>x.units.length))throw Error('沒有可翻譯的英文文字。');
  return {sections,notes:'保留原 PDF 頁面、圖片與圖號，在原文字位置覆蓋中文。圖內沒有文字層的英文不會被替換；無法在合理字級放入的行會保留原文，另列人工排版清單。',async export(){
    const out=await PDFDocument.load(documentBuffer,{updateMetadata:false,throwOnInvalidObject:true});
    const overflow=[];
    for(const s of sections) {
      const page=out.getPage(s.p-1),v=s.view;
      for(const t of s.units) {
        if(!t.tr||t.tr===t.orig)continue;
        // Transparent PNGs embed only the line patch. Original page data and image objects are not rasterized.
        const c=window.document.createElement('canvas');const scale=2.5;
        if(t.w*scale>6400||t.h*scale>1200){overflow.push({page:s.p,source:t.orig,translation:t.tr});continue;}
        c.width=Math.ceil((t.w+.4)*scale);c.height=Math.ceil(t.h*1.12*scale);
        const g=c.getContext('2d');let size=Math.min(c.height*.83,t.h*scale);
        const font=x=>x+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
        g.font=font(size);
        const cap=c.width-.6;const measured=g.measureText(t.tr).width;
        if(measured>cap)size*=cap/measured;
        if(size/scale<Math.min(t.h*.65,7)||size/scale<4.8){overflow.push({page:s.p,source:t.orig,translation:t.tr});continue;}
        g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
        g.fillStyle='#111';g.font=font(size);g.textBaseline='alphabetic';g.fillText(t.tr,.2,c.height*.79);
        const png=await new Promise(r=>c.toBlob(r,'image/png'));
        if(!png)throw Error('無法排版第 '+s.p+' 頁。');
        const img=await out.embedPng(new Uint8Array(await png.arrayBuffer()));
        page.drawImage(img,{x:t.x,y:t.y-t.h*.22,width:c.width/scale,height:c.height/scale});
      }
    }
    return {blob:new Blob([await out.save()],{type:'application/pdf'}),overflow};
  }};
}
export async function openLayout(file,progress){
  const type=file.name.split('.').at(-1).toLowerCase();
  if(!['pdf','docx','xlsx'].includes(type))throw Error('只支援 PDF、DOCX、XLSX；舊 Office 檔請先另存。');
  if(file.size>60*1024*1024)throw Error('檔案超過 60 MB，請先分冊。');
  const bytes=await file.arrayBuffer();
  if(type==='pdf'&&(!strFromU8(new Uint8Array(bytes).slice(0,8)).startsWith('%PDF-')))throw Error('不是可辨識的 PDF。');
  const d=type==='pdf'?await pdf(bytes,progress):office(bytes,type);
  if(d.sections.length===0||!d.sections.some(s=>s.units.length))throw Error('沒有可翻譯的文字。');
  return d;
}
