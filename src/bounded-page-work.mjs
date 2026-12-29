// Independent page preparation may overlap while one document and its page
// order remain authoritative. A small bounded window limits live raw objects.
export function chooseNativePagePreparationWidth({pages,bytes,cores,memory,mobile=false}={}){
 if(!Number.isSafeInteger(pages)||pages<2||!Number.isFinite(bytes)||bytes<=0||!Number.isFinite(cores)||cores<4)return 1;
 if(!Number.isFinite(memory)){return cores>=6&&!mobile&&bytes<=8*1024*1024?2:1;}
 if(memory<4)return 1;
 const budget=mobile?Math.min(2,Math.floor(cores/2),Math.floor(memory/2)):Math.min(6,Math.floor(cores/2),Math.floor(memory/2));
 const sizeLimit=bytes>16*1024*1024?1:bytes>8*1024*1024?2:6;
 return Math.max(1,Math.min(pages,budget,sizeLimit));
}
export async function* boundedOrderedPageWork({first,last,width=1,prepare}={}){
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first>last||!Number.isSafeInteger(width)||width<1||width>6||typeof prepare!=='function')throw Error('invalid page preparation window');
 const pending=new Map();let next=first;
 const fill=()=>{while(next<=last&&pending.size<width){const p=next++;pending.set(p,Promise.resolve().then(()=>prepare(p)).then(value=>({ok:true,value}),error=>({ok:false,error})));}};
 try{fill();for(let p=first;p<=last;p++){const result=await pending.get(p);pending.delete(p);if(!result.ok)throw result.error;yield {page:p,value:result.value};fill();}}
 finally{await Promise.all(pending.values());}
}
