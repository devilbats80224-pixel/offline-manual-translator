// Native report rows are emitted only by the current real exporter. These
// helpers select draft pages, not native proof/approval or a new owner.
const han=value=>typeof value==='string'&&/\p{Script=Han}/u.test(value);
const placed=r=>r?.state==='preview-only'||r?.state==='ocr-image-text-replaced'||r?.state==='adjusted';
const strictCarrier=r=>r?.state==='adjusted'&&r.previewOnly!==true&&r.saveVerified!==false&&
 typeof r.kind==='string'&&r.kind.startsWith('native-searchable-')&&r.kind!=='native-searchable-review';
const key=r=>JSON.stringify([r.page,r.source,r.translation]);
export function mixedVisualDraftPages({pageCount,layout,overflow,known,cachedPages,mountedPage=null,protectedSourcePages=[]}={}){
 if(!Number.isSafeInteger(pageCount)||pageCount<1||pageCount>24||!Array.isArray(layout)||!Array.isArray(overflow)||!Array.isArray(cachedPages))return [];
 const native=new Set(layout.filter(strictCarrier).map(r=>r.page)),current=new Set(cachedPages);
 if(Number.isSafeInteger(mountedPage))current.add(mountedPage);
 const pending=new Set([...overflow,...layout.filter(r=>r.state==='image-caption-unplaced'||r.state==='ocr-image-caption')]
  .filter(r=>Number.isSafeInteger(r.page)&&r.page>=1&&r.page<=pageCount&&han(r.translation)&&r.translation!==r.source).map(r=>r.page));
 return [...pending].filter(p=>!protectedSourcePages.includes(p)&&!native.has(p)&&(known===true||current.has(p))).sort((a,b)=>a-b);
}
export function mixedVisualDraftReport(native,frames,observed=null,sourceLinkRefusals=[]){
 const held=new Set(sourceLinkRefusals.filter(r=>r?.reason==='source-link-placement-unconfirmed'&&r.originalSourceRetained===true&&Number.isSafeInteger(r.page)&&r.page>0).map(r=>r.page));frames=frames.filter(f=>!held.has(f.page));
 const pages=new Set(frames.map(f=>f.page)),layout=frames.flatMap(f=>f.layout??[]),shown=new Set(layout.filter(placed).map(key));
 const result={layout:[...(native.layout??[]).filter(r=>!pages.has(r.page)&&!held.has(r.page)),...layout],overflow:[...(native.overflow??[]).filter(r=>!pages.has(r.page)&&!held.has(r.page)),...frames.flatMap(f=>f.overflow??[]).filter(r=>!shown.has(key(r)))]};
 if(held.size){result.heldOriginalPages=[...held].sort((a,b)=>a-b);for(const page of result.heldOriginalPages){const row={page,kind:'original-source-link-held',state:'source-link-placement-unconfirmed',source:'原始頁面',translation:'',reason:'原始連結與目前譯文的位置尚未核對，此頁保留原始 PDF 與全部原始連結，未視為翻譯完成。',saveVerified:false};result.layout.push(row);result.overflow.push(row);}}
 if(!observed)return result;
 // Also disclose silent source/target gaps that the native fallback did
 // not put in its own layout report. A visually placed but non-searchable
 // row stays a different state; neither is claimed to be untranslated.
 const existing=new Set(result.overflow.map(key)),byPage=new Map(frames.map(f=>[f.page,f]));
 const add=r=>{if(existing.has(key(r)))return;existing.add(key(r));result.layout.push(r);result.overflow.push(r);};
 for(const [i,expected] of observed.body.entries()){
  const page=i+1;if(held.has(page))continue;const frame=byPage.get(page),text=norm(frame?frame.rows.map(r=>r.translation).join(' '):observed.nativeText[i]?.text),seen=new Map();
  for(const row of expected){const target=norm(row.target);if(row.unresolved===true||!han(target)||target===norm(row.source))continue;
   const count=(seen.get(target)??0)+1;seen.set(target,count);if(hasOccurrences(text,target,count))continue;
   const actual=result.layout.some(r=>r.page===page&&placed(r)&&norm(r.source)===norm(row.source)&&norm(r.translation)===target);
   add({page,source:row.source,translation:row.target,state:actual?'search-pending':'output-reading-pending',reason:actual?'可見原位中文已顯示；搜尋位置另待核對。':'實際匯出頁面尚未確認此中文原位，請看完整閱讀對照。',saveVerified:false});
  }
 }
 return result;
}

