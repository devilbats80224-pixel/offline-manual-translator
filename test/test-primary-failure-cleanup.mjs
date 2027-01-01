// Test harness only. The first failed actual operation remains the error
// reported to CI; cleanup is still mandatory, and a cleanup-only failure
// remains a failure. No test assertion or product authority is changed.
export async function runTestWithCleanup({run,cleanups=[],stage=()=>null,report=record=>console.error(JSON.stringify(record))}){
 const note=record=>{try{report(record);}catch{}};
 let failed=false;
 try{return await run();}
 catch(error){failed=true;try{note({stage:stage(),kind:'first-operation-failure'});}catch{}throw error;}
 finally{
  let cleanupFailed=false,firstCleanupError;
  for(const [name,cleanup] of cleanups)try{await cleanup();}
  catch(error){if(!cleanupFailed){cleanupFailed=true;firstCleanupError=error;}note({stage:name,kind:'cleanup-failure',primaryFailure:failed});}
  if(!failed&&cleanupFailed)throw firstCleanupError;
 }
}
