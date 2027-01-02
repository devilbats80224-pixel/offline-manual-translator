#!/usr/bin/env python3
"""Stage exact prior independently-qualified/current source owners from one fresh census.
No publication, model retraining, new original text corpus, or automatic approval.
The private vetted manifest is an explicit operator input; the full current
release pin, canonical origin, native tokenizer and source-owner evidence
must agree before a staged output is written.
"""
import argparse,base64,copy,hashlib,json,pathlib,subprocess,unicodedata
import sentencepiece as sp
H=lambda b:hashlib.sha256(b).hexdigest()
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
R=lambda p:json.loads(p.read_bytes())
N=lambda s:' '.join(unicodedata.normalize('NFKC',s).split())
K=lambda s:H(N(s).lower().encode())
def req(ok,msg):
    if not ok:raise ValueError(msg)
def read_pin(path,digest):
    raw=path.read_bytes();req(H(raw)==digest,'immutable input mismatch: '+path.name);return json.loads(raw)
def write(path,x,newline=True):
    with path.open('xb') as f:f.write(J(x)+(b'\n' if newline else b''))
def origin_key(o):return (o['edition'],o['page'],o['kind'])
def main():
    cli=argparse.ArgumentParser(description=__doc__)
    for x in ('prior','source-root','delta','census','model-cache','encoder','output'):cli.add_argument('--'+x,required=True,type=pathlib.Path)
    cli.add_argument('--delta-sha',required=True);cli.add_argument('--prior-index',required=True)
    cli.add_argument('--include-reconstructed-title-origins',action='store_true',help='only after the current exact compact source proof has been accepted; no broken raw text additions')
    a=cli.parse_args();root=a.source_root;out=a.output
    req(not out.exists(),'never overwrite staged candidate')
    delta=read_pin(a.delta,a.delta_sha);census=read_pin(a.census,delta['censusSHA'])
    req(delta['schema']=='private-r14-fresh-source-origin-delta-v1' and delta['sourceOnly'] is True and delta['paintAuthority'] is False and delta['saveAuthority'] is False and delta['automaticStore'] is False and delta['notPublished'] is True,'only explicit private current source manifest')
    req(delta['observedOwnerCount']==census['observedOwnerCount'],'same actual event census')
    m=R(a.prior/'candidate-release-manifest.json')
    pack=read_pin(a.prior/'reviewed-accepted-page-associations.json',m['associationFileSHA'])
    pos=read_pin(a.prior/'positive-approved-semantic-reference-index.json',m['positiveIndexSHA'])
    req(H((root/'src/reviewed-accepted-page-associations.json').read_bytes())==m['associationFileSHA'] and H((root/'src/positive-approved-semantic-reference-index.json').read_bytes())==m['positiveIndexSHA'],'same active source roots')
    index=read_pin(a.prior/a.prior_index,m['assets']['mozilla-native-index']['sha256'])
    groups=R(a.prior/'approved-native-group-source-extent.json');req(groups['associationFileSHA']==m['associationFileSHA'] and groups['positiveIndexSHA']==m['positiveIndexSHA'],'same existing approved group authority')
    compact=R(root/'src/approved-native-compact-group-source-extent.json')
    technical=R(root/'src/current-reviewed-technical-native-coverage.json')
    req(technical['associationFileSHA']==m['associationFileSHA'],'same technical native source proof')
    docs={p['rawSHA']:p for p in R(root/'src/public-draft-result-pack.json')}
    old=copy.deepcopy(pack);oldindex=copy.deepcopy(index);old_groups=copy.deepcopy(groups);bits=bytearray(base64.b64decode(pos['eligibleBits']))
    eligible=lambda n:bool(bits[n//8]&(1<<(n%8)))
    encoders={}
    for kind in ('src','trg'):
        path=a.model_cache/('mozilla-'+kind+'vocab.bin');record=m['assets']['mozilla-'+kind+'vocab']
        req(path.stat().st_size==record['bytes'] and H(path.read_bytes())==record['sha256'],'immutable actual native tokenizer')
        encoders[kind]=(path,sp.SentencePieceProcessor(model_file=str(path)))
    def encode(kind,text):
        path,processor=encoders[kind];x=N(text)
        ids=[int(t) for t in subprocess.check_output([str(a.encoder),str(path)],input=x+'\n',text=True).split()]
        req(ids and ids[-1]==processor.eos_id() and processor.unk_id() not in ids and processor.decode(ids[:-1])==x and processor.encode(x)==ids[:-1],'exact C++ and Python native tokenizer agreement')
        return ids[:-1]
    candidates={(x['edition'],x['page'],x['kind'],tuple(x['ordinals'])):x for x in census['potentialExactSourceAdditions']}
    scopes={(o['edition'],o['page'],o['kind'],p['sourceSHA']):p['targetSHA'] for p in pack['pairs'] for o in p['origins']}
    bysource={p['sourceSHA'] for p in pack['pairs']}
    verified=[];held=[];new_refs=[];new_extensions=[];native_cases=[]
    def add_case(source,target,origin,n,action):
        raw=source.encode();native=encoders["src"][1].encode(source,return_type="proto")
        req([z.id for z in native.pieces]==action["sourceTokenIds"] and all(raw[z.begin:z.end].decode()==z.surface for z in native.pieces),"actual original native tokenizer span/source identity")
        native_cases.append({"source":source,"target":target,"native":{"ids":action["sourceTokenIds"],"spans":[{"id":z.id,"start":z.begin,"end":z.end} for z in native.pieces]},"scope":{"kind":"verified-source-origin","profile":"fab","edition":origin["edition"],"page":origin["page"],"role":origin["kind"],"evidenceSHA":origin["evidenceSHA"]},"pairOrdinal":n,"sourceSHA":H(source.encode()),"targetSHA":H(target.encode()),"sourceScopeRequired":action["targetRef"]["scopeRequired"],"expectedNativeTargetIds":action["nativeTargetTokenIds"]})
    def previous(x):
        key=(*origin_key(x),tuple(x['ordinals']));q=candidates.get(key);req(q is not None,'missing exact prior independent source evidence')
        req(all(x[f]==q[f] for f in ('priorCaptureSHA','independentProofSHA','targetSHA','proofKind')),'same prior independent source/target evidence')
        req(x['actualOriginalSHA']==q['originalFrameSHA'] and x['actualTranslatedSHA']==q['targetFrameSHA'] and x['rawNativeMemberSHAs']==q['memberSourceSHAs'] and x['observations']==q['observedProblemMembers'],'same actual old frame and fresh owner observation')
        doc=docs[x['edition']];page=x['page'];units=doc['nativeSkeleton'][page-1]['units'];lines=doc['body'][page-1]['lines']
        req([H(units[n]['orig'].encode()) for n in x['ordinals']]==x['rawNativeMemberSHAs'] and all(units[n]['orig']==units[n]['text']==lines[n] for n in x['ordinals']),'same immutable native owner and current source source roster')
        return q,lines
    def proof(x,source,role):
        return {'schema':'fresh-current-native-approved-origin-proof-v1','edition':x['edition'],'page':x['page'],'kind':x['kind'],'memberOrdinals':x['ordinals'],'rawNativeMemberSHAs':x['rawNativeMemberSHAs'],'sourceSHA':H(source.encode()),'targetSHA':x['targetSHA'],'priorIndependentSourceProofSHA':x['priorCaptureSHA'],'independentQualificationSHA':x['independentProofSHA'],'originalFrameSHA':x['actualOriginalSHA'],'translatedFrameSHA':x['actualTranslatedSHA'],'freshOwnerObservationSHA':H(J(x['observations'])),'currentSourceRole':role,'sourceOnly':True,'paintAuthority':False,'saveAuthority':False,'automaticStore':False}
    for x in sorted(delta['exactPreviouslyIndependentlyQualifiedCandidates'],key=lambda r:(r['edition'],r['page'],r['ordinals'])):
        q,lines=previous(x);source,target=x['source'],x['target'];s,t=H(source.encode()),H(target.encode())
        req(x['status']=='exact-current-owner-previous-independent-approved-semantic-candidate' and x['kind']=='body' and len(x['ordinals'])==1 and source==lines[x['ordinals'][0]] and H(source.encode())==x['sourceSHA']==q['sourceSHA'] and t==x['targetSHA'] and target==q['target'],'same complete independently approved exact single source')
        req(any(o['ownerBound'] is True and o['sourceSHA']==H(' '.join(unicodedata.normalize('NFC',source).split()).encode()) and o['members']==[{'page':x['page'],'ordinal':x['ordinals'][0]}] for o in x['observations']),'same real fresh exact owner')
        req(all(v is True if k!='issues' else v==[] for k,v in x['checks'].items()),'live source semantic checks')
        key=(*origin_key(x),s);req(key not in scopes and s not in bysource,'no duplicate, historical or competing canonical pair')
        canonical=K(source);req(canonical not in pos['canonicalRefs'] and canonical not in pos['scopeRequired'],'new source always exact-scope only; no collision with old default')
        try:si,ti=encode('src',source),encode('trg',target)
        except (ValueError,subprocess.CalledProcessError):held.append({'sourceSHA':s,'targetSHA':t,'edition':x['edition'],'page':x['page'],'kind':x['kind'],'reason':'native exact tokenizer proof absent'});continue
        if not si or not ti:held.append({'sourceSHA':s,'targetSHA':t,'reason':'native empty token path'});continue
        pr=proof(x,source,'complete-current-body-native-owner');ev=H(J(pr));origin={'edition':x['edition'],'page':x['page'],'kind':x['kind'],'evidenceSHA':ev};n=len(pack['pairs'])
        pack['pairs'].append({'sourceSHA':s,'targetSHA':t,'translation':target,'origins':[origin]})
        while len(bits)<(len(pack['pairs'])+7)//8:bits.append(0)
        bits[n//8]|=1<<(n%8);pos['scopeRequired'].append(canonical);scopes[key]=t;bysource.add(s)
        action={'kind':'approved-scoped-source','ordinal':n,'sourceTokenIds':si,'nativeTargetTokenIds':ti,'baseSourceSHA':s,'baseSourceTokenIds':si,'targetSHA':t,'targetRef':{'kind':'pair','pairOrdinal':n,'sourceSHA':s,'targetSHA':t,'scopeRequired':True},'sourceEvidenceRefs':[origin],'glossaryProfiles':[]}
        add_case(source,target,origin,n,action);index['additionalCanonicalPairActions'].append(action);new_refs.append({'pairOrdinal':n,'scope':origin,'sourceSHA':s,'targetSHA':t,'nativeSourceTokenSHA':H(J(si)),'nativeTargetTokenSHA':H(J(ti))})
        verified.append({**pr,'evidenceSHA':ev,'pairOrdinal':n})
    if a.include_reconstructed_title_origins:
      for x in sorted(delta['knownTitleReconstructedScopeCandidates'],key=lambda r:(r['edition'],r['page'])):
        q,lines=previous(x);source,target=x['source'],x['target'];s,t=H(source.encode()),H(target.encode())
        req(x['status']=='independent-title-meaning-existing-canonical-new-origin-candidate' and x['kind']=='body-group' and s==x['sourceSHA'] and t==x['targetSHA'] and H(q['source'].encode())==x['damagedRawSourceSHA'] and q['source']==' '.join(lines[n] for n in x['ordinals']),'exact original raw extent, never canonical damaged raw')
        raw=q['source'];end=0;result=''
        for start,length in x['projectedSourceSlices']:
            if start==-1 and length==1:result+=' ';continue
            req(isinstance(start,int) and isinstance(length,int) and start>=end and length>0 and start+length<=len(raw),'unique exact ordered slice');result+=raw[start:start+length];end=start+length
        req(result==source,'canonical title reconstructs exact clean source')
        hits=[(n,p) for n,p in enumerate(pack['pairs']) if p['sourceSHA']==s]
        req(len(hits)==1 and hits[0][1]['targetSHA']==t and eligible(hits[0][0]),'same existing current canonical title pair only')
        n,p=hits[0];old_origin=[o for o in p['origins'] if o['edition']==x['edition'] and o['page']==x['previousExactSameEditionPage'] and o['kind']=='body-group' and o['evidenceSHA']==x['previousCanonicalEvidenceSHA']]
        req(len(old_origin)==1 and (*origin_key(x),s) not in scopes,'new exact edition/page scope only')
        pr=proof(x,source,'same-edition-current-complete-title-projected-from-native-owner-roster');pr['priorExactSameEditionCanonicalEvidenceSHA']=x['previousCanonicalEvidenceSHA'];pr['rawRosterSHA']=H(J(lines))
        ev=H(J(pr));origin={'edition':x['edition'],'page':x['page'],'kind':x['kind'],'evidenceSHA':ev};p['origins'].append(origin);scopes[(*origin_key(x),s)]=t
        ext=next((v for v in index['canonicalOriginExtensions'] if v['pairOrdinal']==n),None)
        if ext:ext['origins'].append(origin)
        else:index['canonicalOriginExtensions'].append({'pairOrdinal':n,'origins':[origin]})
        groups['rows'].append({'edition':x['edition'],'page':x['page'],'sourceSHA':s,'targetSHA':t,'evidenceSHA':ev,'characters':len(source.encode('utf-16-le'))//2})
        compact['rows'].append({'edition':x['edition'],'page':x['page'],'sourceSHA':s,'targetSHA':t,'ordinals':x['ordinals'],'memberSourceSHAs':x['rawNativeMemberSHAs'],'priorCaptureSHA':x['priorCaptureSHA'],'independentProofSHA':x['independentProofSHA'],'evidenceSHA':ev,'rosterSHA':H(J(lines)),'slices':x['projectedSourceSlices']})
        active=[v for v in [*index['directExactSourceMap'].values(),*index['additionalCanonicalPairActions']] if v.get('targetRef',{}).get('pairOrdinal')==n]
        req(len(active)==1 and active[0]['sourceTokenIds']==encode('src',source) and active[0]['nativeTargetTokenIds']==encode('trg',target),'unmodified existing source/target native exact action')
        add_case(source,target,origin,n,active[0])
        new_extensions.append({'pairOrdinal':n,'scope':origin,'sourceSHA':s,'targetSHA':t})
        verified.append({**pr,'evidenceSHA':ev,'pairOrdinal':n})
    # Immutable old choices remain exactly as before; only the three proven
    # same-pair origin lists may gain new scopes, no retarget/revival.
    for n,p in enumerate(old['pairs']):
        actual=pack['pairs'][n];req(all(actual[k]==p[k] for k in ('sourceSHA','targetSHA','translation')) and actual['origins'][:len(p['origins'])]==p['origins'],'existing target or origin changed')
    req(pack['seeds']==old['seeds'] and index['directExactSourceMap']==oldindex['directExactSourceMap'] and index['additionalCanonicalPairActions'][:len(oldindex['additionalCanonicalPairActions'])]==oldindex['additionalCanonicalPairActions'] and groups['rows'][:len(old_groups['rows'])]==old_groups['rows'],'no previous action/seed/group rewrite')
    pos['eligibleBits']=base64.b64encode(bits).decode();pos['pairCount']=len(pack['pairs']);auth=index['effectiveCanonicalAuthority'];auth['eligiblePairs']+=len(new_refs);auth['usablePairs']+=len(new_refs);auth['newNativePairPathCount']+=len(new_refs);auth['sourceScopeRequiredOrdinals'].extend(r['pairOrdinal'] for r in new_refs)
    assocSHA=H(J(pack)+b'\n');pos['associationFileSHA']=assocSHA;posSHA=H(J(pos)+b'\n');groups['associationFileSHA']=assocSHA;groups['positiveIndexSHA']=posSHA;technical['associationFileSHA']=assocSHA;auth['associationFileSHA']=assocSHA;auth['positiveIndexSHA']=posSHA
    compact['rows'].sort(key=lambda r:(r['edition'],r['page'],r['ordinals']))
    nativeSHA=H(J(index))
    result={'schema':'staged-current-fresh-native-origin-delta-v1','privateDeltaSHA':a.delta_sha,'censusSHA':delta['censusSHA'],'priorIndexSHA':m['assets']['mozilla-native-index']['sha256'],'associationFileSHA':assocSHA,'positiveIndexSHA':posSHA,'nativeIndexSHA':nativeSHA,'existingWeights':m['weightSource'],'newPairActions':new_refs,'existingPairOriginExtensions':new_extensions,'verifiedSourceEvidence':verified,'tokenizerHeld':held,'notPublished':True,'sourceOnly':True,'paintAuthority':False,'saveAuthority':False,'automaticStore':False}
    out.mkdir(parents=False)
    for name,data in [('reviewed-accepted-page-associations.json',pack),('positive-approved-semantic-reference-index.json',pos),('approved-native-group-source-extent.json',groups),('approved-native-compact-group-source-extent.json',compact),('current-reviewed-technical-native-coverage.json',technical),('staged-current-fresh-native-origin-delta.json',result)]:write(out/name,data)
    write(out/'mozilla-native-index-r15-draft.json',index,False)
    write(out/'private-native-source-action-cases.json',native_cases)
    print(json.dumps({'stagedNewPairs':len(new_refs),'stagedOriginExtensions':len(new_extensions),'tokenizerHeld':len(held),'nativeIndexSHA':nativeSHA,'associationSHA':assocSHA,'positiveSHA':posSHA,'notPublished':True}))
if __name__=='__main__':main()
