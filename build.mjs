import {documentInputAccept} from './src/document-formats.mjs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {readFile,mkdir,open,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {splitPackedBytes} from './src/packed-resource.mjs';
import {liteCataloguePlugin} from './scripts/lite-catalog-pack.mjs';
import {coreDraftCataloguePlugin} from './scripts/core-draft-catalog-pack.mjs';
import {nativeWorkerHostGraphicFence} from './scripts/native-worker-host-graphic-fence.mjs';
import {createCoreFrameHtmlTransport,writeCoreHtmlAppPrefix} from './scripts/core-frame-html-transport.mjs';
import nativeSerif from './src/native-reviewed-serif-fonts.json' with {type:'json'};
import legacyOfficePins from './src/legacy-office-pins.json' with {type:'json'};
import legacyXlsCfbPins from './src/legacy-xls-cfb-pins.json' with {type:'json'};
import {resolveReviewedSerifScope} from './src/native-reviewed-serif-scope.mjs';
if(process.argv.includes('--lite')){if(process.argv.slice(2).length!==1)throw Error('The public Lite lane cannot be combined with a core/CI build option');const {buildRetainedLiteLane}=await import('./scripts/retained-lite-lane.mjs');await buildRetainedLiteLane();process.exit(0);}
const lite=process.argv.includes('--ci-test-fixture');
const mozilla=process.argv.includes('--mozilla-candidate');
if(mozilla&&(lite||process.env.CI!=='true'||process.env.MOZILLA_CANDIDATE!=='1'))throw Error('Mozilla is an isolated candidate build, not the default release');
if(lite&&process.env.CI!=='true')throw Error('The deterministic no-model fixture is CI-only; use the full product build.');
const nativeWorkerBuild=!lite;
const nativeOpaqueReview=nativeWorkerBuild;
const plugins=lite?[{name:'approved-browser-engine',setup(b){b.onResolve({filter:/^\.\/engine\.mjs$/},()=>({path:path.resolve('src/engine-lite.mjs')}));b.onResolve({filter:/^\.\/(?:public|native)-sentence-fallback\.mjs$/},()=>({path:path.resolve('src/sentence-backup-lite.mjs')}));b.onResolve({filter:/^\.\/native-filename-footer\.mjs$/},()=>({path:path.resolve('src/native-filename-footer-lite.mjs')}));b.onResolve({filter:/^\.\/reviewed-pair-occurrence-source-pins\.mjs$/},args=>path.resolve(args.resolveDir,args.path)===path.resolve('src/reviewed-pair-occurrence-source-pins.mjs')?({path:'occurrence',namespace:'ci-only-review-pins'}):undefined);b.onLoad({filter:/^occurrence$/,namespace:'ci-only-review-pins'},()=>({loader:'js',contents:'export const bundledOccurrenceSourcePins=Object.freeze([]);export const bundledOccurrenceRoleProof=()=>null;'}));}},liteCataloguePlugin()]:[coreDraftCataloguePlugin()];
const syntheticPublic=process.argv.includes('--synthetic-public-semantic-pair');
if(syntheticPublic&&lite)throw Error('Synthetic paired semantic test requires full actual package');
if(mozilla&&syntheticPublic)throw Error('Mozilla candidate cannot replace another synthetic product');
const outDir=mozilla?'dist/mozilla-candidate':syntheticPublic?'dist/public-synthetic-semantic-pair':'dist';
if(syntheticPublic){
 const {config}=await import('./test/public-synthetic-semantic-fixture.mjs');
 if(config.edition!=='575fc9338333195fce61358d864f7e4444f62b08625ffbefe492e660a3095783'||config.rawSHA!=='324948017cf451f3c08ad8490f4647be590bfd470fba947199988bb08dd1c58c'||config.batchSHA!=='7fd65cc974fcd78325784d3557e5b020d7407aa7a051fd4b015fdde2c4842b1a'||JSON.parse(config.raw).entries.length!==2)throw Error('Invented public synthetic fixture changed');
 plugins.push({name:'public-synthetic-semantic-config',setup(b){b.onResolve({filter:/^\.\/public-synthetic-semantic-config\.mjs$/},()=>({path:'synthetic-fixed-config',namespace:'public-fixture'}));b.onLoad({filter:/^synthetic-fixed-config$/,namespace:'public-fixture'},()=>({contents:'export const publicSyntheticSemanticConfig=Object.freeze('+JSON.stringify(config)+');',loader:'js'}));}});
}
let mozillaPins=null,mozillaNotice='',mozillaPlugin=null;
if(mozilla){
 mozillaPins=JSON.parse(await readFile('src/mozilla-candidate-assets.json','utf8'));
 const checked=async(name,r)=>{const body=await readFile('model-cache/mozilla-candidate/'+name);if(body.length!==r.bytes||createHash('sha256').update(body).digest('hex')!==r.sha256)throw Error('Mozilla candidate pin mismatch: '+name);return body;};
 const [glue,worker,license]=await Promise.all(Object.entries(mozillaPins.code).map(([n,r])=>checked(n,r)));
 const source=worker.toString('utf8'),alignment=source.match(/^const MODEL_FILE_ALIGNMENTS = \{[\s\S]*?^\};/mu)?.[0],utils=source.match(/^class BergamotUtils \{[\s\S]*?^\}/mu)?.[0];
 if(!alignment||!utils||!utils.includes('srcvocab')||!utils.includes('trgvocab')||!utils.includes('getTranslationArgs')||!glue.toString().includes('v0.6.0+1de4a085d'))throw Error('Mozilla pinned worker API mismatch');
 mozillaPlugin={name:'mozilla-candidate-only',setup(api){
  api.onResolve({filter:/^\.\/engine-wasm-core\.mjs$/},()=>({path:path.resolve('src/engine-mozilla-core.mjs')}));
  api.onResolve({filter:/^mozilla-pinned-engine-utils$/},()=>({path:'official-bergamot',namespace:'mozilla-exact'}));
  api.onLoad({filter:/^official-bergamot$/,namespace:'mozilla-exact'},()=>({loader:'js',contents:glue.toString()+'\nconst log=()=>{};\n'+alignment+'\n'+utils+'\nexport {BergamotUtils};'}));
 }};
 plugins.push(mozillaPlugin);
 mozillaNotice='Mozilla Firefox Translations, Bergamot v0.6.0+1de4a085d, en→zh-Hant model gen3.0 / base-memory. Source: https://github.com/mozilla/translations and https://github.com/mozilla-firefox/firefox/tree/'+mozillaPins.firefoxCommit+'/toolkit/components/translations/bergamot-translator. Model registry: '+mozillaPins.registry+'\n\n'+license.toString('utf8');
}
const pdfDecoderPath='node_modules/pdfjs-dist/wasm/';
const codec=await readFile(pdfDecoderPath+'jbig2.wasm');
if(createHash('sha256').update(codec).digest('hex')!=='466f45c2a61a698152fb5400c27e56ff2ceb73dcb71fde3fc366a502308eaab0')throw Error('PDF JBIG2 資源指紋不符');
const nativeConnectiveNotice=await readFile('docs/native-connective-outline-font-license.txt','utf8');
if(createHash('sha256').update(nativeConnectiveNotice).digest('hex')!=='849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b')throw Error('Native connective font license changed');
const serifScope=resolveReviewedSerifScope(nativeSerif,JSON.parse(await readFile('src/reviewed-complete-native-source-groups.json','utf8')),v=>createHash('sha256').update(v).digest('hex'));
if(!serifScope||nativeSerif.licenseSHA!==createHash('sha256').update(nativeConnectiveNotice).digest('hex'))throw Error('Native reviewed Serif scope mismatch');
const nativeSerifAssets=[];
for(const style of ['Regular','Bold']){
 const r=nativeSerif.faces[style],font=await readFile('assets/native-reviewed-serif-'+style.toLowerCase()+'.otf');
 if(r.alias!=='PokadotReviewedTCSerif'+style||r.weight!==(style==='Bold'?'700':'400')||font.length!==r.bytes||font.length<12||font.length>2*1024*1024||createHash('sha256').update(font).digest('hex')!==r.sha)throw Error('Native reviewed Serif asset mismatch');
 nativeSerifAssets.push({style,r,font});
}
const decoderNotice=(await Promise.all(['LICENSE_JBIG2','LICENSE_PDFJS_JBIG2'].map(f=>readFile(pdfDecoderPath+f,'utf8')))).join('\n');
const anchorEngineFiles=[...(mozilla?['src/mozilla-candidate-assets.json','src/engine-mozilla-core.mjs','src/mozilla-model-result.mjs','src/mozilla-literal-rebind.mjs','src/mozilla-operational-equivalence.mjs','scripts/fetch-mozilla-candidate.mjs']:[]),'package-lock.json','assets.sha256.json','src/engine-wasm-core.mjs','src/engine-worker.mjs','src/engine.mjs','src/mozilla-owner-batch.mjs','src/packed-resource.mjs','src/raw-figure-model-candidate.mjs','src/native-marian-source-encoder.mjs','src/bounded-source-sha.mjs'];
const anchorStamp=lite?'':createHash('sha256').update(JSON.stringify(await Promise.all(anchorEngineFiles.map(async f=>
 [f,createHash('sha256').update(await readFile(f)).digest('hex')])))).digest('hex');
