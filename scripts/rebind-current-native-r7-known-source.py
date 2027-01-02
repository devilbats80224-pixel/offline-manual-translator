"""Exact Fo22 current printed 280 Grit and Utah full-title recovery R7.
Uses existing original source metadata and native tokenizer, never raw PDFs,
model weight updates, build, browser, publication or speculative additions."""
import copy,hashlib,json,pathlib,subprocess,sys,unicodedata,base64
import sentencepiece as sp
root=pathlib.Path(__file__).resolve().parents[1]
old,manifest_path,sv,tv,encoder,out=map(pathlib.Path,sys.argv[1:7])
H=lambda x:hashlib.sha256(x).hexdigest()
read=lambda p:json.loads(p.read_bytes())
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
norm=lambda x:' '.join(unicodedata.normalize('NFKC',x).split())
visible=lambda x:H(''.join(unicodedata.normalize('NFC',x).split()).encode())
def need(x,msg):
 if not x:raise ValueError(msg)
m=read(manifest_path);prior=read(old);idx=copy.deepcopy(prior)
need(m['releaseTag']=='trained-native-zh-hant-semiconductor-20270102-r6' and H(old.read_bytes())=='8e3ec873c0dd92d6f50e3c35c108b0324f43a0d8e9454670f4542ae78ddefaf8','exact prior R6')
for n,p in [('mozilla-native-index',old),('mozilla-srcvocab',sv),('mozilla-trgvocab',tv)]:
 ref=m['assets'][n];need(p.stat().st_size==ref['bytes'] and H(p.read_bytes())==ref['sha256'],'exact asset '+n)
need(sp.__version__=='0.2.3','existing native tokenizer')
def encode(path,text):
 proc=sp.SentencePieceProcessor(model_file=str(path));result=subprocess.run([str(encoder),str(path)],input=text+'\n',text=True,capture_output=True,check=True)
 ids=[int(x) for x in result.stdout.split()]
 need(ids and ids[-1]==proc.eos_id() and proc.unk_id() not in ids and norm(proc.decode(ids[:-1]))==norm(text),'native exact roundtrip')
 return ids[:-1]
sourcepack=read(root/'src/public-draft-result-pack.json');p_path=root/'src/reviewed-accepted-page-associations.json';q_path=root/'src/positive-approved-semantic-reference-index.json';p=read(p_path);q=read(q_path)
need(H(p_path.read_bytes())==m['associationFileSHA'] and H(q_path.read_bytes())=='160ae7e5030c3ea342809e98d96baa5d34d1736a78b679bbd1659e3f67b2e006','exact current approved source index')
bits=base64.b64decode(q['eligibleBits']);need(sum(x.bit_count() for x in bits)==3779 and bits[2183>>3]&(1<<(2183%8)) and not bits[3619>>3]&(1<<(3619%8)),'only full title eligible')
raw=(root/'src/current-r7-known-source-revisions.mjs').read_text();g=json.loads(raw.split('currentFo22GritRevision=Object.freeze(',1)[1].split(');',1)[0]);u=json.loads(raw.split('currentUtahFullTitleRecovery=Object.freeze(',1)[1].split(');',1)[0]);receipt=[]
# Existing current native Fo22 owner and user-approved grade projection.
pair=p['pairs'][815];origin=pair['origins'][0];doc=next(x for x in sourcepack if x['rawSHA']==g['edition']);unit=doc['nativeSkeleton'][g['page']-1]['units'][g['ordinal']];source=unit['orig'];target=g['translation']
need(source==unit['text'] and H(source.encode())==g['sourceSHA']==pair['sourceSHA'] and pair['targetSHA']==g['priorTargetSHA'] and origin['evidenceSHA']==g['priorEvidenceSHA'] and target==pair['translation'].replace('280 號','280 Grit ') and H(target.encode())==g['targetSHA'] and visible(target)==g['actualNormalizedTargetSHA'],'exact source grade and actual normalized oracle')
need(H(J(['accepted-native-source-semantic-correction-v1',g['edition'],g['page'],g['kind'],g['sourceSHA'],g['priorTargetSHA'],g['targetSHA'],g['priorEvidenceSHA'],g['role']]))==g['evidenceSHA'],'current Fo22 evidence')
e=idx['directExactSourceMap'][g['sourceSHA']];si=encode(sv,source);ti=encode(tv,target)
need(e['targetRef']['pairOrdinal']==815 and e['sourceTokenIds']==si and e['targetSHA']==g['priorTargetSHA'] and e['sourceEvidenceRefs']==[origin] and ti!=e['nativeTargetTokenIds'],'prior Fo22 native exact source')
e['kind']='approved-scoped-source';e['nativeTargetTokenIds']=ti;e['targetSHA']=g['targetSHA'];e['targetRef']['targetSHA']=g['targetSHA'];e['targetRef']['scopeRequired']=True;e['sourceEvidenceRefs']=[{**origin,'evidenceSHA':g['evidenceSHA']}]
receipt.append({'pairOrdinal':815,'sourceSHA':g['sourceSHA'],'targetSHA':g['targetSHA'],'retiredTargetSHA':g['priorTargetSHA'],'sourceOriginCount':1,'nativeSourceTokensSHA':H(J(si)),'nativeTargetTokensSHA':H(J(ti)),'nativeRoundtrip':True})
# Full Utah title already independently reviewed on every original source page.
pair=p['pairs'][2183];duplicate=p['pairs'][3619];doc=next(x for x in sourcepack if x['rawSHA']==u['edition']);source='Tencor Profilometer SOP';target=pair['translation']
need(pair['sourceSHA']==duplicate['sourceSHA']==u['sourceSHA']==H(source.encode()) and pair['targetSHA']==u['targetSHA']==H(target.encode()) and visible(target)==u['actualNormalizedTargetSHA'] and pair['origins']==u['origins'] and duplicate['origins']==[u['retiredOrigin']] and duplicate['targetSHA']==u['retiredTargetSHA'] and u['retiredOrigin'] in pair['origins'],'exact approved full title and shorter duplicate')
for o in pair['origins']:
 units=doc['nativeSkeleton'][o['page']-1]['units'];body=doc['body'][o['page']-1];members=[i for i,x in enumerate(units) if x['orig']==source]
 need(len(members)==(2 if o['page']==1 else 1) and all(units[i]['text']==source and body['result'][i]==target for i in members),'all seven exact same full original titles')
