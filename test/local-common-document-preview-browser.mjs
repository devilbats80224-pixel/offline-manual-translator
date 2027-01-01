import {chromium} from 'playwright';
import {build} from 'esbuild';
import assert from 'node:assert/strict';
const code=await build({stdin:{contents:`
 import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate';
 import {odfLayout} from './src/local-odf-layout.mjs';
 import {plainTextLayout} from './src/plain-text-layout.mjs';
 import {delimitedLayout} from './src/local-delimited-layout.mjs';
 import {rtfLayout} from './src/local-rtf-layout.mjs';
 import {markdownLayout,htmlLayout} from './src/local-markup-layout.mjs';
 const ns={office:'urn:oasis:names:tc:opendocument:xmlns:office:1.0',text:'urn:oasis:names:tc:opendocument:xmlns:text:1.0',table:'urn:oasis:names:tc:opendocument:xmlns:table:1.0',draw:'urn:oasis:names:tc:opendocument:xmlns:drawing:1.0',style:'urn:oasis:names:tc:opendocument:xmlns:style:1.0',fo:'urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0',svg:'urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0',xlink:'http://www.w3.org/1999/xlink'};
 const attrs=Object.entries(ns).map(([k,v])=>'xmlns:'+k+'="'+v+'"').join(' ');
 const xml=(b)=>new DOMParser().parseFromString(strFromU8(b),'application/xml');
 const zip=(b)=>unzipSync(new Uint8Array(b));
 const styles='<office:document-styles '+attrs+'><office:styles><style:style style:name="Strong"><style:text-properties fo:font-weight="bold"/></style:style></office:styles></office:document-styles>';
 const photo=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aU1sAAAAASUVORK5CYII='),c=>c.charCodeAt(0));
 const frame='<draw:frame svg:width="1cm" svg:height="1cm"><draw:image xlink:href="Pictures/one.png"/></draw:frame>';
 const body={odt:'<office:text><text:p text:style-name="Strong">Wafer</text:p>'+frame+'</office:text>',ods:'<office:spreadsheet><table:table table:name="Fixture"><table:table-row><table:table-cell office:value-type="string"><text:p>Wafer</text:p></table:table-cell><table:table-cell table:formula="of:=SUM([.A1])" office:value-type="float" office:value="5"><text:p>5</text:p></table:table-cell></table:table-row></table:table></office:spreadsheet>',odp:'<office:presentation><draw:page draw:name="Slide"><draw:frame svg:x="1cm" svg:y="1cm" svg:width="4cm" svg:height="2cm"><draw:text-box><text:p>Wafer</text:p></draw:text-box></draw:frame>'+frame+'</draw:page></office:presentation>'};
 window.probe=async()=>{
  const result=[];for(const type of ['odt','ods','odp']){
   const mime='application/vnd.oasis.opendocument.'+({odt:'text',ods:'spreadsheet',odp:'presentation'}[type]);
   const content='<office:document-content '+attrs+'><office:body>'+body[type]+'</office:body></office:document-content>';
   const bytes=zipSync({mimetype:[strToU8(mime),{level:0}],'content.xml':strToU8(content),'styles.xml':strToU8(styles),'Pictures/one.png':photo});
   const d=odfLayout(bytes,type,{zip,xml}),u=d.sections.flatMap(s=>s.units).find(u=>u.text==='Wafer');u.put('晶圓');
   const source=document.createElement('div'),target=document.createElement('div');document.body.append(source,target);
   const receipt=d.renderOfficeComparison({before:source,after:target});const out=await d.export(),native=zip(new Uint8Array(await out.blob.arrayBuffer()));
   const reopened=odfLayout(new Uint8Array(await out.blob.arrayBuffer()),type,{zip,xml});const after=document.createElement('div'),before=document.createElement('div');document.body.append(before,after);reopened.renderOfficeComparison({before,after});
   result.push({type,source:source.textContent,target:target.textContent,reopen:after.textContent,receipt,mime:strFromU8(native.mimetype),xml:strFromU8(native['content.xml']),styles:strFromU8(native['styles.xml'])===styles,photo:Array.from(native['Pictures/one.png']).join(',')===Array.from(photo).join(','),sourceImages:source.querySelectorAll('img').length,targetImages:target.querySelectorAll('img').length,table:target.querySelectorAll('table').length});d.closeOfficePreview();reopened.closeOfficePreview();
  }
  for(const [type,reader,text] of [['rtf',rtfLayout,'{\\\\rtf1\\\\ansi \\\\b Wafer\\\\b0\\\\par}'],['csv',delimitedLayout,'Wafer,5'],['tsv',delimitedLayout,'Wafer\\t5'],['md',markdownLayout,'# Wafer'],['html',htmlLayout,'<h1>Wafer</h1><img src="https://example.invalid/photo.png"><script>throw Error("must never run")</script>'],['txt',plainTextLayout,'Wafer']]){
   const d=reader(strToU8(text),type);const u=d.sections.flatMap(s=>s.units).find(u=>u.text==='Wafer');u.put('晶圓');
   const a=document.createElement('div'),b=document.createElement('div');document.body.append(a,b);const r=d.renderOfficeComparison({before:a,after:b});const file=await d.export();const d2=reader(new Uint8Array(await file.blob.arrayBuffer()),type);const c=document.createElement('div'),e=document.createElement('div');document.body.append(c,e);d2.renderOfficeComparison({before:c,after:e});result.push({type,source:a.textContent,target:b.textContent,reopen:e.textContent,receipt:r});d.closeOfficePreview?.();d2.closeOfficePreview?.();
  }return result;
 };`,resolveDir:process.cwd()},bundle:true,write:false,platform:'browser',format:'iife'});
const browser=await chromium.launch({headless:true,...(process.env.COMMON_DOCUMENT_CHROMIUM?{executablePath:process.env.COMMON_DOCUMENT_CHROMIUM}:{})});
try{const page=await browser.newPage();const network=[];page.on('request',r=>network.push(r.url()));await page.setContent('<html><body></body></html>');await page.addScriptTag({content:code.outputFiles[0].text});const rows=await page.evaluate(()=>window.probe());
 assert.equal(rows.length,9);for(const r of rows){assert.match(r.source,/Wafer/u);assert.match(r.target,/晶圓/u);assert.match(r.reopen,/晶圓/u);assert.equal(r.receipt.translatedVisible,1);if(['odt','ods','odp'].includes(r.type)){assert.ok(r.styles&&r.photo);assert.match(r.xml,/晶圓/u);if(r.type==='ods'){assert.match(r.xml,/of:=SUM/u);assert.equal(r.table,1);}else{assert.equal(r.sourceImages,1);assert.equal(r.targetImages,1);}}}
 assert.deepEqual(network.filter(u=>/^https?:/u.test(u)),[]);console.log(JSON.stringify(rows.map(({xml,...r})=>r),null,2));
}finally{await browser.close();}
