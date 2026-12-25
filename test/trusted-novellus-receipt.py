"""Read only public GitHub metadata for exact independently hosted Novellus proof."""
import base64
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

FIXTURE='devilbats80224-pixel/offline-manual-translator-public-fixtures'
PRODUCT='devilbats80224-pixel/offline-manual-translator'
OWNER=260052141
FIXTURE_ID=1509056338
PRODUCT_ID=1492875666
WORKFLOW_ID=468146556
WORKFLOW_PATH='.github/workflows/private-drive-source-read.yml'
PIN_PATH='scripts/private_drive_candidate_pin.json'
GUARD_PATH='scripts/verify_fixtures.py'
NOVELLUS_SHA='6402ddbe2e0fc86e6d014b105cf15bbb28aea6693be094a12b25c51d91858722'
SOURCE_BYTES=443654
MAX_METADATA=2*1024*1024
ROOT=Path(__file__).resolve().parent.parent
CODE=json.loads((ROOT/'test/trusted-novellus-fixture-code.json').read_text())
STEPS=(
 'Require the exact reviewed trusted workflow and immutable source manifest',
 'Require independent Poppler tools for reviewed candidate only',
 'Require reviewed fixed candidate and independent producer-byte-identical build before Drive auth',
 'Keyless dedicated read-only identity (no credentials file)',
 'Token-only process creates exact private ephemeral source and exits',
 'Actual ordinary on same verified package without Drive credentials',
 'Actual SOP on same verified package without Drive credentials',
 'Always clean exact ephemeral source',
 'Confirm no credential or raw fixture output was retained',
)
class Held(Exception):pass
def need(value,code):
    if not value:raise Held(code)
def digest(raw):return hashlib.sha256(raw).hexdigest()
def int_match(value,expected):return type(value) is int and value==expected
def hex40(value):return type(value) is str and re.fullmatch('[a-f0-9]{40}',value) is not None
def hex64(value):return type(value) is str and re.fullmatch('[a-f0-9]{64}',value) is not None
def repo(value,id):
    return (type(value) is dict and int_match(value.get('id'),id) and
            type(value.get('owner')) is dict and int_match(value['owner'].get('id'),OWNER))

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*a,**k):raise Held('public-metadata-redirect-held')
def api(repository,endpoint):
    need(repository in (FIXTURE,PRODUCT) and type(endpoint) is str and
         not any(x in endpoint for x in ('..','#','\\')) and not endpoint.startswith('/'),'public-metadata-path-held')
    url='https://api.github.com/repos/'+repository+'/'+endpoint
    req=urllib.request.Request(url,headers={'Accept':'application/vnd.github+json','User-Agent':'trusted-novellus-receipt'})
    opener=urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
    try:
        with opener.open(req,timeout=20) as response:
            need(response.status==200 and response.geturl()==url,'public-metadata-status-held')
            raw=response.read(MAX_METADATA+1);need(len(raw)<=MAX_METADATA,'public-metadata-size-held')
            body=json.loads(raw);
            is_pr_list=repository==PRODUCT and re.fullmatch(r'commits/[a-f0-9]{40}/pulls\?per_page=100',endpoint) is not None
            need(type(body) is (list if is_pr_list else dict),'public-metadata-shape-held');return body
    except Held:raise
    except Exception:raise Held('public-metadata-transport-held') from None

def file_at(path,head,read=api):
    allowed=set(CODE['files'])|{PIN_PATH,GUARD_PATH,'manifest.json'}
    need(path in allowed and hex40(head),'fixture-source-path-held')
    obj=read(FIXTURE,'contents/'+path+'?ref='+head)
    need(obj.get('type')=='file' and obj.get('encoding')=='base64' and obj.get('path')==path and
         type(obj.get('content')) is str and type(obj.get('size')) is int and 0<obj['size']<=MAX_METADATA,'fixture-source-shape-held')
    try:raw=base64.b64decode(obj['content'].replace('\n',''),validate=True)
    except Exception:raise Held('fixture-source-shape-held') from None
    need(len(raw)==obj['size'],'fixture-source-size-held');return raw

def verify_fixture_code(head,pin_raw,read_file=file_at,code=CODE):
    for path,sha in code['files'].items():
        need(digest(read_file(path,head))==sha,'fixture-code-drift-held')
    need(digest(read_file('manifest.json',head))==code['fixtureManifestSHA'],'fixture-source-manifest-held')
    guard=read_file(GUARD_PATH,head)
    pat=rb"('scripts/private_drive_candidate_pin\.json':')([a-f0-9]{64})(')"
    matches=list(re.finditer(pat,guard))
    need(len(matches)==1 and matches[0][2].decode()==digest(pin_raw),'fixture-pin-guard-held')
    fixed=re.sub(pat,lambda m:m[1]+b'0'*64+m[3],guard)
    need(digest(fixed)==code['normalizedFixtureGuardSHA'],'fixture-guard-drift-held')