const norm=x=>typeof x==='string'?x.normalize('NFC').replace(/\s+/gu,''):'';
function actualTargetCounts(rows){
 const counts=new Map();
 for(const r of rows??[]){const target=norm(r.target);if(r.unresolved!==true&&han(target)&&target!==norm(r.source))counts.set(target,(counts.get(target)??0)+1);}
 return counts;
}
function hasOccurrences(text,target,needed){let count=0,at=0;while(count<needed){const found=text.indexOf(target,at);if(found<0)return false;count++;at=found+target.length;}return true;}
export function mixedNativeOutputIncompletePages({nativeText,body,images,layout,protectedSourcePages=[]}={}){
 if(!Array.isArray(nativeText)||!Array.isArray(body)||nativeText.length!==body.length||!Array.isArray(images)||!Array.isArray(layout))return null;
 const pending=[];
 for(const [i,out] of nativeText.entries()){
  if(out?.page!==i+1||typeof out.text!=='string')return null;
  const text=norm(out.text),actual=actualTargetCounts(body[i]);
  const missing=[...actual].some(([target,count])=>!hasOccurrences(text,target,count));
  const placed=layout.filter(r=>r.page===i+1&&r.state==='ocr-image-text-replaced'&&r.previewOnly!==true&&r.saveVerified!==false);
  const missingImage=(images[i]??[]).some(x=>x.unresolved!==true&&han(x.target)&&norm(x.target)!==norm(x.source)&&!placed.some(r=>norm(r.source)===norm(x.source)&&norm(r.translation)===norm(x.target)));
  if((missing||missingImage)&&!protectedSourcePages.includes(i+1))pending.push(i+1);
 }
 return pending;
}
// A real native carrier in a partially English page is not proof that the
// whole page is complete. A visual draft may replace that page only when
// every independently confirmed native target survives in its own actual
// positioned/searchable reading rows.
export function mixedFrameRetainsNativeReadings(frame,layout,nativeText){
 if(!frame||!Array.isArray(frame.rows)||!Array.isArray(layout)||!Array.isArray(nativeText))return false;
 const text=norm(nativeText[frame.page-1]?.text),rows=frame.rows.map(r=>({source:r.source,target:r.translation})),visual=rows.map(r=>norm(r.target)).join('');
 const native=layout.filter(r=>r.page===frame.page&&strictCarrier(r)&&han(r.translation)&&text.includes(norm(r.translation)));
 return native.every(r=>visual.includes(norm(r.translation)));
}

// Source intent is not a native Save receipt. Ordinary output only attempts
// the expensive native document lane if the actual mounted page uses a
// strict native intent, or a complete page candidate covers every current
// owner. Partial intent on an unrelated page cannot force a native attempt.
export function currentOrdinarySaveRoute({audit,selectedPage=null,knownDraft=false,hasCurrentFrame=false,images=[],protectedSourcePages=[]}={}){
 if(!audit||!Array.isArray(audit.pages)||!audit.pages.length||!Array.isArray(images)||images.length!==audit.pages.length)return null;
 if(audit.pages.some((p,i)=>p?.page!==i+1||p.sourceOnly!==true||p.paintAuthority!==false||typeof p.hasStrictIntent!=='boolean'||typeof p.allCurrentTranslatedRowsCovered!=='boolean'))return null;
 if(!Array.isArray(protectedSourcePages)||protectedSourcePages.some(p=>!Number.isSafeInteger(p)||p<1||p>audit.pages.length))return null;
 const selected=Number.isSafeInteger(selectedPage)?audit.pages[selectedPage-1]:null;
 const completePages=audit.pages.filter((p,i)=>p.hasStrictIntent&&p.allCurrentTranslatedRowsCovered&&!images[i]).map(p=>p.page);
 if(protectedSourcePages.length||selected?.hasStrictIntent&&hasCurrentFrame||completePages.length)return Object.freeze({route:'native',completePages});
 if(knownDraft||hasCurrentFrame)return Object.freeze({route:'visual',completePages});
 return Object.freeze({route:'native',completePages});
}
