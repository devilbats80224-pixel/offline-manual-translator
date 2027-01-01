import hashlib
import contextlib
import io
import importlib.util
import json
import os
import pathlib
import re
import tempfile
import unittest
import urllib.error
from unittest.mock import patch
import zipfile

P=pathlib.Path(__file__).resolve().parents[1]/"scripts/publisher-proof.py"
spec=importlib.util.spec_from_file_location("publisher_proof",P)
proof=importlib.util.module_from_spec(spec)
spec.loader.exec_module(proof)

CTX={"repo":"devilbats80224-pixel/offline-manual-translator","repo_id":42,"run":90,
     "head":"a"*40,"checkout":"b"*40,"workflow":"c"*64,"sources":"d"*64,
     "bundle":{"id":123,"digest":"e"*64,"manifest":"f"*64}}
def step(name,result="success"):
    return {"name":name,"status":"completed","conclusion":result,
            "started_at":"2026-01-01T00:00:00Z","completed_at":"2026-01-01T00:00:05Z"}
def job(name,attempt=1,runner="macos-26",steps=(),result="success"):
    return {"id":100+attempt if runner=="macos-26" else 200+attempt,
            "name":name,"run_id":90,"run_attempt":attempt,"head_sha":"a"*40,
            "runner_id":42,"labels":[runner],"status":"completed","conclusion":result,
            "started_at":"2026-01-01T00:00:00Z","completed_at":"2026-01-01T00:00:10Z",
            "steps":list(steps)}
def artifact(name,number):
    return {"id":number,"name":name,"digest":"sha256:"+"1"*64,"size_in_bytes":200,
            "expired":False,"created_at":"2026-01-01T00:00:01Z","updated_at":"2026-01-01T00:00:01Z",
            "workflow_run":{"id":90,"head_sha":"a"*40,"repository_id":42,"head_repository_id":42}}
def fixtures(shard="core"):
    j=job(proof.NATIVE,steps=[step(proof.SETUP),step(proof.test_step(shard)),step(proof.upload_step(shard))],result="failure")
    v=job(proof.verifier_job(shard),runner="ubuntu-24.04",steps=[step(proof.VERIFY),step(proof.PIN)])
    artifacts=[artifact(proof.native_name(90,1,shard),301),artifact(proof.pin_name(90,1,shard),302)]
    return {1:[j,v]},artifacts