def matching_pin(pin,expected):
    need(type(pin) is dict and pin.get('schema')=='private-drive-candidate-pin-v1' and pin.get('state')=='reviewed-exact' and
         pin.get('repository')==PRODUCT and int_match(pin.get('repositoryId'),PRODUCT_ID) and int_match(pin.get('ownerId'),OWNER) and
         pin.get('fixtureManifestSHA')==CODE['fixtureManifestSHA'] and pin.get('sourceSHA')==NOVELLUS_SHA and
         int_match(pin.get('sourceBytes'),SOURCE_BYTES),'fixture-candidate-pin-held')
    for k,v in expected.items():
        need(type(pin.get(k)) is type(v) and pin[k]==v,'fixture-current-product-pin-held')
    for key in ('runAttempt','buildJobId','fontJobId'):
        need(type(pin.get(key)) is int and pin[key]>0,'fixture-producer-pin-held')
    need(pin['buildJobId']!=pin['fontJobId'],'fixture-producer-pin-held')
    need(hex64(pin.get('fontArtifactArchiveSHA')),'fixture-font-artifact-pin-held')
    return pin

def verify_product_producers(pin, read=api, *, merged_equivalence=False):
    run=read(PRODUCT,f"actions/runs/{pin['runId']}")
    need(int_match(run.get('id'),pin['runId']) and run.get('head_sha')==pin['commit'] and run.get('event')==pin['event'] and repo(run.get('repository'),PRODUCT_ID) and
         repo(run.get('head_repository'),PRODUCT_ID) and type(run.get('run_attempt')) is int and run['run_attempt']>=pin['runAttempt'],
         'product-run-held')
    checkout=read(PRODUCT,'commits/'+pin['checkoutCommit']);c=checkout.get('commit')
    need(checkout.get('sha')==pin['checkoutCommit'] and type(c) is dict and type(c.get('tree')) is dict and
         c['tree'].get('sha')==pin['tree'],'product-checkout-tree-held')
    if pin['event']=='pull_request':
        parents=checkout.get('parents');prs=run.get('pull_requests')
        need(type(parents) is list and len(parents)==2 and
             [p.get('sha') if type(p) is dict else None for p in parents]==[pin['baseCommit'],pin['commit']],
             'product-checkout-parents-held')
        need(type(prs) is list and len(prs)==1 and type(prs[0]) is dict and int_match(prs[0].get('number'),pin['prNumber']) and
             type(prs[0].get('head')) is dict and prs[0]['head'].get('sha')==pin['commit'] and
             type(prs[0].get('base')) is dict and prs[0]['base'].get('sha')==pin['baseCommit'],'product-run-pr-held')
        if not merged_equivalence:
            pr=read(PRODUCT,f"pulls/{pin['prNumber']}");h=pr.get('head');b=pr.get('base')
            need(int_match(pr.get('number'),pin['prNumber']) and pr.get('state')=='open' and pr.get('merged') is False and
                 pr.get('merge_commit_sha')==pin['checkoutCommit'] and type(h) is dict and h.get('sha')==pin['commit'] and
                 repo(h.get('repo'),PRODUCT_ID) and type(b) is dict and b.get('sha')==pin['baseCommit'] and
                 b.get('ref')=='main' and repo(b.get('repo'),PRODUCT_ID),'product-current-pr-held')
    else:need(pin['event']=='push' and run.get('head_branch')=='main' and pin['checkoutCommit']==pin['commit'] and
              pin['baseCommit'] is None and pin['prNumber'] is None,'product-main-checkout-held')
    for job_id,job_name,artifact_id,artifact_name,sha in (
       (pin['buildJobId'],'Build pinned HTML once',pin['artifactId'],'offline-html',pin['artifactArchiveSHA']),
       (pin['fontJobId'],'Authenticated Ubuntu CJK font artifact',pin['fontArtifactId'],'ubuntu-cjk-font',pin['fontArtifactArchiveSHA'])):
        job=read(PRODUCT,f'actions/jobs/{job_id}')
        need(int_match(job.get('id'),job_id) and job.get('name')==job_name and int_match(job.get('run_id'),pin['runId']) and
             int_match(job.get('run_attempt'),pin['runAttempt']) and job.get('head_sha')==pin['commit'] and
             job.get('status')=='completed' and job.get('conclusion')=='success','product-producer-held')
        artifact=read(PRODUCT,f'actions/artifacts/{artifact_id}');ar=artifact.get('workflow_run')
        need(int_match(artifact.get('id'),artifact_id) and artifact.get('name')==artifact_name and artifact.get('digest')=='sha256:'+sha and
             artifact.get('expired') is False and type(ar) is dict and int_match(ar.get('id'),pin['runId']) and
             ar.get('head_sha')==pin['commit'] and int_match(ar.get('repository_id'),PRODUCT_ID) and int_match(ar.get('head_repository_id'),PRODUCT_ID),
             'product-artifact-held')

