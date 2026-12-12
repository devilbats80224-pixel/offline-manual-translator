// Explicit package specifications, not an inference about what an SKU belongs to.
// The leading bullet and trailing full six-digit identifier are mandatory.
export function readExplicitPackaging(source){
 const row=source.trim().match(/^([*•])\s*(.+?)\s*-\s*(\d{6})$/u);
 if(!row)return null;
 const [,bullet,description,sku]=row;
 const n='(?:[1-9]\\d{0,4})', volume='(?:[1-9]\\d{0,4}(?:\\.\\d{1,4})?)';
 const spec=(r)=>description.match(new RegExp('^'+r+'$','iu'));
 const out=(text)=>bullet+' '+text+'；料號 '+sku;
 let m=spec('Case of ('+n+') of ('+volume+' fl\\s*\\.?\\s*oz)\\s*\\(('+volume+'\\s*mL)\\) Aerosols?');
 if(m)return out('每箱 '+m[1]+' 罐噴霧劑，每罐 '+m[2]+'（'+m[3]+'）');
 m=spec('Case of ('+n+') each (Quart)\\s*\\(('+volume+'\\s*mL)\\)');
 if(m)return out('每箱 '+m[1]+' 件，每件 1 '+m[2]+'（'+m[3]+'）');
 m=spec('('+volume+'\\s*Gallon)\\s*\\(('+volume+'\\s*Liters?)\\) (Pails?|Drums?)');
 if(m)return out('每'+(/^drum/iu.test(m[3])?'大桶':'桶')+' '+m[1]+'（'+m[2]+'）');
 m=spec('Case of ('+n+') (Canisters of|Individual) Towelettes');
 if(m)return out('每箱 '+m[1]+(/^canister/iu.test(m[2])?' 筒擦拭巾':' 片單片擦拭巾'));
 return null;
}
