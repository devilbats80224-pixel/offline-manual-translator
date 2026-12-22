// Source-only geometry primitive. Not imported by the reader, translator or painter.
// The caller must supply the complete native reading-order and classified graphics
// inventory from one source/page. This function does not authenticate that inventory.
const finite=(v,limit=20000)=>Array.isArray(v)&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=limit);
const sealed=box=>Object.freeze(box.slice());
const inside=(p,b)=>p[0]<=b[0]&&p[1]<=b[1]&&p[2]>=b[2]&&p[3]>=b[3];
const area=b=>b[2]>b[0]&&b[3]>b[1];
const intersection=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
const text=s=>typeof s==='string'&&s.length<=250&&!/[\p{C}\r\n]/u.test(s)?s.trim().replace(/[ \u00a0]+/gu,' '):'';
const nearBand=(a,b)=>a[1]-2<=b[3]&&a[3]+2>=b[1];
export function bindNativeSplitRow({page,fragments,headingIndex,rowIndices,expectedHeading,expectedRow,graphics}={}){
 if(!page||typeof page.sourceSha!=='string'||!/^[a-f0-9]{64}$/u.test(page.sourceSha)||!Number.isSafeInteger(page.number)||
    page.number<1||page.number>400||page.rotation!==0||page.orderComplete!==true||
    !finite(page.view)||page.view.length!==4||!area(page.view)||!Array.isArray(fragments)||fragments.length>512||
    !Array.isArray(rowIndices)||rowIndices.length<2||rowIndices.length>6||
    !Number.isSafeInteger(headingIndex)||!graphics||graphics.complete!==true||
    !Array.isArray(graphics.regions)||graphics.regions.length>512)return null;
 const wantHeading=text(expectedHeading),wantRow=text(expectedRow);
 if(!wantHeading||!wantRow||wantRow.length<12||wantHeading===wantRow)return null;
 const lookup=new Map();
 let prior=-1;
 for(const f of fragments){
  const m=f?.transform;
  if(f?.page!==page.number||!Number.isSafeInteger(f.index)||f.index<=prior||f.index>10000||
     !text(f.text)||!finite(m)||m.length!==6||m[1]!==0||m[2]!==0||m[0]<4||m[0]>50||m[3]<4||m[3]>50||
     !Number.isFinite(f.w)||f.w<=0||f.w>page.view[2]-page.view[0])return null;
  const [, , ,h,x,y]=m,box=[x,y-2,x+f.w,y+h];
  if(!inside(page.view,box))return null;
  prior=f.index;lookup.set(f.index,{index:f.index,text:text(f.text),h,x,y,w:f.w,box});
 }
 const h=lookup.get(headingIndex),f=rowIndices.map(i=>lookup.get(i)),[first]=f,last=f.at(-1);
 if(!h||h.text!==wantHeading||f.some(x=>!x)||rowIndices.some((v,i)=>i&&v<=rowIndices[i-1]))return null;
 const ord=[...lookup.keys()],start=ord.indexOf(headingIndex);
 if(!rowIndices.every((id,i)=>ord[start+1+i]===id)||f.map(x=>x.text).join(' ')!==wantRow)return null;
 const drop=h.y-first.y,indent=first.x-h.x;
 if(drop<first.h*1.5||drop>first.h*3.5||indent<0||indent>first.h*4||
    f.some((x,i)=>Math.abs(x.y-first.y)>.4||Math.abs(x.h-first.h)>.3||
       i&&(x.x<f[i-1].x+f[i-1].w||x.x-f[i-1].x-f[i-1].w>first.h*.65)))return null;
 const row=[first.x,Math.min(...f.map(x=>x.box[1])),last.x+last.w,Math.max(...f.map(x=>x.box[3]))];
 const members=new Set([headingIndex,...rowIndices]);
 if([...lookup.values()].some(x=>!members.has(x.index)&&(nearBand(x.box,row)||nearBand(x.box,h.box))))return null;
 const guard=[row[0]-2,row[1]-2,row[2]+2,row[3]+2];
 for(const g of graphics.regions){
  const b=g?.box;
  if(g?.page!==page.number||!finite(b)||b.length!==4||!area(b)||!inside(page.view,b)||intersection(guard,b))return null;
 }
 return Object.freeze({sourceSha:page.sourceSha,page:page.number,source:wantRow,heading:wantHeading,
  headingIndex,rowIndices:sealed(rowIndices),headingBox:sealed(h.box),rowBox:sealed(row),promotion:false});
}
