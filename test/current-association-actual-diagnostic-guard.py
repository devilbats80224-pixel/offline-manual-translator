"""Strict public branch-only diagnostic source identity; no user files read."""
import os
import re
import subprocess
import sys

REPO='devilbats80224-pixel/offline-manual-translator'
REF='refs/heads/review/current-association-actual-diagnostic-245ad'
PARENT='245ad656c81cef06b0598c8db0005b527f7733e1'
TREE='33b3cda5bbc9c7457ec6ebba1641bdd7b9792bf6'
PATHS={'.github/workflows/current-association-actual-diagnostic-245ad.yml',
       'test/current-association-actual-diagnostic-guard.py',
       'test/test_current_association_actual_diagnostic_guard.py'}

def prove(env, checkout, parents, parent_tree, changed):
    def need(v):
        if not v: raise ValueError('association-diagnostic-source-held')
    need(env.get('GITHUB_REPOSITORY')==REPO and env.get('GITHUB_REPOSITORY_ID')=='1492875666'
         and env.get('GITHUB_REPOSITORY_OWNER_ID')=='260052141')
    need(env.get('GITHUB_EVENT_NAME')=='push' and env.get('GITHUB_REF')==REF)
    need(re.fullmatch('[0-9a-f]{40}',checkout) and checkout==env.get('GITHUB_SHA'))
    need(parents==[PARENT] and parent_tree==TREE and set(changed)==PATHS and len(changed)==len(PATHS))
    for k in ('GITHUB_RUN_ID','GITHUB_RUN_ATTEMPT'):
        need(re.fullmatch('[1-9][0-9]*',env.get(k,'')))
    return {'checkout':checkout,'run':env['GITHUB_RUN_ID'],'attempt':env['GITHUB_RUN_ATTEMPT']}

def main():
    def git(*args):
        return subprocess.check_output(['git',*args],text=True).strip()
    try:
        checkout=git('rev-parse','HEAD')
        parents=git('show','-s','--format=%P','HEAD').split()
        changed=git('diff','--name-only','HEAD^','HEAD').splitlines()
        out=prove(os.environ,checkout,parents,git('rev-parse','HEAD^^{tree}'),changed)
        with open(os.environ['GITHUB_OUTPUT'],'a') as stream:
            for k,v in out.items():stream.write(k+'='+v+'\n')
        print('Exact public association diagnostic source identity confirmed.')
        return 0
    except Exception:
        print('Association diagnostic source identity refused.')
        return 1
if __name__=='__main__':sys.exit(main())
