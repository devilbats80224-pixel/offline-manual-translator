import importlib.util
import pathlib
import unittest
spec=importlib.util.spec_from_file_location('guard',pathlib.Path(__file__).with_name('current-association-actual-diagnostic-guard.py'))
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class ExactDiagnosticGuard(unittest.TestCase):
    def test_exact_and_negative_identities(self):
        sha='a'*40
        env={'GITHUB_REPOSITORY':m.REPO,'GITHUB_REPOSITORY_ID':'1492875666','GITHUB_REPOSITORY_OWNER_ID':'260052141',
             'GITHUB_EVENT_NAME':'push','GITHUB_REF':m.REF,'GITHUB_SHA':sha,'GITHUB_RUN_ID':'123','GITHUB_RUN_ATTEMPT':'1'}
        args=[env,sha,[m.PARENT],m.TREE,sorted(m.PATHS)]
        self.assertEqual(m.prove(*args),{'checkout':sha,'run':'123','attempt':'1'})
        for key in env:
            wrong=env.copy();wrong[key]='wrong'
            with self.assertRaises(ValueError):m.prove(wrong,*args[1:])
        for i,value in [(1,'b'*40),(2,[m.PARENT,'b'*40]),(3,'b'*40),(4,[*sorted(m.PATHS),'src/app.mjs']),(4,sorted(m.PATHS)[1:])]:
            wrong=args.copy();wrong[i]=value
            with self.assertRaises(ValueError):m.prove(*wrong)
    def test_exact_workflow_scope(self):
        workflow=(pathlib.Path(__file__).parents[1]/'.github/workflows/current-association-actual-diagnostic-245ad.yml').read_text()
        for value in ('branches: [review/current-association-actual-diagnostic-245ad]','contents: read','fail-fast: false','ubuntu-24.04','macos-26','--first-and-reopen-only','--slow-vetted-open','artifact-ids:','digest-mismatch: error','--full-only','webkit-2248','retention-days: 1'):
            self.assertIn(value,workflow)
        for value in ('workflow_dispatch:','pull_request:','secrets.','--ci-test-fixture','private-drive','deploy','fixed51'):
            self.assertNotIn(value,workflow)
if __name__=='__main__':unittest.main()
