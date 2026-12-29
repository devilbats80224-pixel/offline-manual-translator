// Plain text is a distinct, byte-local format. Keep the original BOM and
// each line's terminator separately from the translated line's content.
const groupSize=40,maxLines=6000*groupSize,maxLine=500000;
export function plainTextLayout(input){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
 const bom=bytes.length>=3&&bytes[0]===0xef&&bytes[1]===0xbb&&bytes[2]===0xbf;
 let original;
 try{original=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bom?bytes.subarray(3):bytes);}
 catch{throw Error('TXT 必須使用 UTF-8 編碼（可含 BOM）；請先另存成 UTF-8。');}
 if(!original.trim())throw Error('TXT 沒有文字（空白檔案）。');
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(original))throw Error('TXT 含不支援的控制字元，請確認是 UTF-8 純文字。');
 const split=original.split(/(\r\n|\n|\r)/u),lines=[];
 if(Math.ceil(split.length/2)>maxLines)throw Error('TXT 行數超過可處理上限，請先分檔。');
 for(let i=0;i<split.length;i+=2){
  const text=split[i],ending=split[i+1]??'';
  if(text.length>maxLine)throw Error('TXT 單行文字超過可處理上限，請先分段。');
  const row={text,ending,result:text};
  const leading=text.match(/^[^\S\r\n]*/u)[0],trailing=text.match(/[^\S\r\n]*$/u)[0];
  row.unit={text,put(value){
   // Null and unchanged/protected text restore exact source. Do not let a
   // translated row create extra newline boundaries or alter non-English rows.
   if(typeof value!=='string'||value===text||!/[A-Za-z]/u.test(text)){row.result=text;return;}
   const translated=value.replace(/\r\n|\r|\n/gu,' ').trim();
   row.result=translated?leading+translated+trailing:text;
  }};
  lines.push(row);
 }
 const sections=[];
 for(let i=0;i<lines.length;i+=groupSize)sections.push({label:'TXT · '+(i+1)+'–'+Math.min(i+groupSize,lines.length),units:lines.slice(i,i+groupSize).map(row=>row.unit)});
 return {sections,notes:'TXT 使用 UTF-8，保留原始 BOM、換行方式、空白行及行首尾空白。下載為新的 TXT，不會改寫原檔。',
  async export(){
   const content=(bom?'\uFEFF':'')+lines.map(row=>row.result+row.ending).join('');
   return {blob:new Blob([content],{type:'text/plain;charset=utf-8'}),overflow:[],layout:[]};
  }};
}
