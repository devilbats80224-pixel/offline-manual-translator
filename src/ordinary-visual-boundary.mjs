// The ordinary visual renderer invokes the same current callback repeatedly
// inside synchronous glyph/occupancy loops. A full source/reading snapshot
// is needed across actual async boundaries and before publication, not for
// each pixel or width candidate inside the same JS turn. This capability
// never publishes a frame: terminal() always performs a new exact check.
export function createOrdinaryVisualBoundaryCheck({cheap,exact}={}){
 if(typeof cheap!=='function'||typeof exact!=='function')return null;
 let valid=true,checked=false;
 const structural=()=>{try{return valid=valid&&cheap()===true;}catch{return valid=false;}};
 const terminal=()=>{try{return valid=valid&&structural()&&exact()===true&&structural();}catch{return valid=false;}};
 const current=()=>{if(!structural())return false;if(!checked){if(!terminal())return false;checked=true;queueMicrotask(()=>{checked=false;});}return structural();};
 return Object.freeze({current,terminal});
}
