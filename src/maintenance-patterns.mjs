// Reusable controlled-language clauses. Every input slot must match a known
// action, equipment object and state. Unknown modifiers fall through to draft.
const objects={
 cover:['外蓋',['is closed','is open']],
 'access panel':['檢修面板',['is closed']],
 valve:['閥',['is closed','is open']],
 interlock:['連鎖保護',['is engaged','is active']],
 indicator:['指示燈',['turns off','turns on']],
 pressure:['壓力',['is confirmed']],
 shield:['遮罩',[]],filter:['濾芯',[]],chamber:['腔室',['is closed']],
 'ceramic insulator':['陶瓷絕緣件',[]],'o-ring':['O 型環',[]],
};
const verbs={
 open:['打開',['cover','access panel','chamber','valve']],
 close:['關閉',['cover','access panel','chamber','valve']],
 install:['安裝',['cover','access panel','shield','filter','ceramic insulator','o-ring']],
 remove:['拆下',['cover','access panel','shield','filter','ceramic insulator','o-ring']],
};
const gerunds={opening:'open',closing:'close',installing:'install',removing:'remove'};
const states={
 'is closed':'已關閉','is open':'已打開','is engaged':'已啟用','is active':'已啟用',
 'turns off':'熄滅','turns on':'亮起','is confirmed':'已確認',
};
const escaped=x=>x.replace(/[.*+?^$${}()|[\]\\]/gu,'\\$&');
const alternatives=map=>Object.keys(map).sort((a,b)=>b.length-a.length).map(escaped).join('|');
const noun='('+alternatives(objects)+')', gerund='('+alternatives(gerunds)+')',
      verb='('+alternatives(verbs)+')', state='('+alternatives(states)+')';
const re=src=>new RegExp('^'+src+'$','iu');
const time=re('wait (at least )?(\\d+(?:\\.\\d+)?) (seconds?|minutes?|hours?) before '+gerund+' the '+noun);
const front=re('before '+gerund+' the '+noun+', (?:verify|check|confirm) that the '+noun+' '+state);
const tail=re('(?:verify|check|confirm) that the '+noun+' '+state+' before '+gerund+' the '+noun);
const after=re('after the '+noun+' '+state+', '+verb+' the '+noun);
const until=re('do not '+verb+' the '+noun+' until the '+noun+' '+state);
const display=x=>objects[x.toLowerCase()][0]+'（'+x+'）';
function action(v,o){
 const [zh,allowed]=verbs[v.toLowerCase()];
 return allowed.includes(o.toLowerCase())?zh+display(o):null;
}
function condition(o,s,completed){
 const key=s.toLowerCase();
 if(!objects[o.toLowerCase()][1].includes(key))return null;
 return display(o)+(completed?states[key]:states[key].replace(/^已/u,''));
}
export function renderMaintenancePattern(input){
 let m=input.match(time);
 if(m){
  const act=action(gerunds[m[4].toLowerCase()],m[5]);
  if(!act)return null;
  const u={second:'秒',minute:'分鐘',hour:'小時'}[m[3].toLowerCase().replace(/s$/u,'')];
  return (m[1]?'至少等':'等')+' '+m[2]+' '+u+'，再'+act+'。';
 }
 m=input.match(front);
 if(!m){
  const trailing=input.match(tail);
  if(trailing){
   const [full,subject,st,v,object]=trailing;
   m=[full,v,object,subject,st];
  }
 }
 if(m){
  const act=action(gerunds[m[1].toLowerCase()],m[2]), cond=condition(m[3],m[4],true);
  if(act&&cond)return act+'前，先確認'+cond+'。';
  return null;
 }
 m=input.match(after);
 if(m){
  const cond=condition(m[1],m[2],false),act=action(m[3],m[4]);
  return cond&&act?cond+'後，'+act+'。':null;
 }
 m=input.match(until);
 if(m){
  const act=action(m[1],m[2]),cond=condition(m[3],m[4],false);
  return cond&&act?cond+'前，不可'+act+'。':null;
 }
 return null;
}
