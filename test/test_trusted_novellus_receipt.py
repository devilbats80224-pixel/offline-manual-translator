import copy
import importlib.util
import json
import pathlib
import unittest
from unittest.mock import patch

spec=importlib.util.spec_from_file_location('trusted',pathlib.Path(__file__).with_name('trusted-novellus-receipt.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ReceiptTests(unittest.TestCase):
    def setUp(self):
        self.head='a'*40
        self.expected={'commit':'b'*40,'tree':'c'*40,'runId':11,'artifactId':22,'artifactArchiveSHA':'d'*64,
                       'fontArtifactId':23,'fontPackageSHA':'e'*64,'checkoutCommit':'6'*40,'baseCommit':'7'*40,'event':'pull_request','prNumber':42,'runAttempt':1,'distributionManifestSHA':'f'*64,
                       'fullHTMLSHA':'1'*64,'lockSHA':'2'*64,'assetsSHA':'3'*64,'harnessSHA':'4'*64}
        self.pin={**self.expected,'schema':'private-drive-candidate-pin-v1','state':'reviewed-exact',
                  'repository':m.PRODUCT,'repositoryId':m.PRODUCT_ID,'ownerId':m.OWNER,'fixtureManifestSHA':m.CODE['fixtureManifestSHA'],
                  'sourceSHA':m.NOVELLUS_SHA,'sourceBytes':443654,'runAttempt':1,'buildJobId':33,'fontJobId':34,'fontArtifactArchiveSHA':'5'*64}
        repo={'id':m.FIXTURE_ID,'owner':{'id':m.OWNER}}
        self.run={'id':44,'workflow_id':m.WORKFLOW_ID,'path':m.WORKFLOW_PATH,'name':'Private Drive source custody proof only','head_sha':self.head,
                  'head_branch':'main','event':'workflow_dispatch','status':'completed','conclusion':'success','repository':repo,
                  'head_repository':copy.deepcopy(repo),'run_attempt':1}
        self.job={'id':55,'name':'Trusted private Drive source custody (no publication)','run_id':44,'run_attempt':1,'head_sha':self.head,
                  'status':'completed','conclusion':'success','steps':[{'name':n,'status':'completed','conclusion':'success','number':i}
                                                                       for i,n in enumerate(m.STEPS,1)]}
        product_repo={'id':m.PRODUCT_ID,'owner':{'id':m.OWNER}}
        self.product_run={'id':11,'head_sha':self.expected['commit'],'repository':product_repo,'head_repository':copy.deepcopy(product_repo),
                          'run_attempt':2,'event':'pull_request','pull_requests':[{'number':42,'head':{'sha':'b'*40},'base':{'sha':'7'*40}}]}
        self.checkout={'sha':'6'*40,'commit':{'tree':{'sha':'c'*40}},'parents':[{'sha':'7'*40},{'sha':'b'*40}]}
        self.pr={'number':42,'state':'open','merged':False,'merge_commit_sha':'6'*40,'head':{'sha':'b'*40,'repo':copy.deepcopy(product_repo)},'base':{'sha':'7'*40,'ref':'main','repo':copy.deepcopy(product_repo)}}
        self.product_jobs={id:{'id':id,'name':name,'run_id':11,'run_attempt':1,'head_sha':self.expected['commit'],'status':'completed','conclusion':'success'}
                           for id,name in ((33,'Build pinned HTML once'),(34,'Authenticated Ubuntu CJK font artifact'))}
        self.artifacts={id:{'id':id,'name':name,'digest':'sha256:'+sha,'expired':False,'workflow_run':{
            'id':11,'head_sha':self.expected['commit'],'repository_id':m.PRODUCT_ID,'head_repository_id':m.PRODUCT_ID}}
                        for id,name,sha in ((22,'offline-html','d'*64),(23,'ubuntu-cjk-font','5'*64))}
    def read(self,repo,path):
        if repo==m.FIXTURE:
            if path=='git/ref/heads/main':return {'object':{'sha':self.head}}
            if path.startswith('actions/workflows/'):return {'workflow_runs':[self.run]}
            if path=='actions/runs/44':return self.run
            if path.startswith('actions/runs/44/attempts/') and path.endswith('/jobs'):return {'total_count':1,'jobs':[self.job]}
        else:
            if path=='actions/runs/11':return self.product_run
            if path=='commits/'+'6'*40:return self.checkout
            if path=='pulls/42':return self.pr
            if path.startswith('actions/jobs/'):return self.product_jobs[int(path.split('/')[-1])]
            if path.startswith('actions/artifacts/'):return self.artifacts[int(path.split('/')[-1])]
        raise AssertionError('unexpected public endpoint')
    def proof(self):
        with patch.object(m,'verify_fixture_code') as code:
            result=m.find_proof(self.expected,self.read,lambda *x:json.dumps(self.pin).encode())
            code.assert_called_once();return result
    def test_exact_completed_actual_both_and_original_producer_attempt(self):
        result=self.proof();self.assertTrue(result['actualOrdinary'] and result['actualSOP'] and result['sourceCleanup'])
        self.assertFalse(result['completeTranslationAcceptance'])
    def test_no_skip_or_stale_pin(self):
        for k,v in [('commit','f'*40),('tree','f'*40),('runId',99),('artifactId',99),
                    ('fullHTMLSHA','0'*64),('fontPackageSHA','0'*64),('sourceSHA','0'*64),('sourceBytes',1)]:
            self.setUp();self.pin[k]=v
            with self.assertRaises(m.Held):self.proof()
        for step in m.STEPS:
            self.setUp();next(s for s in self.job['steps'] if s['name']==step)['conclusion']='skipped'
            with self.assertRaises(m.Held):self.proof()
    def test_poppler_setup_is_a_required_actual_step_before_prepare(self):
        name='Require independent Poppler tools for reviewed candidate only'
        self.job['steps']=[s for s in self.job['steps'] if s['name']!=name]
        with self.assertRaises(m.Held):self.proof()
        for change in ('skipped','duplicate','late'):
            self.setUp()
            step=next(s for s in self.job['steps'] if s['name']==name)
            if change=='skipped':step['conclusion']='skipped'
            elif change=='duplicate':self.job['steps'].append(copy.deepcopy(step))
            else:step['number']=100
            with self.assertRaises(m.Held):self.proof()
        self.setUp()
        self.assertTrue(self.proof()['actualOrdinary'])
    def test_foreign_run_and_wrong_attempt(self):
        for k,v in [('head_branch','foreign'),('event','pull_request'),('status','in_progress'),('conclusion','failure'),
                    ('workflow_id',0),('head_repository',{}),('run_attempt',2)]:
            self.setUp();self.run[k]=v
            with self.assertRaises(m.Held):self.proof()
        for k,v in [('run_attempt',2),('conclusion','failure'),('head_sha','0'*40),('name','other')]:
            self.setUp();self.product_jobs[33][k]=v
            with self.assertRaises(m.Held):self.proof()
    def test_synthetic_checkout_head_are_distinct_or_hold(self):
        self.assertEqual(self.proof()['productCheckoutSHA'],'6'*40)
        for target,key,val in [('checkout','sha','b'*40),('checkout','parents',[{'sha':'b'*40},{'sha':'7'*40}]),
                             ('pr','merge_commit_sha','b'*40),('pr','head',{}),('product_run','pull_requests',[])]:
            self.setUp();getattr(self,target)[key]=val
            with self.assertRaises(m.Held):self.proof()
        self.setUp();self.pin['checkoutCommit']=self.pin['commit']
        with self.assertRaises(m.Held):self.proof()
    def test_producer_custody_actual_merge_checkout_not_api_head(self):
        spec=importlib.util.spec_from_file_location('custody',pathlib.Path(__file__).with_name('publisher-source-custody.py'))
        c=importlib.util.module_from_spec(spec);spec.loader.exec_module(c)
        env={'GITHUB_SHA':'6'*40,'GITHUB_RUN_ATTEMPT':'1','GITHUB_RUN_ID':'11','GITHUB_EVENT_NAME':'pull_request',
             'SOURCE_PR_HEAD':'b'*40,'SOURCE_PR_BASE':'7'*40,'SOURCE_PR_NUMBER':'42'}
        result=c.prove(env,'6'*40,'c'*40,['7'*40,'b'*40]);self.assertEqual(result['checkout'],'6'*40);self.assertEqual(result['head'],'b'*40)
        with self.assertRaises(ValueError):c.prove(env,'b'*40,'c'*40,['7'*40,'b'*40])
        with self.assertRaises(ValueError):c.prove(env,'6'*40,'c'*40,['b'*40,'7'*40])
    def equivalent_setup(self):
        self.main_expected={**self.expected,'commit':'9'*40,'runId':111,'artifactId':222,'fontArtifactId':223,'artifactArchiveSHA':'8'*64,'checkoutCommit':'9'*40,'event':'push','baseCommit':None,'prNumber':None,'runAttempt':1}
        self.pr_repo={'id':m.PRODUCT_ID,'owner':{'id':m.OWNER}}
        self.pr={'id':777,'number':42,'state':'closed','merged':True,'merge_commit_sha':'9'*40,
                 'head':{'sha':self.pin['commit'],'repo':copy.deepcopy(self.pr_repo)},
                 'base':{'ref':'main','repo':copy.deepcopy(self.pr_repo)}}
        self.associated=[{'id':777,'number':42,'merge_commit_sha':'9'*40}]
        self.main_run={'id':111,'head_sha':'9'*40,'head_branch':'main','event':'push','repository':copy.deepcopy(self.pr_repo),
                       'head_repository':copy.deepcopy(self.pr_repo),'run_attempt':2,'status':'in_progress'}
        self.main_jobs=[{'id':id,'name':name,'run_id':111,'run_attempt':1,'head_sha':'9'*40,'status':'completed','conclusion':'success'}
                        for id,name in ((333,'Build pinned HTML once'),(334,'Authenticated Ubuntu CJK font artifact'))]
        self.main_artifacts={id:{'id':id,'name':name,'digest':'sha256:'+sha,'expired':False,'workflow_run':{
                              'id':111,'head_sha':'9'*40,'repository_id':m.PRODUCT_ID,'head_repository_id':m.PRODUCT_ID}}
                             for id,name,sha in ((222,'offline-html','8'*64),(223,'ubuntu-cjk-font','7'*64))}
    def main_read(self,repository,path):
        if repository==m.PRODUCT:
            if path=='commits/'+'9'*40+'/pulls?per_page=100':return self.associated
            if path=='commits/'+'9'*40:return {'sha':'9'*40,'commit':{'tree':{'sha':self.main_expected['tree']}}}
            if path=='pulls/42':return self.pr
            if path=='actions/runs/111':return self.main_run
            if path=='actions/runs/111/jobs?filter=latest&per_page=100':return {'total_count':len(self.main_jobs),'jobs':self.main_jobs}
            if path in ('actions/artifacts/222','actions/artifacts/223'):return self.main_artifacts[int(path.split('/')[-1])]
        return self.read(repository,path)
    def proof_main(self,allow=True):
        with patch.object(m,'verify_fixture_code'):
            return m.find_proof(self.main_expected,self.main_read,lambda *x:json.dumps(self.pin).encode(),allow_main_equivalence=allow)
    def test_same_byte_official_merge_uses_both_current_producers(self):
        self.equivalent_setup();r=self.proof_main()
        self.assertEqual(r['equivalence'],'official-merged-pr-byte-identical-main')
        self.assertEqual(r['productSHA'],'9'*40);self.assertEqual(r['trustedProductSHA'],self.pin['commit'])
        self.assertEqual(r['productRunId'],111)
        self.assertEqual(r['trustedCheckoutSHA'],'6'*40);self.assertEqual(r['productCheckoutSHA'],'9'*40)
        with self.assertRaises(m.Held):self.proof_main(False)
    def test_main_equivalence_rejects_every_byte_or_provenance_drift(self):
        for key in m.EQUIVALENT_BYTES:
            self.setUp();self.equivalent_setup();self.main_expected[key]='0'*len(self.main_expected[key])
            with self.assertRaises(m.Held):self.proof_main()
        for target,key,val in [('pr','merged',False),('pr','state','open'),('pr','merge_commit_sha','0'*40),
            ('pr','head',{'sha':'0'*40,'repo':{'id':m.PRODUCT_ID,'owner':{'id':m.OWNER}}}),
            ('pr','base',{'ref':'foreign','repo':{'id':m.PRODUCT_ID,'owner':{'id':m.OWNER}}}),
            ('pr','base',{'ref':'main','repo':{'id':999,'owner':{'id':m.OWNER}}}),
            ('main_run','event','pull_request'),('main_run','head_branch','foreign'),('main_run','head_repository',{}),
            ('main_run','head_sha','0'*40)]:
            self.setUp();self.equivalent_setup();getattr(self,target)[key]=val
            with self.assertRaises(m.Held):self.proof_main()
        self.setUp();self.equivalent_setup();self.checkout['commit']['tree']['sha']='0'*40
        with self.assertRaises(m.Held):self.proof_main()
        self.setUp();self.equivalent_setup();self.pin['prNumber']=41
        with self.assertRaises(m.Held):self.proof_main()
        self.setUp();self.equivalent_setup();self.associated.append(copy.deepcopy(self.associated[0]))
        with self.assertRaises(m.Held):self.proof_main()
        for k,v in [('head_sha','0'*40),('conclusion','failure'),('run_attempt',2),('run_id',55)]:
            self.setUp();self.equivalent_setup();self.main_jobs[1][k]=v
            with self.assertRaises(m.Held):self.proof_main()
        self.setUp();self.equivalent_setup();self.main_artifacts[222]['digest']='sha256:'+'0'*64
        with self.assertRaises(m.Held):self.proof_main()
    def test_exact_reviewed_code_with_only_static_pin_line_change(self):
        pin_raw=b'{"synthetic":true}'
        normalized=b"start\n'scripts/private_drive_candidate_pin.json':'"+b'0'*64+b"'\nend"
        guard=normalized.replace(b'0'*64,m.digest(pin_raw).encode())
        files={'trusted.py':b'exact-code','manifest.json':b'manifest',m.GUARD_PATH:guard}
        code={'files':{'trusted.py':m.digest(files['trusted.py'])},'fixtureManifestSHA':m.digest(files['manifest.json']),
              'normalizedFixtureGuardSHA':m.digest(normalized)}
        m.verify_fixture_code(self.head,pin_raw,lambda p,h:files[p],code)
        for p in files:
            bad={**files,p:files[p]+b'drift'}
            with self.assertRaises(m.Held):m.verify_fixture_code(self.head,pin_raw,lambda n,h:bad[n],code)
        with self.assertRaises(m.Held):m.verify_fixture_code(self.head,b'foreign',lambda p,h:files[p],code)
