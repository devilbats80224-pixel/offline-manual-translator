import {createLocalStructuredDocument} from './local-structured-document.mjs';
const destination=new Set('fonttbl colortbl stylesheet info object objdata filetbl header footer headerl headerr footerl footerr footnote annotation fldinst datastore xmlopen xmlclose listtable listoverridetable generator nonshppict shp shppict themeData'.toLowerCase().split(' '));
const unicode=(s,uc=1)=>Array.from(s).map(c=>{if(/[\\{}]/u.test(c))return '\\'+c;if(c==='\n'||c==='\r')return ' ';if(c.charCodeAt(0)<128)return c;return c.split('').map(u=>'\\u'+(u.charCodeAt(0)>32767?u.charCodeAt(0)-65536:u.charCodeAt(0))+'?'.repeat(uc)).join('');}).join('');
const ascii=bytes=>Array.from(new Uint8Array(bytes),v=>String.fromCharCode(v)).join('');
const rawBytes=s=>Uint8Array.from(s,c=>c.charCodeAt(0));
export function rtfLayout(bytes){
 const source=ascii(bytes);if(!/^\s*\{\\rtf\d+/iu.test(source))throw Error('不是有效的 RTF 文件。');
 const runs=[],paragraphs=[],images=[],rows=[];let paragraph=[],row=null,cell=null,stack=[],state={skip:false,b:false,i:false,u:false,fs:null,uc:1,codepage:1252,star:false},depth=0,start=null,current='',runStyle=null,runEnd=0,ignore=0,pict=null;
 const decoder=()=>{try{return new TextDecoder(({950:'big5',932:'shift_jis',936:'gbk',949:'euc-kr',65001:'utf-8'})[state.codepage]??'windows-'+state.codepage,{fatal:true});}catch{throw Error('RTF 字碼頁尚未支援：'+state.codepage);}};
 const commit=()=>{if(start!==null){const run={source:current,start,end:runEnd,style:runStyle};runs.push(run);paragraph.push(run);start=null;current='';runStyle=null;}};
 const push=(s,a,b)=>{if(state.skip||!s)return;const signature=[state.b,state.i,state.u,state.fs,state.uc].join('|');if(start!==null&&(runEnd!==a||runStyle.key!==signature))commit();if(start===null){start=a;runStyle={key:signature,b:state.b,i:state.i,u:state.u,fs:state.fs,uc:state.uc};}current+=s;runEnd=b;};
 const flush=()=>{commit();if(paragraph.length){const block={kind:'p',runs:paragraph};if(cell)cell.push(block);else paragraphs.push(block);paragraph=[];}};
 const endCell=()=>{flush();if(row){row.push(cell??[]);cell=[];}};
 const endRow=()=>{if(cell?.length)endCell();if(row){paragraphs.push({kind:'table',rows:[row]});row=null;cell=null;}};
 for(let i=0;i<source.length;){const pos=i,c=source[i++];
  if(c==='{'){commit();stack.push({...state});depth++;state={...state,star:false};continue;}
  if(c==='}'){commit();if(pict?.depth===depth){const valid=/^[0-9a-f\s]+$/iu.test(pict.hex),raw=pict.hex.replace(/\s/gu,'');if(valid&&raw.length&&!(raw.length%2)&&pict.mime){const asset={kind:'image',bytes:Uint8Array.from(raw.match(/../gu),v=>parseInt(v,16)),mime:pict.mime};flush();if(cell)cell.push(asset);else paragraphs.push(asset);images.push(asset);}pict=null;}if(!stack.length)throw Error('RTF 群組不完整。');state=stack.pop();depth--;continue;}
  if(c==='\\'){
   const m=source.slice(i).match(/^([A-Za-z]+)(-?\d+)? ?/u);
   if(m){const name=m[1].toLowerCase(),arg=m[2]===undefined?null:Number(m[2]);i+=m[0].length;const end=i;
    if(name==='bin'){commit();if(arg===null||arg<0||!Number.isSafeInteger(arg)||i+arg>source.length)throw Error('RTF 二進位資料長度不符。');i+=arg;continue;}
    if(name==='pict'&&!state.skip){commit();pict={depth,hex:'',mime:null};state.skip=true;continue;}
    if(pict){if(name==='pngblip')pict.mime='image/png';if(name==='jpegblip')pict.mime='image/jpeg';continue;}
    if(state.star||destination.has(name)){commit();state.skip=true;state.star=false;continue;}
    if(state.skip)continue;
    if(name==='u'&&arg!==null){let j=end;for(let k=0;k<state.uc&&j<source.length;k++){if(source[j]==='\\'&&source[j+1]==="'")j+=4;else if(source[j]==='\\'&&/[{}\\]/u.test(source[j+1]))j+=2;else if(/[{}\\]/u.test(source[j]))break;else j++;}push(String.fromCharCode((arg+65536)%65536),pos,j);i=j;continue;}
    if(name==='uc'){if(!Number.isSafeInteger(arg??1)||arg<0)throw Error('RTF Unicode fallback 長度無法確認。');commit();state.uc=arg??1;continue;}
    if(name==='ansicpg'){state.codepage=arg??1252;continue;}
    if(name==='par'){flush();continue;}if(name==='line'||name==='tab'){push(name==='line'?'\n':'\t',pos,end);continue;}
    if(name==='trowd'){flush();endRow();row=[];cell=[];continue;}if(name==='cell'){endCell();continue;}if(name==='row'){flush();endRow();continue;}
    if(['b','i','ul','ulnone','fs','plain'].includes(name)){commit();if(name==='b'||name==='i')state[name]=arg!==0;else if(name==='ul'||name==='ulnone')state.u=name==='ul'&&arg!==0;else if(name==='fs')state.fs=arg;else Object.assign(state,{b:false,i:false,u:false,fs:null});}
    continue;
   }
   const symbol=source[i++];if(symbol==='*'){state.star=true;continue;}if(state.skip)continue;if(symbol==="'"){let h=source.slice(i,i+2);if(!/^[0-9a-f]{2}$/iu.test(h))throw Error('RTF 字元編碼不完整。');const octets=[parseInt(h,16)];i+=2;while(source.slice(i,i+2)==="\\'"&&/^[0-9a-f]{2}$/iu.test(source.slice(i+2,i+4))){octets.push(parseInt(source.slice(i+2,i+4),16));i+=4;}const decoded=decoder().decode(Uint8Array.from(octets));push(decoded,pos,i);}else if(['{','}','\\'].includes(symbol))push(symbol,pos,i);else if(symbol==='~')push('\u00a0',pos,i);continue;
  }
  if(pict){pict.hex+=c;continue;}if(state.skip||c==='\r'||c==='\n')continue;if(c.charCodeAt(0)>127){while(i<source.length&&source.charCodeAt(i)>127)i++;push(decoder().decode(rawBytes(source.slice(pos,i))),pos,i);}else push(c,pos,i);
 }
 if(depth!==0)throw Error('RTF 群組未結束。');flush();endRow();
 return createLocalStructuredDocument({format:'rtf',notes:'RTF 原始群組及格式控制碼保持不動，使用原有文字區段翻譯。檔內 PNG/JPEG、段落、基本文字格式及表格直接預覽；未支援物件不執行。',sections:[{label:'RTF 文件',build(add){for(const [i,r] of runs.entries())r.row=add(r.source,{identity:String(i),native:true});return paragraphs;}}],draw(host,model,h){const render=(out,p)=>{if(p.kind==='image'){h.image(out,p.bytes,p.mime,{maxWidth:'100%'});return;}if(p.kind==='table'){const t=h.dom.createElement('table');t.className='office-preview-table';for(const row of p.rows){const tr=h.dom.createElement('tr');for(const col of row){const td=h.dom.createElement('td');for(const b of col)render(td,b);tr.append(td);}t.append(tr);}out.append(t);return;}const el=h.dom.createElement('p');el.style.whiteSpace='pre-wrap';for(const r of p.runs){const span=h.dom.createElement('span');if(r.style.b)span.style.fontWeight='bold';if(r.style.i)span.style.fontStyle='italic';if(r.style.u)span.style.textDecoration='underline';if(r.style.fs>0)span.style.fontSize=r.style.fs/2+'pt';h.reading(r.row,span);el.append(span);}out.append(el);};for(const b of model)render(host,b);},write(){let cursor=0,text='';for(const r of runs){if(!r.row?.placed)continue;text+=source.slice(cursor,r.start)+unicode((r.source.match(/^\s*/u)?.[0]??'')+r.row.target.trim()+(r.source.match(/\s*$/u)?.[0]??''),r.style.uc);cursor=r.end;}text+=source.slice(cursor);return {blob:new Blob([rawBytes(text)],{type:'application/rtf'})};}});
}
