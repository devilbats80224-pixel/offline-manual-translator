import binding from './retained-archive-build-binding.mjs';
export function matchesRetainedArchiveRecipe(pack,proof){
 return pack?.recipe===proof?.recipe||!!binding&&pack?.recipe===binding.recipe&&binding.origins?.[pack.rawSHA]===proof?.recipe;
}
