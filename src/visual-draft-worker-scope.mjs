// Sequential review admission protects the single shared native review
// worker. Independent ordinary page raster sessions may release admission
// before composition; special reviewed pages retain it through completion.
export function createVisualDraftAdmissionGate(){
 let tail=Promise.resolve();
 return async function acquire(current){
  const live=()=>{try{return typeof current==='function'&&current()===true;}catch{return false;}};
  if(!live())return null;
  let done;const previous=tail,hold=new Promise(r=>{done=r;});tail=previous.then(()=>hold,()=>hold);
  await previous;let released=false;const release=()=>{if(!released){released=true;done();}};
  if(!live()){release();return null;}
  return Object.freeze({release,current:()=>!released&&live()});
 };
}