EQUIVALENT_BYTES=('tree','fontPackageSHA','distributionManifestSHA','fullHTMLSHA','lockSHA','assetsSHA','harnessSHA')
def verify_main_equivalence(pin,expected,read=api):
    # Only official same-repository merged PR identity can relate distinct
    # commit hashes; byte equality remains independently mandatory.
    matching_pin(pin,{k:expected[k] for k in EQUIVALENT_BYTES})
    commit=expected['commit'];need(hex40(commit) and commit!=pin['commit'] and
         expected['event']=='push' and expected['checkoutCommit']==commit and expected['baseCommit'] is None and
         expected['prNumber'] is None and pin['event']=='pull_request' and pin['checkoutCommit']!=pin['commit'],
         'main-equivalence-head-held')
    related=read(PRODUCT,'commits/'+commit+'/pulls?per_page=100')
    need(type(related) is list and 0<len(related)<100,'main-equivalence-pr-held')
    merged=[r for r in related if type(r) is dict and r.get('merge_commit_sha')==commit]
    need(len(merged)==1 and type(merged[0].get('number')) is int and merged[0]['number']>0 and
         type(merged[0].get('id')) is int,'main-equivalence-pr-held')
    number=merged[0]['number'];need(int_match(number,pin['prNumber']),'main-equivalence-pr-number-held');pr=read(PRODUCT,f'pulls/{number}')
    head=pr.get('head');base=pr.get('base')
    need(int_match(pr.get('number'),number) and int_match(pr.get('id'),merged[0]['id']) and
         pr.get('state')=='closed' and pr.get('merged') is True and pr.get('merge_commit_sha')==commit and
         type(head) is dict and head.get('sha')==pin['commit'] and repo(head.get('repo'),PRODUCT_ID) and
         type(base) is dict and base.get('ref')=='main' and repo(base.get('repo'),PRODUCT_ID),
         'main-equivalence-pr-held')
    # Actual synthetic tested checkout tree (not the branch head's assumed tree)
    # and official final squash commit must have byte-identical source trees.
    old_checkout=read(PRODUCT,'commits/'+pin['checkoutCommit']);current_checkout=read(PRODUCT,'commits/'+commit)
    for candidate,expected_commit in ((old_checkout,pin['checkoutCommit']),(current_checkout,commit)):
        c=candidate.get('commit')
        need(candidate.get('sha')==expected_commit and type(c) is dict and type(c.get('tree')) is dict and
             c['tree'].get('sha')==expected['tree'],'main-equivalence-checkout-tree-held')
    # Verify current main producer run separately; old candidate producer
    # metadata is also checked by the caller, not substituted.
    run=read(PRODUCT,f"actions/runs/{expected['runId']}")
    need(int_match(run.get('id'),expected['runId']) and run.get('head_sha')==commit and run.get('head_branch')=='main' and
         run.get('event')=='push' and repo(run.get('repository'),PRODUCT_ID) and repo(run.get('head_repository'),PRODUCT_ID) and
         type(run.get('run_attempt')) is int and run['run_attempt']>0 and run.get('status') in ('in_progress','completed'),
         'main-equivalence-run-held')
    listed=read(PRODUCT,f"actions/runs/{expected['runId']}/jobs?filter=latest&per_page=100")
    jobs=listed.get('jobs')
    need(type(jobs) is list and len(jobs)<100 and int_match(listed.get('total_count'),len(jobs)),'main-equivalence-jobs-held')
    attempts=[]
    for name,art_id,art_name,digest_expected in (
        ('Build pinned HTML once',expected['artifactId'],'offline-html',expected['artifactArchiveSHA']),
        ('Authenticated Ubuntu CJK font artifact',expected['fontArtifactId'],'ubuntu-cjk-font',None)):
        candidates=[j for j in jobs if type(j) is dict and j.get('name')==name]
        need(len(candidates)==1,'main-equivalence-producer-held');j=candidates[0]
        need(type(j.get('id')) is int and j['id']>0 and int_match(j.get('run_id'),expected['runId']) and
             type(j.get('run_attempt')) is int and 0<j['run_attempt']<=run['run_attempt'] and j.get('head_sha')==commit and
             j.get('status')=='completed' and j.get('conclusion')=='success','main-equivalence-producer-held')
        attempts.append(j['run_attempt'])
        artifact=read(PRODUCT,f'actions/artifacts/{art_id}');ar=artifact.get('workflow_run');sha=artifact.get('digest')
        need(int_match(artifact.get('id'),art_id) and artifact.get('name')==art_name and artifact.get('expired') is False and
             type(sha) is str and sha.startswith('sha256:') and hex64(sha[7:]) and
             (digest_expected is None or sha=='sha256:'+digest_expected) and type(ar) is dict and
             int_match(ar.get('id'),expected['runId']) and ar.get('head_sha')==commit and
             int_match(ar.get('repository_id'),PRODUCT_ID) and int_match(ar.get('head_repository_id'),PRODUCT_ID),
             'main-equivalence-artifact-held')
    need(attempts[0]==attempts[1]==expected['runAttempt'],'main-equivalence-producer-attempt-held')
    return {'mergedPR':number,'trustedProductSHA':pin['commit'],'trustedCheckoutSHA':pin['checkoutCommit'],'productSHA':commit,'productCheckoutSHA':commit,'productRunId':expected['runId'],
            'equivalence':'official-merged-pr-byte-identical-main'}
