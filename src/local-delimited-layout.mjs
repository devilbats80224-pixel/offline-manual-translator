import {decodeLocalText} from './local-text-encoding.mjs';
import {createLocalStructuredDocument} from './local-structured-document.mjs';
// RFC-style delimiter quoting, exact original line ending and quoted cell
// identity. No spreadsheet formulas are executed or generated.
export function parseDelimited(text,delimiter){
 const rows=[];let row=[],i=0;
 while(i<=text.length){const start=i;let value='',quoted=false;
  if(text[i]==='"'){quoted=true;i++;let closed=false;while(i<text.length){const c=text[i++];if(c==='"'){if(text[i]==='"'){value+='"';i++;}else{closed=true;break;}}else value+=c;}if(!closed)throw Error('欄位引號未閉合。');if(i<text.length&&![delimiter,'\r','\n'].includes(text[i]))throw Error('欄位引號後有無法辨識的內容。');}
  else while(i<text.length&&![delimiter,'\r','\n'].includes(text[i]))value+=text[i++];
  row.push({value,raw:text.slice(start,i),quoted});if(text[i]===delimiter){i++;continue;}
  let ending='';if(text[i]==='\r'&&text[i+1]==='\n'){ending='\r\n';i+=2;}else if(text[i]==='\n'||text[i]==='\r'){ending=text[i++];}
  rows.push({cells:row,ending});row=[];if(!ending||i===text.length)break;
 }return rows;
}
const formula=v=>/^\s*[=+@-][^\s]/u.test(v);
export function delimitedLayout(bytes,type){
 const source=decodeLocalText(bytes),delimiter=type==='tsv'?'\t':',',rows=parseDelimited(source.text,delimiter),models=[];
 return createLocalStructuredDocument({format:type,notes:type.toUpperCase()+' 本機表格預覽。保留欄位、引號、換行及原有公式文字；不執行任何公式。',sections:[{label:type.toUpperCase()+' 表格',build(add){return rows.map((r,i)=>({ending:r.ending,cells:r.cells.map((c,j)=>({...c,row:formula(c.value)?{source:c.value,target:null,placed:false}:add(c.value,{identity:i+':'+j,native:true,set(v){return v===null||!formula(v);}})}))}));}}],draw(host,model,h){
  const table=h.dom.createElement('table');table.className='office-preview-table';const body=h.dom.createElement('tbody');
  for(const r of model){const tr=h.dom.createElement('tr');for(const c of r.cells){const td=h.dom.createElement('td');h.reading(c.row,td);tr.append(td);}body.append(tr);}table.append(body);host.append(table);
 },write({models}){const text=models[0].map(r=>r.cells.map(c=>{const value=c.row.placed?c.row.target:c.value;if(value===c.value)return c.raw;return c.quoted||value.includes(delimiter)||/["\r\n]/u.test(value)?'"'+value.replace(/"/g,'""')+'"':value;}).join(delimiter)+r.ending).join('');return {blob:new Blob([source.encode(text)],{type:type==='tsv'?'text/tab-separated-values':'text/csv'})};}});
}
