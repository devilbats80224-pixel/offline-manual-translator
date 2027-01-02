// Read physical differences in the authored one-label synthetic figure.
export function hostedAuthoredImageLabelEvidence([before,after]){
     const a=document.getElementById(before),b=document.getElementById(after),w=a.width,h=a.height;
     if(w!==b.width||h!==b.height)return null;
     const A=a.getContext('2d').getImageData(0,0,w,h).data,B=b.getContext('2d').getImageData(0,0,w,h).data;
     // This synthetic source owns exactly one full white image with one
     // printed label. Its authored image bounds, not an arbitrary halo
     // around English glyphs, define the permitted translated ink area.
     const sx=w/500,sy=h/360,pixel=(x,y)=>(y*w+x)*4,ink=(v,i)=>Math.max(v[i],v[i+1],v[i+2])<160;
     const left=Math.round(45*sx),right=Math.round(455*sx),top=Math.round(186*sy),bottom=Math.round(260*sy),adjacent=Math.round(301*sy);
     let sourceInk=0,targetInk=0,removedSourceInk=0,newTargetInk=0,changed=0,exterior=0,green=0;
     for(let y=top;y<adjacent;y++)for(let x=left;x<right;x++){
       const i=pixel(x,y),inside=y<bottom,oldInk=ink(A,i),nextInk=ink(B,i);
       if(inside){if(oldInk)sourceInk++;if(nextInk)targetInk++;if(oldInk&&!nextInk)removedSourceInk++;if(!oldInk&&nextInk)newTargetInk++;}
       if(B[i]<65&&B[i+1]>60&&B[i+1]<150&&B[i+2]>65&&B[i+2]<165)green++;
       if(A[i]!==B[i]||A[i+1]!==B[i+1]||A[i+2]!==B[i+2]||A[i+3]!==B[i+3]){if(inside)changed++;else exterior++;}
     }
     return {sourceInk,targetInk,removedSourceInk,newTargetInk,changed,exterior,green};
}