def verify_fixture_run(run,head):
    need(type(run) is dict and type(run.get('id')) is int and run['id']>0 and int_match(run.get('workflow_id'),WORKFLOW_ID) and
         run.get('path')==WORKFLOW_PATH and run.get('name')=='Private Drive source custody proof only' and
         run.get('head_sha')==head and run.get('head_branch')=='main' and run.get('event')=='workflow_dispatch' and
         run.get('status')=='completed' and run.get('conclusion')=='success' and repo(run.get('repository'),FIXTURE_ID) and
         repo(run.get('head_repository'),FIXTURE_ID) and type(run.get('run_attempt')) is int and run['run_attempt']>0,'fixture-run-held')

def verify_steps(run, jobs):
    need(type(jobs) is dict and int_match(jobs.get('total_count'),1) and type(jobs.get('jobs')) is list and len(jobs['jobs'])==1,
         'fixture-job-held')
    job=jobs['jobs'][0]
    need(type(job) is dict and type(job.get('id')) is int and job['id']>0 and
         job.get('name')=='Trusted private Drive source custody (no publication)' and
         int_match(job.get('run_id'),run['id']) and int_match(job.get('run_attempt'),run['run_attempt']) and
         job.get('head_sha')==run['head_sha'] and job.get('status')=='completed' and job.get('conclusion')=='success' and
         type(job.get('steps')) is list,'fixture-job-held')
    steps=job['steps'];ordered=[]
    for name in STEPS:
        found=[s for s in steps if type(s) is dict and s.get('name')==name]
        need(len(found)==1 and found[0].get('status')=='completed' and found[0].get('conclusion')=='success' and
             type(found[0].get('number')) is int,'fixture-actual-step-held')
        ordered.append(found[0]['number'])
    need(ordered==sorted(set(ordered)),'fixture-actual-step-order-held')
    return job['id']

def find_proof(expected, read=api, read_file=None, *, allow_main_equivalence=False):
    if read_file is None:read_file=lambda path,head:file_at(path,head,read)
    head=read(FIXTURE,'git/ref/heads/main').get('object',{}).get('sha');need(hex40(head),'fixture-main-head-held')
    raw=read_file(PIN_PATH,head)
    try:pin=json.loads(raw)
    except Exception:raise Held('fixture-candidate-pin-held') from None
    equivalent=None
    if type(pin) is dict and pin.get('commit')!=expected['commit'] and allow_main_equivalence:
        equivalent=verify_main_equivalence(pin,expected,read)
    else:matching_pin(pin,expected)
    verify_fixture_code(head,raw,read_file);verify_product_producers(pin,read,merged_equivalence=equivalent is not None)
    listing=read(FIXTURE,'actions/workflows/'+str(WORKFLOW_ID)+'/runs?branch=main&event=workflow_dispatch&status=success&per_page=20')
    runs=listing.get('workflow_runs');need(type(runs) is list and len(runs)<=20,'fixture-runs-held')
    for run in runs:
        if type(run) is not dict or run.get('head_sha')!=head:continue
        try:
            verify_fixture_run(run,head)
            details=read(FIXTURE,f"actions/runs/{run['id']}")
            verify_fixture_run(details,head);need(details['id']==run['id'] and details['run_attempt']==run['run_attempt'],'fixture-run-held')
            jobs=read(FIXTURE,f"actions/runs/{run['id']}/attempts/{run['run_attempt']}/jobs")
            job=verify_steps(details,jobs)
            return {'fixtureRunId':run['id'],'fixtureHead':head,'fixtureJobId':job,'productSHA':pin['commit'],'productCheckoutSHA':pin['checkoutCommit'],
                    'productRunId':pin['runId'],'fullHTMLSHA':pin['fullHTMLSHA'],'sourceSHA':NOVELLUS_SHA,
                    'actualOrdinary':True,'actualSOP':True,'sourceCleanup':True,'completeTranslationAcceptance':False,**(equivalent or {})}
        except Held:continue
    raise Held('fixture-actual-paired-proof-not-ready')

