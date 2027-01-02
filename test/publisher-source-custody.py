"""Exact checkout identity captured before producing public CI artifacts."""
import json,os,re,subprocess,sys
def need(v):
    if not v:raise ValueError('producer-source-custody-held')
def sha(v):return type(v) is str and re.fullmatch('[a-f0-9]{40}',v) is not None
def prove(env,commit,tree,parents):
    need(sha(commit) and sha(tree) and env.get('GITHUB_SHA')==commit)
    attempt=env.get('GITHUB_RUN_ATTEMPT','');run=env.get('GITHUB_RUN_ID','')
    need(re.fullmatch('[1-9][0-9]*',attempt) and re.fullmatch('[1-9][0-9]*',run))
    event=env.get('GITHUB_EVENT_NAME');head=env.get('SOURCE_PR_HEAD','');base=env.get('SOURCE_PR_BASE','');number=env.get('SOURCE_PR_NUMBER','')
    if event=='pull_request':
        need(sha(head) and sha(base) and commit!=head and re.fullmatch('[1-9][0-9]*',number) and parents==[base,head])
    else:
        need(event=='push' and env.get('GITHUB_REF')=='refs/heads/main' and not(head or base or number))
        head=commit
    return {'checkout':commit,'tree':tree,'head':head,'base':base,'pr':number,'event':event,'attempt':attempt,'run':run}
def main():
    try:
        def git(*a):return subprocess.check_output(['git',*a],text=True).strip()
        commit=git('rev-parse','HEAD');tree=git('rev-parse','HEAD^{tree}')
        parents=[s.split(' ',1)[1] for s in git('cat-file','-p',commit).split('\n\n',1)[0].splitlines() if s.startswith('parent ')]
        result=prove(os.environ,commit,tree,parents)
        with open(os.environ['GITHUB_OUTPUT'],'a') as out:
            for k,v in result.items():out.write(k+'='+v+'\n')
        print(json.dumps({'stage':'producer-source-custody',**result}));return 0
    except Exception:
        print('{"stage":"producer-source-custody-held","code":"exact-checkout-event-identity"}');return 1
if __name__=='__main__':sys.exit(main())
