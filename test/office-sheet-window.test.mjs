import test from 'node:test';import assert from 'node:assert/strict';
import {officeSheetWindow,officeSheetMergeWindow} from '../src/office-sheet-window.mjs';
test('actual complete Excel extent, viewport only controls mounted cells and permits last-row/last-column direct navigation',()=>{
 const base={lastRow:1048575,lastCol:16383,rowHeight:()=>20,columnWidth:()=>70,viewportWidth:350,viewportHeight:200};
 const first=officeSheetWindow(base),last=officeSheetWindow({...base,row:1048575,col:16383});assert.deepEqual([first.endRow,first.endCol],[9,4]);assert.deepEqual([last.row,last.col,last.endRow,last.endCol],[1048575,16383,1048575,16383]);
 assert.equal(officeSheetWindow({...base,row:1048576}),null);assert.equal(officeSheetWindow({...base,lastCol:16384}),null);
 const merge=officeSheetMergeWindow({row:0,col:0,endRow:1048575,endCol:16383},last);assert.deepEqual(merge,{row:1048575,col:16383,rows:1,cols:1,ownerRow:0,ownerCol:0});
});
