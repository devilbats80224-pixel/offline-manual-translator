"""Append only the source-approved MIT owner20 action to immutable R7.
Existing native token encoder/vocab, source metadata and independently
qualified actual Save proof; no raw PDF read, weight update or publication."""
import copy,hashlib,json,pathlib,subprocess,sys,unicodedata,base64
import sentencepiece as sp
root=pathlib.Path(__file__).resolve().parents[1]
old,manifest_path,sv,tv,encoder,out=map(pathlib.Path,sys.argv[1:7])
H=lambda x:hashlib.sha256(x).hexdigest()
read=lambda p:json.loads(p.read_bytes())
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
norm=lambda x:' '.join(unicodedata.normalize('NFKC',x).split())
def need(x,m):
 if not x:raise ValueError(m)
m=read(manifest_path);prior=read(old);idx=copy.deepcopy(prior)
need(m['releaseTag']=='trained-native-zh-hant-semiconductor-20270102-r7' and H(old.read_bytes())=='ddef7f4596892acd7cf19f02796d85f23fcf9e889dc5d56fc43bc8c6edc6d7ac','exact R7')
for n,path in [('mozilla-native-index',old),('mozilla-srcvocab',sv),('mozilla-trgvocab',tv)]:
 ref=m['assets'][n];need(path.stat().st_size==ref['bytes'] and H(path.read_bytes())==ref['sha256'],'immutable '+n)
need(sp.__version__=='0.2.3','existing tokenizer')
def encode(path,s):
 proc=sp.SentencePieceProcessor(model_file=str(path));p=subprocess.run([str(encoder),str(path)],input=s+'\n',text=True,capture_output=True,check=True);ids=[int(x) for x in p.stdout.split()]
 need(ids and ids[-1]==proc.eos_id() and proc.unk_id() not in ids and norm(proc.decode(ids[:-1]))==norm(s),'native tokenizer roundtrip');return ids[:-1]
pp=root/'src/reviewed-accepted-page-associations.json';qp=root/'src/positive-approved-semantic-reference-index.json';p=read(pp);q=read(qp);r=read(root/'src/current-mit-gas-owner-source-approval.json');docs=read(root/'src/public-draft-result-pack.json')
need(H(pp.read_bytes())=='faabd4b13bf62e39d40a7d804075a4a68e2c1bb3c3ba3fb3f9197e0e14a73c8c' and H(qp.read_bytes())=='d150b51bf36e8d10bae0a0b6c2070365cf924370e5051afbb2502222d13a3031','exact current MIT association')
bits=base64.b64decode(q['eligibleBits']);need(len(p['pairs'])==3829 and sum(x.bit_count() for x in bits)==3780,'one newly approved source')
pair=p['pairs'][r['canonicalPairOrdinal']];d=next(x for x in docs if x['rawSHA']==r['edition']);u=d['nativeSkeleton'][0]['units'][20];source=u['orig'];target=pair['translation'];origin=pair['origins'][0]
need(r['canonicalPairOrdinal']==3828 and r['ordinal']==20 and len(pair['origins'])==1 and H(source.encode())==r['sourceSHA']==pair['sourceSHA'] and H(target.encode())==r['targetSHA']==pair['targetSHA'] and u['text']==source and H(J(u))==r['rawNativeUnitSHA'] and d['body'][0]['result'][20]==target and origin['evidenceSHA']==r['evidenceSHA'],'exact MIT original owner/reading')
need(r['independentQualifiedSHA']=='aabf6b06b2177bdf39bb90c35bfe9c4956016d3511bd139c8d013ea8a4fabe57' and r['actualSaveReceiptSHA']=='67b57a296d625fa20b5b405c6d033759f5633a7ae0761ea39f0656457b089b71' and r['actualSearchable'] is True,'verified actual selected Save')
need(not any(x.get('targetRef',{}).get('pairOrdinal')==3828 or x.get('targetRef',{}).get('sourceSHA')==r['sourceSHA'] for collection in ('directExactSourceMap','additionalCanonicalPairActions','recoveredCanonicalPairActions') for x in (idx[collection].values() if isinstance(idx[collection],dict) else idx[collection])),'no old alternative native source')
si=encode(sv,source);ti=encode(tv,target);idx['additionalCanonicalPairActions'].append({'kind':'approved-scoped-source','ordinal':3828,'sourceTokenIds':si,'nativeTargetTokenIds':ti,'baseSourceSHA':r['sourceSHA'],'baseSourceTokenIds':si,'targetSHA':r['targetSHA'],'targetRef':{'kind':'pair','pairOrdinal':3828,'sourceSHA':r['sourceSHA'],'targetSHA':r['targetSHA'],'scopeRequired':True},'sourceEvidenceRefs':pair['origins'],'glossaryProfiles':[]})
au=idx['effectiveCanonicalAuthority'];need(au['eligiblePairs']==3779 and au['usablePairs']==3732 and au['excludedHistoricalPairs']==49,'prior R7 inventory')
au['eligiblePairs']+=1;au['usablePairs']+=1;au['newNativePairPathCount']+=1;au['sourceScopeRequiredOrdinals']=sorted(au['sourceScopeRequiredOrdinals']+[3828]);au['associationFileSHA']=H(pp.read_bytes());au['positiveIndexSHA']=H(qp.read_bytes())
restore=copy.deepcopy(idx);restore['additionalCanonicalPairActions'].pop();restore['effectiveCanonicalAuthority']=prior['effectiveCanonicalAuthority'];need(restore==prior,'unrelated native fields changed')
data=J(idx);name='mozilla-native-index-r8.json';candidate=copy.deepcopy(m);candidate['releaseTag']='trained-native-zh-hant-semiconductor-20270102-r8';candidate['associationFileSHA']=au['associationFileSHA'];candidate['positiveIndexSHA']=au['positiveIndexSHA'];candidate['assets']['mozilla-native-index']={'file':name,'bytes':len(data),'sha256':H(data)}
proof={'priorIndexSHA':H(old.read_bytes()),'candidateIndexSHA':H(data),'candidateBytes':len(data),'associationFileSHA':au['associationFileSHA'],'positiveIndexSHA':au['positiveIndexSHA'],'eligiblePairs':au['eligiblePairs'],'usablePairs':au['usablePairs'],'pairOrdinal':3828,'sourceSHA':r['sourceSHA'],'targetSHA':r['targetSHA'],'evidenceSHA':r['evidenceSHA'],'sourceOriginCount':1,'nativeSourceTokenSHA':H(J(si)),'nativeTargetTokenSHA':H(J(ti)),'nativeRoundtrip':True,'allOtherNativeFieldsUnchanged':True,'modelWeightsChanged':False,'releasePublished':False}
out.mkdir(parents=True,exist_ok=True)
for n,z in [(name,data),('candidate-release-manifest.json',json.dumps(candidate,ensure_ascii=False,indent=2).encode()+b'\n'),('mit-gas-owner-native-rebind-receipt.json',json.dumps(proof,ensure_ascii=False,indent=2).encode()+b'\n')]:
 with (out/n).open('xb') as f:f.write(z)
print(json.dumps(proof,ensure_ascii=False))
