// A healthy local worker may return no translation for one exact input. This
// is a row-local terminal result, not a failed worker/session or permission to
// accept an empty target, echo, or retry the identical input.
export function requireMozillaTarget(target){
 if(typeof target!=='string')throw Error('Mozilla candidate returned invalid target');
 if(!target.trim()){const error=Error('Mozilla candidate returned no target');error.code='MOZILLA_EMPTY_TARGET';throw error;}
 return target;
}