class PublisherProofTests(unittest.TestCase):
    def test_workflow_native_runner_label_matches_proof_verifier(self):
        # Reproduce real GitHub job metadata from the hosted native lane.
        # Every existing run/head/attempt and immutable artifact check remains.
        workflow=(P.parents[1]/".github/workflows/verify.yml").read_text()
        lane=workflow.split("  public-publisher-native:\n",1)[1]
        label=re.search(r"^    runs-on: ([a-z0-9-]+)/?$",lane,re.MULTILINE).group(1)
        jobs,arts=fixtures()
        jobs[1][0]["labels"]=[label]
        self.assertIsNotNone(proof.choose(CTX,1,"core",jobs,arts[:1],reuse=False))
        self.assertIsNotNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))
        for wrong in ("macos-26-intel","ubuntu-24.04","macos-latest"):
            jobs[1][0]["labels"]=[wrong]
            self.assertIsNone(proof.choose(CTX,1,"core",jobs,arts[:1],reuse=False))

    def test_unassigned_cancelled_native_producer_has_explicit_capacity_diagnostic_and_no_proof(self):
        for shard in proof.SHARDS:
            jobs,arts=fixtures(shard)
            native=jobs[1][0]
            native.update(runner_id=0,conclusion="cancelled",steps=[])
            diagnostics=[]
            self.assertIsNone(proof.choose(CTX,1,shard,jobs,arts[:1],reuse=False,diagnostics=diagnostics))
            self.assertEqual(diagnostics,["native-producer-cancelled-before-runner-assignment"])
        # A failed-only retry retains the independent original success,
        # not the later unassigned placeholder or forged new artifact.
        jobs,arts=fixtures("core")
        cancelled=job(proof.NATIVE,attempt=2,result="cancelled")
        cancelled.update(runner_id=0,steps=[])
        jobs[2]=[cancelled]
        selected=proof.choose(CTX,2,"core",jobs,arts,reuse=False)
        self.assertEqual(selected["attempt"],1)
        self.assertEqual(selected["producer"]["id"],301)
        self.assertEqual(selected["pin"]["id"],302)

    def test_exact_prior_success_despite_other_shard_failure(self):
        jobs,arts=fixtures()
        found=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
        self.assertEqual(found["producer"]["id"],301)
        self.assertEqual(found["pin"]["id"],302)
        self.assertEqual(found["attempt"],1)

    def test_fail_closed_mutations(self):
        changes=[
            lambda j,a:j[1][0].update(head_sha="z"*40),
            lambda j,a:j[1][0].update(run_attempt=2),
            lambda j,a:j[1][0].update(run_id=91),
            lambda j,a:j[1][0].update(runner_id=0),
            lambda j,a:j[1][0].update(labels=["macos-26-intel"]),
            lambda j,a:j[1][0].update(conclusion="cancelled"),
            lambda j,a:j[1][0]["steps"][1].update(conclusion="failure"),
            lambda j,a:j[1][0]["steps"][1].update(conclusion="cancelled"),
            lambda j,a:j[1][0]["steps"][2].update(conclusion="skipped"),
            lambda j,a:j[1][0]["steps"][0].update(conclusion="failure"),
            lambda j,a:j[1][1].update(conclusion="failure"),
            lambda j,a:j[1][1]["steps"][1].update(conclusion="skipped"),
            lambda j,a:a[0].update(expired=True),
            lambda j,a:a[0].update(name="publisher-proof-core"),
            lambda j,a:a[0]["workflow_run"].update(head_sha="z"*40),
            lambda j,a:a[0]["workflow_run"].update(head_repository_id=99),
            lambda j,a:a[0]["workflow_run"].update(id=91),
            lambda j,a:a[0].update(created_at="2026-01-01T00:00:06Z"),
            lambda j,a:a[0].update(digest="sha256:bad"),
            lambda j,a:a.append(dict(a[0],id=999)),
            lambda j,a:a.pop(),
            lambda j,a:j[1].append(j[1][0]),
        ]
        for change in changes:
            with self.subTest(change=change):
                jobs,arts=fixtures();change(jobs,arts)
                self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))

    def test_fresh_actual_shard_does_not_need_prior_pin_but_skipped_does(self):
        jobs,arts=fixtures()
        selected=proof.choose(CTX,1,"core",jobs,arts[:1],reuse=False)
        self.assertIsNotNone(selected)
        self.assertIsNone(selected["pin"])
        self.assertTrue(proof.check_payloads(CTX,"core",selected,proof.native_receipt(CTX,1,"core")))
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts[:1],reuse=True))
        jobs[1][0]["steps"][1]["conclusion"]="skipped"
        self.assertIsNone(proof.choose(CTX,1,"core",jobs,arts,reuse=False))

    def test_bundle_exact_metadata_and_unavailable_prior_plan(self):
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        self.assertTrue(proof.check_bundle(CTX,[bundle]))
        self.assertFalse(proof.check_bundle(CTX,[dict(bundle,id=999)]))
        self.assertFalse(proof.check_bundle(CTX,[dict(bundle,digest="sha256:"+"9"*64)]))
        self.assertFalse(proof.check_bundle(CTX,[bundle,dict(bundle,id=999)]))
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d)
            out=root/"output"
            plan=root/"plan.json"
            with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep"),patch.object(proof,"get_json",side_effect=OSError("unavailable")):
                proof.plan(CTX,2,"core",True,plan)
                self.assertIsNone(json.loads(plan.read_bytes())["selected"])
                self.assertEqual(out.read_text(),"ids=\n")
                self.assertFalse(proof.validate(CTX,2,"core",plan,root/"missing",True))

    def test_current_plan_recovers_single_transient_metadata_failure(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);out=root/"output";plan=root/"plan.json"
            with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep"),patch.object(proof,"get_json",side_effect=[OSError("temporary transport"),[bundle,*arts],jobs[1]]) as fetch:
                proof.plan(CTX,1,"vat",False,plan)
                selected=json.loads(plan.read_bytes())["selected"]
                self.assertIsNotNone(selected)
                self.assertEqual(selected["producer"]["id"],301)
                self.assertEqual(out.read_text(),"ids=301\n")
                self.assertEqual(fetch.call_count,3)

    def test_metadata_plan_retries_only_valid_short_pages_and_transient_http(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        full={"total_count":3,"artifacts":[bundle,*arts]}
        job_page={"total_count":2,"jobs":jobs[1]}
        short={"total_count":3,"artifacts":[bundle]}
        duplicate={"total_count":3,"artifacts":[bundle,dict(bundle)]}
        bad_count={"total_count":1,"artifacts":[bundle,*arts]}
        bad_bundle={"total_count":3,"artifacts":[dict(bundle,digest="sha256:"+"0"*64),*arts]}
        duplicate_complete={"total_count":4,"artifacts":[bundle,*arts,dict(arts[0],id=999)]}
        stale={"total_count":1,"artifacts":[bundle]}
        class Response:
            def __init__(self,url,row):
                self.url=url;self.raw=json.dumps(row).encode()
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self,n):return self.raw[:n]
        artifact_url="/actions/runs/90/artifacts?per_page=100"
        job_url="/actions/runs/90/attempts/1/jobs?per_page=30&page=1"
        cases=[
            ([short,full,job_page],True,[artifact_url,artifact_url,job_url]),
            ([503,full,job_page],True,[artifact_url,artifact_url,job_url]),
            ([short,full,503,job_page],True,[artifact_url,artifact_url,job_url,job_url]),
            ([short,short,full,503,job_page],False,[artifact_url,artifact_url,artifact_url,job_url]),
            ([{"total_count":3,"artifacts":[dict(bundle,digest="sha256:"+"0"*64)]},full,job_page],False,[artifact_url]),
            ([{"total_count":3,"artifacts":[dict(bundle,id=999)]},full,job_page],False,[artifact_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],head_sha="z"*40)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],run_attempt=2)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],steps=[step(proof.SETUP),step(proof.test_step("vat"),"failure"),step(proof.upload_step("vat"))])]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[jobs[1][0]]},job_page],True,[artifact_url,job_url,job_url]),
            ([{"total_count":3,"artifacts":[bundle,dict(arts[0],digest="sha256:"+"2"*64)]},full,job_page],False,[artifact_url,artifact_url]),
            ([{"total_count":3,"artifacts":[bundle,arts[0]]},{"total_count":2,"artifacts":[bundle,arts[1]]},job_page],False,[artifact_url,artifact_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],run_id=91)]},job_page],False,[artifact_url,job_url]),
            ([full,{"total_count":2,"jobs":[dict(jobs[1][0],id=999)]},job_page],False,[artifact_url,job_url,job_url]),
            ([duplicate,full,job_page],False,[artifact_url]),
            ([bad_count,full,job_page],False,[artifact_url]),
            ([403,full,job_page],False,[artifact_url]),
            ([bad_bundle,full,job_page],False,[artifact_url]),
            ([duplicate_complete,job_page,full,job_page],False,[artifact_url,job_url]),
            ([stale,job_page,full,job_page],False,[artifact_url,job_url]),
        ]
        for responses,admitted,expected_paths in cases:
            with self.subTest(responses=responses),tempfile.TemporaryDirectory() as d:
                root=pathlib.Path(d);plan=root/"plan.json";out=root/"output";calls=[];remaining=iter(responses)
                def fetch(request,timeout):
                    self.assertEqual(timeout,10)
                    self.assertTrue(request.full_url.startswith("https://api.github.com/repos/"+proof.REPO))
                    calls.append(request.full_url.split(proof.REPO,1)[1])
                    row=next(remaining)
                    if type(row) is int:raise urllib.error.HTTPError(request.full_url,row,"temporary",{},None)
                    return Response(request.full_url,row)
                with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out),"GITHUB_RUN_ID":"90","PUBLISHER_METADATA_TOKEN":"synthetic_token_not_a_real_credential"}),patch("time.sleep"),patch.object(proof,"metadata_open",side_effect=fetch):
                    proof.plan(CTX,1,"vat",False,plan)
                selected=json.loads(plan.read_bytes())["selected"]
                self.assertEqual(bool(selected),admitted)
                self.assertEqual(out.read_text(),"ids=301\n" if admitted else "ids=\n")
                self.assertEqual(calls,expected_paths)

    def test_bounded_job_pages_require_stable_complete_unique_attempt_identity(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        rows=[dict(job("ordinary-"+str(i),runner="ubuntu-24.04"),id=1000+i) for i in range(75)]
        rows[34]=jobs[1][0]
        rows.append(jobs[1][1])
        rows.append(dict(job("additional-final",runner="ubuntu-24.04"),id=2000))
        self.assertEqual(len(rows),77)
        artifact_url="/actions/runs/90/artifacts?per_page=100"
        page_urls=["/actions/runs/90/attempts/1/jobs?per_page=30&page="+str(i) for i in (1,2,3)]
        good=[{"total_count":77,"jobs":rows[i:i+30]} for i in (0,30,60)]
        long_rows=[*rows,*[dict(job("ordinary-later-"+str(i),runner="ubuntu-24.04"),id=3000+i) for i in range(46)]]
        long_urls=["/actions/runs/90/attempts/1/jobs?per_page=30&page="+str(i) for i in range(1,6)]
        long_pages=[{"total_count":len(long_rows),"jobs":long_rows[i:i+30]} for i in range(0,len(long_rows),30)]
        class Response:
            def __init__(self,url,row):self.url=url;self.raw=json.dumps(row).encode()
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self,n):return self.raw[:n]
        cases=[
            ("complete",good,True,page_urls),
            ("complete-large-attempt-no-fixed-job-ceiling",long_pages,True,long_urls),
            ("duplicate-id",[good[0],{"total_count":77,"jobs":[dict(rows[30],id=rows[0]["id"]),*rows[31:60]]}],False,page_urls[:2]),
            ("duplicate-name",[good[0],{"total_count":77,"jobs":[dict(rows[30],name=rows[0]["name"]),*rows[31:60]]}],False,page_urls[:2]),
            ("mixed-attempt",[good[0],{"total_count":77,"jobs":[dict(rows[30],run_attempt=2),*rows[31:60]]}],False,page_urls[:2]),
            ("mixed-run",[good[0],{"total_count":77,"jobs":[dict(rows[30],run_id=91),*rows[31:60]]}],False,page_urls[:2]),
            ("boolean-attempt",[good[0],{"total_count":77,"jobs":[dict(rows[30],run_attempt=True),*rows[31:60]]}],False,page_urls[:2]),
            ("float-run",[good[0],{"total_count":77,"jobs":[dict(rows[30],run_id=90.0),*rows[31:60]]}],False,page_urls[:2]),
            ("mixed-head",[good[0],{"total_count":77,"jobs":[dict(rows[30],head_sha="9"*40),*rows[31:60]]}],False,page_urls[:2]),
            ("foreign-whole-head",[{"total_count":77,"jobs":[dict(r,head_sha="9"*40) for r in g["jobs"]]} for g in good],False,page_urls),
            ("changed-total",[good[0],{"total_count":76,"jobs":rows[30:60]}],False,page_urls[:2]),
            # Current real run released independent verification/browser jobs while
            # the same attempt's immutable native publisher proof was being read.
            ("append-only-job-visibility",[{"total_count":61,"jobs":rows[:30]},good[1],*good],True,[*page_urls[:2],*page_urls]),
            ("append-growth-then-disappearance",[{"total_count":61,"jobs":rows[:30]},good[1],{"total_count":76,"jobs":rows[:30]},{"total_count":76,"jobs":rows[30:60]},{"total_count":76,"jobs":rows[60:76]}],False,[*page_urls[:2],*page_urls]),
            ("append-growth-then-prefix-mutation",[{"total_count":61,"jobs":rows[:30]},good[1],{"total_count":77,"jobs":[dict(rows[0],id=9999),*rows[1:30]]},good[1],good[2]],False,[*page_urls[:2],*page_urls]),
            ("append-growth-required-owner-mutation",[{"total_count":61,"jobs":rows[:30]},good[1],good[0],{"total_count":77,"jobs":[*rows[30:34],dict(rows[34],id=9999),*rows[35:60]]},good[2]],False,[*page_urls[:2],*page_urls]),
            ("append-growth-duplicate-id",[{"total_count":61,"jobs":rows[:30]},{"total_count":77,"jobs":[dict(rows[30],id=rows[0]["id"]),*rows[31:60]]}],False,page_urls[:2]),
            ("repeated-page",[good[0],good[0]],False,page_urls[:2]),
            ("short-final-retry",[good[0],good[1],{"total_count":77,"jobs":rows[60:76]},*good],True,[*page_urls,*page_urls]),
            ("later-transport-retry",[good[0],good[1],503,*good],True,[*page_urls,*page_urls]),
            ("later-transport-drift",[good[0],503,{"total_count":77,"jobs":[dict(rows[0],id=9999),*rows[1:30]]},good[1],good[2]],False,[*page_urls[:2],*page_urls]),
            ("short-final-drift",[good[0],good[1],{"total_count":77,"jobs":rows[60:76]},good[0],
                 {"total_count":77,"jobs":[dict(rows[30],id=9999),*rows[31:60]]},good[2]],False,[*page_urls,*page_urls]),
        ]
        for name,pages,admitted,expected in cases:
            with self.subTest(name=name),tempfile.TemporaryDirectory() as d:
                root=pathlib.Path(d);out=root/"out";plan=root/"plan";calls=[];remaining=iter(pages)
                def fetch(req,timeout):
                    self.assertEqual(timeout,10)
                    path=req.full_url.split(proof.REPO,1)[1];calls.append(path)
                    if path==artifact_url:return Response(req.full_url,{"total_count":3,"artifacts":[bundle,*arts]})
                    self.assertIn(path,long_urls)
                    value=next(remaining)
                    if type(value) is int:raise urllib.error.HTTPError(req.full_url,value,"synthetic",{},None)
                    return Response(req.full_url,value)
                with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out),"GITHUB_RUN_ID":"90","PUBLISHER_METADATA_TOKEN":"synthetic_token"}),patch("time.sleep"),patch.object(proof,"metadata_open",side_effect=fetch):
                    proof.plan(CTX,1,"vat",False,plan)
                self.assertEqual(bool(json.loads(plan.read_bytes())["selected"]),admitted)
                self.assertEqual(calls,[artifact_url,*expected])
                self.assertEqual(out.read_text(),"ids=301\n" if admitted else "ids=\n")

    def test_http_diagnostics_preserve_exact_terminal_and_retry_budget(self):
        jobs,arts=fixtures("vat")
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        sensitive="SYNTHETIC_PRIVATE_HTTP_DETAIL"
        for endpoint in ("artifacts","jobs"):
            for status in (401,403,404,429,503,999):
                with self.subTest(endpoint=endpoint,status=status),tempfile.TemporaryDirectory() as d:
                    root=pathlib.Path(d)
                    plan=root/"plan.json"
                    out=root/"output"
                    trace=io.StringIO()
                    transient=status==503
                    calls=[]
                    def fetch(path,field):
                        calls.append(field)
                        if field=="artifacts" and endpoint=="jobs":
                            return [bundle,*arts]
                        raise urllib.error.HTTPError("https://example.invalid/"+sensitive,status,
                            sensitive,{"Synthetic":sensitive},io.BytesIO(sensitive.encode()))
                    with patch.dict(os.environ,{"GITHUB_OUTPUT":str(out)}),patch("time.sleep") as sleep,patch.object(proof,"get_json",side_effect=fetch),contextlib.redirect_stdout(trace):
                        proof.plan(CTX,1,"vat",False,plan)
                    self.assertIsNone(json.loads(plan.read_bytes())["selected"])
                    self.assertEqual(out.read_text(),"ids=\n")
                    expected=(["artifacts"] if endpoint=="jobs" else [])+[endpoint]*(3 if transient else 1)
                    self.assertEqual(calls,expected)
                    self.assertEqual(sleep.call_count,2 if transient else 0)
                    reason="metadata-transient-http-exhausted" if transient else "metadata-http-terminal"
                    diagnostic=f"{reason} [endpoint={endpoint}"+(" attempt=1" if endpoint=="jobs" else "")+f" status={status if status!=999 else 'unknown'}"+(" rate=unclassified" if status in (403,429) else "")+"]"
                    self.assertIn(diagnostic,trace.getvalue())
                    self.assertNotIn(sensitive,trace.getvalue())
                    self.assertNotIn("https://",trace.getvalue())

    def test_rate_limit_headers_do_not_leak_or_overrun_retry_budget(self):
        private="SYNTHETIC_PRIVATE_HTTP_DETAIL"
        cases=[
            (403,{"x-ratelimit-remaining":"0","x-ratelimit-reset":"1798171014"},"primary-exhausted",1),
            (403,{"retry-after":"60"},"retry-delay-present",1),
            (403,{"retry-after":private},"unclassified",1),
            (429,{"retry-after":"60"},"retry-delay-present",1),
            (429,{},"unclassified",1),
            (429,{"retry-after":"1"},"retry-delay-present",3),
        ]
        for status,headers,category,count in cases:
            with self.subTest(status=status,category=category),tempfile.TemporaryDirectory() as d:
                root=pathlib.Path(d);trace=io.StringIO()
                error=urllib.error.HTTPError("https://example.invalid/"+private,status,private,
                   headers|{"private":private},io.BytesIO(private.encode()))
                with patch.dict(os.environ,{"GITHUB_OUTPUT":str(root/"out")}),patch("time.sleep") as sleep,patch.object(proof,"get_json",side_effect=error) as fetch,contextlib.redirect_stdout(trace):
                    proof.plan(CTX,1,"vat",False,root/"plan")
                self.assertIsNone(json.loads((root/"plan").read_bytes())["selected"])
                self.assertEqual(fetch.call_count,count)
                self.assertEqual(sleep.call_count,count-1)
                self.assertIn("rate="+category,trace.getvalue())
                self.assertNotIn(private,trace.getvalue())
                self.assertNotIn("1798171014",trace.getvalue())

    def test_authenticated_exact_endpoint_and_no_redirect(self):
        token="synthetic_ephemeral_metadata_token"
        path="/actions/runs/90/artifacts?per_page=100"
        class Response:
            url="https://api.github.com/repos/"+proof.REPO+path
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self,n):return b'{"total_count":0,"artifacts":[]}'
        def api(req,timeout):
            self.assertEqual(req.full_url,Response.url)
            self.assertEqual(req.get_header("Authorization"),"Bearer "+token)
            self.assertEqual(timeout,10)
            return Response()
        with patch.dict(os.environ,{"GITHUB_RUN_ID":"90","PUBLISHER_METADATA_TOKEN":token}),patch.object(proof,"metadata_open",side_effect=api) as fetch:
            self.assertEqual(proof.get_json(path,"artifacts"),[])
            for wrong in ("/actions/runs/91/artifacts?per_page=100",path+"&extra=1",
                          "/actions/runs/90/../../users", "https://foreign.invalid"):
                with self.assertRaisesRegex(proof.MetadataPlanError,"metadata-endpoint-scope"):
                    proof.get_json(wrong,"artifacts")
            self.assertEqual(fetch.call_count,1)
        with patch.dict(os.environ,{"GITHUB_RUN_ID":"90","PUBLISHER_METADATA_TOKEN":""}),patch.object(proof,"metadata_open") as fetch:
            with self.assertRaisesRegex(proof.MetadataPlanError,"metadata-credential-or-run-unavailable"):
                proof.get_json(path,"artifacts")
            fetch.assert_not_called()
        req=proof.urllib.request.Request(Response.url,headers={"Authorization":"Bearer "+token})
        self.assertIsNone(proof.NoMetadataRedirect().redirect_request(req,None,302,"",{},"https://foreign.invalid"))
        self.assertIsNone(proof.NoMetadataRedirect().redirect_request(req,None,302,"",{},Response.url+"/other"))

    def test_bearer_credential_admission_does_not_assume_installation_token_shape(self):
        path="/actions/runs/90/artifacts?per_page=100"
        class Response:
            url="https://api.github.com/repos/"+proof.REPO+path
            def __enter__(self):return self
            def __exit__(self,*args):return False
            def read(self,n):return b'{"total_count":0,"artifacts":[]}'
        # Entirely fictional values; never retrieve a real token in this test.
        for token in ("synthetic_APPID_header.payload-with_underscore.signature",
                      "synthetic_"+("a"*7000)+"-._~+/==", "x"):
            with patch.dict(os.environ,{"GITHUB_RUN_ID":"90","PUBLISHER_METADATA_TOKEN":token}),patch.object(proof,"metadata_open",return_value=Response()) as fetch:
                self.assertEqual(proof.get_json(path,"artifacts"),[])
                self.assertEqual(fetch.call_count,1)
                # Boolean check only: no token or request dumps on failure.
                self.assertTrue(fetch.call_args.args[0].get_header("Authorization")=="Bearer "+token)
        for run,token in (("90",""),("","synthetic_token"),("90x","synthetic_token"),
                          ("0","synthetic_token"),("90","a b"),("90","a\tb"),
                          ("90","a\rb"),("90","a\nb"),("90","a\x7fb"),
                          ("90","aé"),("90","a=b"),("90","==="),("90","a"*8193)):
            with patch.dict(os.environ,{"GITHUB_RUN_ID":run,"PUBLISHER_METADATA_TOKEN":token}),patch.object(proof,"metadata_open") as fetch:
                with self.assertRaisesRegex(proof.MetadataPlanError,"^metadata-credential-or-run-unavailable$"):
                    proof.get_json(path,"artifacts")
                fetch.assert_not_called()
        with patch.dict(os.environ,{"GITHUB_RUN_ID":"90"},clear=True),patch.object(proof,"metadata_open") as fetch:
            with self.assertRaisesRegex(proof.MetadataPlanError,"^metadata-credential-or-run-unavailable$"):
                proof.get_json(path,"artifacts")
            fetch.assert_not_called()

    def test_carried_clone_first_verification_and_true_reuse(self):
        import copy
        jobs,arts=fixtures("vat")
        jobs[1][1]["conclusion"]="failure"
        jobs[1][1]["steps"]=[step(proof.VERIFY,"failure")]
        arts=arts[:1]
        starts={1:"2026-01-01T00:00:00Z",2:"2026-01-01T00:00:20Z"}
        clone=copy.deepcopy(jobs[1][0]);clone.update(id=901,run_attempt=2)
        jobs[2]=[clone]
        actual=proof.actual_attempt_jobs(CTX,"vat",jobs,starts)
        self.assertEqual(actual[2],[])
        selected=proof.choose(CTX,2,"vat",actual,arts,reuse=False)
        self.assertEqual((selected["job"],selected["attempt"],selected["pin"]),(101,1,None))
        self.assertTrue(proof.check_payloads(CTX,"vat",selected,proof.native_receipt(CTX,1,"vat")))
        self.assertIsNone(proof.choose(CTX,3,"vat",actual,arts,reuse=True))
        # A genuinely later independently successful verifier may create the
        # first pin; its attempt is not the producer attempt.
        v=job(proof.verifier_job("vat"),attempt=2,runner="ubuntu-24.04",steps=[step(proof.VERIFY),step(proof.PIN)])
        v.update(started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:30Z")
        for item in v["steps"]:
            item.update(started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:25Z")
        jobs[2].append(v)
        pin=artifact(proof.pin_name(90,2,"vat"),399)
        pin.update(created_at="2026-01-01T00:00:21Z",updated_at="2026-01-01T00:00:21Z")
        actual=proof.actual_attempt_jobs(CTX,"vat",jobs,starts)
        # Original failed verifier is never silently treated as passed.
        self.assertIsNone(proof.choose(CTX,3,"vat",actual,arts,reuse=True))
        chosen=proof.choose(CTX,3,"vat",actual,[*arts,pin],reuse=True)
        self.assertEqual((chosen["attempt"],chosen["pin_attempt"],chosen["pin"]["id"]),(1,2,399))
        self.assertTrue(proof.check_payloads(CTX,"vat",chosen,proof.native_receipt(CTX,1,"vat"),proof.pin_receipt(CTX,2,"vat",chosen)))
        self.assertFalse(proof.check_payloads(CTX,"vat",chosen,proof.native_receipt(CTX,1,"vat"),proof.pin_receipt(CTX,1,"vat",chosen)))

    def test_failed_only_plan_full_first_verification_of_original_archive(self):
        import copy
        jobs,arts=fixtures("vat")
        jobs[1][1]["conclusion"]="failure";jobs[1][1]["steps"]=[step(proof.VERIFY,"failure")]
        arts=arts[:1]
        clone=copy.deepcopy(jobs[1][0]);clone.update(id=901,run_attempt=2)
        jobs[2]=[clone]
        starts={1:"2026-01-01T00:00:00Z",2:"2026-01-01T00:00:20Z"}
        bundle=artifact("offline-html",CTX["bundle"]["id"])
        bundle["digest"]="sha256:"+CTX["bundle"]["digest"]
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d);downloads=root/"downloads";downloads.mkdir()
            archive=downloads/"original.zip"
            with zipfile.ZipFile(archive,"w") as z:z.writestr("receipt.json",json.dumps(proof.native_receipt(CTX,1,"vat")))
            arts[0].update(digest="sha256:"+proof.digest(archive.read_bytes()),size_in_bytes=archive.stat().st_size)
            actual_api={"/actions/runs/90/artifacts?per_page=100":[bundle,*arts]}
            for n in (1,2):
                actual_api[f"/actions/runs/90/attempts/{n}/jobs?per_page=100"]=jobs[n]
                actual_api[f"/actions/runs/90/attempts/{n}"]={"id":90,"run_attempt":n,"head_sha":CTX["head"],
                    "repository":{"id":42},"head_repository":{"id":42},"run_started_at":starts[n]}
            plan=root/"plan"
            with patch.dict(os.environ,{"GITHUB_OUTPUT":str(root/"out")}),patch.object(proof,"get_json",side_effect=lambda path,field:actual_api[path]) as fetch:
                proof.plan(CTX,2,"vat",False,plan)
            self.assertEqual(fetch.call_count,5)
            selected=proof.read_plan(plan,CTX,2,"vat")
            self.assertEqual((selected["attempt"],selected["job"],selected["pin"]),(1,101,None))
            self.assertEqual((root/"out").read_text(),"ids=301\n")
            self.assertTrue(proof.validate(CTX,2,"vat",plan,downloads,False))
            # It is NOT authorization to skip native work.
            self.assertFalse(proof.validate(CTX,2,"vat",plan,downloads,True))
            self.assertEqual(proof.pin_receipt(CTX,2,"vat",selected)["producer"]["attempt"],1)
            archive.write_bytes(b"changed archive")
            self.assertFalse(proof.validate(CTX,2,"vat",plan,downloads,False))

    def test_carried_clone_rejects_ambiguous_or_changed_execution(self):
        import copy
        jobs,arts=fixtures("vat");arts=arts[:1]
        jobs[1][1]["conclusion"]="failure";jobs[1][1]["steps"]=[step(proof.VERIFY,"failure")]
        starts={1:"2026-01-01T00:00:00Z",2:"2026-01-01T00:00:20Z"}
        clone=copy.deepcopy(jobs[1][0]);clone.update(id=901,run_attempt=2)
        jobs[2]=[clone]
        for k,value in (("head_sha","b"*40),("runner_id",99),("id",101),("completed_at","2026-01-01T00:00:30Z"),("steps",[])):
            altered=copy.deepcopy(jobs);altered[2][0][k]=value
            with self.subTest(k=k),self.assertRaises(proof.MetadataPlanError):
                proof.actual_attempt_jobs(CTX,"vat",altered,starts)
        altered=copy.deepcopy(jobs);altered[2].append(copy.deepcopy(clone))
        with self.assertRaises(proof.MetadataPlanError):proof.actual_attempt_jobs(CTX,"vat",altered,starts)
        actual=proof.actual_attempt_jobs(CTX,"vat",jobs,starts)
        for edit in (lambda j,a:j[1][0]["steps"][1].update(conclusion="failure"),
                     lambda j,a:j[1][0]["steps"][1].update(conclusion="skipped"),
                     lambda j,a:j[1][0].update(head_sha="z"*40),
                     lambda j,a:j[1].pop(),
                     lambda j,a:a.append(dict(a[0],id=999)),
                     lambda j,a:a[0].update(updated_at="2026-01-01T00:00:02Z"),
                     lambda j,a:a.append(artifact(proof.pin_name(90,1,"vat"),399))):
            j,a=copy.deepcopy(actual),copy.deepcopy(arts);edit(j,a)
            self.assertIsNone(proof.choose(CTX,2,"vat",j,a,reuse=False))
        # A later genuine assigned execution, with actual shard failure,
        # vetoes the old producer even if its immutable archive still exists.
        later=copy.deepcopy(jobs)
        red=later[2][0]
        red.update(started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:30Z")
        for item in red["steps"]:
            item.update(started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:25Z")
        red["steps"][1]["conclusion"]="failure"
        self.assertIsNone(proof.choose(CTX,2,"vat",proof.actual_attempt_jobs(CTX,"vat",later,starts),arts,reuse=False))

    def test_actual_attempt_id_and_complete_job_upload_windows(self):
        import copy
        jobs,arts=fixtures("vat")
        starts={1:"2026-01-01T00:00:00Z",2:"2026-01-01T00:00:20Z"}
        later=copy.deepcopy(jobs[1][0]);later.update(id=901,run_attempt=2,
            started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:30Z")
        for item in later["steps"]:
            item.update(started_at="2026-01-01T00:00:20Z",completed_at="2026-01-01T00:00:25Z")
        jobs[2]=[later]
        current=artifact(proof.native_name(90,2,"vat"),399)
        current.update(created_at="2026-01-01T00:00:21Z",updated_at="2026-01-01T00:00:21Z")
        self.assertEqual(proof.choose(CTX,2,"vat",proof.actual_attempt_jobs(CTX,"vat",jobs,starts),[current],reuse=False)["job"],901)
        for label,edit in (
            ("reused-id",lambda j:j[2][0].update(id=j[1][0]["id"])),
            ("last-completed-reversed",lambda j:j[2][0].update(completed_at="2026-01-01T00:00:10Z")),
            ("last-completed-unknown",lambda j:j[2][0].update(completed_at=None))):
            j=copy.deepcopy(jobs);edit(j)
            with self.subTest(label=label),self.assertRaises(proof.MetadataPlanError):
                proof.actual_attempt_jobs(CTX,"vat",j,starts)
        # Current running verifier is not an assigned completed proof and
        # may have no completion timestamp yet.
        v=job(proof.verifier_job("vat"),attempt=2,runner="ubuntu-24.04",result=None)
        v.update(status="in_progress",started_at="2026-01-01T00:00:22Z",completed_at=None)
        j=copy.deepcopy(jobs);j[2].append(v)
        self.assertEqual(proof.actual_attempt_jobs(CTX,"vat",j,starts)[2][-1]["status"],"in_progress")
        # Duplicate IDs across a genuinely carried clone and a later clone
        # likewise cannot be treated as separate official job observations.
        j=copy.deepcopy(jobs);j[2][0]=dict(copy.deepcopy(j[1][0]),id=901,run_attempt=2)
        j[3]=[dict(copy.deepcopy(j[2][0]),run_attempt=3)]
        with self.subTest(label="duplicate-carried-id"),self.assertRaises(proof.MetadataPlanError):
            proof.actual_attempt_jobs(CTX,"vat",j,starts|{3:"2026-01-01T00:00:40Z"})
        for label,edit in (
            ("upload-before-job",lambda j,a:j["steps"][2].update(started_at="2026-01-01T00:00:10Z")),
            ("upload-end-before-start",lambda j,a:j["steps"][2].update(completed_at="2026-01-01T00:00:10Z")),
            ("upload-end-after-job",lambda j,a:j["steps"][2].update(completed_at="2026-01-01T00:00:31Z")),
            ("upload-end-unknown",lambda j,a:j["steps"][2].update(completed_at=None)),
            ("artifact-before-upload",lambda j,a:a.update(created_at="2026-01-01T00:00:19Z",updated_at="2026-01-01T00:00:19Z")),
            ("artifact-after-job",lambda j,a:a.update(created_at="2026-01-01T00:00:31Z",updated_at="2026-01-01T00:00:31Z"))):
            rows,a=copy.deepcopy(jobs),copy.deepcopy(current);edit(rows[2][0],a)
            with self.subTest(label=label):
                self.assertIsNone(proof.choose(CTX,2,"vat",rows,[a],reuse=False))

    def test_artifact_server_finalization_inside_exact_job_without_padding(self):
        jobs,arts=fixtures()
        arts[0]["created_at"]=arts[0]["updated_at"]="2026-01-01T00:00:06Z"
        self.assertIsNotNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))
        arts[0]["created_at"]=arts[0]["updated_at"]="2026-01-01T00:00:11Z"
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))
        arts[0]["created_at"]="2026-01-01T00:00:01Z"
        arts[0]["updated_at"]="2026-01-01T00:00:02Z"
        self.assertIsNone(proof.choose(CTX,2,"core",jobs,arts,reuse=True))

    def test_later_actual_failure_denies_earlier_pass(self):
        jobs,arts=fixtures()
        jobs[2]=[job(proof.NATIVE,attempt=2,steps=[step(proof.SETUP),step(proof.test_step("core"),"failure")],result="failure")]
        self.assertIsNone(proof.choose(CTX,3,"core",jobs,arts,reuse=True))
        jobs[2][0]["steps"][1]["conclusion"]="skipped"
        self.assertEqual(proof.choose(CTX,3,"core",jobs,arts,reuse=True)["attempt"],1)

    def test_real_zip_pair_validates_current_plan_and_rejects_replaced_pin(self):
        with tempfile.TemporaryDirectory() as d:
            root=pathlib.Path(d)
            downloads=root/"downloads";downloads.mkdir()
            jobs,arts=fixtures()
            def zip_payload(path,payload,row):
                with zipfile.ZipFile(path,"w") as z:z.writestr("receipt.json",json.dumps(payload))
                row["digest"]="sha256:"+hashlib.sha256(path.read_bytes()).hexdigest()
                row["size_in_bytes"]=path.stat().st_size
            native=downloads/"native.zip";verify=downloads/"pin.zip"
            cp=proof.native_receipt(CTX,1,"core")
            zip_payload(native,cp,arts[0])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            correct_pin=proof.pin_receipt(CTX,1,"core",selected)
            zip_payload(verify,correct_pin,arts[1])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            plan=root/"plan.json"
            def save_plan():
                plan.write_text(json.dumps({"context":CTX,"attempt":2,"shard":"core","selected":selected}))
            save_plan()
            self.assertTrue(proof.validate(CTX,2,"core",plan,downloads,True))
            (downloads/"extra").write_bytes(b"unexpected")
            self.assertFalse(proof.validate(CTX,2,"core",plan,downloads,True))
            (downloads/"extra").unlink()
            zip_payload(verify,dict(correct_pin,producer={"id":999}),arts[1])
            selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
            save_plan()
            self.assertFalse(proof.validate(CTX,2,"core",plan,downloads,True))
            with self.assertRaises(ValueError):proof.validate(CTX,3,"core",plan,downloads,True)

    def test_receipt_exact_payload_and_raw_digest(self):
        jobs,arts=fixtures();selected=proof.choose(CTX,2,"core",jobs,arts,reuse=True)
        payload=proof.native_receipt(CTX,1,"core")
        pin=proof.pin_receipt(CTX,1,"core",selected)
        self.assertTrue(proof.check_payloads(CTX,"core",selected,payload,pin))
        for key in ["head","checkout","workflow","sources","run","bundle","repo_id"]:
            altered=json.loads(json.dumps(payload));altered["context"][key]="wrong"
            self.assertFalse(proof.check_payloads(CTX,"core",selected,altered,pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,dict(payload,attempt=2),pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,dict(payload,shard="vat"),pin))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,payload,dict(pin,producer={"id":999})))
        self.assertFalse(proof.check_payloads(CTX,"core",selected,{"sha":"a"*40},pin))
        with tempfile.TemporaryDirectory() as d:
            p=pathlib.Path(d)/"proof.zip"
            with zipfile.ZipFile(p,"w") as z:z.writestr("receipt.json",json.dumps(payload))
            info={"digest":hashlib.sha256(p.read_bytes()).hexdigest(),"size":p.stat().st_size}
            self.assertEqual(proof.read_zip(p,info),payload)
            with self.assertRaises(ValueError):proof.read_zip(p,dict(info,digest="0"*64))
            with zipfile.ZipFile(p,"a") as z:z.writestr("extra.txt","x")
            with self.assertRaises(ValueError):proof.read_zip(p,{"digest":hashlib.sha256(p.read_bytes()).hexdigest(),"size":p.stat().st_size})

if __name__=="__main__":unittest.main()
