"""Compile the exact source-approved Fo13 and technical source additions into
the existing Fo07 R5 candidate. Reuse actual native tokenizer proof, model/
vocabulary assets stay unchanged. Nothing is published.
Args: FO07_INDEX TOKEN_PROOF SRC_VOCAB TGT_VOCAB NATIVE_ENCODER OUTPUT_DIR [PRIOR_R4_MANIFEST]
"""
import copy,hashlib,json,pathlib,subprocess,sys,unicodedata
import sentencepiece as sp
root=pathlib.Path(__file__).resolve().parents[1]
fo07,proof_path,src_vocab,tgt_vocab,encoder,out=map(pathlib.Path,sys.argv[1:7])
H=lambda x:hashlib.sha256(x).hexdigest()
read=lambda p:json.loads(p.read_bytes())
norm=lambda x:' '.join(unicodedata.normalize('NFKC',x).split())
def need(x,m):
 if not x:raise ValueError(m)
prior=read(fo07);idx=copy.deepcopy(prior)
need(H(fo07.read_bytes())=='3851919c42f31e65e3c7bcb5acac5fd91bc925668ee2034cf8e9de82ddcbebd0','exact Fo07-only candidate pin')
manifest=read(pathlib.Path(sys.argv[7]) if len(sys.argv)>7 else root/'src/trained-mozilla-public-release-assets.json')
need(manifest['releaseTag']=='trained-native-zh-hant-semiconductor-20270102-r4','exact historic R4 manifest required')
for key,path in [('mozilla-srcvocab',src_vocab),('mozilla-trgvocab',tgt_vocab)]:
 pin=manifest['assets'][key];need(H(path.read_bytes())==pin['sha256'] and path.stat().st_size==pin['bytes'],'vocab pin')
sp_s=sp.SentencePieceProcessor(model_file=str(src_vocab));sp_t=sp.SentencePieceProcessor(model_file=str(tgt_vocab))
def check_ids(proc,ids,text):
 return bool(ids) and proc.unk_id() not in ids and norm(proc.decode(ids))==norm(text)
def encode(proc,path,text):
 r=subprocess.run([str(encoder),str(path)],input=text+'\n',text=True,capture_output=True,check=True);ids=[int(v) for v in r.stdout.split()]
 need(ids[-1]==proc.eos_id() and check_ids(proc,ids[:-1],text),'native token identity/roundtrip')
 return ids[:-1]
pack_bytes=(root/'src/reviewed-accepted-page-associations.json').read_bytes();pos_bytes=(root/'src/positive-approved-semantic-reference-index.json').read_bytes();p=json.loads(pack_bytes);positive=json.loads(pos_bytes)
fo13=read(root/'src/current-fo13-p4-exact-source-authority-custody.json');technical=read(root/'src/current-reviewed-technical-native-source-custody.json');proof=read(proof_path)
need(len(p['pairs'])==3828 and positive['pairCount']==3828 and positive['associationFileSHA']==H(pack_bytes),'exact aggregate source pair extent')
need(len(technical['rows'])==len(proof)==18,'source proof extent')
proof_map={r['group']:r for r in proof};need(len(proof_map)==18,'duplicate native proof')
deltas=[];removed={}
# Existing Before/After scope-specific actions have one native alias each.
for r in fo13['rows']:
 old=r['priorPairOrdinal'];new=r['existingPairOrdinal']
 if old<0:continue
 hits=[(key,e) for key,e in idx['directExactSourceMap'].items() if e.get('targetRef',{}).get('pairOrdinal')==old and r['priorOrigin'] in e.get('sourceEvidenceRefs',[])]
 need(len(hits)==1 and hits[0][1]['sourceEvidenceRefs']==[r['priorOrigin']],'old exact scoped source alias')
 key,e=hits[0];removed[key]=copy.deepcopy(e);del idx['directExactSourceMap'][key]
 if new>=0:
  origin={'edition':fo13['edition'],'page':fo13['page'],'kind':'body','evidenceSHA':r['evidenceSHA']}
  ext=[e for e in idx['canonicalOriginExtensions'] if e['pairOrdinal']==new]
  need(len(ext)==1 and origin not in ext[0]['origins'],'existing Before current origin')
  ext[0]['origins'].append(origin)
  deltas.append({'pairOrdinal':new,'sourceOriginAdded':origin,'oldSourceActionRemoved':key})
