// Actual Excel format dimensions and viewport-derived navigation. A window is
// only a mounted DOM extent, never a source/document acceptance limit.
export const excelRowCount=1048576,excelColumnCount=16384;
const actualIndex=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<max;
const actualSize=v=>Number.isFinite(v)&&v>=0?v:0;
function endFor(start,end,size,available){
 if(!(Number.isFinite(available)&&available>0))return end;
 let used=0,i=start;
 for(;i<=end;i++){
  used+=actualSize(size(i));
  if(used>=available)return i;
 }
 return end;
}
export function officeSheetWindow({lastRow,lastCol,row=0,col=0,rowHeight,columnWidth,viewportWidth,viewportHeight}={}){
 if(!actualIndex(lastRow,excelRowCount)||!actualIndex(lastCol,excelColumnCount)||typeof rowHeight!=='function'||typeof columnWidth!=='function')return null;
 if(!actualIndex(row,lastRow+1)||!actualIndex(col,lastCol+1))return null;
 return Object.freeze({row,col,lastRow,lastCol,endRow:endFor(row,lastRow,rowHeight,viewportHeight),endCol:endFor(col,lastCol,columnWidth,viewportWidth)});
}
export function officeSheetMergeWindow(merge,view){
 if(!merge||!view||merge.endRow<view.row||merge.row>view.endRow||merge.endCol<view.col||merge.col>view.endCol)return null;
 const row=Math.max(merge.row,view.row),col=Math.max(merge.col,view.col);
 return {row,col,rows:Math.min(merge.endRow,view.endRow)-row+1,cols:Math.min(merge.endCol,view.endCol)-col+1,ownerRow:merge.row,ownerCol:merge.col};
}
