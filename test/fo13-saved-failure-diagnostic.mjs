// Preserve the actual first assertion while examining the very same saved
// output. These callbacks return bounded typed metadata only; diagnostics
// never replace a failure, confer placement, or retain a raw source.
export async function collectFo13SavedFailure({layout,native,raster}){
 const result={layout:null,pages:[]};
 try{result.layout=await layout();}catch{}
 for(const page of [4,5]){
  const row={page,native:null,rasters:[]};
  try{row.native=await native(page);}catch{}
  for(const dpi of [72,144,216]){
   let proof=null;try{proof=await raster(page,dpi);}catch{}
   row.rasters.push({dpi,proof});
  }
  result.pages.push(row);
 }
 return result;
}
export async function preserveFo13SavedFirstFailure(error,first,collect,attach){
 try{const diagnostic=await collect();attach(first,diagnostic);}catch{}
 throw error;
}