# The two new Fo13 whole source actions are exact native original source text
# in the existing verified source skeleton, not an invented scope.
native_pack=read(root/'src/public-draft-result-pack.json')
manual=next(x for x in native_pack if x['rawSHA']==fo13['edition'])
extra=[]
def add(ordinal,source,target,si,ti):
 pair=p['pairs'][ordinal]
 need(pair['sourceSHA']==H(source.encode()) and pair['targetSHA']==H(target.encode()) and pair['translation']==target and len(pair['origins'])==1 and check_ids(sp_s,si,source) and check_ids(sp_t,ti,target),'current native exact source action mismatch')
 entry={'kind':'approved-scoped-source','ordinal':ordinal,'sourceTokenIds':si,'nativeTargetTokenIds':ti,'baseSourceSHA':pair['sourceSHA'],'baseSourceTokenIds':si,'targetSHA':pair['targetSHA'],'targetRef':{'kind':'pair','pairOrdinal':ordinal,'sourceSHA':pair['sourceSHA'],'targetSHA':pair['targetSHA'],'scopeRequired':True},'sourceEvidenceRefs':pair['origins'],'glossaryProfiles':[]}
 extra.append(entry);deltas.append({'pairOrdinal':ordinal,'sourceSHA':pair['sourceSHA'],'targetSHA':pair['targetSHA'],'sourceOriginAdded':pair['origins'][0],'nativeTokenRoundtrip':True})
for r,ordinal in [(fo13['rows'][0],3808),(fo13['rows'][2],3809)]:
 source=manual['nativeSkeleton'][3]['units'][r['ordinal']]['orig'];target=r['target']
 need(H(source.encode())==r['sourceSHA'] and H(target.encode())==r['targetSHA'],'Fo13 exact current source')
 add(ordinal,source,target,encode(sp_s,src_vocab,source),encode(sp_t,tgt_vocab,target))
for offset,r in enumerate(technical['rows']):
 q=proof_map[r['group']];ordinal=3810+offset
 need(all(q[k]==r[k] for k in ['group','edition','page','sourceSHA','targetSHA','evidenceSHA','groupSHA','nativeUnitSHA','nativeSourceRosterSHA']) and q['sourceRoundtrip'] and q['targetRoundtrip'],'existing native token custody mismatch')
 add(ordinal,q['source'],q['target'],q['sourceNativeIDs'],q['targetNativeIDs'])
need(len(extra)==20 and len(removed)==2,'aggregate action delta extent')
idx['additionalCanonicalPairActions']+=extra
au=idx['effectiveCanonicalAuthority'];au['associationFileSHA']=H(pack_bytes);au['positiveIndexSHA']=H(pos_bytes);au['eligiblePairs']+=len(extra);au['usablePairs']+=len(extra);au['newNativePairPathCount']+=len(extra);au['sourceScopeRequiredOrdinals']=sorted([*au['sourceScopeRequiredOrdinals'],*[e['targetRef']['pairOrdinal'] for e in extra]])
# Restore only deliberate delta slots and compare all others structurally.
restore=copy.deepcopy(idx);restore['directExactSourceMap'].update(removed)
restore['additionalCanonicalPairActions']=restore['additionalCanonicalPairActions'][:-len(extra)]
restore['canonicalOriginExtensions']=prior['canonicalOriginExtensions']
restore['effectiveCanonicalAuthority']=prior['effectiveCanonicalAuthority']
need(restore==prior,'unrelated native values changed')
raw=json.dumps(idx,ensure_ascii=False,separators=(',',':')).encode()
out.mkdir(parents=True,exist_ok=True)
name='mozilla-native-index-r5.json'
candidate=copy.deepcopy(manifest);candidate['releaseTag']='trained-native-zh-hant-semiconductor-20270102-r5';candidate['associationFileSHA']=H(pack_bytes);candidate['positiveIndexSHA']=H(pos_bytes);candidate['assets']['mozilla-native-index']={'file':name,'bytes':len(raw),'sha256':H(raw)}
receipt={'priorFo07CandidateSHA':H(fo07.read_bytes()),'candidateIndexSHA':H(raw),'candidateBytes':len(raw),'associationFileSHA':H(pack_bytes),'positiveIndexSHA':H(pos_bytes),'eligiblePairs':au['eligiblePairs'],'usablePairs':au['usablePairs'],'retiredExactFo13OldAliases':list(removed),'allOtherNativeFieldsUnchanged':True,'modelWeightsChanged':False,'releasePublished':False,'changes':deltas}
for filename,data in [(name,raw),('candidate-release-manifest.json',(json.dumps(candidate,ensure_ascii=False,indent=2)+'\n').encode()),('aggregate-native-rebind-receipt.json',(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n').encode())]:
 with(out/filename).open('xb') as f:f.write(data)
print(json.dumps(receipt,ensure_ascii=False))
