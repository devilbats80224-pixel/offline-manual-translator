// Test-only binding of production named imports for extracted closures.
// A lexical identifier referenced by a production slice is resolved from
// its actual import declaration, never from an omitted/stale manual list.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const identifier='[A-Za-z_$][A-Za-z0-9_$]*';
export function sourceExtractionImports(source,body){
 const map=new Map();
 const declarations=[...source.matchAll(/^import\s+([^;]+?)\s+from\s+(['"])([^'"]+)\2(?:\s+with\s*\{[^}]+\})?\s*;/gmu)];
 assert.equal(declarations.length,(source.match(/^import\s+/gmu)??[]).length,'unrecognized production import declaration');
 for(const line of declarations){
  const [,clause,,specifier]=line,bindings=clause.trim();
  if(bindings.startsWith('{')){
   for(const entry of bindings.slice(1,-1).split(',').map(s=>s.trim()).filter(Boolean)){
    const match=entry.match(new RegExp('^('+identifier+')(?:\\s+as\\s+('+identifier+'))?$','u'));
    assert.ok(match,'unsupported source import binding');
    const name=match[2]??match[1];assert.ok(!map.has(name));map.set(name,{specifier,exported:match[1],json:false});
   }
  }else{
   assert.match(bindings,new RegExp('^'+identifier+'$','u'),'unsupported source import form');
   map.set(bindings,{specifier,exported:'default',json:specifier.endsWith('.json')});
  }
 }
 // Identifier scan is conservative: a comment or string may cause an extra
 // real import to be loaded, but cannot hide a referenced named import.
 const tokens=new Set(body.match(new RegExp(identifier,'gu'))??[]);
 return [...map].filter(([name])=>tokens.has(name));
}
export async function compileSourceExtraction({sourceURL,source,body,prelude='',suffix='',async=false,mockImports=[]}){
 const names=sourceExtractionImports(source,body),mocks=new Set(mockImports),real=new Map();
 assert.equal(mocks.size,mockImports.length,'duplicate mock import');
 for(const name of mocks)assert.ok(names.some(([n])=>n===name),'mock must be referenced production import');
 for(const [name,p] of names){
  if(mocks.has(name))continue;
  const module=await import(p.specifier.startsWith('.')?new URL(p.specifier,sourceURL).href:p.specifier,p.json?{with:{type:'json'}}:undefined);
  assert.ok(Object.hasOwn(module,p.exported),'missing actual imported export '+name);
  real.set(name,module[p.exported]);
 }
 const Constructor=async?Object.getPrototypeOf(async function(){}).constructor:Function;
 const fn=new Constructor('ctx',...names.map(([n])=>n),prelude+'\n'+body+'\n'+suffix);
 return ctx=>{
  for(const name of mocks)assert.ok(Object.hasOwn(ctx,name)&&ctx[name]!==undefined,'missing explicitly controlled test import '+name);
  return fn(ctx,...names.map(([n])=>mocks.has(n)?ctx[n]:real.get(n)));
 };
}
export const layoutFixtureSource=new URL('../src/layout.mjs',import.meta.url);

// All reconstructed source-catalog mutation fixtures explicitly substitute only
// the catalogue; new production dependencies are resolved from the real module.
const reconstructedFixtureSource=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url);
let reconstructedCompiler;
export async function compileReconstructedFixture(){
 if(!reconstructedCompiler)reconstructedCompiler=(async()=>{
  const source=await readFile(reconstructedFixtureSource,'utf8');
  const body=source.replace(/^import .*;$/gmu,'').replace(/export /gu,'');
  const run=await compileSourceExtraction({sourceURL:reconstructedFixtureSource,source,body,mockImports:['catalog'],
   suffix:'return {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,readPublicReconstructedPrimaryGroups,sealPublicReconstructedBodyDocument,readPublicReconstructedNativeOwnerGroups,readPublicReconstructedFullRawGroups};'});
  return catalog=>run({catalog});
 })();
 return reconstructedCompiler;
}
export async function compileLayoutUnitPutHook(source){
 const putHook=source.match(/for\(const unit of section\.units\)\{const put=unit\.put\.bind\(unit\);unit\.put=v=>\{[^\n]+\};\}/u)?.[0];
 assert.ok(putHook,'actual layout unit.put hook not found');
 return compileSourceExtraction({sourceURL:layoutFixtureSource,source,body:putHook,
  prelude:'const {section,klaBoldRevisions,fo13Revisions,contextualStyleRevisions}=ctx;'});
}

// Existing legacy-only fixtures do not register reviewed singleton tokens.
// Extract the actual empty collection, checked worker helper and capture
// declarations rather than inventing a null singleton intent. Callers bind
// the original fixture document as the export receiver.
export function layoutSingletonSelectionSource(source){
 const a=source.indexOf('  const reviewedSingletonPages=createReviewedSingletonPageCollection()'),b=source.indexOf('  const result={sections,publicManual',a);
 const c=source.indexOf('    const singletonEnabled=',b),end=source.indexOf('    const singletonCompositionTrace=',c),d=source.indexOf('\n',end);
 assert.ok(end>c&&d>end,'actual singleton-only capture declarations end before independently owned damaged/ordinary export');
 assert.ok(a>=0&&b>a&&c>b&&d>c,'actual singleton capture/helper scope');
 const baseStart=source.indexOf('    const basePreviewOnly=',b),baseEnd=source.indexOf('\n',baseStart);
 assert.ok(baseStart>b&&baseEnd>baseStart&&baseEnd<c);
 return source.slice(a,b)+source.slice(baseStart,baseEnd)+source.slice(c,d);
}