need(len(pair['origins'])==7,'title extent')
for collection in ('directExactSourceMap','additionalCanonicalPairActions','recoveredCanonicalPairActions'):
 items=idx[collection].values() if isinstance(idx[collection],dict) else idx[collection]
 need(not any(x.get('targetRef',{}).get('pairOrdinal') in (2183,3619) for x in items),'old native title alternatives must not exist')
need(not any(x['pairOrdinal'] in (2183,3619) for x in idx['canonicalOriginExtensions']),'no title origin extension alias')
si=encode(sv,source);ti=encode(tv,target)
idx['additionalCanonicalPairActions'].append({'kind':'approved-scoped-source','ordinal':2183,'sourceTokenIds':si,'nativeTargetTokenIds':ti,'baseSourceSHA':u['sourceSHA'],'baseSourceTokenIds':si,'targetSHA':u['targetSHA'],'targetRef':{'kind':'pair','pairOrdinal':2183,'sourceSHA':u['sourceSHA'],'targetSHA':u['targetSHA'],'scopeRequired':True},'sourceEvidenceRefs':pair['origins'],'glossaryProfiles':[]})
receipt.append({'pairOrdinal':2183,'sourceSHA':u['sourceSHA'],'targetSHA':u['targetSHA'],'retiredDuplicatePairOrdinal':3619,'retiredTargetSHA':u['retiredTargetSHA'],'sourceOriginCount':7,'actualSourceOccurrences':8,'nativeSourceTokensSHA':H(J(si)),'nativeTargetTokensSHA':H(J(ti)),'nativeRoundtrip':True})
au=idx['effectiveCanonicalAuthority'];need(au['eligiblePairs']==3778 and au['usablePairs']==3731 and au['excludedHistoricalPairs']==50,'prior native inventory')
for k in ('eligiblePairs','usablePairs','newNativePairPathCount'):au[k]+=1
au['excludedHistoricalPairs']-=1;au['positiveIndexSHA']=H(q_path.read_bytes());au['sourceScopeRequiredOrdinals']=sorted(set(au['sourceScopeRequiredOrdinals']+[815,2183]));au['retiredSemanticTargetHashes']+= [g['priorTargetSHA'],u['retiredTargetSHA']]
restore=copy.deepcopy(idx);restore['directExactSourceMap'][g['sourceSHA']]=prior['directExactSourceMap'][g['sourceSHA']];restore['additionalCanonicalPairActions'].pop();restore['effectiveCanonicalAuthority']=prior['effectiveCanonicalAuthority'];need(restore==prior,'unrelated native data changed')
data=J(idx);name='mozilla-native-index-r7.json';candidate=copy.deepcopy(m);candidate['releaseTag']='trained-native-zh-hant-semiconductor-20270102-r7';candidate['positiveIndexSHA']=H(q_path.read_bytes());candidate['assets']['mozilla-native-index']={'file':name,'bytes':len(data),'sha256':H(data)};out.mkdir(parents=True,exist_ok=True)
proof={'priorIndexSHA':H(old.read_bytes()),'candidateIndexSHA':H(data),'candidateBytes':len(data),'positiveIndexSHA':candidate['positiveIndexSHA'],'eligiblePairs':au['eligiblePairs'],'usablePairs':au['usablePairs'],'excludedHistoricalPairs':au['excludedHistoricalPairs'],'allOtherNativeFieldsUnchanged':True,'modelWeightsChanged':False,'releasePublished':False,'changes':receipt,'tokenizerVersion':sp.__version__,'nativeEncoderSHA':H(encoder.read_bytes())}
for n,d in [(name,data),('candidate-release-manifest.json',json.dumps(candidate,ensure_ascii=False,indent=2).encode()+b'\n'),('exact-r7-known-source-rebind-receipt.json',json.dumps(proof,ensure_ascii=False,indent=2).encode()+b'\n')]:
 with (out/n).open('xb') as f:f.write(d)
print(json.dumps(proof,ensure_ascii=False))
