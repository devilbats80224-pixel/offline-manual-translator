// A typography preference is not a validity threshold. Candidate sizes are
// explored in the ordinary range first; smaller measured candidates remain
// available while their geometry can still be represented. Callers must
// measure real glyph ink and independently validate visible/protected output.
export function* geometryFitSizes(nominal,{preferred=nominal,step=.25,coordinateExtent=nominal,preferredCandidates=null,absoluteGrid=true}={}){
 if(!Number.isFinite(nominal)||nominal<=0||!Number.isFinite(step)||step<=0)return;
 const waypoint=Number.isFinite(preferred)&&preferred>0?Math.min(nominal,preferred):nominal;
 const resolution=Math.max(Math.abs(coordinateExtent)||0,nominal)*Number.EPSILON;
 let last=nominal;yield last;
 if(preferredCandidates){for(const v of preferredCandidates){if(!Number.isFinite(v)||v>=last||v<=resolution)continue;yield v;last=v;}}
 else for(let v=absoluteGrid?Math.floor(nominal/step-1e-6)*step:nominal-step;v>=waypoint&&v>resolution;){if(v<last){yield v;last=v;}const next=v-step;if(!(next<v))break;v=next;}
 if(waypoint<last&&waypoint>resolution){yield waypoint;last=waypoint;}
 for(let v=last*.8;v>resolution&&v<last;v*=.8){yield v;last=v;}
}
