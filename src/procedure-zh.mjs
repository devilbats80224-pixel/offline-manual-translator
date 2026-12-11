// Only rewrite recognized clauses. Unknown verbs or qualifications go to the draft translator.
const entities={
 'shield':'遮罩','ceramic insulator':'陶瓷絕緣件','cover':'外蓋','indicator':'指示燈',
 'alarm':'警報','chamber':'腔室','o-ring':'O 型環','wafer':'晶圓','reticle':'光罩',
 'interlock':'連鎖保護','valve':'閥','connector':'接頭',
};
const verbs={check:'確認',verify:'確認',inspect:'檢查',remove:'拆下',load:'裝載',unload:'卸載',install:'安裝',clean:'清潔'};
const states={'turns off':'熄滅','remains active':'仍未解除','is closed':'已關閉','is confirmed':'已確認'};
const gerunds={installing:'安裝',cleaning:'清潔',removing:'拆下',loading:'裝載',unloading:'卸載'};
const conditionalActions={'stop the operation':'停止操作','do not resume operation':'不可恢復操作'};
const display=x=>{const a=entities[x.toLowerCase()];return a?a+'（'+x+'）':null;};
const word=(m,x)=>m[x.toLowerCase()]??null;
const join=(v,n)=>v+(/^[A-Z0-9]/u.test(n)?' ':'')+n;
export function readProcedureZh(text) {
 const input=text.trim().replace(/\s+/gu,' ').replace(/[.!]$/u,'');
 const service=input.match(/^using proper procedures and safety guidelines remove (degas heater lift ring|ceramic insulator|shield) from (?:the )?(heater assembly|chamber)$/iu);
 if(service){
   const component={
     'degas heater lift ring':'除氣加熱器（Degas Heater）的升降環（Lift Ring）',
     'ceramic insulator':'陶瓷絕緣件（Ceramic Insulator）',
     shield:'遮罩（Shield）',
   }[service[1].toLowerCase()];
   const location={'heater assembly':'加熱器總成（Heater Assembly）',chamber:'腔室（Chamber）'}[service[2].toLowerCase()];
   return '依正確程序及安全規範，從'+location+'拆下'+component+'。';
 }
 let r=input.match(/^(before|after)\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2}),\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})$/iu);
 if(r){
   const [v,a,w,b]=[word(gerunds,r[2]),display(r[3]),word(verbs,r[4]),display(r[5])];
   if(v&&a&&w&&b)return join(v,a)+(r[1].toLowerCase()==='before'?'前，先':'後，')+join(w,b)+'。';
 }
 r=input.match(/^do not\s+(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+until the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(turns off|is closed|is confirmed)$/iu);
 if(r){
   const [a,b,c,d]=[word(verbs,r[1]),display(r[2]),display(r[3]),word(states,r[4])];
   if(a&&b&&c&&d)return c+d.replace(/^已/u,'')+'前，不可'+join(a,b)+'。';
 }
 r=input.match(/^(do not\s+)?(\w+)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(unless|only after)\s+the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(turns off|is closed|is confirmed)$/iu);
 if(r&&Boolean(r[1])===(r[4].toLowerCase()==='unless')){
   const [v,a,b,st]=[word(verbs,r[2]),display(r[3]),display(r[5]),word(states,r[6])];
   if(v&&a&&b&&st){
     if(r[1])return b+'未'+st.replace(/^已/u,'')+'前，不可'+join(v,a)+'。';
     return '等'+b+st.replace(/^已/u,'')+'後，才能'+join(v,a)+'。';
   }
 }
 r=input.match(/^if the\s+([a-z-]+(?:\s+[a-z-]+){0,2})\s+(remains active|turns off|is closed),\s+(.+)$/iu);
 if(r){
   const [a,b,c]=[display(r[1]),word(states,r[2]),word(conditionalActions,r[3])];
   if(a&&b&&c)return '如果'+a+b+'，'+c+'。';
 }
 return null;
}
