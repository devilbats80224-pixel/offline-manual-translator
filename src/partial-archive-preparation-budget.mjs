// Share the existing device-derived capacity with independent document lanes.
// Ready page work must not be starved by admission/preparation in other files.
export function ordinaryArchivePreparationSlots({ceiling=1,archiveActive=0,admissionActive=0,bodyActive=0,visualActive=0,sourceActive=0,readyVisual=false}={}){
 const count=n=>Number.isFinite(n)?Math.max(0,Math.floor(n)):0;
 const reserved=readyVisual&&!count(visualActive)?1:0;
 return Math.max(0,count(ceiling)-count(archiveActive)-count(admissionActive)-count(bodyActive)-count(visualActive)-count(sourceActive)-reserved);
}

// Only a same-edition retained source actually admitted by the automatic
// archive scheduler owns the queue-first presentation. The regular local
// page-content cache must preserve its direct selected-page canvas route.
export function isAutomaticRetainedArchivePreview(job){
 return Boolean(job?.ordinaryAutomaticArchivePrior&&job.ordinaryAutomaticArchivePrior===(job.bundledDraftPrior??job.lazyDraftPrior));
}