def current_expected(e):
    def git(*a):return subprocess.check_output(['git',*a],cwd=ROOT,text=True).strip()
    def file_sha(path):
        with (ROOT/path).open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
    def number(k):
        s=e.get(k,'');need(re.fullmatch('[1-9][0-9]*',s) is not None,'product-current-env-held');return int(s)
    def sha(k):
        s=e.get(k,'').removeprefix('sha256:');need(hex64(s),'product-current-env-held');return s
    checkout=git('rev-parse','HEAD');tree=git('rev-parse','HEAD^{tree}')
    need(hex40(checkout) and hex40(tree) and checkout==e.get('GITHUB_SHA'),'product-current-source-held')
    values={}
    for name in ('CHECKOUT','TREE','HEAD','BASE','PR','EVENT','ATTEMPT','RUN'):
        a=e.get('NOVELLUS_BUNDLE_'+name);b=e.get('NOVELLUS_FONT_'+name)
        need(type(a) is str and a==b,'product-producer-source-custody-held');values[name]=a
    need(values['CHECKOUT']==checkout and values['TREE']==tree and hex40(values['HEAD']) and
         values['EVENT']==e.get('GITHUB_EVENT_NAME') and values['RUN']==e.get('GITHUB_RUN_ID') and
         re.fullmatch('[1-9][0-9]*',values['ATTEMPT']),'product-producer-source-custody-held')
    if values['EVENT']=='pull_request':
        need(hex40(values['BASE']) and re.fullmatch('[1-9][0-9]*',values['PR']) and values['HEAD']!=checkout,'product-producer-source-custody-held')
        pr_number=int(values['PR']);base=values['BASE']
    else:
        need(values['EVENT']=='push' and e.get('GITHUB_REF')=='refs/heads/main' and values['HEAD']==checkout and
             not(values['BASE'] or values['PR']),'product-producer-source-custody-held')
        pr_number=None;base=None
    manifest=file_sha('dist/SHA256SUMS')
    need(manifest==sha('NOVELLUS_DIST_SHA'),'product-current-dist-held')
    return {'commit':values['HEAD'],'checkoutCommit':checkout,'tree':tree,'event':values['EVENT'],'baseCommit':base,'prNumber':pr_number,'runAttempt':int(values['ATTEMPT']),'runId':number('GITHUB_RUN_ID'),'artifactId':number('NOVELLUS_BUNDLE_ID'),
        'artifactArchiveSHA':sha('NOVELLUS_BUNDLE_DIGEST'),'fontArtifactId':number('NOVELLUS_FONT_ID'),
        'fontPackageSHA':sha('NOVELLUS_FONT_SHA'),'distributionManifestSHA':manifest,
        'fullHTMLSHA':file_sha('dist/維修手冊_離線翻譯.html'),'lockSHA':file_sha('package-lock.json'),
        'assetsSHA':file_sha('assets.sha256.json'),'harnessSHA':file_sha('test/novellus-whole-browser.mjs')}

def main():
    try:
        need(len(sys.argv)==2 and sys.argv[1] in ('ordinary','sop'),'product-mode-held')
        receipt=find_proof(current_expected(os.environ),allow_main_equivalence=os.environ.get('GITHUB_EVENT_NAME')=='push' and os.environ.get('GITHUB_REF')=='refs/heads/main')
        print(json.dumps({'stage':'trusted-novellus-required-receipt','mode':sys.argv[1],**receipt}));return 0
    except Held as e:
        print(json.dumps({'stage':'trusted-novellus-required-held','code':str(e)}));return 1
    except Exception:
        print('{"stage":"trusted-novellus-required-held","code":"unexpected-held"}');return 1
if __name__=='__main__':sys.exit(main())
