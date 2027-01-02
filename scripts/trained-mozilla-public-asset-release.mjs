// Every asset comes from the same fixed public product repository. A new
// derived index can use its own immutable release while all unchanged
// neural/runtime bytes retain their original release tag and SHA.
const tagPattern=/^[a-z0-9-]+$/u,filePattern=/^[a-z0-9][a-z0-9.-]*$/u;
export function trainedMozillaPublicAssetURL(manifest,pin){
 if(manifest?.schema!=='trained-mozilla-public-release-v1'||manifest.publicDistribution!==true||typeof manifest.releaseTag!=='string'||!tagPattern.test(manifest.releaseTag)||
  typeof pin?.file!=='string'||!filePattern.test(pin.file)||!Number.isSafeInteger(pin.bytes)||pin.bytes<1||typeof pin.sha256!=='string'||!/^[a-f0-9]{64}$/u.test(pin.sha256))throw Error('Invalid exact approved public model pin');
 const tag=pin.releaseTag??manifest.releaseTag;
 if(typeof tag!=='string'||!tagPattern.test(tag))throw Error('Invalid immutable public model asset release tag');
 return 'https://github.com/devilbats80224-pixel/offline-manual-translator/releases/download/'+tag+'/'+pin.file;
}
