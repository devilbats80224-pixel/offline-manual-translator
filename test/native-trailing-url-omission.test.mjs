import test from 'node:test';
import assert from 'node:assert/strict';
import {trailingUrlNativeReadback} from '../src/native-trailing-url-omission.mjs';
const url='https://example.com/demo',original='View demo: '+url;
function sample(){
 const plan={sourceOnly:true,paintAuthority:false,original,url,box:[20,98,70,109],urlX:75,urlEnd:195,baseline:100};
 const item=(str,x,y,w)=>({str,dir:'ltr',transform:[10,0,0,10,x,y],width:w,height:10});
 const a=item('Previous',20,115,40),b=item('Next',20,85,20);
 return {plan,before:[a,item(original,20,100,175),b],after:[structuredClone(a),item(url,75,100,120),structuredClone(b)]};
}
test('native prefix omitted; exact URL and all other extracted rows unchanged',()=>{
 const x=sample();assert.equal(trailingUrlNativeReadback(x.plan,x.before,x.after),true);
 for(const change of [
  x=>x.plan.paintAuthority=true,x=>x.after[1].str+='x',x=>x.after[1].dir='rtl',
  x=>x.after[1].transform[4]+=.1,x=>x.after[1].transform[5]+=.1,x=>x.after[1].width+=1,
  x=>x.after[1].height+=1,x=>x.after.push({...x.after[1]}),x=>x.after[0].str+='x',
  x=>x.after[2].transform[4]+=1,x=>x.after.reverse(),x=>x.after.pop(),
  x=>x.before.push({...x.before[1]}),x=>x.after[1].str=original
 ]){const y=sample();change(y);assert.equal(trailingUrlNativeReadback(y.plan,y.before,y.after),false);}
});