const nativeWorkerFiles=[
 'src/current-zero-raster-vector-reading.json','src/geometry-fit-sizes.mjs','src/known-recovered-retained-reading-catalog.json','src/exact-recovered-retained-body-reading.mjs','src/current-required-reading-equivalence.mjs',
 'src/reviewed-approved-native-context-alias.mjs','src/reviewed-current-closed-label-alias.mjs','src/reviewed-current-closed-label-aliases.json','src/reviewed-current-context-successors.json',
 'src/reviewed-accepted-page-associations.json','src/reviewed-accepted-page-associations.mjs','src/positive-approved-semantic-reference-index.json',
 'src/plain-text-layout.mjs','src/native-original-readable.mjs','src/ordinary-selected-product-underline.mjs','src/document-formats.mjs','src/local-text-encoding.mjs','src/local-structured-document.mjs','src/local-delimited-layout.mjs','src/local-odf-layout.mjs','src/local-markup-layout.mjs','src/local-rtf-layout.mjs','src/ordinary-excerpt-roles.mjs','src/mozilla-literal-rebind.mjs','src/native-recovered-line-matching.mjs','src/immutable-adaptive-resource-catalog.mjs','src/adaptive-preview-source-session.mjs','src/ordinary-visual-boundary.mjs','src/ordinary-selected-clean-crop.mjs','src/ordinary-selected-label-group-preview.mjs','src/ordinary-source-scene-geometry.mjs','src/ordinary-retained-reconstructed-source.mjs','src/ordinary-recovered-group-source.mjs','src/ordinary-recovered-group-preview.mjs','src/public-manual-source-manifest.json','src/adaptive-transparent-renderer-receipts.mjs','src/local-model-request-observation.mjs','src/immutable-original-preservation-catalog.mjs','src/logical-role-source.mjs','src/native-recovered-overlap-optical.mjs','src/pdf-adaptive-disjoint-source-cohort.mjs','src/required-chamber-terminology.mjs','src/current-exact-retained-operational-correction.mjs','src/maintenance-role-terms.mjs','src/public-taiwan-technical-evidence.mjs','src/pending-verified-association.mjs','src/pdf-preview-fonts.mjs','src/pdf-native-final-lifecycle.mjs',
 'src/office-source.mjs','src/office-source-registry.mjs','src/office-style-alignment.mjs','src/office-original-preview.mjs','src/native-adaptive-authored-font.mjs','src/native-shared-show-owner-source.mjs','src/native-ordinary-primary-adaptive-source.mjs','src/native-vector-optical-protection.mjs','src/native-pdfjs-display-path-fold.mjs','src/native-recovered-display-binding.mjs','src/native-protected-neighbor-optical.mjs','src/native-micro-unit-identity.mjs','src/pdf-adaptive-paragraph-carrier.mjs','src/pdf-adaptive-paragraph-style.mjs','src/pdf-paragraph-reflow.mjs','src/adaptive-isolated-variant-reader.mjs','src/translation-time-association.mjs','src/current-page-completion.mjs',
 'src/abrasive-residue-procedure.mjs','src/alignment-mark-location-role.mjs','src/chamber-context.mjs','src/consumable-role-equivalence.mjs','src/contextual-data-retry.mjs','src/image-review.mjs','src/itri-baseline-terms.mjs','src/maintenance-headings.mjs','src/maintenance-method-continuation.mjs','src/maintenance-patterns.mjs','src/narrative-zh.mjs','src/native-embedded-ti-constituent.mjs','src/native-main-body-projection.mjs','src/reconstructed-printed-role.mjs','src/native-reviewed-closed-fragment-role.mjs','src/native-reviewed-split-body-projection.mjs','src/ocr-closed-context.mjs','src/pdf-optional-artwork.mjs','src/procedure-zh.mjs','src/process-coverage.mjs','src/public-reviewed-identification.mjs','src/reconstructed-history-reading.mjs','src/reviewed-contextual-labels.mjs','src/reviewed-native-paragraph-pins.mjs','src/reviewed-pair-app-bridge.mjs','src/reviewed-pair-approved-complete-pins.mjs','src/reviewed-pair-bulk-residual-pins.mjs','src/reviewed-pair-bulk-source-pins.mjs','src/reviewed-pair-bundled.mjs','src/reviewed-pair-closed-label-source-pins.mjs','src/reviewed-pair-contextual-label-source-pins.mjs','src/reviewed-pair-equipment-noun-source-pins.mjs','src/reviewed-pair-final-finite-source-pins.mjs','src/reviewed-pair-index.mjs','src/reviewed-current-lexical-target.mjs','src/reviewed-pair-navigation-source-pins.mjs','src/reviewed-pair-occurrence-source-pins.mjs','src/reviewed-pair-recovery-time-source-pins.mjs','src/reviewed-pair-reviewed-target-fallback-pins.mjs','src/reviewed-pair-reviewed-target-fallback.mjs','src/reviewed-pair-role-reproof.mjs','src/rinse-outcome.mjs','src/rps-maintenance-body.mjs','src/scan-step-height-recovery.mjs','src/semantic-contextual-review-contract.mjs','src/semiconductor-names.mjs','src/translation-memory.mjs','src/verified-equipment-lexical-labels.mjs','src/visual-inspection-wipe-order.mjs','src/wipe-action-roles.mjs',
 'build.mjs','scripts/native-worker-host-graphic-fence.mjs','src/native-worker-host-graphic-unavailable.mjs','src/native-worker-legacy-office-unavailable.mjs','src/native-worker-local-document-unavailable.mjs','src/native-reviewed-serif-fonts.mjs','src/native-reviewed-serif-scope.mjs','src/native-reviewed-serif-fonts.json','assets/native-reviewed-serif-regular.otf','assets/native-reviewed-serif-bold.otf','package-lock.json','src/core.mjs','src/maintenance-title-roles.mjs','src/native-old-procedure-cell.mjs','src/local-body-failure-observation.mjs','src/layout.mjs','src/current-render-generation.mjs','src/render-unit-revision.mjs','src/native-white-procedure-row.mjs','src/operation-bindings.mjs','src/printed-literal-policy.mjs','src/printed-abrasive-grade.mjs','src/native-filename-footer.mjs','src/native-filename-footer-catalog.json','src/bounded-source-sha.mjs','src/publisher-literal-table.mjs','src/native-page-text.mjs','src/native-authored-layout-marker.mjs','src/fo10-tiled-cover-source.mjs','src/fo10-tiled-cover-logical-source.json','src/native-outline-prefix.mjs','src/native-temperature-range-source.mjs','src/reviewed-supplier-maintenance-roles.mjs','src/exact-authored-tail-variant.mjs','src/retained-incomplete-printed-source.mjs','src/native-raised-degree-groups.mjs','src/ocr-coverage.mjs','src/ocr-flat-label-layout.mjs','src/graphic-draft-preview.mjs','src/exact-graphic-fragment-intake.mjs','src/public-graphic-fragment-catalog.json','src/canonical-fragment-jpeg.mjs','node_modules/pdfjs-dist/image_decoders/pdf.image_decoders.mjs','src/graphic-occluded-raster.mjs','src/graphic-edge-owner.mjs','src/passive-preview-link-scope.mjs','src/pdf-separated-footer-preview.mjs','src/pdf-local-multiline-preview.mjs','src/ordinary-local-target-reflow.mjs','src/ordinary-linked-inline-sku.mjs','src/ordinary-authored-inline-underline.mjs','src/ordinary-inline-emphasis-source.mjs','src/current-photo-native-contamination-corrections.json','src/retained-draft-local-overrides.mjs','src/public-embedded-image-draft-reading.mjs','src/current-reviewed-cover-graphic-source.json','src/ordinary-rendered-page-preview.mjs','src/graphic-vector-ocr-owner.mjs','src/native-ocr-line-duplicate.mjs','src/native-layered-equipment-title.mjs','src/source-graphic-inventory.mjs','src/pdf-grouping.mjs','src/pdf-interleaved-bom.mjs','src/pdf-interleaved-supply-rows.mjs','src/native-contextual-heading.mjs','src/native-raster-heading-reproof.mjs','src/pdf-preserved-raster-resource-closure.mjs','src/cleaning-context.mjs','src/native-legacy-primary-multiline.mjs','src/native-legacy-primary-single.mjs','src/native-contextual-worker-proof.mjs','src/native-artwork-source.mjs','src/rotated-native-frame.mjs','src/display-neighbor-fence.mjs','src/pdf-native-display-replacement.mjs','src/native-fit-disjoint-source.mjs','src/pdf-native-disjoint-fit-wire.mjs','src/pdf-native-primary-group-source.mjs','src/native-paragraph-physical-source.mjs','src/native-disjoint-icc-raster-source.mjs','src/native-rect-vector-source.mjs','src/native-paragraph-physical-runtime.mjs','src/native-reviewed-singleton-effective-style.mjs','src/native-original-resource-preservation.mjs','src/native-reviewed-singleton-wire.mjs','src/native-reviewed-singleton-worker-source.mjs','src/native-reviewed-singleton-carrier.mjs','src/native-generic-page-paint.mjs','src/native-generic-stamped-page-verification.mjs','src/native-generic-target-tile.mjs','src/ordinary-stamped-source-splice.mjs','src/reviewed-adjacent-wordmark.mjs','src/native-generic-commit-collector.mjs','src/native-retained-preview.mjs','src/native-connective-outline-provider.mjs','src/native-connective-roles.mjs','src/native-connective-outlines.json','docs/native-connective-outline-font-license.txt','src/native-logical-role-physical-candidate.mjs','src/native-straight-alpha-png.mjs','src/native-authored-color-witness.mjs','src/native-reviewed-fixed-bytes.mjs','src/native-reviewed-damaged-host.mjs','src/pdf-preview-scope.mjs','src/native-ordinary-phase-carry.mjs','src/native-preview-source-plane-cache.mjs','src/pdf-preview-session.mjs','src/native-logical-role-page-omission.mjs','src/native-reviewed-damaged-physical-source.mjs','src/native-logical-role-clip-geometry.mjs','src/logical-role-source-pins.mjs','src/glossary.mjs','src/document-profile.mjs','src/automatic-translation-memory.mjs','src/scoped-lexical-resolution.mjs','src/public-catalog.mjs','src/public-catalog-product-types.mjs','src/document-consumables.mjs','src/verified-corpus-terms.mjs','src/verified-public-query.mjs','src/layout-report.mjs','src/native-split-clip-runtime.mjs','src/native-comparison-caption-source.mjs','src/reviewed-reconstructed-reading.mjs','src/reviewed-reconstructed-reading-pins.mjs','src/recovered-maintenance-reading.mjs','src/native-split-clip-source.mjs','src/native-damaged-ligature-source.mjs','src/native-repeated-glyph-logical-source.mjs','src/logical-contextual-source.mjs','src/source-semantic-group.mjs','src/whole-source-operational-screen.mjs','src/conditional-printed-barcode.mjs','src/mozilla-operational-equivalence.mjs','src/pdf-native-atomic-removal-proof.mjs','src/pdf-native-atomic-primary-wire.mjs','src/pdf-native-mixed-primary-carrier.mjs','src/pdf-native-mixed-member-fit.mjs','src/native-item-ownership.mjs','src/ordinary-native-draft-owner.mjs','src/native-typed-role-source.mjs','src/native-typed-occurrence-memory.mjs','src/verified-contextual-memory.mjs','src/fresh-generic-association-receipt.mjs','src/reviewed-recovered-native-target.mjs','src/reviewed-recovered-native-target.json','src/native-run-in-celsius-source.mjs','src/reviewed-public-contextual-seed.mjs','src/reviewed-public-contextual-seed.json','src/prior-seed-current-consumable.mjs','src/prior-seed-reviewed-chemical.mjs','src/verified-contextual-backfill.mjs','src/verified-contextual-backfill.json','src/upload-coverage.mjs','src/verified-maintenance-literals.mjs','src/native-trailing-url-omission.mjs','src/pdf-native-mixed-url-contract.mjs','src/public-trailing-url-host-intent.mjs','src/private-contextual-reviewed-batch.mjs','src/translation-quality.mjs','src/domain-source-sense.mjs','src/domain-candidate-admission.mjs','src/vendor-catalog-terms.mjs','src/approved-consumable-brands.mjs','src/etch-equipment-terms.mjs','src/private-reviewed-source-association.mjs','src/read.mjs','src/pdf-style.mjs','src/pdf-legacy-counted-bom.mjs','src/pdf-particle-caption.mjs',
 'src/public-fo13-native-binding.mjs','src/fo13-source-stroke-inventory.mjs','src/public-technical-phrases.mjs','src/public-technical-phrase-pack.json','src/public-tel-composite.mjs','src/public-fo17-compact-descriptor.mjs','src/pdf-native-fo17-partial-omission.mjs','src/pdf-native-fo17-compact-candidate.mjs','src/public-dual-bom-descriptor.mjs','src/public-dual-bom-worker-proof.mjs','src/reconstructed-bom-omission-budget.mjs','src/public-reconstructed-body-reading.mjs','src/native-interleaved-duration-reading.mjs','src/publisher-equipment-ui-relations.mjs','src/public-reconstructed-body-catalog.json','src/reviewed-complete-native-source-groups.json',
 'src/public-technical-image-claim.mjs','src/public-technical-image.mjs','src/public-technical-image-reading-catalog.mjs','src/public-technical-image-bulk.mjs','src/public-image-ocr-observations.mjs','src/reviewed-native-ocr-reading.mjs','src/public-composited-source-claims.mjs','src/public-composited-source-reader.mjs','src/reviewed-image-owner-canonical.mjs','src/reviewed-image-owner-worker-client.mjs',
 'src/pdf-image-bounds.mjs','src/rotated-raster-ocr-frame.mjs','src/rotated-raster-glyph-mask.mjs','src/private-reviewed-raster-association.mjs',
 'src/verified-maintenance-phrases.mjs','src/supply-labels.mjs','src/pdf-local-codecs.mjs',
 'src/approved-domain-relations.mjs','src/protected-operational-relations.mjs','src/approved-material-caption-relations.mjs','src/approved-native-caption-relations.mjs','src/contextual-terms.mjs','src/control-settings.mjs',
 'src/measured-consumable-pack.mjs','src/pdf-contextual-emphasis.mjs','src/printed-abrasive-role.mjs','src/publisher-abrasive-operation-relations.mjs','src/publisher-cleanroom-practice-relations.mjs',
 'src/publisher-coater-cleaning-relations.mjs','src/publisher-cross-page-relations.mjs','src/publisher-extended-cleaning-relations.mjs','src/publisher-figure-caption-relations.mjs','src/publisher-final-wipe-relations.mjs',
 'src/publisher-liquid-warning-relations.mjs','src/publisher-lithography-safety-relations.mjs','src/publisher-pad-cleaning-relations.mjs','src/publisher-pm-summary-relations.mjs','src/publisher-prep-relations.mjs',
 'src/publisher-profilometer-ui-relations.mjs','src/publisher-repeat-relations.mjs','src/publisher-residue-tool-relations.mjs','src/publisher-short-labels-relations.mjs','src/publisher-structural-relations.mjs',
 'src/publisher-vat-maintenance-relations.mjs','src/publisher-wipe-operation-relations.mjs','src/repeated-maintenance-relations.mjs','src/wafer-cassette-transfer-role.mjs',
 ...['row-provenance','row-span-pilot','reopen-bridge','browser-readback','browser-transcript','browser-worker-client','worker-boundary','ordinary-worker-request','worker','normal-witness','worker-canvas','review-budget','raster-stripes','local-provider','layout-plan',
 'final-review','fractional-crop','fractional-region','transitive-scale','source-raster-cache','group-stage','owned-group','resource-witness','chinese-carrier','paint-oracle','ownership-parallel','opaque-paper','scoped-layout','scoped-literals','scoped-omission','scoped-replacement'].map(x=>'src/pdf-native-'+x+'.mjs')];
