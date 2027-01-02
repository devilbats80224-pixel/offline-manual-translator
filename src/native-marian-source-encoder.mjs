// Native source SentencePiece Unigram parity implementation.
// Algorithm based on Apache-2.0 SentencePiece v0.2.1 official normalizer and
// optimized Unigram encoder. This is local code; no downloaded executable.
// https://github.com/google/sentencepiece/tree/v0.2.1/src
// Darts-clone binary unit layout follows its upstream BSD-licensed format.
import {exactSourceBytesSHA256} from './bounded-source-sha.mjs';
const enc=new TextEncoder(),dec=new TextDecoder(),offset=u=>((u>>>10)<<((u&512)>>>6))>>>0;
function base64Bytes(s){return Uint8Array.from(atob(s),c=>c.charCodeAt(0));}
export function createNativeSourceEncoder(data){
 if(data?.schema!=='native-pinned-marian-source-sentencepiece-unigram-v1'||data.unkId!==1||data.eosId!==0||data.normalizerFlags?.addDummyPrefix!==true||data.normalizerFlags?.removeExtraWhitespaces!==true||data.normalizerFlags?.escapeWhitespaces!==true)throw Error('native tokenizer data');
 const blob=base64Bytes(data.normalizerBase64),view=new DataView(blob.buffer,blob.byteOffset,blob.byteLength),trieBytes=view.getUint32(0,true),trieCount=trieBytes/4,normalOffset=4+trieBytes;if(!Number.isSafeInteger(trieCount)||normalOffset>blob.length)throw Error('normalizer data');const unit=i=>i>=0&&i<trieCount?view.getUint32(4+i*4,true):0;
 function normalizedPrefix(bytes,start){let node=offset(unit(0)),bestLen=0,bestValue=0;for(let i=start;i<bytes.length;i++){node=(node^bytes[i])>>>0;if(node>=trieCount)break;const u=unit(node);if((u&0x800000ff)!==bytes[i])break;node=(node^offset(u))>>>0;if(u&256){if(node>=trieCount)throw Error('invalid normalizer leaf');bestLen=i-start+1;bestValue=unit(node)&0x7fffffff;}}
  if(bestLen&&normalOffset+bestValue<blob.length){let end=normalOffset+bestValue;while(end<blob.length&&blob[end]!==0)end++;return [dec.decode(blob.subarray(normalOffset+bestValue,end)),bestLen];}
  const c=bytes[start],n=c<0x80?1:c<0xe0?2:c<0xf0?3:4;return [dec.decode(bytes.subarray(start,start+n)),n];
 }
 function normalize(text){if(!text)return '';const bytes=enc.encode(text);let out='';for(let i=0;i<bytes.length;){const [s,n]=normalizedPrefix(bytes,i);if(!n)throw Error('normalizer no progress');out+=s;i+=n;}out=out.replace(/^ +| +$/gu,'').replace(/ +/gu,' ');return out?'▁'+out.replace(/ /gu,'▁'):'';}
 const root=new Map(),vocab=data.vocab;let min=Infinity,max=-Infinity;for(const [piece,score,type]of data.pieces){if(type===1){min=Math.min(min,score);max=Math.max(max,score);}if(type!==1&&type!==4)continue;let node=root;for(const c of piece){let child=node.get(c);if(!child){child=new Map();node.set(c,child);}node=child;}node.set(null,{piece,score,type});}
 const unknownScore=Math.fround(min-10),score32=Math.fround;
 function segment(normalized){const units=Array.from(normalized),n=units.length;if(!n)return[];const dp=new Float32Array(n+1);dp.fill(-Infinity);dp[0]=0;const from=new Int32Array(n+1);from.fill(-1);const best=new Array(n+1);for(let i=0;i<n;i++){let node=root,hasSingle=false;for(let j=i;j<n;j++){node=node.get(units[j]);if(!node)break;const p=node.get(null);if(!p)continue;const k=j+1,s=p.type===4?score32((k-i)*max-.1):p.score,candidate=score32(dp[i]+s);if(from[k]<0||candidate>dp[k]){dp[k]=candidate;from[k]=i;best[k]={piece:p.piece,unknown:false};}if(k-i===1)hasSingle=true;}
  if(!hasSingle){const k=i+1,candidate=score32(dp[i]+unknownScore);if(from[k]<0||candidate>dp[k]){dp[k]=candidate;from[k]=i;best[k]={piece:units[i],unknown:true};}}
 }const out=[];for(let j=n;j>0;){const p=best[j];if(!p||from[j]<0)throw Error('unigram no path');out.push(p);j=from[j];}out.reverse();const fused=[];for(const p of out){const last=fused.at(-1);if(p.unknown&&last?.unknown)last.piece+=p.piece;else fused.push({...p});}return fused.map(q=>q.piece);}
 const anchors=data.anchors??{},anchorRx=new RegExp('('+[...Object.keys(anchors),'<unk>','<pad>','</s>'].map(s=>s.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&')).join('|')+')','gu');
 function pieces(text){if(typeof text!=='string')throw Error('source text');const out=[];for(const part of text.split(anchorRx)){if(!part)continue;if(Object.hasOwn(anchors,part)||['<unk>','<pad>','</s>'].includes(part)){out.push(part);continue;}let rest=part;if(rest.startsWith('>>')){const j=rest.indexOf('<<');if(j>=0){out.push(rest.slice(0,j+2));rest=rest.slice(j+2);}}out.push(...segment(normalize(rest)));}return out;}
 function encode(text,{addSpecialTokens=true}={}){const ids=pieces(text).map(p=>Object.hasOwn(vocab,p)?vocab[p]:data.unkId);if(addSpecialTokens)ids.push(data.eosId);return ids;}
 return Object.freeze({encode,pieces,normalize});
}

// Binds only the exact published native vocabulary matching the active model.
// The target decoder remains its existing pinned tokenizer. Future model/ID
// tables require their own versioned asset and explicit compatible ONNX shape.
const bindings=new WeakMap(),pending=new WeakMap();
const SOURCE_VERSION='opus-mt-en-zh-pinned-native-65001-v1';
const SOURCE_SHA='5775ddc9e3ff2fae91554da56468ad35ff56edaba870fea74447bc7234bfdaa8';
const VocabSHA='d9511325ae882faec5acda5d617d4d4d7ba1428fea76ad5cf5c0a49a58cb6643';
const AssetSHA='638a298b9faf7182bc8c0960c236285740316656dd0b3b6aa34725da544b1f02';
const sha256=async bytes=>globalThis.crypto?.subtle?Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join(''):exactSourceBytesSHA256(bytes);
const error=()=>Object.assign(Error('本機翻譯模型的原生來源標記格式不符。'),{code:'MARIAN_MODEL_CONTRACT'});
export async function parsePinnedMarianSourceAsset(bytes){
 if(!(bytes instanceof Uint8Array)||await sha256(bytes)!==AssetSHA)throw error();
 return JSON.parse(dec.decode(bytes));
}
export async function bindMarianNativeSource(tokenizer,data,config){
 if(!tokenizer||typeof tokenizer!=='function'||!config||data?.version!==SOURCE_VERSION||data.spmSHA!==SOURCE_SHA||data.sharedVocabIDHash!==VocabSHA||data.vocabSize!==65001||data.padId!==65000||
    config.vocab_size!==data.vocabSize||config.decoder_vocab_size!==data.vocabSize||config.pad_token_id!==data.padId||config.eos_token_id!==data.eosId)throw error();
 if(bindings.has(tokenizer))return bindings.get(tokenizer);
 if(pending.has(tokenizer))return pending.get(tokenizer);
 const task=(async()=>{
  const list=tokenizer.model?.vocab,modelMap=tokenizer.model?.tokens_to_ids;
  if(!Array.isArray(list)||list.length!==data.vocabSize||!(modelMap instanceof Map)||modelMap.size!==list.length||!list.every((t,i)=>typeof t==='string'&&modelMap.get(t)===i)||list[0]!=='</s>'||list[1]!=='<unk>'||list[data.padId]!=='<pad>')throw error();
  const actual=await sha256(enc.encode(JSON.stringify(list.map((piece,id)=>[piece,id]))));
  if(actual!==data.sharedVocabIDHash)throw error();
  const native=createNativeSourceEncoder({...data,vocab:Object.fromEntries(modelMap),anchors:{}});
  const binding=Object.freeze({version:SOURCE_VERSION,vocabSize:data.vocabSize,encode:native.encode});
  bindings.set(tokenizer,binding);return binding;
 })();
 pending.set(tokenizer,task);
 try{return await task;}finally{if(pending.get(tokenizer)===task)pending.delete(tokenizer);}
}
export const marianNativeSource=tokenizer=>bindings.get(tokenizer);
