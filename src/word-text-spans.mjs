// Preserve document order and XML controls while joining truly adjacent
// same-style Word text. A structured container is an ownership boundary:
// never move text across a hyperlink, tracked revision, field, drawing,
// bookmark, comment or another nested paragraph.
export function orderedWordTextSpans(paragraph,serialize=node=>new XMLSerializer().serializeToString(node)){
 for(let n=paragraph.parentElement;n;n=n.parentElement)if(n.localName==='del')return [];
 const spans=[];
 function visit(container){
   let previous=null;
   function append(text,style){
     if(previous===style&&spans.length)spans.at(-1).push(text);
     else spans.push([text]);
     previous=style;
   }
   for(const node of container.children){
     const kind=node.localName;
     if(kind==='del'||kind==='p'){previous=null;continue;}
     if(kind==='r'){
       const props=Array.from(node.children).find(c=>c.localName==='rPr');
       const style=props?serialize(props):'';
       let textFound=false;
       for(const child of node.children){
         if(child.localName==='rPr')continue;
         if(child.localName==='t'){append(child,style);textFound=true;continue;}
         previous=null;
         // A drawing can hold separate nested paragraphs, which the top-level
         // document iterator visits independently. Other direct text wrappers
         // are visited in their own group, never crossing the inline control.
         visit(child);
         previous=null;
       }
       if(!textFound)previous=null;
     }else{
       previous=null;
       if(kind==='t')spans.push([node]);
       else visit(node);
     }
   }
 }
 visit(paragraph);
 return spans;
}
