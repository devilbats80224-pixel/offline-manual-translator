// In-process custody only: no host renderer import or public artwork data.
// Native document assembly can consume only an actual issued current crop.
const issued=new WeakMap();
export function issueAdjacentWordmarkCustody(value,readCommittedInkDelta){
 if(value&&typeof value.current==='function'&&value.current()===true&&typeof readCommittedInkDelta==='function')issued.set(value,readCommittedInkDelta);
 return value;
}
export function isCurrentIssuedAdjacentWordmark(value){return !!value&&issued.has(value)&&value.current()===true;}
export function readCurrentIssuedAdjacentWordmarkDelta(value){return isCurrentIssuedAdjacentWordmark(value)?issued.get(value)():null;}
