// Closed diagnostic classes only. Never return the raw Playwright message;
// it may contain a local path or text from the actual source document.
export function classifyFullRawLiveFailure(error,{stopped=false,crashed=false,closed=false}={}){
 const message=String(error?.message??'');
 return stopped?'resource-held':error?.code==='FULL_RAW_APP_HELD'?'application-held':error?.code==='FULL_RAW_APP_PAUSED'?'application-paused':error?.code==='FULL_RAW_PAGE_STEP_DRIFT'?'page-step-drift':error?.code==='FULL_RAW_PAGE_COUNT_DRIFT'?'page-count-drift':error?.code==='FULL_RAW_TERMINAL_NO_PAGE'?'terminal-no-page':crashed||/page crashed/iu.test(message)?'page-crashed':closed||/target page, context or browser has been closed|target closed|browser has been closed/iu.test(message)?'target-closed':/execution context was destroyed|cannot find context with specified id/iu.test(message)?'execution-context-lost':/strict mode violation/iu.test(message)?'locator-ambiguous':/content security policy|refused to evaluate|unsafe-eval/iu.test(message)?'script-context-policy':error?.name==='TimeoutError'?'timeout':error?.name==='AssertionError'?'assertion-held':'other-held';
}


// The actual app catches body exceptions and exposes status.bad instead of
// throwing to Playwright. Stop on that terminal state, not a section timeout.
export function classifyFullRawPageTerminal(value){
 if(!value||!Number.isSafeInteger(value.pages)||value.pages<0||!Number.isSafeInteger(value.firstPageCount)||value.firstPageCount<0||
    !['pageStep','statusBad','paused','finishedOne','goEnabled'].every(k=>typeof value[k]==='boolean'))return 'page-count-drift';
 if(!value.pageStep)return 'page-step-drift';
 if(value.pages>1||value.firstPageCount>1||value.firstPageCount>value.pages||value.pages===1&&value.firstPageCount!==1)return 'page-count-drift';
 if(value.statusBad)return 'application-held';
 if(value.paused)return 'application-paused';
 if(value.firstPageCount===1)return 'result-ready';
 if(value.finishedOne&&value.goEnabled)return 'terminal-no-page';
 return 'waiting';
}
