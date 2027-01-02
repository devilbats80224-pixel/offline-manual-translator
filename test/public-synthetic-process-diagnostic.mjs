// Classify only fixed Node startup error kinds. Never return the path,
// dependency name, message, source code or any raw child output.
export function classifySyntheticStartupLine(line){
 if(typeof line!=='string'||line.length>4096)return null;
 if(/^SyntaxError: The requested module .+ does not provide an export named /u.test(line))return 'esm-missing-export';
 if(/^(?:Error|TypeError) \[ERR_(?:MODULE_NOT_FOUND|UNKNOWN_FILE_EXTENSION|PACKAGE_PATH_NOT_EXPORTED)\]:/u.test(line))return 'esm-import-failed';
 if(/^SyntaxError:/u.test(line))return 'esm-syntax-failed';
 if(/^AssertionError \[ERR_ASSERTION\]:/u.test(line))return 'startup-assertion-failed';
 if(/^ReferenceError:/u.test(line))return 'startup-reference-failed';
 if(/^TypeError:/u.test(line))return 'startup-type-failed';
 return null;
}

// Typed first-failure diagnosis after Chromium actually starts. The message
// is inspected only in memory; no path, raw text or stack is returned.
export const pairFailureKinds=new Set(['timeout','browser-closed','navigation-failed','assertion','type-error','reference-error','other']);
export function classifySyntheticPairFailure(e){
 if(e?.name==='TimeoutError')return 'timeout';
 if(typeof e?.message==='string'&&/Target page, context or browser has been closed|Browser context closed/u.test(e.message))return 'browser-closed';
 if(typeof e?.message==='string'&&/net::ERR_|Navigation failed/u.test(e.message))return 'navigation-failed';
 if(e?.name==='AssertionError')return 'assertion';
 if(e?.name==='TypeError')return 'type-error';
 if(e?.name==='ReferenceError')return 'reference-error';
 return 'other';
}

// All values are fixed protocol or lifecycle enums, never URLs or messages.
export function filterSyntheticPairTrace(trace){
 if(!Array.isArray(trace))return [];
 return trace.filter(x=>typeof x==='string'&&x.length<=120&&/^(?:PUBLIC_SYNTHETIC_TRACE (?:parent|child) (?:send|receive) sop:(?:public-synthetic-[a-z-]+|full-open):v1|context-close|page-close|page-crash|console-error|page-error-[A-Za-z]+|(?:parent|child)-http-(?:request|response-finished)|response-committed|callable-ready)$/u.test(x)).slice(0,128);
}
