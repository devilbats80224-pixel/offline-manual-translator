// A current exact archive can already be complete when authenticated handoff
// returns. Never demand a redundant Go click: the subsequent reading and
// independent preview/Save assertions are unchanged and must still pass.
export function sopCurrentReadingStart(document=globalThis.document){
 const save=document.getElementById('save'),go=document.getElementById('go');
 if(save?.disabled===false)return 'already-ready';
 if(go&&go.disabled===false&&!go.hidden)return 'start';
 return null;
}
export async function startSopCurrentReading(view){
 const witness=await view.waitForFunction(sopCurrentReadingStart,undefined,{timeout:15000});
 const state=await witness.jsonValue();
 await witness.dispose();
 if(state==='already-ready')return state;
 try{await view.locator('#go').click({timeout:15000});return 'started';}
 catch(e){if(e.name==='TimeoutError'&&await view.evaluate(sopCurrentReadingStart)==='already-ready')return 'became-ready';throw e;}
}