if(new Set(nativeWorkerFiles).size!==nativeWorkerFiles.length)throw Error('Duplicate native worker dependency fingerprint');
const nativeWorkerVersion=nativeWorkerBuild?createHash('sha256').update(nativeOpaqueReview?'opaque-review':'standard-review').update(JSON.stringify(await Promise.all(nativeWorkerFiles.map(async f=>
 [f,createHash('sha256').update(await readFile(f)).digest('hex')])))).digest('hex'):'';
const nativePdfWorker=nativeWorkerBuild?await build({entryPoints:['src/pdf-native-worker.mjs'],bundle:true,write:false,minify:true,plugins:[nativeWorkerHostGraphicFence()],
 format:'iife',platform:'browser',metafile:true,loader:{'.wasm':'binary'},define:{__NATIVE_PDF_WORKER_VERSION__:JSON.stringify(nativeWorkerVersion),__NATIVE_PDF_OPAQUE_REVIEW__:JSON.stringify(nativeOpaqueReview),
 'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'}):null;
if(nativePdfWorker){const missing=Object.keys(nativePdfWorker.metafile.inputs).filter(f=>f.startsWith('src/')&&!nativeWorkerFiles.includes(f));if(missing.length)throw Error('Native worker dependencies missing from exact fingerprint: '+missing.join(', '));}
const translationWorker=lite?null:await build({entryPoints:['src/engine-worker.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',plugins:mozilla?[mozillaPlugin]:[],loader:{'.wasm':'binary'},define:{'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'});
const guard=s=>s.replace(/<\/script/giu,'<\\/script');
let shell=(await readFile('src/shell.html','utf8')).replace('accept=".pdf,.docx,.pptx,.xlsx,.txt"','accept="'+documentInputAccept+'"');
if(mozilla)shell=shell.replace('<title>','<meta name="paperflow-engine-candidate" content="mozilla-v0.6.0-en-zh-Hant"><title>[Mozilla 候選測試] ');
if(syntheticPublic){const anchor="object-src 'none';";if(shell.split(anchor).length!==2)throw Error('Synthetic parent CSP anchor changed');shell=shell.replace(anchor,anchor+" frame-src 'self';");}
const surprise=await readFile('assets/title-surprise.png');
if(createHash('sha256').update(surprise).digest('hex')!=='53f4dfe9b007a0a442c843a9a85d85f42a1cf7266113b6b28542318464045ba4')throw Error('標題彩蛋圖檔指紋不符');
shell=shell.replace('@@TITLE_SURPRISE@@',()=>surprise.toString('base64'));

if(lite)shell=shell.replace(' https://api.mymemory.translated.net/get','').replace('英翻繁中的引擎和模型已包在本 HTML，首次開啟也能斷網使用。沒有雲端替代，也不需要插件。','CI 合成回歸測試專用，不是使用者產品。測試使用預先注入的受控翻譯引擎。');
const entries=mozilla?Object.fromEntries(Object.keys(mozillaPins.assets).map(name=>[name,'model-cache/mozilla-candidate/'+name])):{
  'runtime.mjs':'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs',
  'runtime.wasm':'node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm',
  'native-source-tokenizer.json':'assets/native-marian-source-v1.json',
  ...Object.fromEntries(['config.json','generation_config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx'].map(x=>[x,'model-cache/'+x])),
};
const lock=lite?{}:mozilla?Object.fromEntries(Object.entries(mozillaPins.assets).map(([n,r])=>[n,r.sha256])):JSON.parse(await readFile('assets.sha256.json','utf8'));
const ocrAssets={
 'frontend.js':'000c27d9cd0def655f77b36c72a389c0ab13793aa31cb4d7aab56d09c0afbc7e',
 'worker.js':'576b7df7e3393e137e51849357c9adb53fe7ac1bb69bfa06cf3d61520f182c6d',
 'core.js':'eef5f8b2f8e20e150680b20adaec4a60babafee3adbe8a94583c81fee46e8680',
 'eng.gz':'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91',
 'NOTICE.txt':'7920cb52664c4cd1496c4fe4976efc60d957fd2e8286d14140a0b67bdb824713',
};
// Identity follows extraction, translation and OCR semantics, not the
// compiled application, CSS, launch/recovery or PDF preview/paint code.
const semanticFiles=[
 'current-uic-institution-source','fresh-reviewed-graphic-source','recovered-institution-wordmark','printed-abrasive-grade','ordinary-local-target-reflow','retrospective-photo-reading','exact-authored-tail-variant','native-outline-prefix','current-zero-raster-vector-reading',
 'native-recovered-line-matching','immutable-adaptive-resource-catalog','adaptive-preview-source-session','adaptive-transparent-renderer-receipts','immutable-original-preservation-catalog','logical-role-source','native-recovered-overlap-optical','pdf-adaptive-disjoint-source-cohort','pending-verified-association','pdf-native-final-lifecycle',
 'ordinary-excerpt-roles','ordinary-visual-completion','current-required-reading-equivalence','ordinary-reviewed-operational-continuation','ordinary-source-literal-retention','ordinary-visual-boundary','ordinary-selected-clean-crop','ordinary-selected-label-group-preview','ordinary-source-scene-geometry','ordinary-retained-reconstructed-source','ordinary-recovered-group-source','ordinary-recovered-group-preview','multi-document-work','adaptive-model-pool','ordered-inference','ordinary-stamped-source-splice','reviewed-adjacent-wordmark','online-draft-memory','retained-reading-alignment','current-source-screen-toolbar','current-exact-retained-operational-correction','reviewed-results-pack','ordinary-archive-body','ordinary-retained-preview-plan','plain-text-layout','native-original-readable','document-formats','local-text-encoding','local-structured-document','local-delimited-layout','local-odf-layout','local-markup-layout','local-rtf-layout',
 'native-reviewed-serif-scope','office-source','office-source-registry','office-style-alignment','native-adaptive-authored-font','native-shared-show-owner-source','native-ordinary-primary-adaptive-source','pdf-adaptive-paragraph-carrier','pdf-adaptive-paragraph-style','pdf-paragraph-reflow','adaptive-isolated-variant-reader','translation-time-association',
 'read','core','maintenance-title-roles','local-body-failure-observation','reviewed-pair-index','reviewed-current-lexical-target','reviewed-pair-app-bridge','reviewed-pair-bundled','reviewed-pair-bulk-source-pins','reviewed-pair-bulk-residual-pins','reviewed-pair-occurrence-source-pins','reviewed-pair-closed-label-source-pins','reviewed-pair-recovery-time-source-pins','reviewed-pair-equipment-noun-source-pins','reviewed-pair-navigation-source-pins','reviewed-pair-final-finite-source-pins','reviewed-pair-contextual-label-source-pins','reviewed-pair-approved-complete-pins','reviewed-pair-reviewed-target-fallback','reviewed-pair-reviewed-target-fallback-pins','reviewed-pair-role-reproof','reviewed-contextual-labels','domain-candidate-admission','domain-source-sense','native-page-text','native-temperature-range-source','glossary','etch-equipment-terms','approved-consumable-brands','translation-quality','translation-memory','automatic-translation-memory','private-reviewed-source-association','private-contextual-reviewed-batch','sop-contextual-session','chamber-context',
 'private-reviewed-raster-association','pdf-image-bounds','rotated-raster-ocr-frame','rotated-raster-glyph-mask',
 'scan-step-height-recovery','contextual-data-retry','wafer-cassette-transfer-role','visual-inspection-wipe-order','wipe-action-roles','verified-equipment-lexical-labels','alignment-mark-location-role','scoped-lexical-resolution','consumable-role-equivalence',
 'cleaning-context','contextual-terms','document-consumables','document-profile',
 'engine-wasm-core','native-marian-source-encoder','engine-lite','raw-figure-model-candidate','image-review','itri-baseline-terms','maintenance-headings','maintenance-patterns',
 'narrative-zh','native-contextual-heading','native-unnumbered-recovery','native-split-row-pdfjs-adapter','native-split-row-witness','ocr-coverage','native-ocr-line-duplicate','ocr-closed-context','source-graphic-inventory','source-semantic-group','native-main-body-projection','reconstructed-printed-role','native-reviewed-closed-fragment-role','native-reviewed-split-body-projection','native-cross-page-main-projection','native-closed-caption-group','whole-source-operational-screen','native-item-ownership','native-typed-role-source','native-typed-occurrence-memory','verified-contextual-memory','reviewed-recovered-native-target','native-run-in-celsius-source','verified-contextual-backfill','reviewed-native-paragraph-pins','native-paragraph-physical-source','native-disjoint-icc-raster-source','native-rect-vector-source','pdf-native-row-span-pilot','pdf-preserved-raster-resource-closure','native-paragraph-physical-runtime','native-reviewed-singleton-effective-style','native-original-resource-preservation','native-reviewed-singleton-wire','native-reviewed-singleton-worker-source','native-reviewed-singleton-carrier','native-generic-page-paint','native-generic-stamped-page-verification','native-generic-target-tile','native-generic-commit-collector','pdf-native-scoped-layout','native-logical-role-physical-candidate','native-straight-alpha-png','native-authored-color-witness','native-reviewed-fixed-bytes','native-reviewed-damaged-host','native-logical-role-page-omission','native-reviewed-damaged-physical-source','native-logical-role-clip-geometry','logical-role-source-pins','verified-corpus-terms','layout-report','pdf-native-scoped-omission','pdf-native-resource-witness','rotated-native-frame','native-split-clip-runtime','native-comparison-caption-source','reviewed-reconstructed-reading','reviewed-reconstructed-reading-pins','reconstructed-history-reading','native-split-clip-source','native-damaged-ligature-source','native-embedded-ti-constituent','recovered-maintenance-reading','native-repeated-glyph-logical-source','logical-contextual-source','live-reader-coverage','upload-coverage','printed-literal-policy','native-filename-footer','bounded-source-sha','native-filename-footer-lite','ocr-engine','pdf-grouping','pdf-interleaved-bom','pdf-interleaved-supply-rows','pdf-legacy-counted-bom','pdf-local-codecs','pdf-particle-caption','pdf-style','procedure-zh','rps-maintenance-body','verified-maintenance-literals','maintenance-method-continuation','abrasive-residue-procedure',
 'process-coverage','native-sentence-fallback','public-sentence-fallback','document-egress-scope','public-catalog','public-catalog-product-types','late-catalogue-kit-draft','public-maintenance-evidence','naer-public-evidence-data','public-chemical-identity','public-excerpt-research','public-technical-reference','public-taiwan-technical-evidence','public-ordinary-source-provenance','verified-public-query','region-repair','reviewed-pdf-reuse','reviewed-memory-revalidation','semiconductor-names',
 'anchor-retry-proof','supply-labels','vendor-catalog-terms','verified-maintenance-phrases','workspace',
 'public-fo13-native-binding','fo13-source-stroke-inventory','public-technical-phrases','required-chamber-terminology','public-historical-draft-reading','public-embedded-image-draft-reading','exact-graphic-fragment-intake','canonical-fragment-jpeg','direct-embedded-image-ocr','image-prefetch','public-tel-composite','public-dual-bom-descriptor','public-fo17-compact-descriptor','native-legacy-primary-multiline','native-legacy-primary-single','public-reconstructed-body-reading','native-interleaved-duration-reading','publisher-equipment-ui-relations','public-technical-image-claim','public-technical-image','public-technical-image-reading-catalog','public-technical-image-bulk','public-image-ocr-observations','reviewed-native-ocr-reading','reviewed-image-owner-canonical','reviewed-image-owner-worker-client',
];
// Approved-domain relations are deliberately split into small source modules.
// Include every static child in the same semantic identity, not just the
// dispatcher; a wording correction in a child must invalidate old history.
// Keep this graph limited to flat, local source modules. An unsupported
// module import form must fail the build instead of silently reusing old data.
const domainRecipeSources=new Map();
// Use the existing app bundler's actual JS parser rather than a textual
// import scanner. The virtual namespace reads precisely these source bytes,
// including unused imports/re-exports, and permits only flat local modules.
// No module is executed; no external dependency or file is emitted.
const domainGraph=await build({entryPoints:['approved-domain-relations'],bundle:true,write:false,
 format:'esm',platform:'neutral',treeShaking:false,logLevel:'silent',plugins:[{
 name:'sealed-domain-recipe',setup(api){
  api.onResolve({filter:new RegExp('.*')},args=>{
   if(args.kind==='entry-point'&&args.path==='approved-domain-relations')return {path:args.path,namespace:'sealed-domain'};
   if(args.kind==='dynamic-import')return {errors:[{text:'核准翻譯詞庫不可使用未封存的動態匯入'}]};
   const child=args.kind==='import-statement'&&args.path.match(/^\.\/([a-z0-9-]+)\.mjs$/u);
   return child?{path:child[1],namespace:'sealed-domain'}:{errors:[{text:'核准翻譯詞庫匯入格式未封存'}]};
  });
  api.onLoad({filter:new RegExp('.*'),namespace:'sealed-domain'},async args=>{
   const body=await readFile('src/'+args.path+'.mjs','utf8');
   domainRecipeSources.set(args.path,body);
   return {contents:body,loader:'js'};
  });
 }
}]});
// esbuild normalizes unresolved computed imports/requires in its emitted JS;
// reject these too, since they do not trigger static onResolve callbacks.
if(domainGraph.outputFiles.length!==1||/\b(?:import|require|__require)\s*\(/u.test(domainGraph.outputFiles[0].text))throw Error('核准翻譯詞庫不可使用未封存的動態匯入');
for(const name of [...domainRecipeSources.keys()].sort())if(!semanticFiles.includes(name))semanticFiles.push(name);
semanticFiles.push('mozilla-operational-equivalence','visual-draft-source-links','visual-draft-source-literals','image-document-layout','local-image-encode','local-tiff-image','epub-document-layout','legacy-office-layout','legacy-xls-native','legacy-ppt-native','legacy-doc-native');
if(mozilla)semanticFiles.push('engine-mozilla-core','mozilla-model-result','mozilla-literal-rebind','mozilla-owner-batch');
if(syntheticPublic)semanticFiles.push('semantic-contextual-review-contract','domain-candidate-admission','private-semantic-reading','public-synthetic-semantic-session','public-synthetic-semantic-config');
const portions=await Promise.all(semanticFiles.map(n=>domainRecipeSources.get(n)??readFile('src/'+n+'.mjs','utf8')));
const publicTechnicalPack=await readFile('src/public-technical-phrase-pack.json','utf8');
const publicReconstructedBodyPack=await readFile('src/public-reconstructed-body-catalog.json','utf8');
const reviewedCompleteNativePack=await readFile('src/reviewed-complete-native-source-groups.json','utf8');
const contextualBackfillPack=await readFile('src/verified-contextual-backfill.json','utf8');
const nativeFilenameFooterPack=await readFile('src/native-filename-footer-catalog.json','utf8');
const reviewedLegacyProductRolePack=await readFile('src/reviewed-legacy-product-role-supersessions.json','utf8');
const historicalDraftCatalogueSHA=createHash('sha256').update(await readFile('src/public-historical-draft-catalog.json')).update(await readFile('src/public-embedded-image-draft-catalog.json')).update(await readFile('src/fo04-orthogonal-original-source-review.json')).update(await readFile('src/public-retained-reading-alignment.json')).update(await readFile('src/public-graphic-fragment-catalog.json')).update(await readFile('src/public-local-native-group-reading.json')).update(await readFile('src/exact-authored-outline-source-pin.json')).update(await readFile('src/exact-authored-clock-source-pin.json')).update(await readFile('src/exact-authored-supplier-source-pins.json')).update(await readFile('src/exact-authored-temperature-range-pins.json')).update(await readFile('src/current-zero-raster-vector-reading.json')).update(await readFile('src/current-camera-source-corrections.json')).update(await readFile('src/current-photo-native-contamination-corrections.json')).update(await readFile('src/current-photo-source-reading-a1.json')).update(await readFile('src/current-photo-source-reading-a1-second.json')).update(await readFile('src/current-photo-source-reading-a1-third.json')).update(await readFile('src/current-photo-source-reading-sole.json')).update(await readFile('src/current-reviewed-archive-link-placements.json')).update(await readFile('src/current-reviewed-archive-source-literals.json')).digest('hex');
const layout=await readFile('src/layout.mjs','utf8');
const nativeStart=layout.indexOf('async function pdf(buffer,'),a=layout.indexOf('  async function scanIllustrations('),b=layout.indexOf('  async function regionCanvas(');
// Office selection/grouping is before the PDF source slice. Seal the exact
// authored extraction paths, not original-layout presentation or export UI.
const officeStart=layout.indexOf('function zip(buf){'),officePreview=layout.indexOf('  const preview=createOfficeOriginalLayoutPreview(',officeStart),presentationStart=layout.indexOf('function presentation(buffer)',officePreview),presentationPreview=layout.indexOf(' const preview=createOfficeOriginalLayoutPreview(',presentationStart);
if(nativeStart<0||a<=nativeStart||b<=a)throw Error('PDF 文字擷取或圖字比對指紋範圍不符');
if(officeStart<0||officePreview<=officeStart||presentationStart<=officePreview||presentationPreview<=presentationStart||nativeStart<=presentationPreview)throw Error('Office 文字擷取指紋範圍不符');
// Source type dispatch and exact edition digest are outside the per-format
// extraction functions but determine the identity of every retained result.
const entryStart=layout.indexOf('export async function openLayout(file,progress,'),entryEnd=layout.indexOf('export async function openSopVerifiedRegion(',entryStart);
if(entryStart<=b||entryEnd<=entryStart)throw Error('文件來源身分指紋範圍不符');
const exactNaerApproved=await readFile('src/naer-approved-maintenance-evidence.json','utf8');
const positiveApprovedIndex=await readFile('src/positive-approved-semantic-reference-index.json','utf8');
const retiredSemanticFrameCustodySHA=createHash('sha256').update(await readFile('scripts/retired-semantic-frame-custody.mjs')).update(await readFile('src/current-qualified-semantic-revision-custody.json')).digest('hex');
const positiveApproved=JSON.parse(positiveApprovedIndex),approvedAssociationBytes=await readFile('src/reviewed-accepted-page-associations.json');
if(positiveApproved.associationFileSHA!==createHash('sha256').update(approvedAssociationBytes).digest('hex'))throw Error('Positive approved semantic source pack mismatch');
const canonicalFragmentDecoderSHA=createHash('sha256').update(await readFile('node_modules/pdfjs-dist/image_decoders/pdf.image_decoders.mjs')).digest('hex');
const recipe=createHash('sha256').update(JSON.stringify(['paperflow-cache-policy-v2',lite,codec.length,...(mozilla?[mozillaPins]:[]),
 lock,ocrAssets,nativeSerif,semanticFiles,canonicalFragmentDecoderSHA,portions,positiveApprovedIndex,retiredSemanticFrameCustodySHA,legacyOfficePins,legacyXlsCfbPins,publicTechnicalPack,publicReconstructedBodyPack,reviewedCompleteNativePack,contextualBackfillPack,nativeFilenameFooterPack,reviewedLegacyProductRolePack,historicalDraftCatalogueSHA,exactNaerApproved,layout.slice(officeStart,officePreview),layout.slice(presentationStart,presentationPreview),layout.slice(nativeStart,b),layout.slice(entryStart,entryEnd),JSON.parse(await readFile('package-lock.json','utf8')).packages['node_modules/pdfjs-dist'].version])).digest('hex');
const auditedLegacyRecipe=mozilla?createHash('sha256').update('mozilla-candidate-no-legacy-migration').digest('hex'):'65de91de3839b62286b6d6a82ed22a72fbd465e458588b619cfc15ed3914d4f5'; // Freezes the specifically audited full v2 migration scope.
shell=shell.replace('@@REPEAT_BUILD@@',recipe).replace('@@REPEAT_LEGACY@@',auditedLegacyRecipe);
const htmlFrameTransport=!lite?createCoreFrameHtmlTransport():null;
if(htmlFrameTransport)plugins[0]=coreDraftCataloguePlugin({recipe,htmlFrameTransport});
const out=await build({entryPoints:['src/app.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',loader:{'.wasm':'binary'},plugins,define:{__MOZILLA_ENGINE__:JSON.stringify(mozilla),__LITE__:JSON.stringify(lite),__NATIVE_PDF_WORKER_VERSION__:JSON.stringify(nativeWorkerVersion),__NATIVE_PDF_OPAQUE_REVIEW__:JSON.stringify(nativeOpaqueReview),__ANCHOR_ENGINE__:JSON.stringify(anchorStamp),'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'});
await mkdir(outDir,{recursive:true});
if(!lite){
 const session=await build({entryPoints:['src/sop-contextual-session.mjs'],bundle:true,write:false,minify:true,format:'esm',platform:'browser',target:'chrome138',legalComments:'inline'});
 if(session.outputFiles.length!==1)throw Error('SOP contextual pack contract has an unexpected output');
 await writeFile(outDir+'/sop-contextual-session-v1.mjs',session.outputFiles[0].contents);
}
const t=await open(outDir+(lite?'/ci-no-model-test-fixture.html':'/維修手冊_離線翻譯.html'),'w');
try{
 const [prefix,suffix]=shell.split('@@ASSETS@@');
 await writeCoreHtmlAppPrefix({prefix,app:guard(out.outputFiles[0].text),transport:htmlFrameTransport,write:text=>t.writeFile(text)});
 const legacyAssets=new Map();
 for(const [name,r] of Object.entries({...legacyOfficePins.files,...legacyXlsCfbPins.files})){const body=await readFile(name);if(body.length!==r.bytes||createHash('sha256').update(body).digest('hex')!==r.sha256)throw Error('Legacy Office vendor pin mismatch: '+name);legacyAssets.set(name,body);}
 const legacyAssetName='assets/vendor/zrimo-legacy-office/index_bg.wasm',legacyPin=legacyOfficePins.files[legacyAssetName];
 await t.writeFile('<script type="application/octet-stream" data-legacy-office-wasm="'+legacyPin.sha256+'" data-legacy-office-bytes="'+legacyPin.bytes+'">'+legacyAssets.get(legacyAssetName).toString('base64')+'</script>\n');
 await t.writeFile('<script type="text/plain" data-license="legacy-office">'+guard(['assets/vendor/zrimo-legacy-office/LICENSE-MIT','assets/vendor/zrimo-legacy-office/LICENSE-APACHE','assets/vendor/zrimo-legacy-office/THIRD_PARTY_NOTICES.md','assets/vendor/cfb-legacy-office/LICENSE'].map(name=>legacyAssets.get(name).toString('utf8')).join('\n'))+'</script>\n');
 if(nativePdfWorker)await t.writeFile('<script type="application/octet-stream" data-native-pdf-worker="'+nativeWorkerVersion+'">'+guard(nativePdfWorker.outputFiles[0].text)+'</script>\n');
 if(translationWorker)await t.writeFile('<script type="application/octet-stream" data-translation-worker>'+guard(translationWorker.outputFiles[0].text)+'</script>\n');
 for(const [name,file] of Object.entries(lite?{}:entries)){
   const body=await readFile(file);
   const dig=createHash('sha256').update(body).digest('hex');
   if(lock[name]!==dig)throw Error('資源指紋不符：'+name);
   const packed=gzipSync(body,{level:9});
   const chunks=splitPackedBytes(packed);
   for(const [i,chunk] of chunks.entries()){
     const meta=chunks.length===1?'':' data-resource-index="'+i+'" data-resource-bytes="'+packed.length+'"';
     await t.writeFile('<script type="application/octet-stream" data-resource="'+name+'"'+meta+'>');
     await t.writeFile(chunk.toString('base64'));
     await t.writeFile('</script>\n');
   }
 }
 if(!lite)for(const {style,r,font} of nativeSerifAssets)await t.writeFile('<script type="application/octet-stream" data-native-serif-font="'+style+'" data-native-serif-version="'+nativeSerif.schema+'" data-native-serif-scope="'+nativeSerif.scopeSHA+'" data-native-serif-alias="'+r.alias+'" data-native-serif-weight="'+r.weight+'" data-native-serif-sha="'+r.sha+'" data-native-serif-bytes="'+r.bytes+'">'+font.toString('base64')+'</script>\n');
 if(!lite)await t.writeFile('<template data-translation-assets-ready></template>\n');
 for(const [name,sha] of Object.entries(lite?{}:ocrAssets)){
   const body=await readFile('model-cache/ocr/'+name);
   if(createHash('sha256').update(body).digest('hex')!==sha)throw Error('OCR 資源指紋不符：'+name);
   if(name==='frontend.js')await t.writeFile('<script>'+guard(body.toString('utf8'))+'</script>\n');
   else await t.writeFile('<script type="application/octet-stream" data-ocr="'+name+'">'+(name==='eng.gz'?body:gzipSync(body,{level:9})).toString('base64')+'</script>\n');
 }
 if(!lite)await t.writeFile('<template data-ocr-assets-ready></template>\n');
 if(mozilla)await t.writeFile('<script type="text/plain" data-license="mozilla-candidate">'+guard(mozillaNotice)+'</script>\n');
 await t.writeFile('<script type="text/plain" data-license="pdf-jbig2">'+guard(decoderNotice)+'</script>\n');
 await t.writeFile('<script type="text/plain" data-license="native-connective-font">'+guard(nativeConnectiveNotice)+'</script>\n');
 await t.writeFile(suffix);
}finally{await t.close();}
