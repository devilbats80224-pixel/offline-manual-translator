// Browser fixture transport for the exact esbuild output, never a second
// code path or a smaller mock. A giant inline DevTools script would copy
// hundreds of MB into the browser protocol and can kill a mobile test
// before the actual fixture even starts.
import {createServer} from 'node:http';
import {once} from 'node:events';

export async function loadExactBrowserBundle(page,script){
 if(!(script instanceof Uint8Array)||!script.byteLength)throw Error('empty exact browser bundle');
 const html='<!doctype html><meta charset="utf-8"><script src="/probe.js"></script>';
 const server=createServer((req,res)=>{
  if(req.method!=='GET'){res.writeHead(405);res.end();return;}
  if(req.url==='/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8','content-length':Buffer.byteLength(html)});res.end(html);return;}
  if(req.url==='/probe.js'){res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','content-length':script.byteLength});res.end(script);return;}
  res.writeHead(404);res.end();
 });
 let origin,allowed;
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;
  // The existing caller's network rule remains in force for every other
  // URL. These two exact fixture resources are the sole local exceptions.
  allowed=r=>r.request().method()==='GET'?r.continue():r.abort();
  await page.context().route(origin+'/',allowed);await page.context().route(origin+'/probe.js',allowed);
  console.log('Exact native browser fixture bundle bytes: '+script.byteLength);
  await page.goto(origin+'/',{waitUntil:'load'});
 }finally{
  try{if(origin&&allowed){await page.context().unroute(origin+'/',allowed);await page.context().unroute(origin+'/probe.js',allowed);}}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
 }
}
