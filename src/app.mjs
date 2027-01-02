import {abortOrdinaryPreview} from './ordinary-preview-cancellation.mjs';
import {completeVerifiedRelationSource} from './verified-relation-source.mjs';
import {projectLocalSopApproval} from './local-sop-approved-projection.mjs';
import {holdStaleFallbackOwner,revokeStaleFallbackOwnerDrafts,staleFallbackOwnerDraft} from './current-fallback-owner-draft.mjs';
import {readCurrentRitApprovedContextualMember} from './current-rit-approved-owner-split.mjs';
import {localNativeActionKey} from './local-native-action-format.mjs';
import {configureLocalNativeActionInventory,captureLocalNativeActionOwner,revalidatePendingLocalNativeActions} from './local-native-action-source.mjs';
import {tagImagePipelineFailure,readImagePipelineFailure} from './ocr-first-failure.mjs';
import {readProtectedNativePreparedArtifact} from './protected-native-prepared-artifact.mjs';
import {nextStrictNativePreviewPreparation} from './strict-native-preview-preparation.mjs';
import {originalNativeReading,originalNativeReadingCurrent} from './native-original-readable.mjs';
import {documentInputAccept,documentOutputExtension} from './document-formats.mjs';
import {preparedNativePreviewPhases,ordinarySourceStage,ordinaryFastHoldStages,ordinaryStyleScopeWitness,ordinaryOwnerTimingWitness,ordinaryOwnerTimingStages,atomicIntentHoldStages,atomicOrdinaryAdmissionPhases,adaptiveFinalGuardStages} from './ordinary-source-stage-diagnostic.mjs';
import {hasExactGraphicFragmentPage,readExactCurrentGraphicSourceDraft,prepareCurrentExactGraphicFragmentIntake} from './exact-graphic-fragment-intake.mjs';
import {publicAppCachePolicy} from './public-app-cache.mjs';
import {unchangedNativeVisualPage} from './unchanged-native-visual-page.mjs';
import {readFreshRotatedRetainedSource,projectFreshRotatedRetainedBody} from './ordinary-rotated-preview-source.mjs';
import {readFreshReviewedGraphicSource,resolvePendingReviewedOriginalUIReading,readFreshReviewedGraphicSourceCoverage,readFreshReviewedUISourceCells,hasFreshReviewedGraphicSourcePage,hasFreshReviewedUISourcePage,hasFreshReviewedAdjacentBulkSourcePage,rebindRetainedReviewedUISource} from './fresh-reviewed-graphic-source.mjs';
import {createOrdinaryExactPublicFigureReadiness,retireCurrentWorkspaceArchiveImagePending} from './ordinary-exact-public-figure-readiness.mjs';
import {readRetrospectiveReviewedPhotoDisposition,correctReviewedCameraLiteralReading,reconcileReviewedNativeContamination} from './retrospective-photo-reading.mjs';
import {readReviewedZeroRasterVectorDisposition,clearReviewedZeroRasterVectorImageReview} from './current-zero-raster-vector-reading.mjs';
import {captureOrdinarySupplementVisualBody,currentOrdinaryCompleteSupplementGroups} from './ordinary-complete-supplement-source.mjs';
import {prepareApprovedWholeNativeCorrectionMembers} from './ordinary-reviewed-retained-group.mjs';
import {resolveRetainedMissingBodyDraft,resolveRetainedKnownBodyReading} from './retained-missing-body-reading.mjs';
import {captureNativeItemOwnershipRowsForDocument,captureNativeOwnedOrdinaryLineMemberships} from './native-item-ownership.mjs';
import {captureOrdinaryArchiveBody,captureOrdinaryVisualReadingBody} from './ordinary-archive-body.mjs';
import {retainedMissingReadingExclusions,retainedDeterministicReadingExclusions,projectRetainedDraftAlignment,projectRetainedDraftAlignmentPage,readRetainedReadingCoverage,readCurrentRetainedOrdinaryGroups,restoreRetainedDraftAlignmentPage,carryCurrentRetainedDraftAlignmentPage} from './retained-reading-alignment.mjs';
import {captureCurrentLocalMultilineReadings} from './pdf-local-multiline-preview.mjs';
import {retainedDraftOverridePlan,captureRetainedDamagedSourceDraftPlan} from './retained-draft-local-overrides.mjs';
import {prepareBundledHistoricalDraftPage} from './public-historical-draft-reading.mjs';
import {createAdaptivePageWorkController,nativePageWorkCost,readBrowserPagePressure} from './bounded-page-work.mjs';
import {eligibleCurrentMountedVisualDraftReading} from './current-mounted-visual-draft-save.mjs';
import {captureCurrentCompleteVisualSave} from './current-complete-visual-save.mjs';
import {ordinaryCommittedPageReady,captureOrdinaryHeldAttemptInput,reopenChangedOrdinaryHeldAttempts,runSharedOrdinaryVisualCompletion,inspectOrdinaryVisualPage,ordinaryVisualPartialEvidence,ordinaryVisualStageEvidence,appendOrdinaryVisualStageEvidence,ordinaryRequiredBodyRepairPlan,applyOrdinaryRequiredBodyRepairs,captureOrdinaryMountedRecoveredVisualBody,currentRequiredReadingEquivalent,createOrdinaryVisualBoundaryCheck} from './ordinary-visual-completion.mjs';
import {resolveOrdinaryArchiveMountRoute,canMountCompletedArchiveBeforeNativeHydration,canMountCurrentCapturedOrdinaryBeforeNativeHydration,readCompletedOrdinaryAutoMount} from './ordinary-archive-mount-route.mjs';
import {createCurrentOrdinaryArchiveReader,commitCurrentOrdinaryArchiveFrame} from './ordinary-current-archive-reader.mjs';
import {eligibleFullSopVisualArchive,currentFullSopVisualArchiveFrame,currentCompleteInstalledArchiveFrames,eligibleCurrentInstalledVisualArchive,prepareAuthenticatedFullSopArchiveReading,canPrepareAuthenticatedFullSopArchivePage,authenticatedPartialSopVisualArchivePlan} from './sop-current-visual-archive-route.mjs';
import {ordinaryVisualTerminalSummary,ordinaryEarlyMaterializationHold,recordOrdinaryBodyFailure,clearOrdinaryBodyFailure,ordinaryBodyFailureReceipt,ordinaryBodyFailureHold,recordOrdinaryFigureFailure,clearOrdinaryFigureFailure,ordinaryFigureFailureReceipt,ordinaryFigureFailureError,ordinaryFigureFailureHold,earlyArchiveSourceHoldReason,restoreEarlyArchiveOnCurrentParser,createCanonicalPublisherCapture,freshQaUnrelatedDrafts,noteOrdinaryVisualPageEvidence} from './ordinary-terminal-page-capture.mjs';
import {planOrdinaryReviewedGroupSource,pendingOrdinaryReconstructedPrimaryPages,ordinaryReconstructedPrimaryPagesCurrent,selectedOrdinaryReconstructedPending,firstOrdinarySelectedSourcePage,ordinarySelectedPrimaryHeld} from './ordinary-reviewed-group-source-plan.mjs';
import {captureOrdinaryDraftNativeOwner,captureOrdinarySingleLineDraftNativeOwner,readOrdinaryDraftNativeOwner,bindOrdinaryAdaptiveCoverOperation} from './ordinary-native-draft-owner.mjs';
import {readNativeRunInCelsiusPhysicalGroup} from './native-run-in-celsius-source.mjs';
import {resolveCompleteChamberWipePair} from './wipe-action-roles.mjs';
import {captureReviewedDamagedPreviewSubset,readReviewedDamagedPreviewSubset,readReviewedDamagedPlacementObservation} from './native-reviewed-damaged-host.mjs';
import {resolvePublisherResidueToolCommittedTarget} from './publisher-residue-tool-relations.mjs';
import {readNativeTypedRole} from './native-typed-role-source.mjs';
import {prepareReviewedRecoveredNativeTargetPage} from './reviewed-recovered-native-target.mjs';
import {prepareNativeTypedOccurrence,readNativeTypedOccurrence,lookupNativeTypedOccurrence} from './native-typed-occurrence-memory.mjs';
import {prepareVerifiedContextualLearning,readVerifiedContextualLearning,lookupVerifiedContextualMemory,prepareVerifiedContextualGroupLearning,lookupVerifiedContextualGroupMemory,reprovePendingVerifiedContextualProposal,reprovePendingVerifiedContextualGroupProposal} from './verified-contextual-memory.mjs';
import {installVerifiedContextualBackfill,readBundledVerifiedContextualBackfillPage,hasOnlyBundledVerifiedContextualMemory} from './verified-contextual-backfill.mjs';
import {captureFreshGenericAssociationReceipts,freshGenericAssociationReceiptsCurrent} from './fresh-generic-association-receipt.mjs';
import {createFreshQaAutomaticProvenance} from './fresh-qa-automatic-provenance.mjs';
import {retainedNativePreviewDiagnostic} from './native-retained-preview.mjs';
import {bindNativeParagraphPhysicalReading,nativeParagraphPhysicalReadingCurrent,readReviewedNativeParagraphAdaptiveOwner} from './native-paragraph-physical-runtime.mjs';
import {stickyHeldConfirmationCurrent,takeHeldConfirmationRecord,takeOwnerContinuationRecord} from './ocr-coverage.mjs';
import {atomicPrimaryHostStage,atomicPrimaryHostRasterEvidence,atomicPrimaryHostPreviewPhases} from './pdf-native-atomic-primary-wire.mjs';
import {requestMeta,recordReviewedPairEligibility,reviewedPairEligibilityObservationEnabled} from './local-model-request-observation.mjs';
import {readAdaptivePlacementObservation,readAdaptiveGroupPlacementObservation} from './pdf-adaptive-paragraph-carrier.mjs';
import {readOrdinaryFastPagePlacementObservation} from './ordinary-rendered-page-preview.mjs';
import {localBodyFailureProbe,recordCommittedLocalBodyFailures} from './local-body-failure-observation.mjs';
import {prepareContextBatchPage,contextBatchDraft,prepareReviewedConflictAssociation,beginReviewedConflictAssociationCommit} from './reviewed-pair-app-bridge.mjs';
import {readReviewedPublicContextualSeedPage,beginReviewedPublicSeedCommit} from './reviewed-public-contextual-seed.mjs';
import {readAcceptedPageAssociation,prepareAcceptedNativeBodyPage,readAcceptedNativeBodyOccurrence,exactCurrentApprovedNativeBodyAuthority} from './reviewed-accepted-page-associations.mjs';
import {prepareApprovedNativeRosterBodyReadings,readApprovedNativeRosterBodyReading} from './current-approved-native-roster-body-reading.mjs';
import {readReviewedOriginalRasterPartitionLabel} from './reviewed-original-raster-partition-source.mjs';
import {beginReviewedPairCommit} from './reviewed-pair-index.mjs';
import {bundledReviewedPairIndex,matchesBundledApprovedCompleteNativeProse} from './reviewed-pair-bundled.mjs';
import {captureOrdinaryVisualQueueGeneration,captureDocumentRenderGeneration,publishLazyPreparedDraftRows,currentDocumentExport,capturePageRenderGeneration,captureReviewedFigureInput,captureDerivedFigure,retainReviewedFigure,bindCommittedRenderFrame,bindCommittedRenderFramePair,committedRenderFrameGeneration,committedRenderFrameCurrent,committedRenderFramePairCurrent,committedRenderFramePairBound,combineMountedPageRenderGenerations,effectiveFigureInput,stagedFigurePreviewCurrent,retainStagedFigurePreview,clearStagedFigurePreviews,requireCurrentRenderGeneration,StaleRenderGenerationError} from './current-render-generation.mjs';
import {publicTrailingUrlDiagnostic,projectEarlyTrailingUrlBody} from './public-trailing-url-host-intent.mjs';
import {fo13NativeEdition,publicFo13Diagnostic} from './public-fo13-native-binding.mjs';
import {hasReviewedNativeOcrPage,readOriginalNativeOcrReading,replaceFreshNativeOcrSection} from './reviewed-native-ocr-reading.mjs';
import {verifiedInstitutionHeaderLiteral,printedNumericInvariant,printedLiteralPolicy,printedSafeLabelRole} from './printed-literal-policy.mjs';
import {figureNumericDraftCurrent,figureNumericRetryEligible} from './figure-numeric-draft-policy.mjs';
import {verifiedPublicFilenameFooterLiteral} from './native-filename-footer.mjs';
import {publicSyntheticEnabled,createPublicSyntheticBinding,publicSyntheticCurrent,publicSyntheticRows,retirePublicSynthetic,openPublicSyntheticParent,openPublicSyntheticChild} from './public-synthetic-semantic-session.mjs';
import {keepSemanticReadingOnly} from './private-semantic-reading.mjs';
import {guardDomainSenseDraft,admitsDomainSentence} from './domain-candidate-admission.mjs';
import {unrelatedDomainSenseIssues} from './domain-source-sense.mjs';
import {bulkImageClaimsAt,graphicSourceUnknownAt,disjointBulkClosedOcrOwner,protectUnverifiedBulkImageLabels,recoverBulkPublicImageReadings,bulkPublicImageReading,revalidateBulkImageSection,verifiedBulkSavedMarkers} from './public-technical-image-bulk.mjs';
import {renderUnscopedRobotAxisHomeDraft} from './operation-bindings.mjs';
import {contextualPackSchema,admitContextualReviewPack,reconfirmStoredContextualRows,hasContextualStoredRows,authorizeContextualFolderRestore} from './private-contextual-reviewed-batch.mjs';
import {readApprovedDomainRelation,refreshApprovedDomainReading,canonicalMiraWipeReading} from './approved-domain-relations.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {resolveReviewedSourcePage,markReviewedContextualNative,clearReviewedContextualNative} from './private-reviewed-source-association.mjs';
import {nativeSourceGraph} from './source-graphic-inventory.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
import {restoreReconstructedReadingPage} from './reconstructed-history-reading.mjs';
import {readSplitClipNativeInput,splitClipHeldPhysicalDraft,translateSplitClipLogicalInput,prepareOrdinaryExactRecoveredRoleReading,readSplitClipLogicalDraft,readSplitClipLogicalOutcome,readSplitClipLogicalIdentity,readSplitClipPrintedManufacturer,prepareAdjacentLogicalReading,readAdjacentLogicalReading,readAdjacentLogicalIntactMember,translateAdjacentLogicalReading,readAdjacentLogicalDraft} from './native-split-clip-runtime.mjs';
import {prepareExactApprovedRecoveredWholeReservations} from './exact-recovered-retained-body-reading.mjs';
import {resolveReviewedLogicalSource} from './logical-contextual-source.mjs';
import {reviewedLogicalRolePin,reviewedLogicalRoleProjection} from './logical-role-source.mjs';
import {resolveReviewedRasterPage,combineReviewedRasterNotes} from './private-reviewed-raster-association.mjs';
import {verifiedRecoveryForPdfUnit} from './native-unnumbered-recovery.mjs';
import {mountUtilityPanel,mountRelationBrowser,profileGlossaryRelationRows} from './relation-browser.mjs';
import {customGlossaryRows,updateGlossaryText} from './manual-glossary-editor.mjs';
import {mountStorageManagement,mountLocalMemoryInventory} from './storage-management.mjs';
import {mountRecyclePanel} from './recycle-panel.mjs';
import {changeLocalMemoryRecycle,correctionSlotDigest,filterCorrectionImport,isRemovableLocalAutomatic,fenceRemovableAutomaticRows} from './local-memory-recycle.mjs';
import {publicCatalogKey,publicManualHistoryKey} from './public-catalog.mjs';
import {publicChemicalKey} from './public-chemical-identity.mjs';
import {publicEvidenceKey,publicAcceptedEvidenceKey,publicCandidateEvidenceKey} from './public-excerpt-research.mjs';
import {proposeNativePaperSafetyLabel} from './native-white-island.mjs';
import {verifiedNativeMaintenanceObjective} from './native-contextual-heading.mjs';
import {acceptsApprovedBrandText, approvedBrandTerm} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText, approvedEtchEquipmentTerm} from './etch-equipment-terms.mjs';
import {sopPageFocus,sopFocusPageSpan,openSopPageFocusReply} from './sop-page-focus.mjs';
import {waitForPackedOCR} from './embedded-ocr-package.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict,scopedLexicalRevision,captureScopedLexicalInputCurrent,captureScopedLexicalResultCurrent} from './scoped-lexical-resolution.mjs';
import {exactVerifiedEquipmentLabel} from './verified-equipment-lexical-labels.mjs';
import {chooseLocalBackupDirectory,flushFolderRecycleChanges,backupTermsDigest,makeLocalBackup,openBackupFolderPreference,selectBackupRestore} from './local-document-backup.mjs';
import {inflateHistory,openDocumentHistory} from './document-history.mjs';
import {createDurableMemory,indexedMemoryIO} from './local-durable-memory.mjs';
import {admitSopContextualSession} from './sop-contextual-session.mjs';
import {acceptedFullSopEnvelope,acceptedFullSopFile,createFullSopOpenGate,fullSopNavigation,fullSopParent,readSopOwnerReviewedFile,readSopContextualFile} from './sop-full-handoff.mjs';
import {createSopWarmRegion,clipSopWarmRegion} from './sop-warm-region.mjs';
import {acceptedSopOpen} from './sop-pdf-bridge.mjs';
import {p15CursorReading} from './verified-p15-cursor.mjs';
import {documentDisallowsEgress} from './document-egress-scope.mjs';
import {readOnlineDraftMemory,serializeOnlineDraftMemory,captureOnlineDraftContext,reusableOnlineDraft,makeOnlineDraft,mergeOnlineDrafts,captureLocalObservedDraftContext,makeLocalObservedDraft,localObservedDraftProposalCurrent,localObservedDraftCandidates,changeLocalObservedDraft} from './online-draft-memory.mjs';
import {createPortableBackup,readPortableBackup,authorizePortableMemory} from './local-portable-backup.mjs';
import {createCoreWorkflowState,retireObsoleteCoreWorkflowPreferences,normalizeAutomaticGlossary,automaticGlossaryForProfile,createAutomaticStorageProtection} from './automatic-workflow.mjs';
import {normalizeApprovedOfficeDraft,staleOfficeAliasDraft,officePublicDraftSense} from './office-draft-recovery.mjs';
import {createOrdinaryEquipmentLookup,ordinaryEquipmentPlan,ordinaryProvider,ordinarySearchLink,supportsOrdinaryBatch} from './ordinary-equipment-lookup.mjs';
import {failedChemicalBindings} from './public-chemical-identity.mjs';
import {publicDiscoveryKey} from './public-research-discovery.mjs';
import {createPublicTechnicalReferenceLookup,readLocalPublicTechnicalReference,publicTechnicalReferenceKey} from './public-technical-reference.mjs';
import {createNativeSentenceFallback} from './native-sentence-fallback.mjs';
import {createPublicSentenceFallback,createExplicitPublicSentenceFallback,isExplicitPublicSentenceFailure,createConsentedExcerptFallback,inspectConsentedExcerpts,createAutomaticExcerptFallback,eligibleAutomaticExcerptSource} from './public-sentence-fallback.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {automaticMemoryKey,captureAutomaticMemberMemory,readAutomaticMemory,serializeAutomaticMemory,learnFinishedTranslations,learnNativeTypedOccurrenceTranslations,learnVerifiedContextualTranslations,lookupCurrentAutomaticTranslation,detectAutomaticMemoryScopeForDocument,automaticRenderingScope,captureAutomaticSourceGraph,automaticReuseSourceEligible,newAutomaticProposals,newAutomaticBatchProposals,offerAutomaticProposal,automaticMemoryStatus} from './automatic-translation-memory.mjs';
import {cassetteFeedProcedureContext,readCassetteFeedLimit} from './procedure-zh.mjs';
import {verifiedPageDraft,refreshCatalogAtDraftBoundary,runCurrentRevokedNativeDraft} from './page-draft-revision.mjs';
import {knownFailedAnchorRetry} from './anchor-retry-proof.mjs';
import {mixedVisualDraftPages,mixedVisualDraftReport,mixedNativeOutputIncompletePages,mixedFrameRetainsNativeReadings,currentOrdinarySaveRoute} from './mixed-visual-draft-route.mjs';
import {promotePendingFullNativeUiTask,deferAutomaticProtectedNativePreview,waitCurrentPreviewResource,clearPdfDirectPreview,getPdfDirectPreview,currentSettledFullPreviewInputs,currentSettledMountedFallback,noteSettledMountedPdfPreview,getPdfPreviewOutput,verifyBackgroundPdfPage,noteNativeNormalPreviewFrame,nativeNormalPreviewUpgradeNeeded,admitNativeNormalPreviewFrame,claimNativeBodyOnlyFigureUpgrade,claimProvisionalFigureUpgrade,noteMountedBodyFigureUpgrade,captureCurrentBodyOnlyPreview,retainNativeBodyOnlyFrameOnRefusal,noteMountedNativeGraphicFrame,retainNativeGraphicFrameOnRefusal,promotePdfPreview,pdfPreviewSaveReserved,reservePdfPreviewForSave,readCompletedNativePreviewFile,noteMountedPreparedNativePreviewFile,currentMountedPreparedNativePreviewFile,captureLazyVisualDraftHandoff,claimLazyVisualDraftHandoff,captureMountedGraphicVisualDraftForSave,capturePdfVisualDraftFrameForSave,captureBundledVisualDraftFrameForSave,captureOrdinaryMixedNativeReuse,isCapturedVisualDraftFrame,narrowCapturedVisualDraftFrameCurrent,collectVisualDraftFramesInOrder,beginBackgroundPdfVisualBatch,backgroundPdfVisualBatchCurrent,finishBackgroundPdfVisualBatch,cancelBackgroundPdfVisualPages,captureBackgroundPdfVisualPage,readBackgroundPdfVisualPage,deferPdfPreviewSelection,currentPdfPreviewRecognitionPage,subscribePdfPreviewRecognitionPriority,notePdfPreviewRecognitionDeferred,capturePdfPageRenderGeneration,hasCommittedPdfPreviewPage,staleOriginalPdfPreview,originalPdfPreviewDisposition,currentSettledMountedOrdinaryVisualIntent,captureSettledMountedOrdinaryVisualSnapshot,captureSettledMountedOrdinaryVisualFrameForSave} from './pdf-preview-scope.mjs';
import {reviewedCorpusTerms,verifiedCorpusTermCount,reviewedCorpusRelationRows} from './verified-corpus-terms.mjs';
import {initPublicCatalog} from './public-catalog-ui.mjs';
import {lateVerifiedTermPlan,retryLateVerifiedTerms} from './late-verified-term-plan.mjs';
import {lateVerifiedKitDraftPlan,kitCatalogueCurrentForHistory} from './late-catalogue-kit-draft.mjs';
import {revalidateReviewedPdfPage,captureReviewedMemorySource,reviewedMemoryOverridePresent,reviewedMemoryShouldRefresh} from './reviewed-memory-revalidation.mjs';
import {readPublicReconstructedPrimaryGroups,readReviewedCompleteNativeGroup,readReviewedCompleteNativeSingleton,readReviewedCrossPageCurrent,publicReviewedCrossPageSourcePages,publicReviewedNativeGroupPages,publicReconstructedBodyPages,hasCurrentClosedNativeWholeRecipe} from './public-reconstructed-body-reading.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,sameCurrentPublicTechnicalApprovedOwner,dispatchCurrentPublicTechnicalNativeAction,bindPublicSplitClipPrimaryReadings,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading} from './public-technical-phrases.mjs';
import {hasPublicTechnicalImagePage,exactPublicTechnicalImageClaim,recoverPublicTechnicalImageLabel,publicTechnicalImageTarget,revalidatePublicTechnicalImageSection,reconcilePublicTechnicalImageAfterFresh,holdPublicTechnicalImageSection} from './public-technical-image.mjs';
import {applyReviewedResult,applyPartialReviewedResult,readBundledDraftResult,readEarlyBundledDraft,readInstalledFragmentSourceSection,preloadCanonicalInstalledDraftFrames,retainedInstalledImageReading,retainedInstalledBodySource,readBundledFigureReadingDisposition,readVerifiedInstalledVisualArchive,hasCurrentVerifiedAdjacentArchiveImageReadings,readCurrentSourceDerivedArchiveRestorePage,readCurrentArchiveCoveredReadings,readCurrentSourceDerivedArchiveUnchangedRows,readCurrentSourceDerivedArchiveWorkspace,readCompleteCurrentArchiveWorkspaceEarly,readCurrentPartialSourceDerivedArchiveWorkspace,sameCurrentInstalledArchivePageOrigin} from './reviewed-results-pack.mjs';
import {reviewedGraphicScope} from './source-graphic-inventory.mjs';
import {reviewedFigurePlan,reviewedWordmarkPageMaySkipScan,exactReviewedRawPhotoProof,dedupeReviewedWordmarkPaint} from './reviewed-figure-scope.mjs';
import {prepareReviewedPreviewAtlas,readSiteAtlas,validateAtlasImages,paintAtlasImages} from './reviewed-preview-atlas.mjs';
import {reviewedPdfPageProof} from './reviewed-pdf-page-proof.mjs';
import {semiconductorNames} from './semiconductor-names.mjs';
import {chamberContexts,detectDocumentChamber,resolveChamberComponentDraft,resolveChamberMethodDraft,resolveChamberEvaluationDraft} from './chamber-context.mjs';
import {defaultTerms} from './glossary.mjs';
import {openOCR} from './ocr-engine.mjs';
import {prefetchImagePages,chooseBatchImagePrefetchOwner,scanImageGroups,createImageWorkController,imagePageWorkCost,sourceImageWorkload,sourceImageRecognitionWorkload,createImageRecognitionCounter,createDocumentOCRSession,createImagePipelineTiming,createOrderedImageCommitBuffer,createReadyDocumentImageWork} from './image-prefetch.mjs';
import {readBundledEmbeddedImageDraftPage,bindBundledEmbeddedImagePreview,projectCanonicalBundledImageSource} from './public-embedded-image-draft-reading.mjs';
import {readCurrentInlineControlBodyReadings,bindCurrentInlineControlBodyReadings} from './inline-control-native-reading.mjs';
import {noConfirmedImageText,clearNativeDecorationOnlyImageReview,keepImageReading,hasPendingImageReading,imageReviewReport,imageReviewNotice,imagePlacementDecision} from './image-review.mjs';
import {readVectorGraphicOwner,readVectorGraphicSourceReason} from './graphic-vector-ocr-owner.mjs';
import {prepareGraphicDraftPreviewWithReason,bindGraphicDraftPreview,verifiedGraphicProcedureDraftCurrent,graphicDraftBindingObservation,graphicDraftPhysicalObservation} from './graphic-draft-preview.mjs';
import {prepareOwnedOcrContextReadings} from './ocr-closed-context.mjs';
import {openEngine,createAuxiliaryEngine} from './engine.mjs';
import {hasCurrentApprovedNativeWholeRecipe} from './approved-native-group-source.mjs';
import {usesPrivatePortableModel,selectPrivatePortableModel,privatePortableSelected,privatePortableModelBytes} from './portable-private-model.mjs';
import {runDocumentWork,createSharedModelDispatch,documentWorkWidth} from './multi-document-work.mjs';
import {ordinaryArchivePreparationSlots,isAutomaticRetainedArchivePreview} from './partial-archive-preparation-budget.mjs';
import {createRawFigureJob,closeRawFigureJob,beginRawFigureCandidate,finishRawFigureCandidate} from './raw-figure-model-candidate.mjs';
import {openPackagedEngine,waitForVisualReusePackage} from './embedded-model-package.mjs';
import {runOrderedInference} from './ordered-inference.mjs';
import {createAdaptiveModelPool,modelPoolCapacity,embeddedModelBytes} from './adaptive-model-pool.mjs';
import {createMozillaPageBatch,runOrderedMozillaOwners,chooseMozillaOwnerWindow,createAdaptiveMozillaOwnerController,mozillaOwnerWorkCost} from './mozilla-owner-batch.mjs';
import {readNativeOcrLineDuplicate,reviewedNativeOcrDuplicateBody,hasNativeLayeredTitleSource,reviewedNativeLayeredTitleLiteral,currentNativeLayeredTitleLiteral} from './native-ocr-line-duplicate.mjs';
import {readNativeOldProcedureCell} from './native-old-procedure-cell.mjs';
import {resolveSimpleOperationalDraft,glossarySeed,parseGlossary,splitLong,renderText,screenPublicReferenceReading,renderClosedNativeLabelGroup,revalidateClosedNativeStepBody,localGenerationHeldDraft,isMarianBudgetHold,isMozillaEmptyTarget,isMozillaVectorItemHeld,nativeParagraphMemberEstablished,makeExport,escapeHTML,draftSuffix,untranslatedParagraphs,preserveInstruction,verifySavedProcedure,verifyAutomaticRelation,safeLabels,resolveVerifiedWipeDraft,resolveVerifiedAbrasiveBathDraft} from './core.mjs';
import {maintenanceContext} from './translation-quality.mjs';
import {createLiveReaderLedger,liveCoverageLabel} from './live-reader-coverage.mjs';
import {observeCurrentNativePage,observeCurrentNativePageYielding,redundantMountedAtomicAudit,noteCurrentPreviewAttempt,claimChangedPreviewRepair,hasCurrentPlacementWork,claimBackgroundPlacementAttempt,createMountedCompletionAuditQueue} from './current-page-completion.mjs';
import {createResidualAssociationAudit} from './residual-association-queue.mjs';
import {prepareNativeMainBodyProjection,nativeMainBodyProjectionRevoked,readNativeMainBodyProjection,readNativeMainSplitReadingEvidence,readNativeMainApprovedWholeReadingEvidence,readNativeMainApprovedWholeComparisons,prepareReconstructedBodyOwnerDrafts,prepareReconstructedFullRawDrafts,readPendingExactApprovedWholeComparison,commitReconstructedFullRawDrafts,readReconstructedFullRawDraftSection,readPendingReconstructedCanonical,readCommittedExactSupplementalGroups} from './native-main-body-projection.mjs';
import {prepareNativeReviewedSplitBodyProjection,prepareNativeReviewedSplitAssociationProjection,nativeReviewedSplitBodyProjectionRevoked} from './native-reviewed-split-body-projection.mjs';
import {prepareCrossPageMainProjection,readCrossPageMainProjection,nativeCrossMainPairRevoked} from './native-cross-page-main-projection.mjs';
import {prepareClosedPublisherCaptionGroup,closedPublisherCaptionMember,hasClosedPublisherCaptionSource,prepareReviewedClosedFragmentGroup} from './native-closed-caption-group.mjs';
import {readNativeAuthoredProseUnit,bindNativeAuthoredChunkCurrent} from './native-page-text.mjs';
import {actualMarianCapacityHold,recoverActualModelCapacity} from './actual-model-capacity-source.mjs';
import {modelInputForOwnedSource,completeAuthoredSourceSentences,recoverDistinctEmptyCompleteSource,composeSemanticChunkDraft,repairSemanticChunkDraft,nativeSemanticGroupCurrent,nativeSemanticGroupsForPage,reviewedPinnedParagraphCandidatesForPage,reviewedNativeSingletonGroupsForPage,reviewedShortStepTarget,prepareReviewedCompleteNativeAssociations,reviewedNativeCompleteGroupsForPage,preferReviewedNativeCompleteOverlap,reviewedNativeCompleteGroupTarget,completeParagraphParts,completeParagraphSentences,compatibleReviewedParagraphTerms,translateNativeContinuedParagraph,continuedParagraphReadingCurrent,commitContinuedParagraphReading,currentApprovedCommittedParagraphReading} from './source-semantic-group.mjs';
import {sealImmediateTranslationAssociationOwner,readImmediateTranslationAssociationOwner,sealTranslationAssociationPage,readTranslationAssociationEvidence,readTranslationAssociationPageEvidence,translationAssociationProposalsCurrent,currentContextualLearningRows,currentNativeWholeContextualLearningRows} from './translation-time-association.mjs';
import {isOfficeSourceDocument,officeSourceContext,readOfficeSourceUnit,prepareOfficeStyledTarget} from './office-source.mjs';
import {tryTargetRepair,sourceBoundDraftMemo,readSourceBoundDraft,rememberSourceBoundDraft,revalidateOrdinaryStoredDraft,ordinaryStoredQualityNeedsCheck,uploadCoverage,pageCoverage,pageCoverageYielding,imageCoverage,recordImageCoverage,captureImageCoverageContext,captureDocumentSourceContext,pageSourceContextCurrent,ownPageSourceContextCurrent,captureOcrSourceContext,ocrSourceContextCurrent,sealImmediateGraphicReading,readImmediateGraphicReading,captureOutputCoverageContext,outputCoverageCurrent,screenReading} from './upload-coverage.mjs';
import {opticalPanelLabel} from './contextual-terms.mjs';
import {openLayout,openSopVerifiedRegion,pipePDF,readOrdinaryPublicLayoutOrigin,prepareDeferredPdfUpload} from './layout.mjs';
import {pdfjs} from './read.mjs';
import {bindNativeWorkerPreparation,createNativeWorkerSelectionTracker,embeddedNativePdfWorker,scheduleNativeWorkerBodyWarm} from './pdf-native-browser-worker-client.mjs';
import {nativePreviewWorkerStartFailed,reviewedSingletonWorkerDiagnosticStage} from './pdf-native-worker-boundary.mjs';
import {reviewedSingletonCompositionDiagnostic} from './native-reviewed-singleton-carrier.mjs';
import {readWorkerNativeReplacement} from './pdf-native-final-review.mjs';
import {createRegionReceiver} from './sop-region-receiver-20261217.mjs';
import {translationIssues as regionIssues} from './translation-quality.mjs';
import {initFinishedPair} from './pdf-pair.mjs';
import {vendorWordmarkCaption,readSupplyLabel,resolveDiamondScrubTipSupply,resolveNativeUltraSolvBom} from './supply-labels.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {deriveConsumableTerms,bundledConsumableGuide,catalogConflict} from './document-consumables.mjs';
import {cleaningPhraseGuide} from './cleaning-context.mjs';
import {boxFromPoints,repairNotes,repairCard,rememberRepair} from './region-repair.mjs';
import {memoryKey,rememberCorrection,hasScopedCorrections,findScopedCorrection,isReviewedCorrection,detectCorrectionScope,fileCorrectionScope,isLegacyCorrection,readCorrections,serializeCorrections,mergeCorrections,correctionsMarkdown} from './translation-memory.mjs';
import {makeWorkspace,readWorkspace,readReceipt,workspaceName,workspaceReceiptFailure} from './workspace.mjs';
import {repeatKey,repeatKeyCandidates,repeatPageProofs,repeatAutomaticScope,findRepeatPages,revalidateChangedRepeatBody,hasRepeatAliases,readRepeatCache,readRepeatStorage,clearRepeatStorage,removeRepeatStorage,commitRepeatStorage,isRepeatStorageCurrent,isRepeatReuseCurrent,repeatStoragePayloadKey,packRepeat,inflateRepeat} from './repeat-cache.mjs';
import {learningKey,readLearningQueue,serializeLearningQueue} from './learning-queue.mjs';
import {pendingVerifiedAssociationCount,retainPendingVerifiedAssociation,clearResolvedPendingVerifiedAssociation,clearPendingVerifiedAssociations} from './pending-verified-association.mjs';
import {verifiedContextualAssociationResolved} from './automatic-translation-memory.mjs';
import {choosePublicResearchExcerpts} from './public-excerpt-research.mjs';
import {verifiedPublicSource,verifiedCanonicalPublicSourceOrigin} from './verified-public-query.mjs';
import {retainedPreviewPagePlan,retainedPreviewIncludes,retainedPreviewFirst,retainedPreviewCount,initialPdfPreviewPage} from './ordinary-retained-preview-plan.mjs';
import {WorkerMessageHandler} from 'pdfjs-dist/legacy/build/pdf.worker.mjs';

import {createSameHostNativeReproof} from './pdf-native-host-reproof.mjs';
import {hostNativePhaseObserver} from './pdf-native-host-observation.mjs';

import {resolveSourceConflictDraft,admitSourceConflictCandidate} from './source-conflict-reading.mjs';
import {readPublicImageOcrObservations} from './public-image-ocr-observations.mjs';
import {createMemoryReviewCardCustody} from './memory-review-card-identity.mjs';
const memoryReviewCardCustody=createMemoryReviewCardCustody();
function sourceConflictFor(source,catalog,terms){return catalogConflict(source,catalog)??scopedLexicalConflict(source,terms?.[lexicalResolutionKey]);}
function conflictLookupKeys(catalog,terms){return new Set([...(catalog?.conflicts??[]),...(terms?.[lexicalResolutionKey]?.conflicts??[])]);}
async function readPrintedConflict(source,catalog,terms,translate,context){
 try{return await resolveSourceConflictDraft(source,terms,conflictLookupKeys(catalog,terms),translate,context);}catch(error){const held=localGenerationHeldDraft(source,error);if(!held)throw error;return {...held,sourceConflict:true};}
}

async function refreshConflictImageSection(section,localLines,catalog,terms,translate){
 const changed=new Set(),result=[],unresolved=new Set(),observations=readPublicImageOcrObservations(section);
 if(observations===null)throw Error('未確認圖字辨識觀察不符。');
 for(const [i,value] of section.result.entries()){
  const source=section.lines[i];
  if(observations.includes(i)){result.push(source);continue;}
  if(typeof source==='string'&&sourceConflictFor(source,catalog,terms)){
   const draft=await readPrintedConflict(source,catalog,terms,translate,{nativePageLines:localLines,maintenanceContext:maintenanceContext(localLines??[])});
   result.push(draft.text);if(draft.text!==value||draft.untranslated)changed.add(i);if(draft.untranslated)unresolved.add(i);
  }else {
   const refreshed=guardDomainSenseDraft(source,{text:refreshApprovedDomainReading(source,value,localLines)});
   result.push(refreshed.text);if(refreshed.text!==value||refreshed.issue)changed.add(i);if(refreshed.untranslated)unresolved.add(i);
  }
 }
 if(!changed.size)return {...section,result};
 // A different reading must earn placement again; a stale label proof
 // cannot be inherited just because the source filename is unchanged.
 const labelBoxes=section.labelBoxes?.filter(x=>!changed.has(x.i));
 return {...section,result,review:true,...(unresolved.size?{unresolved:section.lines.map((_,i)=>unresolved.has(i)||section.unresolved?.[i]===true)}:{}),...(labelBoxes?{labelBoxes}:{}),imageReview:{...section.imageReview,
  untranslated:Math.max(section.imageReview?.untranslated??0,unresolved.size),unplaced:(section.imageReview?.unplaced??0)+changed.size-unresolved.size}};
}

function documentMaintenanceFor(doc){
  return Boolean(doc.renderComparison)&&maintenanceContext(doc.sections.slice(0,2).flatMap(section=>section.units.map(unit=>unit.text)));
}
// Public phrase readings have their own exact page/geometry proof and
// respect any user correction or lexical conflict for the entire group.
// They do not become approved owner or automatic-memory records.
function publicTechnicalPageFor(job,section,terms,correctionSet=corrections){
 if(!job?.doc?.renderComparison)return null;
 const document=job.doc,scope=memoryScopeFor(job),exactScope=fileCorrectionScope(scopeFor(job),document.fileDigest),stamp=activeGlossary(job),catalog=job.docConsumables;
 return preparePublicTechnicalPhrasePage(document,section,{terms,overridden:u=>job.doc!==document||corrections!==correctionSet||activeGlossary(job)!==stamp||job.docConsumables!==catalog||memoryScopeFor(job)!==scope||fileCorrectionScope(scopeFor(job),document.fileDigest)!==exactScope||
  Boolean(sourceConflictFor(u.text,catalog,terms))||
  findScopedCorrection(correctionSet,scope,u.text)!==null||findScopedCorrection(correctionSet,exactScope,u.text)!==null,
  legacyBlocked:u=>scopeFor(job)!==job.profile||memoryPending||reviewedMemoryOverridePresent(correctionSet,scope,exactScope,u.text)||reviewedMemoryOverridePresent(activePrivateEntriesFor(job),scope,exactScope,u.text),
  legacyEstablished:(u,equivalentPrimaryTarget)=>nativeParagraphMemberEstablished(u.text,terms,{...maintenanceRenderingContext(document,section.p-1,chamberScopeFor(job),documentMaintenanceFor(document),job.cassetteFeedContext,job.automaticScope),sourceOrdinal:section.units.indexOf(u),equivalentPrimaryTarget})});
}
function currentFilenameFooter(job,unit,context,index,terms,correctionSet=corrections){
 try{
  const data=(o,k)=>o&&Object.getOwnPropertyDescriptor(o,k)?.value,doc=data(job,'doc'),page=data(context,'sourcePage'),section=data(data(doc,'sections'),String(page-1)),
   view=data(section,'view'),units=data(section,'units'),source=data(unit,'text');
  if(!doc||!data(doc,'renderComparison')||doc!==data(context,'nativeDocumentRef')||section!==data(context,'nativeSectionRef')||data(doc,'fileDigest')!==data(context,'documentDigest')||data(section,'p')!==page||view!==data(context,'nativePageView')||data(view,'rotation')!==data(context,'nativePageRotation')||corrections!==correctionSet||data(units,String(index))!==unit||units!==data(context,'nativePageUnits')||typeof source!=='string')return false;
  // The explicit ordinal is supplied by the caller; do not spread an
  // arbitrary context object or invoke an accessor while verifying it.
  const proofContext={documentDigest:data(context,'documentDigest'),sourcePage:page,sourceOrdinal:index,nativePageLines:data(context,'nativePageLines'),nativePageUnits:units,nativePageRotation:data(view,'rotation'),nativePageView:view,nativeSectionRef:section,nativeDocumentRef:doc};
  return verifiedPublicFilenameFooterLiteral(source,proofContext)&&!reviewedMemoryOverridePresent(correctionSet,memoryScopeFor(job),fileCorrectionScope(scopeFor(job),doc.fileDigest),source)&&!sourceConflictFor(source,job.docConsumables,terms)&&
   findScopedCorrection(correctionSet,memoryScopeFor(job),source)===null&&findScopedCorrection(correctionSet,fileCorrectionScope(scopeFor(job),doc.fileDigest),source)===null;
 }catch{return false;}
}
function captureFilenameFooterCurrent(job,unit,context,index,terms,correctionSet=corrections){
 const glossary=activeGlossary(job),catalog=job.docConsumables,termRows=JSON.stringify([...terms]);
 return ()=>activeGlossary(job)===glossary&&job.docConsumables===catalog&&JSON.stringify([...terms])===termRows&&currentFilenameFooter(job,unit,context,index,terms,correctionSet);
}
function maintenanceRenderingContext(doc,index,chamberScope,documentMaintenanceContext=documentMaintenanceFor(doc),cassetteFeedContext=null,documentScope=null){
  const lines=doc.sections[index]?.units.map(unit=>unit.text)??[];
  const adjacent=offset=>{const part=doc.sections[index+offset];return part?{page:part.p,lines:part.units.map(unit=>unit.text)}:null;};
  const nativeAdjacentPageLines=doc.renderComparison?{prev:adjacent(-1),next:adjacent(1)}:null;
  return {nativeAdjacentPageLines,maintenanceContext:maintenanceContext(lines),documentMaintenanceContext,chamberScope,cassetteFeedContext,documentScope:automaticRenderingScope(documentScope),automaticMemoryScope:documentScope,documentDigest:doc.fileDigest,sourcePage:doc.sections[index]?.p,nativePageLines:doc.renderComparison?lines:null,nativeDocumentRef:doc.renderComparison?doc:null,nativeSectionRef:doc.renderComparison?doc.sections[index]:null,nativePageUnits:doc.renderComparison?doc.sections[index]?.units:null,nativePageRotation:doc.renderComparison?doc.sections[index]?.view?.rotation:null,nativePageView:doc.renderComparison?doc.sections[index]?.view:null,nativeDocumentLines:doc.renderComparison?doc.sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)):null};
}

globalThis.pdfjsWorker={WorkerMessageHandler};
// Source-compiled fixture/embedded consumers may omit this optional Worker.
const nativePdfWorkerVersion=typeof __NATIVE_PDF_WORKER_VERSION__==='string'?__NATIVE_PDF_WORKER_VERSION__:'';
const nativePdfWorker=nativePdfWorkerVersion?embeddedNativePdfWorker(nativePdfWorkerVersion,{
 opaqueMobileReview:typeof __NATIVE_PDF_OPAQUE_REVIEW__==='boolean'&&__NATIVE_PDF_OPAQUE_REVIEW__,
}):null;
const openNativeHostPdf=(data,extra={})=>pdfjs.getDocument({...pipePDF(),...extra,data});
function authenticatedPageFocusHost(){
 if(__LITE__||document.documentElement.dataset.sopNativeHostPreview!=='verified-v1')return null;
 const note=hostNativePhaseObserver(phase=>performance.mark('sop-native-host:'+phase));
 const review=createSameHostNativeReproof({open:openNativeHostPdf,onPhase:note,
  createCanvas:(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},OPS:pdfjs.OPS});
 return review?{open:openNativeHostPdf,review,note}:null;
}
async function nativePdfWorkerReplacement(input){
 const receipt=await nativePdfWorker({...input,fractionalPreview:fullSopOffline&&input.directPreview===true});
 if(!receipt||input.signal?.aborted)return null;
 if(receipt===nativePreviewWorkerStartFailed||input.scopedPage)return receipt;
 return readWorkerNativeReplacement({...input,receipt,version:nativePdfWorkerVersion,open:openNativeHostPdf});
}

if(nativePdfWorker?.prepare)nativePdfWorkerReplacement.prepare=nativePdfWorker.prepare;
if(nativePdfWorker?.rebindCompleteGroupSource)nativePdfWorkerReplacement.rebindCompleteGroupSource=nativePdfWorker.rebindCompleteGroupSource;

let workflowState=null;
const automaticScopeState=Object.freeze({value:'auto'});
const $=id=>id==='profile'?automaticScopeState:workflowState&&Object.hasOwn(workflowState,id)?workflowState[id]:document.getElementById(id);
initFinishedPair();
$('compare-existing').onclick=()=>{
 const pair=$('finished-pair');pair.hidden=!pair.hidden;pair.open=!pair.hidden;
 if(pair.hidden)pair.setAttribute('aria-hidden','true');else pair.removeAttribute('aria-hidden');
};
const fullSopReceiver=document.documentElement.dataset.sopFullBridge==='v1';
const inlineContextualReceiver=document.documentElement.dataset.sopPdfBridge==='v1'&&window.parent!==window&&fullSopParent(window.parent,location.origin)&&new URLSearchParams(location.search).get('sopOwnerContextual')==='1';
const syntheticPublicParent=publicSyntheticEnabled()&&window.parent===window&&location.pathname==='/sop-browser/';
const syntheticPublicChild=publicSyntheticEnabled()&&fullSopReceiver&&window.parent!==window&&fullSopParent(window.parent,location.origin)&&location.pathname==='/offline-manual-translator/sop-full.html'&&new URLSearchParams(location.search).get('syntheticSemantic')==='1';
const syntheticPublic=syntheticPublicParent||syntheticPublicChild;
const fullSopOffline=fullSopReceiver||inlineContextualReceiver||syntheticPublic;
workflowState=createCoreWorkflowState({offlineOnly:fullSopOffline});
retireObsoleteCoreWorkflowPreferences({offlineOnly:fullSopOffline});
// Read-only diagnostic status; no event handler or mutable preference uses it.
$('workflow-state').dataset.scope='auto';
$('workflow-state').dataset.defaults=JSON.stringify(Object.fromEntries(Object.entries(workflowState).map(([id,state])=>[id,state.checked])));
const contextualSopReceiver=syntheticPublic||inlineContextualReceiver||fullSopReceiver&&window.parent!==window&&fullSopParent(window.parent,location.origin)&&new URLSearchParams(location.search).get('sopOwnerContextual')==='1';
if(usesPrivatePortableModel()&&!fullSopOffline){
 const box=$('private-model-intake'),input=$('private-model-file'),message=$('private-model-status');
 box.hidden=false;message.textContent='私有模型只在本機選取。首次需要翻譯時讀取，不會上傳。';
 input.onchange=async()=>{const file=input.files?.[0];if(!file||session||engineBoot||running||loading||activeBatch)return;input.disabled=true;
  try{await selectPrivatePortableModel(file);message.textContent='已選取同版私有模型套件。翻譯時將逐項核對原始資源。';}
  catch(e){message.textContent=String(e.message||'私有模型套件無法開啟。');input.value='';}
  finally{setButtons();}
 };
}
const publicCatalog=initPublicCatalog($,{onLearned:queueVerifiedTermRetry,allowNetwork:!fullSopOffline,allowStorage:!contextualSopReceiver,fixedAutomatic:true});
const lateEvidenceJobs=new Map();
const startPublicFor=(job,failed=[])=>{
 if(fullSopOffline||!job?.doc||!failed.length||documentDisallowsEgress(job))return;
 // A provider lookup is fallback work, not upload preflight. Only a currently
 // unresolved owner may contribute an equipment identifier to this lane.
 const plan=ordinaryEquipmentPlan({...job,doc:{...job.doc,sections:[{units:failed.map(d=>d.u)}]}}),known=termsFor(job);
 const skus=plan.filter(x=>x.kind==='catalog-part'&&!known.has(x.query.toLowerCase())).map(x=>x.query),
 models=plan.filter(x=>x.kind==='catalog-model'&&!known.has(x.query.toLowerCase())).map(x=>x.query);
 const casBindings=failedChemicalBindings(job.doc.sections,failed.map(d=>d.u));
 if(skus.length||models.length||casBindings.length)publicCatalog.startFor(job.doc.sections,{documentDigest:job.doc.fileDigest,skus,models,casBindings,onlyTyped:true});
};
function fillBundledReference(){
 const fab=parseGlossary(defaultTerms('fab')).size, litho=parseGlossary(defaultTerms('litho')).size;
 $('reference-count').textContent='目前內嵌：薄膜／電鍍等 '+fab+' 詞、黃光／量測等 '+litho+' 詞，另有 '+bundledConsumableGuide.length+' 筆完整料號與 '+cleaningPhraseGuide.length+' 組清潔句型，另有 '+verifiedCorpusTermCount+' 筆依機型套用的已校對名詞與料號。';
 const list=(id,items)=>$(id).replaceChildren(...items.map(([title,description])=>{
   const li=document.createElement('li');li.textContent=title+'：'+description;return li;
 }));
 $('reference-names').replaceChildren(...semiconductorNames.map(row=>{
   const li=document.createElement('li'), link=document.createElement('a');
   li.append(row.english+'：'+row.chinese+'。');
   link.href=row.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=row.evidence;
   li.append(link);return li;
 }));
 $('reference-chambers').replaceChildren(...chamberContexts.map(row=>{
   const li=document.createElement('li'),link=document.createElement('a');
   li.append(row.machine+'／'+row.module+'：'+row.role+' '+row.boundary+' ');
   link.href=row.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=row.source;li.append(link);return li;
 }));
 list('reference-parts',bundledConsumableGuide);
 list('reference-procedures',cleaningPhraseGuide);
}
fillBundledReference();
const bodyWorkOwners=new Set(),ordinaryInitialReadOwners=new Set(),earlyImageWorkOwners=new Set();
let earlyImageWorkResources={count:0,bytes:0};
let ordinaryMultiFileAdmission=false,ordinarySharedVisualCeiling=null;
const documentWorkActive=j=>bodyWorkOwners.has(j)||earlyImageWorkOwners.has(j)||running===j;
let multiBodyTransport=null,sharedBodyPool=null,independentBatchExport=null,earlyVisualExportBusy=false;
const dispatchDocumentModel=(work,signal)=>multiBodyTransport?multiBodyTransport(work,signal):work();
const documentResourceOptions=(rows)=>({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,bytes:rows.reduce((n,j)=>n+(j.file??j).size,0)});
let pendingImagePrefetch=null;
const activeDocumentOCR=new WeakMap();
let standaloneRegionSelection=null;
let viewSide='translation', compareJob=null, compareTicket=0, repairDraft=null, regionBusy=false;
let jobs=[],current=null, session, loading=false, running=null, activeBatch=null, queuedExport=null, halt, cancelled=false, lastPreset='auto', seq=0;
const visibleReviewedCrossPageCards=new Map(),visibleNativeMainBodyCards=new Map();
const crossMainLeases=new WeakMap(),activeCrossMainBodies=new Set(),activeCrossMainLeftBodies=new Set(),activeCrossMainPairs=new Set();
// Keep machine receipt/status wording intact while the main screen only shows
// the useful next step. Detailed errors remain available when an action fails.
function conciseStatus(m,bad){
 if(bad)return String(m).replace('或複製診斷資訊','').replace('原版未覆蓋，請看中英對照。','請核對原文。');
 if(/正在等本檔案|正在讀本檔案|本機翻譯已啟用/u.test(m))return '準備翻譯…';
 if(/讀取 |正在本機檢查/u.test(m))return '讀取文件中…';
 if(/讀到 .* 份/u.test(m))return '文件已讀取';
 if(/正在處理圖片|離線辨識圖片/u.test(m))return '辨識圖片中…';
 if(/翻譯第/u.test(m))return '翻譯中…';
 if(/已暫停/u.test(m))return '已暫停，可繼續';
 if(/已完成一頁/u.test(m))return '已完成一頁';
 if(/在本機重建/u.test(m))return '準備下載…';
 if(/已匯出待|已匯出 PDF 草稿/u.test(m))return '已下載待核對稿';
 if(/已匯出/u.test(m))return '已下載';
 if(/已沿用|已直接顯示|已套用網站|已處理文字層|已逐頁辨識|已辨識/u.test(m))return '譯稿已就緒';
 if(/已讀回本機快照/u.test(m))return '已開啟進度';
 if(/工作快照已匯出/u.test(m))return '進度已儲存';
 return String(m);
}
const status=(m,bad=false)=>{
 const a=$('status'),v=$('user-status');a.textContent=m;a.dataset.bad=String(bad);v.textContent=conciseStatus(m,bad);v.dataset.bad=String(bad);
 $('translation-result').hidden=!(jobs.length||current||loading||running||bad);
};
$('terms').value=glossarySeed;
const localCache=new Map();
const publicTechnicalReference=createPublicTechnicalReferenceLookup({get storage(){if(contextualSopReceiver||fullSopOffline)return null;try{return globalThis.localStorage;}catch{return null;}}});
const explicitPublicSentence=createExplicitPublicSentenceFallback({get storage(){try{return globalThis.localStorage;}catch{return null;}},readOrigin:readOrdinaryPublicLayoutOrigin});
const publicFallback=createPublicSentenceFallback({get storage(){if(contextualSopReceiver)return null;try{return globalThis.localStorage;}catch{return null;}}});
const consentedExcerpts=createConsentedExcerptFallback();
const automaticExcerptFallback=createAutomaticExcerptFallback({get storage(){if(fullSopOffline)return null;try{return globalThis.localStorage;}catch{return null;}}});
let consentUI=null;
const consumedExcerptJobs=new WeakSet();
function refreshConsentedExcerpts(){
 const box=$('short-network-option');
 if(__LITE__||fullSopOffline||!current?.doc||running||loading||activeBatch){
  if(consentUI){consentedExcerpts.revoke();consentUI=null;box.open=false;}
  box.hidden=true;return;
 }
 if(consentUI?.job!==current){
  consentedExcerpts.revoke();box.open=false;
  const report=inspectConsentedExcerpts(current),plan=report.list;
  consentUI={job:current,plan,report,busy:false};
  const reasons=[['private','可能含個資或私有欄位'],['safety','操作或安全指令'],['format','段落太長、含未確認的代碼或不符合短句格式'],['mismatch','無法對回原文'],['limit','超過本次 4 句上限']];
  const groups=reasons.filter(([key])=>report.excluded[key]).map(([key,label])=>label+' '+report.excluded[key]+' 句');
  $('short-network-exclusions').textContent=report.restricted?'偵測到文件有保密／限制標記；不會送出任何短句。':
   groups.length?'以下原因的短句不會送出：'+groups.join('、')+'。':'';
  $('short-network-list').replaceChildren(...plan.map(row=>{
   const el=document.createElement('li');el.textContent=row.text;return el;
  }));
  $('short-network-drafts').replaceChildren();
  $('short-network-status').textContent=consumedExcerptJobs.has(current)?'這份文件本次已執行過，沒有保留同意。':plan.length?'等待你的確認；尚未送出。':'沒有可外送的短句，未送出。';
 }
 const {job,plan,busy,report}=consentUI;
 box.hidden=true;
 $('short-network-start').hidden=!plan.length;
 $('short-network-start').disabled=!plan.length||busy||consumedExcerptJobs.has(job)||navigator.onLine===false;
 $('short-network-start').textContent='確認送出 '+plan.length+' 句至 MyMemory';
 $('short-network-cancel').hidden=!busy;
 $('short-network-remove').hidden=!$('short-network-drafts').childElementCount;
}
$('short-network-start').onclick=async event=>{
 const record=consentUI;
 if(!event.isTrusted||!record||record.job!==current||record.busy||running||loading||navigator.onLine===false)return;
 const {job,plan}=record;
 if(!consentedExcerpts.grant(job,plan)){
  $('short-network-status').textContent='本次已用完可查詢的短句額度，或可外送內容已變更。原文與本機譯稿不受影響。';return;
 }
 consumedExcerptJobs.add(job);record.busy=true;
 $('short-network-status').textContent='正在送出你確認的短句。最多 '+plan.length+' 句。';
 refreshConsentedExcerpts();
 try{
  let attempted=0,usable=0,skipped=0;
  for(const row of plan){
   if(consentUI!==record||!record.busy||current!==job)break;
   const outcome=await consentedExcerpts.requestOutcome(job,row);
   if(consentUI!==record||!record.busy||current!==job)break;
   if(outcome.state==='not-sent'){skipped++;continue;}
   attempted++;
   if(outcome.state==='draft'){
    usable++;
    const el=document.createElement('li');
    const label=document.createElement('p'),src=document.createElement('p');
    label.textContent='第 '+(row.section+1)+' 頁／區塊 · MyMemory 草稿（待校對）：'+outcome.draft;
    src.textContent='原文：'+row.text;el.append(label,src);$('short-network-drafts').append(el);
   }
  }
  if(consentUI===record&&record.busy)$('short-network-status').textContent=
   '已嘗試 '+attempted+' 句：有待校對草稿 '+usable+'，沒有可用結果 '+(attempted-usable)+'。'+
   (skipped?'另有 '+skipped+' 句未送出（原文或可外送條件已變更）。':'')+
   '未寫入譯稿、匯出或詞庫。';
 }finally{
  if(consentUI===record){record.busy=false;consentedExcerpts.revoke();refreshConsentedExcerpts();}
 }
};
$('short-network-cancel').onclick=()=>{
 if(!consentUI?.busy)return;
 consentUI.busy=false;consentedExcerpts.revoke();
 $('short-network-status').textContent='已停止送出其餘短句；已送出的無法收回。';refreshConsentedExcerpts();
};
$('short-network-remove').onclick=()=>{
 $('short-network-drafts').replaceChildren();
 $('short-network-status').textContent='已清除這次草稿；不會撤回已傳送給 MyMemory 的短句。';refreshConsentedExcerpts();
};
globalThis.addEventListener('online',refreshConsentedExcerpts);
globalThis.addEventListener('offline',()=>{if(consentUI?.busy)$('short-network-cancel').click();refreshConsentedExcerpts();});
const ordinaryLookup=createOrdinaryEquipmentLookup(),attemptedOrdinary=new WeakMap();
let ordinaryUI=null;
const waitingOrdinary=ui=>ui?.plan.filter(item=>supportsOrdinaryBatch(item)&&!ui.used.has(item.query.toLowerCase()))??[];
function drawOrdinaryBatch(){
 const ui=ordinaryUI,remaining=waitingOrdinary(ui);
 $('ordinary-network-plan').replaceChildren(...remaining.map(item=>{
  const row=document.createElement('li');row.textContent=item.query+' · '+ordinaryProvider(item);return row;
 }));
 const start=$('ordinary-network-start');
 start.disabled=Boolean(ui?.ticket||!remaining.length||navigator.onLine===false);
 start.textContent='確認讓網站查詢上面 '+remaining.length+' 項';
 $('ordinary-network-cancel').hidden=!ui?.ticket;
}
function refreshOrdinaryEquipment(){
 const box=$('ordinary-network-option');
 if(fullSopOffline||!current?.doc||loading){
  ordinaryLookup.select(null);ordinaryUI=null;box.open=false;box.hidden=true;return;
 }
 if(ordinaryUI?.job!==current){
  ordinaryLookup.select(current);box.open=false;
  const known=termsFor(current);
  const plan=ordinaryEquipmentPlan(current).filter(item=>item.kind==='literature'&&!known.has(item.query.toLowerCase()));
  if(!attemptedOrdinary.has(current))attemptedOrdinary.set(current,new Set());
  ordinaryUI={job:current,plan,ticket:null,used:attemptedOrdinary.get(current)};
  const links=plan.flatMap(item=>{
   const href=ordinarySearchLink(current,item);
   if(!href)return [];
   const li=document.createElement('li'),a=document.createElement('a');
   a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent='用 Google 搜尋 '+item.query;li.append(a);return [li];
  });
  $('ordinary-network-links').replaceChildren(...links);
  $('ordinary-network-links-heading').hidden=!links.length;
  $('ordinary-network-results').replaceChildren();
  $('ordinary-network-status').textContent='尚未查詢；這份文件不必是已登錄的公開版本。';
 }
 box.hidden=!$('ordinary-network-results').childElementCount;
 drawOrdinaryBatch();
 // General equipment discovery is explicit here; automatic fallback runs only after failed translation.
}
function showOrdinaryResult(item,result){
 const row=document.createElement('li'),provider=ordinaryProvider(item);
 row.textContent=item.query+'（'+provider+'）：'+(!result||result.unavailable?'來源暫不可用':result.items.length?'找到來源線索':'沒有查到可用資料');
 if(result?.items.length){
  const links=document.createElement('ul');
  for(const r of result.items){
   const li=document.createElement('li'),a=document.createElement('a');
   a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=r.title;li.append(a);links.append(li);
  }
  row.append(links);
 }
 $('ordinary-network-results').append(row);$('ordinary-network-option').hidden=false;
}
async function runOrdinaryBatch(ui){
 const plan=waitingOrdinary(ui);
 if(fullSopOffline||!$('public-auto').checked||!ui||!plan.length||ui.job!==current||ui.ticket||navigator.onLine===false||documentDisallowsEgress(ui.job))return;
 const ticket={};ui.ticket=ticket;drawOrdinaryBatch();
 const active=()=>ordinaryUI===ui&&ui.ticket===ticket&&current===ui.job;
 let finished=0,found=0,noHit=0,unavailable=0;
 $('ordinary-network-status').textContent='依序查詢上面 '+plan.length+' 項，翻譯照常。';
 for(const item of plan){
  if(!active())return;
  ui.used.add(item.query.toLowerCase());
  const result=await ordinaryLookup.run({job:ui.job,item,approved:true});
  if(!active())return;
  finished++;
  if(!result||result.unavailable)unavailable++;
  else if(result.items.length)found++;
  else noHit++;
  showOrdinaryResult(item,result);
  $('ordinary-network-status').textContent='本輪已處理 '+finished+'／'+plan.length+' 項：有線索 '+found+'，無資料 '+noHit+'，暫不可用 '+unavailable+'。結果未寫入譯文或詞庫。';
 }
 if(active()){ui.ticket=null;drawOrdinaryBatch();}
}
$('ordinary-network-start').onclick=()=>runOrdinaryBatch(ordinaryUI);
function stopOrdinaryBatch(){
 if(!ordinaryUI?.ticket)return;
 ordinaryUI.ticket=null;ordinaryLookup.stop();
 $('ordinary-network-status').textContent='已停止這輪查詢。未查的項目需要重新確認，已送出的無法收回。';drawOrdinaryBatch();
}
$('ordinary-network-cancel').onclick=stopOrdinaryBatch;
globalThis.addEventListener('online',()=>refreshOrdinaryEquipment());
globalThis.addEventListener('offline',()=>{stopOrdinaryBatch();drawOrdinaryBatch();});
const nativeFallback=createNativeSentenceFallback();
if(!fullSopOffline&&!__LITE__&&nativeFallback.supported()){
 $('native-fallback-options').hidden=false;
 $('native-fallback-enable').onclick=async()=>{
  if(running||loading)return;
  const button=$('native-fallback-enable'),indicator=$('native-fallback-status');
  button.disabled=true;indicator.textContent='Chrome 正在準備本機英翻繁中語言包。';
  try{
   const success=await nativeFallback.enable();
   indicator.textContent=success?'已啟用。後續本機漏譯的短句可在裝置上補譯；不傳原文。':'未啟用。仍使用原本的本機翻譯，不會自動準備 Chrome 語言包。';
   $('native-fallback-disable').hidden=!success;button.hidden=success;refreshReviewedCrossPageCards();
  }finally{button.disabled=false;}
 };
 $('native-fallback-disable').onclick=()=>{
  nativeFallback.disable();$('native-fallback-disable').hidden=true;$('native-fallback-enable').hidden=false;refreshReviewedCrossPageCards();
  $('native-fallback-status').textContent='已停用本機備援。Chrome 語言包仍由瀏覽器管理。';
 };
}

const scopeFor=j=>j?.profile??'fab';
const chamberScopeFor=j=>scopeFor(j)==='fab'?j?.contextChamber?.scope??null:null;
const activePrivateEntriesFor=j=>fullSopOffline?(j?.sessionContextualEntries??[]):memoryOption.checkbox.checked?corrections:[];
const privateEntriesFor=j=>activePrivateEntriesFor(j).filter(x=>!unrelatedDomainSenseIssues(x.source,x.translation).length);
const exactPrivateSlotsFor=j=>Boolean(j?.doc?.fileDigest)&&privateEntriesFor(j).some(x=>x.association?.edition===j.doc.fileDigest&&x.scope===fileCorrectionScope(scopeFor(j),j.doc.fileDigest));
async function publicFixtureBinding(j){
 return createPublicSyntheticBinding({job:j,docCurrent:()=>jobs.length===1&&jobs[0]===j&&current===j?j.doc:null,scopeCurrent:()=>fileCorrectionScope(scopeFor(j),j.doc.fileDigest),
  glossaryCurrent:()=>activeGlossary(j),termsCurrent:()=>termsFor(j),manualCurrent:()=>fullSopOffline&&corrections.length===0});
}
const syntheticFixtureCurrent=j=>!syntheticPublic||!!j?.syntheticBinding&&publicSyntheticCurrent(j.syntheticBinding)&&(!syntheticPublicChild||j.syntheticOutputLive?.()===true);
async function syntheticOutputCurrent(j,purpose){return syntheticFixtureCurrent(j)&&(!syntheticPublicChild||await j.syntheticAuthorize?.(purpose)&&syntheticFixtureCurrent(j));}
const memoryScopeFor=j=>scopeFor(j)==='fab'&&j?.correctionScope?.includes(':')?j.correctionScope:fileCorrectionScope(scopeFor(j),j?.doc?.fileDigest);
// The local memory control covers manual corrections and independently
// verified automatic sentences. Draft/OCR learning remains separate.
function storageOption(id,key,{defaultEnabled=false}={}){
 const checkbox=$(id);
 // Core options are immutable internal policy (not DOM controls). The only
 // remaining storage preference governs explicit user-selected folder drafts.
 if(Object.hasOwn(workflowState,id))return Object.freeze({checkbox});
 const pref=key+'.enabled';
 if(fullSopOffline){checkbox.checked=false;checkbox.disabled=true;return {checkbox,write(){}};}
 try{const saved=localStorage.getItem(pref);checkbox.checked=saved===null?defaultEnabled:saved==='on';}
 catch{checkbox.checked=false;}
 return {checkbox,write(){if(fullSopOffline)return;try{localStorage.setItem(pref,checkbox.checked?'on':'off');}catch{}}};
}
function loadOptIn(key,parse){
 if(fullSopOffline)return [];
 try{const stored=localStorage.getItem(key);return stored?parse(stored):[];}catch{return [];}
}
const memoryOption=storageOption('memory-enabled',memoryKey,{defaultEnabled:true});
let corrections=[],automaticMemory=[],onlineDraftMemory=[],automaticMemoryStoredBytes='',automaticMemoryBasis=null,memoryPending=!fullSopOffline&&memoryOption.checkbox.checked;
const emptyLocalNativeRows=Object.freeze([]);
let localNativeReadbackCache=null;
configureLocalNativeActionInventory(()=>{
 if(fullSopOffline||memoryPending||!memoryOption.checkbox.checked||!automaticMemoryBasis)return {automatic:emptyLocalNativeRows,corrections:emptyLocalNativeRows};
 const identity=[automaticMemory,automaticMemoryStoredBytes,automaticMemoryBasis,corrections];
 // Canonical arrays are replaced only by the existing local CAS/readback
 // publisher. Reuse this already checked revision until that publisher changes.
 if(localNativeReadbackCache?.identity.every((v,i)=>v===identity[i]))return localNativeReadbackCache.value;
 const value={automatic:automaticMemoryStoredBytes===serializeAutomaticMemory(automaticMemory)?automaticMemory:emptyLocalNativeRows,corrections:automaticMemoryBasis.corrections===serializeCorrections(corrections)?corrections:emptyLocalNativeRows};
 localNativeReadbackCache={identity,value};return value;
});

// Import transports approved owner metadata dormant. The ordinary original
// document open path independently rebinds it before any model use. Serialize
// only this rare CAS, never the actual native extraction or document jobs.
let importedNativeReopenTail=Promise.resolve();
function reactivateImportedNativeOwners(j){
 if(fullSopOffline||memoryPending||!automaticMemoryBasis||!memoryOption.checkbox.checked||
  ![...corrections,...automaticMemory].some(r=>r.pendingNativeActions?.some(a=>a.edition===j.doc?.fileDigest)))return Promise.resolve(false);
 const doc=j.doc;
 const work=async()=>{
  const base=automaticMemory,manual=corrections,bytes=automaticMemoryStoredBytes,basis=automaticMemoryBasis,epoch=memoryEpoch,stamp=activeGlossary(j),terms=termsFor(j),profile=j.profile,initialCancelled=cancelled;
  const live=()=>jobs.includes(j)&&j.doc===doc&&j.opening&&cancelled===initialCancelled&&!memoryPending&&memoryOption.checkbox.checked&&memoryEpoch===epoch&&automaticMemory===base&&corrections===manual&&automaticMemoryStoredBytes===bytes&&automaticMemoryBasis===basis&&j.profile===profile&&activeGlossary(j)===stamp&&termsFor(j)===terms;
  if(!basis||!live())return false;
  const scopes=[memoryScopeFor(j),fileCorrectionScope(scopeFor(j),doc.fileDigest)];
  const verifyAuto=async({source,target,owner})=>{
   const context=maintenanceRenderingContext(doc,owner.page-1,chamberScopeFor(j),documentMaintenanceFor(doc),j.cassetteFeedContext,j.automaticScope);
   if(!live()||sourceConflictFor(source,j.docConsumables,terms))return false;
   if(await verifyAutomaticRelation(source,target,terms,{...context,sourceOrdinal:owner.ordinals[0]})&&live())return true;
   // Contextual automatic rows require independently reproducible, exact
   // current reading using both current and bundled terms without inference.
   for(const map of [terms,parseGlossary(defaultTerms(profile))]){
    const result=await renderText(source,map,()=>{throw Error('Portable native owner verification never infers');},{...context,sourceOrdinal:owner.ordinals[0],allowSentenceRetry:false,allowInstructionRetry:false});
    if(!live()||result.verifiedProcedure!==true||result.review||result.issue||result.untranslated||result.pageBoundRecovery||result.sourceOnlyCandidate||result.text!==target)return false;
   }
   return live();
  };
  const next=await revalidatePendingLocalNativeActions({doc,profile,terms,scopes,automatic:base,corrections:manual,current:live,verifyAuto});
  if(!live()||next.automatic===base&&next.corrections===manual)return false;
  const automatic=next.automatic===base?bytes:serializeAutomaticMemory(next.automatic),correctionBytes=next.corrections===manual?basis.corrections:serializeCorrections(next.corrections);
  try{
   const readback=await vettedMemory.save({automatic,corrections:correctionBytes},{allowed:live,expected:{automatic:bytes,corrections:basis.corrections,glossary:basis.glossary}});
   if(readback?.data?.automatic!==automatic||readback?.data?.corrections!==correctionBytes||readback?.data?.glossary!==basis.glossary||!live())return false;
   automaticMemory=next.automatic;automaticMemoryStoredBytes=automatic;corrections=next.corrections;
   automaticMemoryBasis=Object.freeze({...basis,corrections:correctionBytes});localCache.clear();refreshMemory();queueFolderBackup();return true;
  }catch{return false;}
 };
 const next=importedNativeReopenTail.then(work,work).catch(()=>false);importedNativeReopenTail=next;return next;
}

let memoryBootstrap=Promise.resolve(),memoryEpoch=0,memoryNeedsRetry=false,contextualBackfillSummary=null;
function legacyVettedPayload(){
 const get=key=>{try{return localStorage.getItem(key)??'';}catch{return '';}};
 const raw=get(memoryKey);let corrections='';try{if(raw)corrections=serializeCorrections(readCorrections(raw,{retainInactiveSense:true}));}catch{}
 return {corrections,automatic:get(automaticMemoryKey)};
}
function validateVettedPayload(value){
 const clean=(raw,read,serialize)=>{if(raw==null||raw==='')return '';if(typeof raw!=='string')throw Error('本機記憶格式不符。');return serialize(read(raw));};
 let glossary='';
 if(value?.glossary){const parsed=JSON.parse(value.glossary);if(!['auto','fab','litho'].includes(parsed?.preset)||typeof parsed.terms!=='string')throw Error('本機詞庫格式不符。');glossary=JSON.stringify({preset:parsed.preset,terms:parsed.terms});}
 return {corrections:clean(value?.corrections,raw=>readCorrections(raw,{contextual:'trusted-local'}),serializeCorrections),
  automatic:clean(value?.automatic,raw=>{const input=JSON.parse(raw),history=readAutomaticMemory(raw,{auditHistoricalShape:true});if(input?.version!==1||!Array.isArray(input.rows)||input.rows.length!==history.length)throw Error('本機自動句庫格式不符。');return readAutomaticMemory(raw);},serializeAutomaticMemory),drafts:clean(value?.drafts,readOnlineDraftMemory,serializeOnlineDraftMemory),glossary};
}
const vettedMemory=fullSopOffline?null:createDurableMemory({move:indexedMemoryIO(globalThis.indexedDB,{projectApproved:projectLocalSopApproval}),seed:legacyVettedPayload,validate:validateVettedPayload});
const protectStorageOnce=createAutomaticStorageProtection();
async function memoryProtection(){
 let persisted=false;try{persisted=(await navigator.storage?.persisted?.())===true;}catch{}
 $('memory-durability').textContent=fullSopOffline||persisted?'':'資料存在此裝置；建議定期備份。';
}
function requestStorageProtection(event){
 if(!event?.isTrusted||fullSopOffline)return;
 void protectStorageOnce({trusted:true,offlineOnly:false}).then(()=>memoryProtection());
}
async function loadVettedMemory({mergeSession=false,recoverTimeout=false,retryOpening=false}={}){
 const epoch=++memoryEpoch;
 try{
  let next;
  try{next=await vettedMemory.start();}
  catch(error){
   // A transient cold IndexedDB timeout on a reopened tab must not start
   // translating with an apparently empty ledger. Retry once at the same
   // per-open bound while file intake still awaits the boot promise.
   if(!retryOpening||error?.name!=='TimeoutError'||epoch!==memoryEpoch||!memoryOption.checkbox.checked)throw error;
   next=await vettedMemory.start();
  }
  if(epoch!==memoryEpoch||!memoryOption.checkbox.checked)return false;
  memoryNeedsRetry=false;
  const prior=next.data.corrections?readCorrections(next.data.corrections,{contextual:'trusted-local'}):[];
  if(!next.cleared&&mergeSession&&corrections.length){
   corrections=mergeCorrections(prior,corrections);invalidateReviewedCrossPageCards();
   const mergedBytes=serializeCorrections(corrections);
   next=await vettedMemory.save({corrections:mergedBytes});
   if(next?.data?.corrections!==mergedBytes)throw Error('Merged correction readback changed');
  }else {corrections=prior;invalidateReviewedCrossPageCards();}
  if(epoch!==memoryEpoch||!memoryOption.checkbox.checked)return false;
  if(typeof installVerifiedContextualBackfill==='function'){
   contextualBackfillSummary=null;
   if(!fullSopOffline&&!syntheticPublic&&!next.cleared){
    const installed=await installVerifiedContextualBackfill(vettedMemory,next,{allowed:()=>epoch===memoryEpoch&&memoryOption.checkbox.checked&&!fullSopOffline&&!syntheticPublic});
    if(epoch!==memoryEpoch||!memoryOption.checkbox.checked)return false;
    if(installed){next=installed.record;contextualBackfillSummary=installed.report;}
    else {const checked=await vettedMemory.start();if(epoch!==memoryEpoch||!memoryOption.checkbox.checked)return false;if(checked.data.corrections!==next.data.corrections||checked.data.glossary!==next.data.glossary)throw Error('Memory basis changed during contextual backfill');next=checked;}
   }
  }
  automaticMemoryStoredBytes=next.data.automatic??'';automaticMemory=automaticMemoryStoredBytes?readAutomaticMemory(automaticMemoryStoredBytes):[];
  automaticMemoryBasis=Object.freeze({corrections:next.data.corrections??'',glossary:next.data.glossary??''});
  onlineDraftMemory=next.data.drafts?readOnlineDraftMemory(next.data.drafts):[];
  if(next.data.glossary){
   const {preset,terms}=JSON.parse(next.data.glossary);
   lastPreset='auto';$('terms').value=normalizeAutomaticGlossary(preset,terms);
  }
  $('memory-status').textContent='已讀回瀏覽器的本機詞句記憶。';
  if(typeof installVerifiedContextualBackfill==='function')refreshMemory();
  return !next.cleared;
 }catch(error){
  if(epoch===memoryEpoch){
   automaticMemoryBasis=null;
   memoryNeedsRetry=!recoverTimeout&&error?.name==='TimeoutError';
   $('memory-status').textContent='本機詞句記憶無法確認，這次仍可翻譯，但不能保證關閉後保留。';
  }
  return false;
 }finally{if(epoch===memoryEpoch){memoryPending=false;localCache.clear();refreshReviewedCrossPageCards();setButtons();}}
}
let learning=loadOptIn(learningKey,readLearningQueue);
const learningLabels={
 'unknown-identifier':'識別碼／料號待確認', 'protected-anchor-unmatched':'術語或識別碼對不上',
 'draft-empty':'引擎沒有輸出','draft-source-echo':'引擎原樣回傳英文','draft-no-target-script':'引擎輸出無可驗的中文',

 'missing-condition':'前置條件需確認', 'number-mismatch':'數字需核對',
 'changed-trademark':'品牌名稱需確認','whole-sentence-unverified':'句意無法確認',
};
function refreshLearning(){
 $('learning-review').hidden=true;
 $('learning-count').textContent='待核對 '+learning.length+' 筆';
 $('learning-export').disabled=!learning.length;
 if(!learning.length){$('learning-list').replaceChildren();return;}
 if($('learning-review').closest('[hidden]'))return;
 const rows=learning.slice(-25).reverse().map(x=>{
   const li=document.createElement('li');
   const label=learningLabels[x.reason]??'原文條件或譯文待核對';
   li.textContent=label+(x.term?'：'+x.term:'')+' · '+x.scope+'\n'+x.source+
    (x.examples.length?'\n來源：'+x.examples.map(e=>e.file+' 第 '+e.page+' 頁／區塊').join('、'):'');
   return li;
 });
 $('learning-list').replaceChildren(...rows);
}
// Historic pending fragments can be cleared/exported, never collected again.
function persistLearning(){refreshLearning();}
$('learning-clear').onclick=()=>{if(fullSopOffline)return;
 try{localStorage.removeItem(learningKey);learning=[];refreshLearning();$('learning-storage').textContent='已清除瀏覽器中的待確認紀錄。';}
 catch{$('learning-storage').textContent='瀏覽器未能清除待確認紀錄。';}
};
$('learning-export').onclick=()=>{if(fullSopOffline)return;if(learning.length)save(new Blob([serializeLearningQueue(learning)],{type:'application/json;charset=utf-8'}),'翻譯翻譯_本機待確認清單.json');};
function refreshMemory(){
 const ordinary=corrections.filter(x=>!x.association),slots=corrections.length-ordinary.length;
 const legacy=ordinary.filter(x=>isLegacyCorrection(x.scope)).length,learned=automaticMemoryStatus(automaticMemory);
 const matches=current?.privateSlotMatches&&current.privateSlotMatches.corrections===corrections&&
  current.privateSlotMatches.glossary===activeGlossary(current)&&current.privateSlotMatches.catalogue===current.docConsumables&&memoryOption.checkbox.checked
  ?Array.from(current.privateSlotMatches.pages.values()).reduce((a,b)=>a+b,0):0;
 $('memory-count').textContent='本機 '+(ordinary.length-legacy)+' 筆可套用的修正（手動），'+learned.eligible+' 筆自動驗過的句子。'+(slots?' 原文件位置修正已匯入 '+slots+' 筆；這份文件本次已套用 '+matches+' 筆。':'')+(legacy?' '+legacy+' 筆舊記錄缺少機型或文件，只供參考。':'')+(learned.blocked?' '+learned.blocked+' 筆有衝突，不會套用。':'')+' 共用核對句庫本次精確命中 '+(current?.batchMemoryHits??0)+' 筆；缺少上下文或仍待核對的不自動套用。';
 const localDraftCount=onlineDraftMemory.filter(row=>row?.kind==='local-observed-v1'&&row.status==='draft').length;
 if(localDraftCount)$('memory-count').textContent+=' '+localDraftCount+' 筆本機草稿（待核，不作核准詞庫）。';
 if(current?.localObservedDraftHits)$('memory-count').textContent+=' 本次相符未核草稿 '+current.localObservedDraftHits+' 筆，可在詞庫檢查。';
 if(current?.localDraftRetentionHeld)$('memory-count').textContent+=' 部分草稿關聯未入庫（版本衝突或容量）；譯文仍保留於文件。';
 const pending=memoryOption.checkbox.checked&&!fullSopOffline&&!syntheticPublic?pendingVerifiedAssociationCount(pendingAssociationStorage()):0;
 if(pending)$('memory-count').textContent+=' '+pending+' 筆已核對候選尚未確認寫入；再次開啟相應原文時會重新驗證並重試。';
 if(current?.contextualPendingNotDurable)$('memory-count').textContent+=' 本次仍有已核對候選未能持久保存，請保留目前頁面。';
 const progress=$('progress');
 if(memoryOption.checkbox.checked&&automaticMemoryBasis&&!fullSopOffline&&!syntheticPublic){
  const incremental=current?.contextualBatchSummary??null;
  progress.dataset.contextualMemory=JSON.stringify({schema:'contextual-memory-observation-v1',base:contextualBackfillSummary,incremental});
 }else delete progress.dataset.contextualMemory;
 $('memory-export').disabled=$('memory-md').disabled=!corrections.length;
 $('memory-import').disabled=memoryPending||loading||!!running||!!activeBatch;
 // Explicit memory revocation must remain available mid-translation; its
 // existing epoch/tombstone invalidates every in-flight draft and CAS.
 $('memory-clear').disabled=fullSopOffline||memoryPending||loading;
}
async function saveCorrections(items,{approvedCorrection}={}){
 if(fullSopOffline||memoryPending||activeBatch)return false;
 ocrConfirmationRevision++;corrections=items;localCache.clear();refreshReviewedCrossPageCards();refreshMemory();
 if(!memoryOption.checkbox.checked)return false;
 try{const exact=serializeCorrections(corrections),readback=await vettedMemory.save({corrections:exact},{approvedCorrection});if(readback?.data?.corrections!==exact)throw Error('Correction readback');
  if(automaticMemoryBasis)automaticMemoryBasis=Object.freeze({...automaticMemoryBasis,corrections:exact});queueFolderBackup();return true;}catch(error){automaticMemoryBasis=null;if(error?.name==='InvalidStateError'||error?.message==='Memory changed in another tab')await loadVettedMemory();return false;}
}
// Explicit edits still work for this tab when persistence is switched off.
 // A blocked save or failed durable CAS is never advertised as retained.
async function explicitCorrectionMessage(approvedCorrection,persistedText,sessionText){
 const items=rememberCorrection(corrections,approvedCorrection);
 const saved=await saveCorrections(items,{approvedCorrection});
 return saved?persistedText:'未保存到瀏覽器；請重新核對。';
}
$('memory-clear').onclick=async()=>{
 if(fullSopOffline||memoryPending||loading)return;
 memoryBootstrap=(async()=>{
  try{
   await applyMemoryRecycle({type:'move-all'});
   localStorage.removeItem(memoryKey);localStorage.removeItem(automaticMemoryKey);
   if(!clearPendingVerifiedAssociations(localStorage))throw Error('Pending association clear not confirmed');
   $('memory-status').textContent='已移至本機回收區，內建詞庫保留。';
  }catch{$('memory-status').textContent='未能確認完整回收操作，請重新核對。';}
 })();
 await memoryBootstrap;
};

async function saveManualGlossary(){
 if(fullSopOffline||memoryPending||!memoryOption.checkbox.checked)return;
 const terms=$('terms').value,preset=$('profile').value;
 try{
  const exact=JSON.stringify({preset,terms}),readback=await vettedMemory.save({glossary:exact});if(readback?.data?.glossary!==exact)throw Error('Glossary readback');
  if(automaticMemoryBasis)automaticMemoryBasis=Object.freeze({...automaticMemoryBasis,glossary:exact});queueFolderBackup();
  $('memory-status').textContent='自訂術語已在本機保存。';
 }catch{automaticMemoryBasis=null;$('memory-status').textContent='自訂術語這次仍可用，但無法確認已在本機保存。';}
}
$('terms').addEventListener('change',saveManualGlossary);
$('memory-export').onclick=()=>{if(fullSopOffline)return;if(corrections.length)save(new Blob([serializeCorrections(corrections)],{type:'application/json;charset=utf-8'}),'翻譯翻譯_私有修正記憶.json');};
$('memory-md').onclick=()=>{if(fullSopOffline)return;if(corrections.length)save(new Blob([correctionsMarkdown(corrections)],{type:'text/markdown;charset=utf-8'}),'翻譯翻譯_私有修正清單.md');};
$('memory-import').onchange=async e=>{
 if(fullSopOffline)return;
 const f=e.target.files?.[0];e.target.value='';
 if(!f||loading||running||activeBatch||memoryPending)return;
 try{
  const raw=await f.text(),before=corrections.length;
  let skippedPurged=0,skippedRecycled=0;
  const safeIncoming=async rows=>{const result=await filterCorrectionImport(rows,await vettedMemory.peek());skippedPurged+=result.purged;skippedRecycled+=result.recycled;return result.rows;};
  const skippedNote=()=> (skippedPurged?' 已略過 '+skippedPurged+' 筆已永久刪除的譯句。':'')+(skippedRecycled?' 已略過 '+skippedRecycled+' 筆回收中的譯句。':'');
  if(JSON.parse(raw)?.schema===contextualPackSchema){
   const snapshot=corrections;
   const additions=await admitContextualReviewPack({raw,existing:snapshot,confirm:info=>window.confirm('這份本機審核批次包含 '+info.documents+' 份原檔、'+info.count+' 筆譯文（新增 '+info.newCount+' 筆）。批次指紋 '+info.batchSha.slice(0,12)+'。只在信任並確認整批來源與譯文時匯入；不會上傳，僅能在相同原檔及原位置使用。是否匯入？')});
   if(!additions||corrections!==snapshot){$('memory-status').textContent='批次未匯入：手冊、核對指紋、重複欄位或現有資料有差異，或已取消。';return;}
   const saved=await saveCorrections(mergeCorrections(snapshot,await safeIncoming(additions)));
   $('memory-status').textContent='已新增 '+(corrections.length-before)+' 筆本機已審核原位譯文。請重開相同原檔核對。'+(saved?'':' 未保存到瀏覽器；需要可匯出。')+skippedNote();return;
  }
  // An exported/legacy correction JSON may contain contextual stored rows.
  // Treat it as a transport file, never as prior approval on this origin.
  const list=await safeIncoming(readCorrections(raw,{contextual:'transport-only'}));
  const contextual=list.filter(x=>x.association?.version===2);
  if(contextual.length){
   const snapshot=corrections,ordinary=list.filter(x=>x.association?.version!==2),merged=mergeCorrections(snapshot,ordinary);
   const additions=await reconfirmStoredContextualRows({entries:contextual,existing:merged,confirm:info=>window.confirm('此備份含 '+info.documents+' 份原檔、'+info.count+' 筆原位譯文（含其他修正 '+ordinary.length+' 筆）。批次指紋 '+info.batchSha.slice(0,12)+'。只在信任並已核對整份本機資料時匯入；不會上傳。是否匯入？')});
   if(!additions||corrections!==snapshot){$('memory-status').textContent='批次未匯入：核對指紋、重複欄位或現有資料有差異，或已取消。';return;}
   const saved=await saveCorrections(mergeCorrections(merged,additions));
   $('memory-status').textContent='已新增 '+(corrections.length-before)+' 筆本機修正；已確認原位批次。'+(saved?'':' 未保存到瀏覽器。');return;
  }
  const slots=list.filter(x=>x.association).length;
  if(slots&&!window.confirm('這個本機檔案含 '+slots+' 筆原文件位置修正。只有在你信任並已核對這份修正檔時才匯入；不會上傳。是否匯入？'))return;
  const saved=await saveCorrections(mergeCorrections(corrections,list));
  $('memory-status').textContent='已新增 '+(corrections.length-before)+' 筆修正；已有的保留。'+(slots?' 原文件位置修正需重新開啟同一原檔核對。':'')+(saved?'':' 未保存到瀏覽器；需要可匯出。')+skippedNote();
 }catch(err){$('memory-status').textContent=err.message;}
};

const finished=j=>!!j?.doc && !j.error && j.sections.length===j.doc.sections.length;
const ocrReady=j=>Boolean(j?.doc?.scanIllustrations && j.imageSections?.length===j.doc.sections.length&&!j.publicTechnicalImagePending?.size);
const awaitingImages=j=>Boolean((j?.autoOcr||j?.publicTechnicalImagePending?.size)&&!ocrReady(j));
const hasSourceReviewedRaster=j=>Boolean(j?.doc?.fileDigest&&corrections.some(q=>
 q.association?.role==='rotated-raster'&&q.association.edition===j.doc.fileDigest));
const previewReadyCount=j=>!j?.doc?.renderComparison?0:fullSopOffline||hasSourceReviewedRaster(j)?j.doc.sections.length:
 j.doc.hasEnglish===false?(j.imageSections?.length??0):j.sections.length;
function imageOnlyPreviewCurrent(j,p){
 try{
  const doc=j?.doc,section=j?.imageSections?.[p-1];
  return doc?.hasEnglish===false&&!j.error&&doc.sections[p-1]?.p===p&&!!section&&
   !j.publicTechnicalImagePending?.has(p)&&j.imageGlossary===activeGlossary(j)&&
   imageCoverage(doc,p,section,coverageRevision(j))!==null;
 }catch{return false;}
}
const previewPageWaitingForImages=(j,p)=>Boolean((j?.autoOcr||j?.publicTechnicalImagePending?.has(p))&&j.doc.illustratedPages.includes(p)&&(!j.reviewedPhotoOnly?.has(p)||j.publicTechnicalImagePending?.has(p))&&(!j.verifiedFigurePreview?.has(p)||j.publicTechnicalImagePending?.has(p))&&(j.doc.hasEnglish===false?!imageOnlyPreviewCurrent(j,p):(j.imageGlossary!==j.glossary)||((j.imageSections?.length??0)<p&&!stagedFigurePreviewCurrent(j,p))||j.publicTechnicalImagePending?.has(p)));
function previewPartial(j,p){
 if(j?.doc?.hasEnglish===false&&readyDocument(j))return '原檔沒有可翻譯的原生英文段落；圖中文字已處理，未確認的內容保留原圖待核對。';
 if(!finished(j))return '這是目前頁面；其餘頁面尚未全部處理。'+(previewPageWaitingForImages(j,p)?'本頁圖中文字仍在處理，先保留原圖。':'');
 if(!awaitingImages(j))return '';
 const total=j.doc.sections.length,count=j.imageSections?.length??0;
 return '正文來源已處理；圖中文字已整理 '+count+' / '+total+' 頁。'+(previewPageWaitingForImages(j,p)?'本頁圖片先照原樣顯示，正文不必等圖片。':'本頁圖文預覽可看。');
}
function syncPdfPreviewOptions(j){
  if(compareJob!==j)return;
  const select=$('pdf-compare-page'),count=previewReadyCount(j);
  for(const [i,o] of [...select.options].entries())o.disabled=i>=count;
}
const pendingMountedBodyPaints=new WeakMap();
const mountedCompletionAudits=createMountedCompletionAuditQueue();
// An informational mounted audit must release its next cooperative task
// boundary once Save is reserved or waiting. Actual export remains independent.
const mountedCompletionAuditIdle=()=>!loading&&!running&&!activeBatch&&!ordinarySaveWaitingJob&&!ordinarySaveHandoffPending&&!pdfPreviewSaveReserved();
function drainMountedCompletionAudit(){mountedCompletionAudits.drain(mountedCompletionAuditIdle());}

// Ordinary reading and visibly rendered page completion are independent.
// These snapshots belong to the current document/reading, not a Save click.
const ordinaryVisualCompletionStates=new WeakMap();
// Only the test-only fresh corpus hook can identify its explicitly authorized
// canonical jobs. Production, imported drafts and same occurrence candidates
// retain the original global private-memory protection.
const freshQaIssuedDraftRecords=new WeakSet();
const authorizedFreshQaCapture=j=>typeof freshAuditPublicJob==='function'&&freshAuditPublicJob(j)===true;
const freshQaAutomaticProvenance=createFreshQaAutomaticProvenance({bundled:hasOnlyBundledVerifiedContextualMemory,serialize:serializeAutomaticMemory});
function canonicalPublisherEligibilityReason(j,page){
 if(fullSopOffline||syntheticPublic||__LITE__||cancelled)return 'eligible-mode';
 if(!jobs.includes(j))return 'eligible-job';
 if(memoryPending)return 'eligible-memory-pending';
 if(onlineDraftMemory.length&&!freshQaUnrelatedDrafts(onlineDraftMemory,{edition:j.doc?.fileDigest,page,issued:freshQaIssuedDraftRecords,authorized:authorizedFreshQaCapture(j)}))return 'eligible-online-draft-memory';
 if($('profile').value!=='auto'||$('terms').value!==defaultTerms('auto'))return 'eligible-profile';
 if(corrections.length)return 'eligible-corrections';
 if(memoryOption.checkbox.checked&&!hasOnlyBundledVerifiedContextualMemory(automaticMemory)&&!freshQaAutomaticProvenance.current(automaticMemory,authorizedFreshQaCapture(j)))return 'eligible-automatic-memory';
 if(j.repairs?.length||j.sessionContextualEntries?.length)return 'eligible-job-overrides';
 if(j.glossary!==activeGlossary(j))return 'eligible-glossary';
 if(!retainedPreviewIncludes(j,page))return 'eligible-selection';
 return null;
}
const publisherPageCapture=createCanonicalPublisherCapture({verifyOrigin:verifiedCanonicalPublicSourceOrigin,eligible:(j,page)=>canonicalPublisherEligibilityReason(j,page)===null,eligibilityReason:canonicalPublisherEligibilityReason});
function scheduleCanonicalPageCapture(j,q,page,frame,rawBody,body,image,proof,installed=false){
 if(ordinaryVisualCompletionStates.get(j)!==q)return false;
 const started=publisherPageCapture.schedule({job:j,queue:q,page,frame,rawBody,body,image,proof,installed,recipe:historyRecipe(),queueCurrent:()=>ordinaryVisualCompletionStates.get(j)===q,notify:()=>{if(ordinaryVisualCompletionStates.get(j)===q)publishOrdinaryVisualCompletion(j,q);}});
 if(!started&&publisherPageCapture.requested(j.retainedPreviewPlan)&&!q.publisher.has(page))q.publisher.set(page,'held');
 return started;
}
function ensureOrdinaryVisualQueue(j){
 const doc=j.doc;let q=ordinaryVisualCompletionStates.get(j);
 if(!q||q.doc!==doc||q.generation&&!q.generation.current()){
  q={doc,pendingImage:new Map(),attemptInputs:new Map(),started:j.ordinaryVisualStartedAt??performance.now(),firstMs:j.ordinaryFirstVisualMs??null,generation:null,frames:new Map(),complete:new Set(),attempted:new Set(),strictPreviewPages:new Map(),mountedVisualDraftFrames:new Map(),pageEvidence:new Map(),persistence:new Map(),publisher:new Map(),publisherWrites:Promise.resolve(),peak:0,run:null,controller:null,writes:Promise.resolve()};ordinaryVisualCompletionStates.set(j,q);
 }
 return q;
}
// Keep authenticated full-SOP visual reuse separate from native Save. The
// exact live reading/default scope must still match the private archive.
function authenticatedSopVisualArchiveEligible(j,page,onHold){
 if(!fullSopReceiver||!fullSopOffline||syntheticPublic||__LITE__||cancelled){try{onHold?.('sop-receiver-mode',page);}catch{}return false;}
 return eligibleFullSopVisualArchive({job:j,prior:j?.bundledDraftPrior,page,onHold,
  authenticated:authenticatedFullSopDraftJobs.has(j)&&jobs.length===1&&jobs[0]===j,ownerSession:contextualSopReceiver,
  defaults:$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!$('page-step').checked&&!corrections.length&&!exactPrivateSlotsFor(j)&&j.glossary===activeGlossary(j)&&!j.doc?.scannedPages?.length});
}
function currentAuthenticatedPartialSopArchive(j){
 if(!fullSopReceiver||!fullSopOffline||syntheticPublic||__LITE__||cancelled)return null;
 return authenticatedPartialSopVisualArchivePlan({job:j,prior:j?.bundledDraftPrior,
  authenticated:authenticatedFullSopDraftJobs.has(j)&&jobs.length===1&&jobs[0]===j,ownerSession:contextualSopReceiver,
  defaults:$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!$('page-step').checked&&!corrections.length&&!exactPrivateSlotsFor(j)&&j.glossary===activeGlossary(j)&&!j.doc?.scannedPages?.length});
}
const currentOrdinaryArchiveReader=createCurrentOrdinaryArchiveReader({
 eligible:(j,page)=>{
  if(!jobs.includes(j)||fullSopOffline&&!authenticatedSopVisualArchiveEligible(j,page)||syntheticPublic||__LITE__||cancelled||j.glossary!==activeGlossary(j))return false;
  const body=j.sections[page-1],image=j.imageSections[page-1],terms=termsFor(j),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),j.doc.fileDigest),memory=activePrivateEntriesFor(j);
  if(!body||!image)return false;
  const keys=[...(terms.userKeys??[])],sources=[...body.lines,...image.lines];
  const blocked=source=>sourceConflictFor(source,j.docConsumables,terms)||findScopedCorrection(corrections,scope,source)!==null||findScopedCorrection(corrections,exactScope,source)!==null||reviewedMemoryOverridePresent(memory,scope,exactScope,source);
  if(sources.some(blocked))return false;
  // A matching local custom term is a real current edit, not authority to
  // reuse the installed reading before the ordinary source work applies it.
  const escaped=k=>k.replace(/[.*+?^${}()|[\]\\]/gu,'\\$&');
  return !keys.some(k=>typeof k!=='string'||sources.some(source=>new RegExp('(?<![A-Za-z0-9])'+escaped(k)+'(?![A-Za-z0-9])','iu').test(source)));
 },
 captureLease:(j,page)=>{
  const queueGeneration=captureOrdinaryVisualQueueGeneration(j,coverageRevision),pageGeneration=capturePdfPageRenderGeneration(j,page,undefined,{figureRevision:()=>coverageRevision(j)});
  return ()=>jobs.includes(j)&&queueGeneration?.current()===true&&pageGeneration?.current()===true;
 }
});
// Complete privately mounted current archives need no native hydration or
// alternative layout. This guard is distinct from a merely ready UI and
// cannot claim any strict native/partial/edited source as an exact archive.
function currentCompleteArchiveFrames(j,current){
 // Closed code and page ordinal only: no source identity, text, URI, pixels.
 const hold=(reason,page)=>{try{const detail=reason+':'+(Number.isSafeInteger(page)?page:0),ds=$('save').dataset;if(!ds.completeArchiveHold)ds.completeArchiveHold=detail;console.info('paperflow-complete-archive-save-held',detail);}catch{}return null;};
 try{
  if(!j?.doc?.renderComparison||!jobs.includes(j))return hold('job-document');
  if(syntheticPublic||__LITE__||cancelled)return hold('job-mode');
  if(j.glossary!==activeGlossary(j))return hold('glossary');
  if(!current())return hold('job-current');
  if(fullSopOffline&&!authenticatedSopVisualArchiveEligible(j,undefined,hold))return null;
  const q=ordinaryVisualCompletionStates.get(j),prior=j.bundledDraftPrior;
  const frames=currentCompleteInstalledArchiveFrames({job:j,queue:q,prior,current,onHold:hold,ordinaryVerifiedAdjacent:!fullSopOffline});
  if(!frames)return null;
  for(const f of frames)if(!currentOrdinaryArchiveReader.proof(f,{page:f.page,body:j.sections[f.page-1],image:j.imageSections[f.page-1]})?.current())return hold('reader-proof',f.page);
  return frames;
 }catch{return hold('app-exception');}
}
function publishCurrentOrdinaryArchive(j,q,page,frame,elapsedMs=0){
 if(ordinaryVisualCompletionStates.get(j)!==q)return false;
 return commitCurrentOrdinaryArchiveFrame({reader:currentOrdinaryArchiveReader,queue:q,frame,page,body:j.sections[page-1],image:j.imageSections[page-1],elapsedMs,publish:proof=>{
  if(fullSopOffline){publishOrdinaryVisualCompletion(j,q);return;}
  j.publicTechnicalImagePending?.delete(page);q.persistence.set(page,'installed-archive');q.firstMs??=Math.round(performance.now()-q.started);scheduleCanonicalPageCapture(j,q,page,frame,j.sections[page-1],j.sections[page-1],j.imageSections[page-1],proof,true);publishOrdinaryVisualCompletion(j,q);
 }});
}
function ordinaryArchiveReadOptions(j){
 const terms=termsFor(j),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),j.doc.fileDigest);
 return {terms,blocked:u=>{
  if(sourceConflictFor(u.text,j.docConsumables,terms))return true;
  const byScope=findScopedCorrection(corrections,scope,u.text),byFile=findScopedCorrection(corrections,exactScope,u.text);
  if(byScope!==null&&!isReviewedCorrection(corrections,scope,u.text,u.tr)||byFile!==null&&!isReviewedCorrection(corrections,exactScope,u.text,u.tr))return true;
  return reviewedMemoryOverride(j,u)&&byScope===null&&byFile===null;
 }};
}
// A changed source variant prepared by the regular page queue is already
// current visual evidence, independently of whether its canvas was selected.
// The original archive is never substituted and the Save path never renders it.
function readCurrentPartialSopFreshFrame(j,page){
 try{
  const q=ordinaryVisualCompletionStates.get(j),r=q?.freshSopFrames?.get(page),plan=currentAuthenticatedPartialSopArchive(j);
  if(!plan?.heldPages.includes(page)||q?.doc!==j.doc||q.generation?.current()!==true||!q.complete.has(page)||!r||q.frames.get(page)!==r.frame||r.frame?.partial===true||r.frame?.reusedArchive===true||!isCapturedVisualDraftFrame(r.frame)||r.frame.page!==page||r.frame.sourceSHA!==j.doc.fileDigest||j.sections[page-1]!==r.body||j.imageSections[page-1]!==r.image||r.proof.complete!==true||!r.proof.current()||!r.frame.current())return null;
  return {...r,queue:q};
 }catch{return null;}
}
function partialSopFreshPagesReady(j){
 if(!j?.doc)return true;const plan=currentAuthenticatedPartialSopArchive(j);return !plan||plan.heldPages.every(page=>readCurrentPartialSopFreshFrame(j,page));
}
function ordinaryVisualCompletionEligible(j){return !!(j&&!currentMountedPreparedNativePreviewFile(j)&&jobs.includes(j)&&!j.opening&&(!fullSopOffline||currentAuthenticatedPartialSopArchive(j))&&!syntheticPublic&&!__LITE__&&(!loading||ordinaryMultiFileAdmission)&&!cancelled&&!$('page-step').checked&&j.doc?.renderComparison&&j.doc.sections.length>=1&&!j.reviewedAtlas&&!j.error&&j.glossary===activeGlossary(j)&&j.doc.sections.some(s=>retainedPreviewIncludes(j,s.p)&&ordinaryCommittedPageReady(j,s.p)));}
function publishOrdinaryVisualCompletion(j,q,{validate=false}={}){
 if(ordinaryVisualCompletionStates.get(j)!==q)return;
 sharedOrdinaryVisualRun?.notifySaveProgress?.();
 const node=$('ordinary-visual-progress');if(!node)return;
 if(q.generation&&!q.generation.current()){const stale=[...$('queue').querySelectorAll('.doc-tab')].find(b=>b.dataset.job===j.id);if(stale)delete stale.dataset.visualTerminalPages;if(j===current)node.hidden=true;return;}
 if(validate)reopenChangedOrdinaryHeldAttempts(q,j);
 if(validate)for(const [p,f] of q.frames)if(!f.current()||q.pendingImage?.get(p)===true&&!j.publicTechnicalImagePending?.has(p)){q.frames.delete(p);q.mountedVisualDraftFrames?.delete(p);q.projectedFrameBodies?.delete(p);q.complete.delete(p);q.attempted.delete(p);q.pageEvidence.delete(p);q.strictPreviewPages.delete(p);q.pendingImage?.delete(p);q.persistence?.delete(p);q.publisher?.delete(p);q.publisherRefusal?.delete(p);}
 const ready=q.frames.size,complete=q.complete.size,total=q.doc.sections.length,held=[...q.attempted].filter(p=>!q.frames.has(p)||q.frames.get(p)?.partial===true).length;
 const ms=Math.round(performance.now()-q.started),done=ready===total&&complete===total;if(ready===total&&[...q.frames.values()].every(f=>f.partial!==true))q.allRenderedMs??=ms;if(done)q.completeMs??=ms;
 // Retained archive jobs keep their first-page route. Fresh ordinary
 // jobs may also present the exact first completed current frame, without
 // waiting for a later held page or manufacturing a native Save proof.
 const autoCurrent=()=>j===current&&ordinaryVisualCompletionStates.get(j)===q&&(!compareJob||compareJob===j)&&!cancelled&&!ordinarySaveWaitingJob&&!ordinarySaveHandoffPending&&!pdfPreviewSaveReserved()&&activeNativeUiRenderTicket===null;
 if(earlyMountedArchivePresentations.has(j)&&transferCurrentEarlyArchivePresentation(j,q))setButtons();
 if(!j.previewWasOpened&&autoCurrent()&&!$('page-step').checked){
  const preferred=retainedPreviewFirst(j),archive=isAutomaticRetainedArchivePreview(j)&&q.complete.has(preferred)&&q.frames.get(preferred)?.current();
  const fresh=archive?null:readCompletedOrdinaryAutoMount({job:j,queue:q,preferred,allowFresh:!fullSopOffline&&!syntheticPublic&&!__LITE__&&!j.reviewedAtlas,current:autoCurrent,includes:page=>retainedPreviewIncludes(j,page)});
  if(archive||fresh){
   const page=fresh?.page??preferred;compareJob=j;j.previewWasOpened=true;$('pdf-compare').hidden=false;$('pdf-compare-range').value='0';applySplit();$('pdf-compare-page').replaceChildren(...j.doc.sections.map((_,i)=>new Option('第 '+(i+1)+' 頁',String(i+1))));$('pdf-compare-page').value=String(page);
   const ticket=++compareTicket;void mountOrdinaryVisualCompletionFrame(j,page,$('pdf-compare-stage'),()=>autoCurrent()&&compareJob===j&&compareTicket===ticket&&Number($('pdf-compare-page').value)===page&&(!fresh||fresh.current())).then(ok=>{if(!ok&&current===j&&compareJob===j&&compareTicket===ticket)j.previewWasOpened=false;});
  }
 }
 const tab=[...$('queue').querySelectorAll('.doc-tab')].find(b=>b.dataset.job===j.id);if(tab){tab.dataset.visualReady=String(ready);tab.dataset.visualComplete=String(complete);tab.dataset.visualTotal=String(total);tab.dataset.visualPeak=String(q.peak);tab.dataset.visualTerminalPages=JSON.stringify(ordinaryVisualTerminalSummary(j,q));const last=[...q.pageEvidence.values()].at(-1);if(last)tab.dataset.visualLastPageEvidence=JSON.stringify(last);tab.textContent=j.file.name+' · 原位預覽 '+ready+'/'+total+(done?' 已完成':'');}
 if(j!==current)return;
 refreshMountedOrdinarySnapshot(j,q);
 if(fullSopOffline&&currentAuthenticatedPartialSopArchive(j)){const button=$('save');button.disabled=!partialSopFreshPagesReady(j)||!documentSaveAvailable(j);}
 node.hidden=false;node.textContent=done?'原位翻譯 '+complete+' / '+total+' 頁已完成。':'原位預覽 '+ready+' / '+total+' 頁，全部已辨識文字落位 '+complete+' 頁'+(held?'；'+held+' 頁仍待處理':'')+'。';
 $('count').dataset.ordinaryVisualCompletion=JSON.stringify({ready,complete,total,held,peak:q.peak,elapsed:ms,firstMs:q.firstMs,allRenderedMs:q.allRenderedMs??null,completeMs:q.completeMs??null,renderedPages:[...q.frames.keys()].sort((a,b)=>a-b),completePages:[...q.complete].sort((a,b)=>a-b),heldPages:[...q.attempted].filter(p=>!q.frames.has(p)).sort((a,b)=>a-b)});
 $('count').dataset.ordinaryVisualPageEvidence=JSON.stringify([...q.pageEvidence.values()].sort((a,b)=>a.page-b.page));
}
let sharedOrdinaryVisualRun=null,ordinaryVisualScheduled=false,ordinarySaveHandoffPending=false,ordinarySaveWaitingJob=null,ordinaryVisualActiveResources={count:0,bytes:0};
const ordinaryVisualSourcePreparations=new WeakMap(),ordinaryVisualPreparationActive=new Set();
const strictNativePreparationStates=new WeakMap();let strictNativePreparationScheduled=false,strictNativePreparationRun=null;
function strictNativePageReady(j,p){
 return !currentMountedPreparedNativePreviewFile(j)&&!j.opening&&!j.error&&j.glossary===activeGlossary(j)&&ordinaryCommittedPageReady(j,p)&&!previewPageWaitingForImages(j,p);
}
function strictNativePreparationReady(j){
 try{return (j?.doc?.nativePreviewPreparationPages?.()??[]).every(p=>j.doc.nativePreviewPreparationReady(p));}catch{return false;}
}
function scheduleStrictNativePreviewPreparation(){
 if(strictNativePreparationScheduled||strictNativePreparationRun||sharedOrdinaryVisualRun||ordinarySaveHandoffPending||activeNativeUiRenderTicket!==null||pdfPreviewSaveReserved()||loading||cancelled||syntheticPublic||__LITE__)return false;
 const item=nextStrictNativePreviewPreparation(jobs,strictNativePreparationStates,strictNativePageReady);if(!item)return false;
 strictNativePreparationScheduled=true;
 setTimeout(()=>{strictNativePreparationScheduled=false;void drainStrictNativePreviewPreparation();},0);return true;
}
async function drainStrictNativePreviewPreparation(){
 if(strictNativePreparationRun||sharedOrdinaryVisualRun||ordinarySaveHandoffPending||activeNativeUiRenderTicket!==null||pdfPreviewSaveReserved()||loading||cancelled||syntheticPublic||__LITE__)return;
 const item=nextStrictNativePreviewPreparation(jobs,strictNativePreparationStates,strictNativePageReady);if(!item)return;
 const {job:j,doc,page,pages}=item;
 // Prepare each required source metadata section before painting any owner,
 // so loading an adjacent exact page cannot supersede an active renderer.
 const owner=()=>jobs.includes(j)&&j.doc===doc&&!cancelled&&!j.error&&j.glossary===activeGlossary(j)&&!pdfPreviewSaveReserved();
 let state=strictNativePreparationStates.get(j);if(state?.doc!==doc){state={doc,held:new Map()};strictNativePreparationStates.set(j,state);}
 const epoch=nativeSelectionEpoch,run={job:j,page};strictNativePreparationRun=run;
 let generation;
 // A source hydrate refusal is terminal only for the exact current
 // owner/body/figure graph. An interrupted user selection may resume.
 const holdPreparation=()=>{
  if(nativeSelectionEpoch!==epoch||!owner())return;
  const refs=pages.map(p=>[doc.sections[p-1],j.sections[p-1],j.imageSections[p-1]]),revision=coverageRevision(j);
  const current=()=>{try{const now=coverageRevision(j);return owner()&&Array.isArray(now)&&Array.isArray(revision)&&now.length===revision.length&&now.every((v,i)=>v===revision[i])&&pages.every((p,i)=>doc.sections[p-1]===refs[i][0]&&j.sections[p-1]===refs[i][1]&&j.imageSections[p-1]===refs[i][2])&&(!generation||generation.current());}catch{return false;}};
  if(current())state.held.set(page,{current});
 };

 try{
  for(const p of pages)if(!await ensureOrdinaryVisualSource(j,doc,p)||!owner()){holdPreparation();return;}

  if(doc.nativePreviewPreparationReady(page))return;
  generation=capturePdfPageRenderGeneration(j,page,undefined,{figureRevision:()=>coverageRevision(j)});
  if(!generation?.current()||!owner()||nativeSelectionEpoch!==epoch||activeNativeUiRenderTicket!==null)return;
  const surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal',
   adaptive=prepareOrdinaryAdaptivePreviewCover(j,page,surface),damaged=prepareReviewedDamagedExportCover(j,page);
  const frame=await getPdfDirectPreview(j,page,()=>[document.createElement('canvas'),document.createElement('canvas')],{
   nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:!fullSopOffline,background:true,
   ...(!fullSopOffline?{retainedOrdinaryBlocked:ordinaryArchiveReadOptions(j).blocked,retainedOrdinaryTerms:termsFor(j),retainedOrdinarySplitReadings:nativeSplitClipReadings.get(j.sections[page-1])??[]}:{}),
   nativeOrdinaryAdaptiveCover:adaptive,nativeReviewedDamagedCover:damaged,
   nativeNormalPreviewReady:()=>{},figureRevision:()=>coverageRevision(j),
   uiCurrent:owner,uiPhase:()=>{},shouldStop:()=>!owner(),
  });
  if(owner()&&nativeSelectionEpoch===epoch&&generation.current()&&(!frame?.generation?.current()||!doc.nativePreviewPreparationReady(page)))holdPreparation();
 }catch{
  holdPreparation();
 }finally{
  if(strictNativePreparationRun===run)strictNativePreparationRun=null;
  if(j===current)setButtons();
  scheduleOrdinaryVisualCompletion(j);
 }
}

// An ordinary Save requested while the selected document is translating
// waits for its own ongoing page outcomes, not the entire batch. No second
// renderer is dispatched; completed and held pages remain the same revision.
async function waitForSelectedOrdinarySavePages(j){
 if(!j?.doc)return true;
 const doc=j.doc;let announced=false;
 while(current===j&&j.doc===doc){
  const run=sharedOrdinaryVisualRun,q=ordinaryVisualCompletionStates.get(j);
  if(!run||!q||q.doc!==doc||!q.generation?.current()||q.attempted.size>=retainedPreviewCount(j,doc))return true;
  if(!announced){announced=true;status('尚有頁面正在翻譯；完成現有工作後直接儲存，不重新翻譯。');}
  await Promise.race([run.promise,run.waitSaveProgress()]);
 }
 return false;
}
// A verified terminal source-reading gap cannot be made correct by
// another Save layout or source-role probe. The background producer owns
// the missing reading. Pure placement holds can still use the native route.
function currentOrdinarySourceHeldForSave(j){
 try{
  const q=ordinaryVisualCompletionStates.get(j),doc=j?.doc;
  if(!doc||q?.doc!==doc||q.generation?.current()!==true)return [];
  const sourceFields=['bodyTranslationMissing','bodyReadingHeld','bodyRequiredReadingCorrections','imageReadingHeld','imageRequiredReadingCorrections','imageUnresolved','retainedReadingNeedsReview'];
  return doc.sections.map(s=>s.p).filter(p=>{
   if(!q.attempted.has(p)||q.complete.has(p))return false;
   const e=q.pageEvidence.get(p);
   if(!e||e.partial===true)return false;
   if(e.imageReviewHeld===true||sourceFields.some(k=>Array.isArray(e[k])&&e[k].length>0))return true;
   if(!Array.isArray(e.bodyUnresolved)||!e.bodyUnresolved.length)return false;
   // Source-complete retained reading still needs independent physical
   // proof; never mistake its raw native unresolved bit for missing Chinese.
   const f=q.frames?.get(p);
   return !(e.rendered===true&&f?.current?.()===true&&f.partial!==true&&f.page===p&&f.sourceSHA===doc.fileDigest&&/^[a-f0-9]{64}$/u.test(e.pngSHA??'')&&/^[a-f0-9]{64}$/u.test(e.originalPNGSHA??'')&&f.pngSHA===e.pngSHA&&f.originalPNGSHA===e.originalPNGSHA&&Array.isArray(e.retainedReadingComplete)&&e.bodyUnresolved.every(i=>Number.isSafeInteger(i)&&i>=0&&e.retainedReadingComplete.includes(i)));
  });
 }catch{return [];}
}
// Automatic repaint/figure refresh is not a user cancellation. Join the
// existing selected page producer while unrelated documents keep their own
// live source and worker leases. Only mount its exact current frame.
async function waitForAutomaticOrdinaryPreviewPage(j,page,run,uiCurrent){
 const doc=j.doc;
 while(sharedOrdinaryVisualRun===run&&j.doc===doc&&uiCurrent()){
  const q=ordinaryVisualCompletionStates.get(j);
  if(q?.doc===doc&&q.generation?.current()&&(q.frames.get(page)?.current()||q.attempted.has(page)))return true;
  const changed=await Promise.race([run.promise.then(()=>false),run.waitSaveProgress().then(()=>true)]);
  if(!changed)return false;
 }
 return false;
}
async function stopOrdinaryVisualCompletion(j,{finishCurrent=false}={}){
 // Save joins the already-dispatched current pages instead of throwing away
 // their work. Stop new admission; drain actual active workers, not all pages
 // and not optional history writes. Other navigation still cancels.
 const run=sharedOrdinaryVisualRun;if(!run){await cancelBackgroundPdfVisualPages(j);return;}
 if(finishCurrent){
  run.pauseForSave=true;run.notify?.();let timer;try{
   const settled=await Promise.race([run.promise.then(()=>true),new Promise(resolve=>{timer=setTimeout(()=>resolve(false),9000);})]);
   if(settled)return;
  }finally{clearTimeout(timer);}
 }
 const reason=finishCurrent?'save-drain':'navigation';abortOrdinaryPreview(run.controller,reason);run.notify?.();await cancelBackgroundPdfVisualPages(null,reason);await run.promise;
}
function scheduleOrdinaryVisualCompletion(j){
 if(ordinarySaveHandoffPending)return;
 if(strictNativePreparationRun||strictNativePreparationScheduled||scheduleStrictNativePreviewPreparation())return;
 if(sharedOrdinaryVisualRun){sharedOrdinaryVisualRun.resumeRequested=true;sharedOrdinaryVisualRun.notify?.();return;}
 if(ordinaryVisualScheduled||activeNativeUiRenderTicket!==null||pdfPreviewSaveReserved()||!jobs.some(ordinaryVisualCompletionEligible))return;
 ordinaryVisualScheduled=true;setTimeout(()=>{ordinaryVisualScheduled=false;void drainSharedOrdinaryVisualCompletion();},0);
}
async function ensureOrdinaryVisualSource(j,doc,page=1){
 if(!j.lazyDraftPrior||j.lazyPreparedPages?.has(page))return true;
 const prior=j.lazyDraftPrior;let rec=ordinaryVisualSourcePreparations.get(j);
 if(!rec||rec.doc!==doc||rec.prior!==prior){rec={doc,prior,tail:Promise.resolve(),pages:new Map()};ordinaryVisualSourcePreparations.set(j,rec);}
 if(rec.pages.has(page))return rec.pages.get(page);
 const started=performance.now(),task={doc,prior,page};
 const report=state=>{j.ordinaryVisualPrepare={doc,state,elapsed:Math.round(performance.now()-started)};const tab=[...$('queue').querySelectorAll('.doc-tab')].find(b=>b.dataset.job===j.id);if(tab){tab.dataset.visualPrepare=state;tab.dataset.visualPrepareMs=String(j.ordinaryVisualPrepare.elapsed);}};
 const promise=rec.tail.then(async()=>{
  if(j.doc!==doc||j.lazyDraftPrior!==prior)return false;
  if(j.lazyPreparedPages?.has(page))return true;
  ordinaryVisualPreparationActive.add(task);report('source-preparing');
  try{const ok=await prepareLazyDraftPage(j,page,{all:false,maxWidth:1});report(ok?'source-ready':'source-held');return ok;}catch(error){report('source-held');throw error;}finally{ordinaryVisualPreparationActive.delete(task);sharedOrdinaryVisualRun?.notify?.();}
 }).finally(()=>{rec.pages.delete(page);if(!rec.pages.size&&ordinaryVisualSourcePreparations.get(j)===rec)ordinaryVisualSourcePreparations.delete(j);sharedOrdinaryVisualRun?.notify?.();});
 rec.pages.set(page,promise);rec.tail=promise.catch(()=>false);return promise;
}
async function prepareSharedOrdinaryVisualJob(j,run){
 if(!ordinaryVisualCompletionEligible(j))return null;
 const doc=j.doc,q=ensureOrdinaryVisualQueue(j);
 if(q.generation?.current())publishOrdinaryVisualCompletion(j,q,{validate:true});
 if(q.attempted.size===retainedPreviewCount(j,doc))return null;
 const owner=()=>ordinaryVisualCompletionStates.get(j)===q&&j.doc===doc&&jobs.includes(j),operation=()=>owner()&&!run.controller.signal.aborted&&ordinaryVisualCompletionEligible(j);
 const archive=j.bundledDraftPrior??j.lazyDraftPrior,hasSelectedArchive=archive?.completedFramePages?.some(page=>retainedPreviewIncludes(j,page));
 const initialSourcePage=firstOrdinarySelectedSourcePage(j,retainedPreviewFirst(j,j===current?Math.max(1,Number($('pdf-compare-page').value)||1):1));
 if(!hasSelectedArchive&&initialSourcePage!==null&&!await ensureOrdinaryVisualSource(j,doc,initialSourcePage))return null;
 if(!operation())return null;
 q.generation??=captureOrdinaryVisualQueueGeneration(j,coverageRevision);if(!q.generation?.current())return null;
 const stable=()=>owner()&&q.generation.current()===true,live=()=>operation()&&stable();
  let history=null;
  if(!fullSopOffline&&historyOption.checkbox.checked&&historyStore?.readVisualPage&&historyStore?.saveVisualPage){
   try{const identity=await historyIdentity(j),existing=identity&&await historyStore.get(identity);if(existing?.record&&existing.generation===j.historyGeneration&&live()){
    const {createVisualPageHistory}=await import('./visual-page-history.mjs');history=createVisualPageHistory({job:j,store:historyStore,identity,generation:j.historyGeneration,current:stable,pageCurrent:page=>capturePdfPageRenderGeneration(j,page,undefined,{figureRevision:()=>coverageRevision(j)})?.current,observe:(page,stage)=>{if(stable()){q.persistence.set(page,stage);publishOrdinaryVisualCompletion(j,q);}},readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({doc,page,body,readings:nativeParagraphReadings.get(body)??[],current:stable,...ordinaryArchiveReadOptions(j)})});}}
   catch{/* reading history cannot invalidate genuine snapshots */}
  }

 if(!live())return null;
 q.run=run;q.visualHistory=history;return {j,doc,q,stable,live,history,archive:j.bundledDraftPrior??j.lazyDraftPrior,stageEvidence:new Map(),preparedGroups:new Map()};
}
async function drainSharedOrdinaryVisualCompletion(){
 if(ordinarySaveHandoffPending||sharedOrdinaryVisualRun||activeNativeUiRenderTicket!==null||pdfPreviewSaveReserved())return;
 const controller=new AbortController();let notify,notifySave;let changed=new Promise(r=>{notify=r;}),saveProgress=new Promise(r=>{notifySave=r;});const run={controller,promise:null,notify:()=>{notify();changed=new Promise(r=>{notify=r;});},waitSaveProgress:()=>saveProgress,notifySaveProgress:()=>{notifySave();saveProgress=new Promise(r=>{notifySave=r;});}};sharedOrdinaryVisualRun=run;
 const live=()=>sharedOrdinaryVisualRun===run&&!controller.signal.aborted&&!cancelled&&(!loading||ordinaryMultiFileAdmission)&&activeNativeUiRenderTicket===null&&!pdfPreviewSaveReserved();
 const prepared=new Map(),preparing=new Map(),failed=new Set();
 run.promise=(async()=>{
  const resources=createAdaptivePageWorkController({pages:jobs.reduce((n,j)=>n+(j.doc?.sections?.length??j.earlyDraft?.prior.body.length??0),0),bytes:jobs.reduce((n,j)=>n+j.file.size,0),cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,capacityKind:'shared-visual',signal:controller.signal});
  const admit=()=>{
   if(run.pauseForSave)return;
   for(const [j,e] of prepared)if(!e.stable()){if(e.q.run===run)e.q.run=null;prepared.delete(j);}
   const {ceiling,width}=resources.snapshot();ordinarySharedVisualCeiling=ceiling;const otherPreparations=Math.max(0,ordinaryVisualPreparationActive.size-preparing.size),slots=Math.max(0,width-bodyWorkOwners.size-earlyImageWorkResources.count-ordinaryVisualActiveResources.count-otherPreparations-ordinaryArchivePreparationJobs.size-ordinaryInitialReadOwners.size);
   for(const j of jobs.filter(ordinaryVisualCompletionEligible).sort((a,b)=>Number(b===current)-Number(a===current))){
    if(!live()||preparing.size>=slots||prepared.has(j)||failed.has(j)||preparing.has(j))continue;
    let task;task=prepareSharedOrdinaryVisualJob(j,run).then(entry=>{if(live()&&entry)prepared.set(j,entry);else if(live())failed.add(j);},()=>{if(live())failed.add(j);}).finally(()=>{if(preparing.get(j)===task)preparing.delete(j);run.notify();if(sharedOrdinaryVisualRun!==run&&jobs.includes(j))scheduleOrdinaryVisualCompletion(j);});preparing.set(j,task);
   }
  };
  if(!live())return;
  const batchToken=beginBackgroundPdfVisualBatch({jobCurrent:j=>prepared.get(j)?.live()===true,current:live,signal:controller.signal,maximumWorkers:resources.snapshot().ceiling});if(!batchToken)return;
  const surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal',batchLive=()=>live()&&backgroundPdfVisualBatchCurrent(batchToken);
  try{await runSharedOrdinaryVisualCompletion({controller:resources,current:batchLive,selected:()=>current,maximumActive:()=>Math.max(0,resources.snapshot().ceiling-bodyWorkOwners.size-earlyImageWorkResources.count-ordinaryVisualPreparationActive.size-ordinaryArchivePreparationJobs.size-ordinaryInitialReadOwners.size),refresh:admit,waitForChange:()=>changed,waitWhenEmpty:()=>run.pauseForSave?null:preparing.size||((ordinaryArchivePreparationJobs.size||ordinaryInitialReadOwners.size||bodyWorkOwners.size||earlyImageWorkResources.count||ordinaryVisualPreparationActive.size)&&jobs.some(j=>ordinaryVisualCompletionEligible(j)&&(!prepared.has(j)||prepared.get(j).q.attempted.size<retainedPreviewCount(j,prepared.get(j).doc))))?changed:null,onActive:e=>{ordinaryVisualActiveResources=e;scheduleUnselectedPartialArchives();},
   work:()=>run.pauseForSave?[]:[...prepared.values()].filter(entry=>entry.live()).flatMap(entry=>{reopenChangedOrdinaryHeldAttempts(entry.q,entry.j);return entry.doc.sections.filter(s=>retainedPreviewIncludes(entry.j,s.p)&&ordinaryCommittedPageReady(entry.j,s.p)&&!entry.q.attempted.has(s.p)).map(s=>({job:entry.j,page:s.p,priority:entry.j===current&&s.p===Number($('pdf-compare-page').value)?0:s.p,cost:nativePageWorkCost(entry.doc,s.p-1),current:entry.live,entry}));}),
   capture:async(item,workCurrent)=>{
    const {j,doc,q,stable,live,history,archive,stageEvidence}=item.entry,page=item.page;
    if(!live())return null;
    q.attemptInputs.set(page,captureOrdinaryHeldAttemptInput(j,page));
    if(ordinarySelectedPrimaryHeld(j,page)){stageEvidence.set(page,[{stage:'primary-source-held',elapsedMs:0}]);return null;}
    // Repair an independently required current source reading *before* any
    // current paint/history lease. Unchanged prior pages take the old fast
    // archive path without parsing or re-rendering. Hydration may itself
    // install the exact current correction, so recheck only this page.
    let repairedCurrent=0,sourcePrepared=false;const preflightStarted=performance.now(),preflightStages=[];stageEvidence.set(page,preflightStages);const preflightNote=stage=>preflightStages.push({stage,elapsedMs:Math.round(performance.now()-preflightStarted)});const preflightTerms=termsFor(j),preflightScope=memoryScopeFor(j),preflightExact=fileCorrectionScope(scopeFor(j),doc.fileDigest),blockedRequired=(source,i)=>sourceConflictFor(source,j.docConsumables,preflightTerms)||findScopedCorrection(corrections,preflightScope,source)!==null||findScopedCorrection(corrections,preflightExact,source)!==null||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),preflightScope,preflightExact,source);
    if(ordinaryRequiredBodyRepairPlan({body:j.sections[page-1],terms:preflightTerms,blocked:blockedRequired,edition:doc.fileDigest,page}).length){
     preflightNote('preflight-source-entered');
     sourcePrepared=await ensureOrdinaryVisualSource(j,doc,page);
     if(!sourcePrepared||!live()||!workCurrent()){preflightNote('preflight-source-held');return null;}
     preflightNote('preflight-source-ready');
     repairedCurrent=applyOrdinaryRequiredBodyRepairs({body:j.sections[page-1],section:doc.sections[page-1],terms:preflightTerms,blocked:blockedRequired,edition:doc.fileDigest,current:()=>live()&&workCurrent()}).length;
     preflightNote(repairedCurrent?'ordinary-current-reading-repaired':'preflight-owner-unchanged');
    }
    if(!repairedCurrent&&archive?.completedFramePages?.includes(page)){
     const f=await currentOrdinaryArchiveReader.read(j,page,{current:()=>live()&&workCurrent()});
     if(f?.current()&&workCurrent())return f;
    }
    const old=repairedCurrent?null:await history?.read(page);if(old?.current()&&workCurrent())return old;
    if(!sourcePrepared&&!await ensureOrdinaryVisualSource(j,doc,page)||!live()||!workCurrent()){preflightNote('preflight-source-held');return null;}
    const pageStart=preflightStarted,stages=preflightStages;let lastPublished=-Infinity;
    const observe=entry=>{if(!entry)return;appendOrdinaryVisualStageEvidence(stages,entry);if(entry.elapsedMs-lastPublished>=500||entry.stage.endsWith('-end')){lastPublished=entry.elapsedMs;const tab=[...$('queue').querySelectorAll('.doc-tab')].find(b=>b.dataset.job===j.id);if(tab)tab.dataset.visualActivePhase=JSON.stringify({page,...entry});}};
    observe({stage:'owner-cover-start',elapsedMs:Math.round(performance.now()-pageStart)});const cover=prepareOrdinaryAdaptivePreviewCover(j,page,surface);if(cover?.supplementalGroups)item.entry.preparedGroups.set(page,cover.supplementalGroups);observe({stage:'owner-cover-end',elapsedMs:Math.round(performance.now()-pageStart)});
    const damagedCover=prepareReviewedDamagedExportCover(j,page,stage=>observe({stage,elapsedMs:Math.round(performance.now()-pageStart)}));observe({stage:'damaged-cover-end',elapsedMs:Math.round(performance.now()-pageStart)});
    q.attemptInputs.set(page,captureOrdinaryHeldAttemptInput(j,page));
    return captureBackgroundPdfVisualPage({job:j,page,allocate:()=>[document.createElement('canvas'),document.createElement('canvas')],figureRevision:()=>coverageRevision(j),cover,damagedCover,retainedOrdinaryBlocked:ordinaryArchiveReadOptions(j).blocked,retainedOrdinaryTerms:termsFor(j),retainedOrdinarySplitReadings:nativeSplitClipReadings.get(j.sections[page-1])??[],current:()=>live()&&workCurrent(),pageCurrent:stable,signal:controller.signal,batchToken,onProgress:async frame=>{if(!live()||frame?.partial!==true||!Array.isArray(frame.rows))return;const old=q.frames.get(page);if(old&&(!old.partial||old.rows.length>=frame.rows.length))return;
      const evidence=ordinaryVisualPartialEvidence(page,frame,doc.fileDigest,performance.now()-pageStart,stages);if(!evidence)return;
      if(q.mountedVisualDraftFrames?.get(page)!==frame)q.mountedVisualDraftFrames?.delete(page);q.projectedFrameBodies?.delete(page);q.frames.set(page,frame);q.firstMs??=Math.round(performance.now()-q.started);noteOrdinaryVisualPageEvidence(q,page,evidence);publishOrdinaryVisualCompletion(j,q);
     },workerObserve:event=>{if(live())observe(ordinaryVisualStageEvidence(event,performance.now()-pageStart));}});

   },onPage:async(item,frame,{peak,elapsedMs})=>{
    const {j,doc,q,stable,live,history,stageEvidence}=item.entry,page=item.page;
    if(!live())return;run.progressed=true;q.peak=Math.max(q.peak,peak);
    if(frame&&publishCurrentOrdinaryArchive(j,q,page,frame,elapsedMs))return;
    q.attempted.add(page);q.pendingImage?.set(page,Boolean(j.publicTechnicalImagePending?.has(page)));
    const currentTerms=termsFor(j),currentScope=memoryScopeFor(j),currentExactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest),rawBody=j.sections[page-1],image=j.imageSections[page-1]??(!j.autoOcr&&!doc.illustratedPages?.length?{lines:[],result:[]}:null),verifiedArchive=readVerifiedInstalledVisualArchive(frame?.archiveReceipt,{page,body:rawBody,image});
    const nativeProjection=verifiedArchive?null:captureOrdinaryVisualReadingBody({doc,page,body:rawBody,readings:nativeParagraphReadings.get(rawBody)??[],current:stable}),supplement=verifiedArchive?null:captureOrdinarySupplementVisualBody({doc,section:doc.sections[page-1],body:rawBody,terms:currentTerms,rows:frame?.rows??[],current:stable,preparedGroups:item.entry.preparedGroups.get(page)}),baseProjection=supplement??nativeProjection,mountedProjection=!verifiedArchive&&frame&&isCapturedVisualDraftFrame(frame)?captureOrdinaryMountedRecoveredVisualBody({doc,page,frame,body:rawBody,baseProjection,terms:currentTerms,readings:nativeSplitClipReadings.get(rawBody)??[],current:stable,blocked:source=>findScopedCorrection(corrections,currentScope,source)!==null||findScopedCorrection(corrections,currentExactScope,source)!==null}):null,projected=mountedProjection??baseProjection,body=projected?.current()?projected.effective:rawBody;
    if(verifiedArchive?.current()){j.publicTechnicalImagePending?.delete(page);q.pendingImage?.set(page,false);}
    const rawFrame=frame,visible=frame&&projected?.current()?(narrowCapturedVisualDraftFrameCurrent(frame,projected.current)??Object.freeze({...frame,current:()=>rawFrame.current()&&projected.current()})):frame;
    // Use this exact source-proved effective body at the later actual Save;
    // raw OCR/native member flags are still retained independently. Neither
    // the projected body nor a structural frame copy confers Save authority.
    if(visible&&visible!==rawFrame&&isCapturedVisualDraftFrame(visible)&&projected?.current())(q.projectedFrameBodies??=new Map()).set(page,Object.freeze({frame:visible,rawBody,body:projected.effective,current:projected.current}));
    else q.projectedFrameBodies?.delete(page);
    const retainedMainProjection=!verifiedArchive&&(nativeSplitClipReadings.get(rawBody)?.length||hasCurrentApprovedNativeWholeRecipe(doc,page))?mainBodyProjection(j,rawBody,{includeRaw:false}):null;
    const inspectionInputs=verifiedArchive?null:{page,body,image,nativeSection:doc.sections[page-1],nativeDocumentRef:doc,terms:currentTerms,requiredOverride:source=>findScopedCorrection(corrections,currentScope,source)!==null||findScopedCorrection(corrections,currentExactScope,source)!==null,elapsedMs,stages:stageEvidence.get(page),requiredWholeGroups:item.entry.preparedGroups.get(page)??[],retainedReading:[...readCurrentRetainedOrdinaryGroups({doc,page,body:j.sections,current:stable}),...readNativeMainSplitReadingEvidence(retainedMainProjection,doc,rawBody,page,stable),...readNativeMainApprovedWholeReadingEvidence(retainedMainProjection,doc,rawBody,page,stable)]};
    const inspection=verifiedArchive?null:inspectOrdinaryVisualPage({...inspectionInputs,frame:visible??q.frames.get(page)});
    noteOrdinaryVisualPageEvidence(q,page,verifiedArchive?{...verifiedArchive.evidence,elapsedMs:Math.round(elapsedMs)}:inspection.evidence);
    if(visible?.current()){if(q.mountedVisualDraftFrames?.get(page)!==visible)q.mountedVisualDraftFrames?.delete(page);q.frames.set(page,visible);if(verifiedArchive?.current()||!j.publicTechnicalImagePending?.has(page)&&inspection?.complete&&inspection.current()){
      q.complete.add(page);
      if(!verifiedArchive&&inspection?.current()&&isCapturedVisualDraftFrame(visible))(q.currentFreshCompleteInspectionInputs??=new Map()).set(page,Object.freeze({frame:visible,rawBody,image,section:doc.sections[page-1],proof:inspection,inputs:inspectionInputs,evidence:q.pageEvidence.get(page)}));
      else q.currentFreshCompleteInspectionInputs?.delete(page);
      // Keep the actual private complete inspection and the exact hydrated
      // original control-source lease, separate from installed archives.
      const sourceProof=!verifiedArchive&&inspection?.complete&&readFreshReviewedGraphicSourceCoverage(image,{doc,page,revision:coverageRevision(j)}),uiProof=sourceProof?.complete===true&&readFreshReviewedUISourceCells(image,{doc,page});
      if(!fullSopOffline&&sourceProof?.current()&&uiProof?.current()&&inspection.current()&&isCapturedVisualDraftFrame(visible)){
       (q.currentFreshUIFrameProofs??=new Map()).set(page,Object.freeze({frame:visible,proof:inspection,sourceProof,uiProof,rawBody,image,section:doc.sections[page-1]}));
      }else q.currentFreshUIFrameProofs?.delete(page);
      if(fullSopOffline&&currentAuthenticatedPartialSopArchive(j)?.heldPages.includes(page)&&!verifiedArchive&&inspection?.current()&&isCapturedVisualDraftFrame(visible)){
       (q.freshSopFrames??=new Map()).set(page,Object.freeze({frame:visible,proof:inspection,body:rawBody,image}));
      }else if(!fullSopOffline)scheduleCanonicalPageCapture(j,q,page,visible,rawBody,body,image,verifiedArchive??inspection,!!verifiedArchive);
     }else if(!fullSopOffline&&inspection?.current()&&(inspection.complete===false||j.publicTechnicalImagePending?.has(page))&&publisherPageCapture.checkpointRequested(j.retainedPreviewPlan)){
      publisherPageCapture.scheduleCheckpoint({job:j,queue:q,page,frame:visible,rawBody,body,image,proof:inspection,recipe:historyRecipe(),queueCurrent:()=>ordinaryVisualCompletionStates.get(j)===q,notify:()=>{if(ordinaryVisualCompletionStates.get(j)===q)publishOrdinaryVisualCompletion(j,q);}});
     }
     q.firstMs??=Math.round(performance.now()-q.started);
     // User-controlled local history is independent of the complete page
     // evidence and the opt-in public local publisher capture.
     if(frame.reusedArchive)q.persistence.set(page,verifiedArchive?'installed-archive':'history-reused');
     else if(!history)q.persistence.set(page,'disabled');
     else if(frame.partial)q.persistence.set(page,'not-written');
     else {q.persistence.set(page,'pending');q.writes=q.writes.then(()=>{if(frame.current()&&stable())return history.write(frame);if(stable()){q.persistence.set(page,'frame-held');publishOrdinaryVisualCompletion(j,q);}return false;}).catch(()=>{if(stable()){q.persistence.set(page,'exception');publishOrdinaryVisualCompletion(j,q);}return false;});}
    }else q.persistence.set(page,'not-written');
    publishOrdinaryVisualCompletion(j,q);


   }});
  }finally{await finishBackgroundPdfVisualBatch(batchToken);}
 })().catch(()=>{}).finally(async()=>{
  for(const {j,q} of prepared.values()){if(q.run===run)q.run=null;if(!run.pauseForSave)await q.writes.catch(()=>false);if(q.generation?.current())publishOrdinaryVisualCompletion(j,q);}
  if(sharedOrdinaryVisualRun!==run)return;
  sharedOrdinaryVisualRun=null;ordinarySharedVisualCeiling=null;scheduleUnselectedPartialArchives();scheduleStrictNativePreviewPreparation();
  if(!ordinarySaveHandoffPending&&!controller.signal.aborted&&activeNativeUiRenderTicket===null&&!pdfPreviewSaveReserved()){
   // A ready page may arrive while the old run is draining or paused for a
   // now-released Save. A prepared job is not a fully attempted document.
   // Retain genuine terminal holds; do not spin when no work could progress.
   const pending=jobs.some(j=>{
    if(!ordinaryVisualCompletionEligible(j)||failed.has(j))return false;
    if(run.progressed!==true&&run.pauseForSave!==true&&run.resumeRequested!==true)return false;
    const entry=prepared.get(j);if(!entry)return true;
    return entry.doc===j.doc&&entry.stable()&&entry.q.generation?.current()===true&&entry.doc.sections.some(s=>retainedPreviewIncludes(j,s.p)&&ordinaryCommittedPageReady(j,s.p)&&!entry.q.attempted.has(s.p));
   });
   if(pending)scheduleOrdinaryVisualCompletion();
   else scheduleNativePlacementVerification(current);
  }
 });
 await run.promise;
}
// Source-reviewed controls are not a native Save approval. Their own
// current physical completion proof and original source lease together can
// authorize reuse of that exact visual frame, not other pages or source roles.
function currentFreshReviewedUIVisualFrame(j,q,page){
 try{
  const doc=j?.doc,r=q?.currentFreshUIFrameProofs?.get(page),f=r?.frame,e=r?.proof?.evidence;
  if(!doc||!q||ordinaryVisualCompletionStates.get(j)!==q||q.doc!==doc||q.generation?.current()!==true||fullSopOffline||syntheticPublic||__LITE__||j.reviewedAtlas||hasSourceReviewedRaster(j)||doc.requiresCurrentNativePreview?.(page)===true||j.publicTechnicalImagePending?.has(page)||!q.complete.has(page)||!r||q.frames.get(page)!==f||q.pageEvidence.get(page)!==e||r.rawBody!==j.sections[page-1]||r.image!==j.imageSections[page-1]||r.section!==doc.sections[page-1]||!isCapturedVisualDraftFrame(f)||f.page!==page||f.sourceSHA!==doc.fileDigest||f.sourceOnly!==true||f.saveVerified!==false||f.partial===true||f.current()!==true||r.proof.complete!==true||r.proof.current()!==true||r.sourceProof.complete!==true||r.sourceProof.current()!==true||r.uiProof.current()!==true||e.page!==page||e.rendered!==true||e.partial===true||e.pngSHA!==f.pngSHA||e.originalPNGSHA!==f.originalPNGSHA||e.imageReviewHeld!==false||!Array.isArray(e.holds)||e.holds.length)return null;
  return f;
 }catch{return null;}
}
function currentOrdinaryCapturedMountInput(j,q,p){
 const frame=q?.frames.get(p),rawBody=j.sections?.[p-1],projection=q?.projectedFrameBodies?.get(p),body=projection&&projection.frame===frame&&projection.rawBody===rawBody&&projection.current()===true?projection.body:rawBody;
 // These ordinary frames never stand in for explicit protected source
 // ownership or an authenticated strict native/SOP output.
 const protectedSource=!frame||fullSopOffline||!!j.reviewedAtlas||hasSourceReviewedRaster(j)||!!j.imageSections[p-1]?.publicImageSourceReadings?.length||j.doc.requiresCurrentNativePreview?.(p)===true;
 return {queue:q,page:p,body,image:j.imageSections[p-1],section:j.doc.sections[p-1],edition:j.doc.fileDigest,evidence:q?.pageEvidence?.get(p),protectedSource};
}
async function mountOrdinaryVisualCompletionFrame(j,p,stage,uiCurrent,{explicitSelection=false}={}){
 const q=ordinaryVisualCompletionStates.get(j);if(!q?.generation?.current())return false;
 const f=q.frames.get(p);if(f&&!f.current()){q.frames.delete(p);q.mountedVisualDraftFrames?.delete(p);q.projectedFrameBodies?.delete(p);q.complete.delete(p);q.attempted.delete(p);q.pageEvidence.delete(p);q.strictPreviewPages.delete(p);q.persistence?.delete(p);q.publisher?.delete(p);q.publisherRefusal?.delete(p);publishOrdinaryVisualCompletion(j,q);return false;}if(!f||!uiCurrent())return false;
 // Ordinary page/tab selection does not request native Save. A current
 // privately issued exact source-derived frame must mount its actual
 // target pixels rather than fall into the unrelated native preview route.
 // Existing non-archive explicit selection keeps its strict proof route.
 const inputs=currentOrdinaryCapturedMountInput(j,q,p);
 const route=currentFreshReviewedUIVisualFrame(j,q,p)===f?'source-derived-captured':resolveOrdinaryArchiveMountRoute({...inputs,frame:f,explicitSelection});
 if(route==='stale')return false;
 if(route==='source-derived-captured')q.strictPreviewPages.set(p,false); // prior source intent is not a native proof or a different visual frame
 if(route==='strict-native-probe'&&typeof j.doc.hasCurrentStrictNativeSaveRoute==='function'){
  if(!q.strictPreviewPages.has(p)){const strict=await j.doc.hasCurrentStrictNativeSaveRoute({page:p,current:()=>uiCurrent()&&f.current()&&q.generation.current(),damagedCover:prepareReviewedDamagedExportCover(j,p)});if(!uiCurrent()||!f.current()||strict===null)return false;q.strictPreviewPages.set(p,strict===true);}
  if(q.strictPreviewPages.get(p)){q.mountedVisualDraftFrames?.delete(p);return false;}
 }
 // The same private source/physical frame lease must follow the actual
 // mounted canvases. SOP validates this lease before publishing the next
 // bitmap; attaching an unbound canvas causes an endless background remount.
 let before,after;try{
  const pageGeneration=capturePdfPageRenderGeneration(j,p,undefined,{figureRevision:()=>coverageRevision(j)});
  if(!pageGeneration?.current())return false;
  const generation=combineMountedPageRenderGenerations(pageGeneration,Object.freeze({current:()=>uiCurrent()&&ordinaryVisualCompletionStates.get(j)===q&&q.frames.get(p)===f&&q.generation?.current()===true&&f.current()===true}));
  if(!generation.current())return false;
  [before,after]=await Promise.all([f.originalPNG,f.png].map(bytes=>createImageBitmap(new Blob([bytes],{type:'image/png'}))));
  if(!generation.current()||before.width!==f.canvasWidth||before.height!==f.canvasHeight||after.width!==f.canvasWidth||after.height!==f.canvasHeight)return false;
  const canvases=[['pdf-compare-before',before],['pdf-compare-after',after]].map(([id,image])=>{const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);canvas.id=id;bindCommittedRenderFrame(canvas,generation);return canvas;});
  if(!generation.current())return false;
  for(const canvas of canvases)$(canvas.id).replaceWith(canvas);
  if(!generation.current())return false;
  for(const key of Object.keys(stage.dataset))delete stage.dataset[key];
  stage.dataset.region='false';stage.dataset.ready='true';stage.dataset.page=String(p);stage.dataset.imagesReady='true';stage.dataset.updating='false';stage.dataset.nativeProofDeferred='true';stage.dataset.visualDraftSnapshot='true';stage.dataset.renderPath='visual-draft-snapshot';
  delete stage.dataset.nativeBodyOnly;delete stage.dataset.atomicPrimaryProof;delete stage.dataset.reviewedSingletonStage;
  stage.dataset.mountedVisualFrameSHA=f.pngSHA;stage.dataset.mountedVisualOriginalSHA=f.originalPNGSHA;
  (q.mountedVisualDraftFrames??=new Map()).set(p,f);q.currentNonSnapshotDisplays?.delete(p);q.currentDirectMountedSnapshots?.delete(p);
  stage.dataset.pageNote=q.complete.has(p)?'本頁繁中原位草稿已完成，可以框選對照。':'本頁目前原位草稿已就緒，仍有文字或圖字待處理。';$('pdf-compare-note').textContent=stage.dataset.pageNote;setButtons();return true;
 }catch{return false;}finally{before?.close();after?.close();}
}

// Publishing a newer independently checked owner checkpoint or final frame
// must replace the exact selected mounted snapshot, not only update the queue.
// Keep the last visible canvas while its successor is decoded; actual Save
// continues to require the new mounted/current frame identity.
function refreshMountedOrdinarySnapshot(j,q){
 const stage=$('pdf-compare-stage'),page=Number($('pdf-compare-page').value),f=q?.frames.get(page);
 const selected=()=>current===j&&compareJob===j&&ordinaryVisualCompletionStates.get(j)===q&&q.generation?.current()===true&&stage.dataset.visualDraftSnapshot==='true'&&stage.dataset.page===String(page)&&Number($('pdf-compare-page').value)===page&&!cancelled&&!ordinarySaveHandoffPending&&!ordinarySaveWaitingJob&&!pdfPreviewSaveReserved()&&activeNativeUiRenderTicket===null;
 if(!selected()||!f?.current()||q.mountedVisualDraftFrames?.get(page)===f)return false;
 const old=q.pendingSelectedSnapshotMount;if(old?.frame===f&&old.ticket===compareTicket)return true;
 const ticket=++compareTicket,pending={frame:f,ticket};q.pendingSelectedSnapshotMount=pending;stage.dataset.updating='true';setButtons();
 const live=()=>selected()&&compareTicket===ticket&&q.pendingSelectedSnapshotMount===pending&&q.frames.get(page)===f&&f.current();
 void mountOrdinaryVisualCompletionFrame(j,page,stage,live).then(ok=>{
  if(q.pendingSelectedSnapshotMount!==pending)return;
  const active=live();delete q.pendingSelectedSnapshotMount;
  if(!ok&&active){stage.dataset.ready='false';delete stage.dataset.updating;setButtons();}
 }).catch(()=>{if(q.pendingSelectedSnapshotMount===pending){const active=live();delete q.pendingSelectedSnapshotMount;if(active){stage.dataset.ready='false';delete stage.dataset.updating;setButtons();}}});
 return true;
}

function refreshPdfPreviewProgress(j){
  if(compareJob!==j||current!==j)return;
  syncPdfPreviewOptions(j);
  const page=Number($('pdf-compare-page').value),stage=$('pdf-compare-stage');
  if(stage.dataset.visualDraftSnapshot==='true'){const q=ordinaryVisualCompletionStates.get(j),f=q?.frames.get(page);if(f?.current()&&q.generation?.current()){refreshMountedOrdinarySnapshot(j,q);scheduleOrdinaryVisualCompletion(j);return;}delete stage.dataset.visualDraftSnapshot;void renderComparisonPage({preserveVisible:true,background:true});return;}
  if(stage.dataset.ready!=='true'||stage.dataset.page!==String(page)){
    const pending=typeof pendingInitialNativePreview==='undefined'?null:pendingInitialNativePreview;
    if(pending&&j===current&&pending.job===j&&pending.doc===j.doc&&pending.page===page&&pending.ticket===compareTicket&&pending.imagesReady===false&&!pending.superseded&&!previewPageWaitingForImages(j,page)&&!pdfPreviewSaveReserved()){
      pending.superseded=true;void renderComparisonPage({background:true});
    }
    return;
  }
  const hasImages=String(!previewPageWaitingForImages(j,page));
  const committedOriginal=staleOriginalPdfPreview(j,page,stage.dataset,imageOnlyPreviewCurrent);
  if(committedOriginal||stage.dataset.imagesReady!==hasImages){
    if(stage.dataset.updating==='true'||pdfPreviewSaveReserved())return;
    if(stage.dataset.nativeBodyOnly==='true'&&hasImages==='true'){
      const before=$('pdf-compare-before'),pending=pendingMountedBodyPaints.get(before);
      // Let the already committed exact body actually paint once before
      // replacing its ticket with a figure-ready upgrade. No delay beyond
      // the existing first-paint browser boundary, no added rendering.
      if(pending?.live()===true)return;
      if(pending)pendingMountedBodyPaints.delete(before);
      if(!claimNativeBodyOnlyFigureUpgrade(j,page,before,$('pdf-compare-after')))return;
    }else if(stage.dataset.imagesReady==='false'&&hasImages==='true'&&stage.dataset.nativeProofDeferred==='true'){
      if(!claimProvisionalFigureUpgrade(j,page,$('pdf-compare-before'),$('pdf-compare-after'),()=>coverageRevision(j)))return;
    }
    // A complete source-bound native upgrade may still yield to accepted Save.
    // Explicit source routing is not an explicit foreground user gesture.
    if(stage.dataset.updating!=='true')void renderComparisonPage(committedOriginal&&hasImages==='true'?{preserveVisible:true,background:true,explicitSelection:true}:{preserveVisible:true,background:true});
    return;
  }
  if(stage.dataset.nativeProofDeferred==='true'&&hasImages==='true'&&stage.dataset.updating!=='true'&&j===current&&!pdfPreviewSaveReserved()){
    const before=$('pdf-compare-before'),pending=pendingMountedBodyPaints.get(before);
    if(pending?.live()===true)return;
    if(before&&!attemptedDeferredNativeFrames.has(before)){attemptedDeferredNativeFrames.add(before);void renderComparisonPage({preserveVisible:true,background:true});return;}
  }
  if(stage.dataset.updating!=='true'&&!pdfPreviewSaveReserved()&&typeof j.doc.nativeNormalPreviewRevision==='function'&&nativeNormalPreviewUpgradeNeeded(j,page,$('pdf-compare-before'),$('pdf-compare-after'))){void renderComparisonPage({preserveVisible:true,background:true});return;}
  // A new actual committed body/figure/approved cover warrants one
  // automatic physical retry. A stale or held identical candidate does not.
  if(!(stage.dataset.nativeProofDeferred==='true'&&hasImages==='false')&&stage.dataset.updating!=='true'&&!pdfPreviewSaveReserved()&&!__LITE__&&!j.reviewedAtlas&&!hasSourceReviewedRaster(j)&&j===current&&j.glossary===activeGlossary(j)){
    const surface=matchMedia("(max-width: 767px)").matches?"mobile":"normal",cover=prepareOrdinaryAdaptivePreviewCover(j,page,surface);
    if(claimChangedPreviewRepair(j,page,cover,()=>j===current&&compareJob===j&&!pdfPreviewSaveReserved()&&j.glossary===activeGlossary(j)&&Number($('pdf-compare-page').value)===page&&(!cover||cover.current()===true),()=>{const before=$('pdf-compare-before'),after=$('pdf-compare-after'),generation=committedRenderFrameGeneration(before);return generation&&committedRenderFrameCurrent(before,generation)&&committedRenderFrameCurrent(after,generation)?coverageRevision(j):null;})){
      void renderComparisonPage({preserveVisible:true,background:true});return;
    }
  }
  $('pdf-compare-note').textContent=previewPartial(j,page)+(stage.dataset.pageNote??'')+currentNativeCompletionNoteFor(j,page);
}
function offerProgressivePreview(j){
  if(j!==current||!previewReadyCount(j)||$('page-step').checked)return;
  if(compareJob===j){if(!showFullSopPage(j))refreshPdfPreviewProgress(j);if($('pdf-compare-stage').dataset.ready==='true')scheduleOrdinaryVisualCompletion(j);return;}
  if(j.previewWasOpened)return;
  openPdfPreview(j,{automatic:true});
}
const activeGlossary=j=>automaticGlossaryForProfile(j.profile,$('terms').value);
const catalogStamp=map=>JSON.stringify([[...(map??[])].sort(),[...(map?.conflicts??[])].sort()]);
function refreshDocumentCatalog(j){
 if(!j?.doc)return;
 const next=publicCatalog.apply(j.sourceConsumables,j.doc.sections,j.doc.fileDigest);
 if(catalogStamp(next)!==catalogStamp(j.docConsumables)){
  if(j.sections.length||j.imageSections?.length)j.catalogMixed=true;
  j.docConsumables=next;if(j===current)refreshReviewedCrossPageCards();
 }
}
const lexicalResolutionKey=Symbol('document-scoped-terms');
// The same unchanged document/scope lexical result is consumed independently
// by body, figures, native owners and durable learning. Re-resolving hundreds
// of entries in each nested currentness checkpoint starves actual UI work.
// Cache only the intrinsically sealed exact input AND original result; a
// changed/unsupported value uses the original resolver, never a stale map.
const lexicalResolutionMemo=new WeakMap();
const termsFor=(j,stamp=activeGlossary(j))=>{
 const document=j.doc,scope=j.automaticScope;
 const read=()=>({profile:j.profile,defaults:defaultTerms(j.profile),current:stamp,catalogue:j.docConsumables,reviewed:j.reviewedTerms,edition:j.doc?.fileDigest,reviewedAuthoritative:!!verifiedPublicSource(j.doc?.fileDigest)});
 const prior=lexicalResolutionMemo.get(j);
 if(prior&&prior.stamp===stamp&&prior.document===document&&prior.scope===scope&&prior.current())return prior.terms;
 if(prior)lexicalResolutionMemo.delete(j);
 const input=read(),inputCurrent=captureScopedLexicalInputCurrent(read);
 const resolution=resolveScopedLexicalTerms({
  defaults:parseGlossary(input.defaults),current:parseGlossary(input.current),
  catalogue:input.catalogue,reviewed:input.reviewed,
  reviewedAuthoritative:input.reviewedAuthoritative,
 });
 Object.defineProperty(resolution.terms,lexicalResolutionKey,{value:resolution});
 const terms=resolution.terms,resultCurrent=captureScopedLexicalResultCurrent(terms);
 if(inputCurrent&&resultCurrent){
  let valid=true;const current=()=>valid=valid&&j.doc===document&&j.automaticScope===scope&&resultCurrent()&&inputCurrent()&&resultCurrent();
  if(current())lexicalResolutionMemo.set(j,Object.freeze({stamp,document,scope,terms,current}));
 }
 return terms;
};
// The lookup has already validated the public source, scope and wording.
// Only retry a previously failed unit for that same loaded document.
function queueVerifiedTermRetry(digest,sections){
 const job=jobs.find(j=>j.doc?.fileDigest===digest&&j.doc.sections===sections);
 if(!job||job.publicResultRevision||job.resumed||job.reviewedAtlas||$('page-step').checked)return;
 if(!lateEvidenceJobs.has(job)){const before=new Map(job.docConsumables??[]);Object.defineProperties(before,{catalogueWasMixed:{value:job.catalogMixed===true},conflicts:{value:new Set(job.docConsumables?.conflicts??[])}});lateEvidenceJobs.set(job,before);}
 queueMicrotask(()=>{void retrySettledEvidence();});
}
// A late authenticated product family upgrades only an exact unapproved
// local-model kit row. Persist its existing (still draft) relation via the
// same CAS before committing the current reading; no inference or whole-page
// translation runs and the original observedTargetSHA survives.
async function repairLateCatalogueKits(job,before,after,terms,{currentRetrySource,changedPages,shouldStop}){
 const prior=onlineDraftMemory,epoch=memoryEpoch,doc=job.doc,scope=job.automaticScope,profile=job.profile;
 if(fullSopOffline||!memoryOption.checkbox.checked||!vettedMemory||!scope)return;
 const still=()=>!shouldStop()&&onlineDraftMemory===prior&&memoryEpoch===epoch&&job.doc===doc&&job.automaticScope===scope&&job.profile===profile&&memoryOption.checkbox.checked;
 const blocked=item=>{const binding=currentRetrySource(item);return !binding||reviewedMemoryOverride(job,binding.target)||Boolean(sourceConflictFor(item.source,after,terms))||terms.userKeys?.has(item.source.toLowerCase())||findScopedCorrection(corrections,memoryScopeFor(job),item.source)!==null||findScopedCorrection(corrections,fileCorrectionScope(scopeFor(job),doc.fileDigest),item.source)!==null;};
 const plan=await lateVerifiedKitDraftPlan({sections:job.sections,before,after,terms,records:prior,edition:doc.fileDigest,scope,profile,blocked,current:still});
 if(!plan.length)return;
 const rowCurrent=item=>{const binding=currentRetrySource(item);return !!binding&&!blocked(item)&&job.sections[item.section]===item.entry&&item.entry.lines[item.unit]===item.source&&item.entry.result[item.unit]===item.oldTarget&&item.entry.unresolved[item.unit]===false&&binding.target.tr===item.oldTarget;};
 const allowed=()=>still()&&plan.every(rowCurrent);if(!allowed())return;
 let next=prior;
 for(const item of plan){next=await changeLocalObservedDraft(next,{key:item.record.key,expectedTarget:item.oldTarget,action:'edit',target:item.target,terms,maintenance:documentMaintenanceFor(doc)});if(!next||!allowed())return;}
 const bytes=serializeOnlineDraftMemory(next),previous=serializeOnlineDraftMemory(prior);
 let stored;try{stored=await vettedMemory.save({drafts:bytes},{allowed,expected:{drafts:previous}});}catch{return;}
 if(!allowed()||stored?.data?.drafts!==bytes)return;
 const updates=new Map();
 for(const item of plan){const {section,unit,target}=item;let out=updates.get(section);if(!out){const entry=job.sections[section];out={...entry,result:entry.result.slice(),unresolved:entry.unresolved.slice()};updates.set(section,out);}const binding=currentRetrySource(item);binding.target.put(target);out.result[unit]=target;changedPages.add(section+1);}
 for(const [section,out] of updates)job.sections[section]=out;
 onlineDraftMemory=next;queueFolderBackup();refreshMemory();job.compareExport=null;
 if(job===current)refreshReviewedCrossPageCards();
}
async function retrySettledEvidence(){
 if(loading||running||activeBatch||pendingImagePrefetch||cancelled||$('page-step').checked)return;
 for(const [job,before] of lateEvidenceJobs){
  if(!jobs.includes(job)||job.error||job.reviewedAtlas||job.resumed){lateEvidenceJobs.delete(job);continue;}
  if(!finished(job)||awaitingImages(job))continue;
  lateEvidenceJobs.delete(job);
  if(job.glossary!==activeGlossary(job))continue;
  refreshDocumentCatalog(job);
  const after=job.docConsumables??new Map();
  const unresolvedPlan=lateVerifiedTermPlan(job.sections,before,after);
  if(!unresolvedPlan.length&&typeof repairLateCatalogueKits!=='function')continue;
  const controller=new AbortController(), signal=controller.signal;
  const stamp=activeGlossary(job), correctionSnapshot=corrections;
  const terms=termsFor(job,stamp), changedPages=new Set();
  const retryDoc=job.doc, originalCandidates=new Set(retryDoc.sections.flatMap(s=>retryDoc.nativeSplitClipCandidatesAt?.(s.p)??[])), retrySources=new Map();
  const currentRetrySource=({section,unit,source})=>{
   if(job.doc!==retryDoc)return null;
   const page=retryDoc.sections[section],target=page?.units?.[unit];
   if(!target||target.text!==source||originalCandidates.has(target)||retryDoc.nativeSplitClipCandidatesAt?.(page.p)?.includes(target))return null;
   return {page,target};
  };
  const shouldStop=()=>signal.aborted||!jobs.includes(job)||job.doc!==retryDoc||correctionSnapshot!==corrections||activeGlossary(job)!==stamp||job.docConsumables!==after;
  halt=controller;running=job;setButtons();
  try{
   if(typeof repairLateCatalogueKits==='function')await repairLateCatalogueKits(job,before,after,terms,{currentRetrySource,changedPages,shouldStop});
   await retryLateVerifiedTerms(job.sections,before,after,{
    resolve:item=>{
     const {section,source}=item,sourceBinding=currentRetrySource(item);
     if(!sourceBinding||findScopedCorrection(corrections,memoryScopeFor(job),source)!==null)return null;
     retrySources.set(item,sourceBinding);
     const context=maintenanceRenderingContext(job.doc,section,chamberScopeFor(job),undefined,job.cassetteFeedContext,job.automaticScope);
     return sourceConflictFor(source,after,terms)?readPrintedConflict(source,after,terms,(text,reason)=>translateOnDemand(text,signal,requestMeta('late-retry',context,null,reason)),context):renderText(source,terms,(text,reason)=>translateOnDemand(text,signal,requestMeta('late-retry',context,null,reason)),context);
    },
    shouldStop,
    commit:(item,result)=>{
     const {section,unit,source}=item,binding=retrySources.get(item),live=currentRetrySource(item);
     if(!live||!binding||live.page!==binding.page||live.target!==binding.target||sourceConflictFor(source,after,terms)&&!result.sourceConflict)return false;
     const target=live.target;
     const previous=job.sections[section],out={...previous,result:previous.result.slice(),unresolved:previous.unresolved.slice()};
     out.result[unit]=result.text;out.unresolved[unit]=false;
     target.put(result.text);job.sections[section]=out;if(job===current)refreshReviewedCrossPageCards();
     job.incomplete=Math.max(0,(job.incomplete??0)-1);
     if(job.keptOriginalByPage?.[section]>0)job.keptOriginalByPage[section]--;
     job.compareExport=null;changedPages.add(section+1);return true;
    },
   });
  }catch{/* The earlier draft and its unresolved state stay visible. */}
  finally{
   if(halt===controller){halt=null;running=null;}
   redraw();
   if(changedPages.size){
    if(before.catalogueWasMixed===false&&typeof kitCatalogueCurrentForHistory==='function'&&!shouldStop()&&kitCatalogueCurrentForHistory({sections:job.sections,images:job.imageSections,before,after,terms}))job.catalogMixed=false;
    for(const p of changedPages)publishCurrentNativePageCompletion(job,p);
    if(compareJob===job&&changedPages.has(Number($('pdf-compare-page').value)))
     void renderComparisonPage({preserveVisible:true,background:true});
    await saveHistory(job);await saveRepeat(job);
   }
  }
  if(cancelled||loading||running)break;
 }
}
const historyOption=storageOption('history-enabled','paperflow.document-history.v1',{defaultEnabled:true});
const historyStatus=message=>{$('history-status').textContent=message;if(message&&!fullSopOffline)$('history-options').hidden=false;};
let historyStore=null,historyStoredBytes=null;
const historyBootstrap=fullSopOffline?Promise.resolve():openDocumentHistory()
 .then(async h=>{
  historyStore=h;
  if(historyOption.checkbox.checked){
   const snap=await h.snapshot();
   let legacy='';try{legacy=readRepeatStorage(localStorage)?.raw??'';}catch{}
   if(legacy&&!snap.legacyBlocked)await h.migrateLegacy(legacy,{generation:snap.generation});
  }
  await refreshHistory();
 }).catch(()=>historyStatus('無法讀取本機翻譯紀錄；關閉後可能不保留。'));
if(fullSopOffline)$('history-options').hidden=true;
async function refreshHistory(){
 if(fullSopOffline||!historyStore)return;
 const {generation,documents,corruptCount,storedBytes}=await historyStore.snapshot({usage:true});
 historyStoredBytes=storedBytes;
 $('history-options').hidden=!documents.length&&!corruptCount&&!$('history-status').textContent;
 $('history-count').textContent='本機有 '+documents.length+' 份翻譯紀錄。'+(corruptCount?' '+corruptCount+' 筆損壞，已排除，不會套用。':'');
 $('history-list').replaceChildren(...documents.map(doc=>{
  const li=document.createElement('li'),b=document.createElement('button'),remove=document.createElement('button');
  b.type=remove.type='button';b.textContent=doc.name+' · '+(doc.reviewRequired?'需重新翻譯':doc.status==='approved'?'已通過':'待校對草稿');
  b.dataset.historyKey=doc.key;
  b.onclick=async()=>{
   try{
    const reading=await historyStore.read(doc.key);
    if(!reading){historyStatus('找不到有效的紀錄，沒有顯示或套用損壞資料。');return;}
    const wrap=$('history-reading');wrap.replaceChildren();
    const title=document.createElement('h3');title.textContent=reading.name;wrap.append(title,remove);
    if(reading.reviewRequired){
     const explanation=document.createElement('p');explanation.textContent='這份舊譯文可能把「不再使用」翻成「使用」。原紀錄保留，請重新選取同一份原檔，讓新版翻譯後再閱讀或匯出。';
     const reselect=document.createElement('button');reselect.type='button';reselect.textContent='重新選取原檔';reselect.onclick=()=>$('file').click();
     wrap.append(explanation,reselect);return;
    }
    const meta=document.createElement('p');meta.textContent=(reading.status==='approved'?'已通過的譯文。':'這份紀錄含待校對或保留原文。')+
     (reading.exportMeta.lastPage?' 上次看到第 '+reading.exportMeta.lastPage+' 頁。':'')+
     (reading.type==='txt'?' 這裡可直接讀譯文；要下載 TXT，請重新選同一份原檔。':' 這裡可直接讀譯文；原圖、原位預覽和 PDF 匯出要重新選同一份原檔。');wrap.append(meta);
    for(const row of [...reading.sections,...reading.imageSections]){
     const section=document.createElement('section'),heading=document.createElement('h4'),text=document.createElement('pre');
     heading.textContent=row.label;text.textContent=row.result.map((v,i)=>row.unresolved?.[i]?'［該段待補譯］':v).join('\n');
     section.append(heading,text);wrap.append(section);
    }
    if(reading.layout.length){
     const details=document.createElement('details'),label=document.createElement('summary');label.textContent='已保留的排版紀錄（'+reading.layout.length+' 筆）';details.append(label);
     const pre=document.createElement('pre');pre.textContent=reading.layout.map(r=>[r.page?'第 '+r.page+' 頁':'',r.state,r.reason].filter(Boolean).join(' · ')).join('\n');details.append(pre);wrap.append(details);
    }
   }catch{historyStatus('無法讀出這份翻譯紀錄。');}
  };
  remove.textContent='刪除紀錄';remove.onclick=async()=>{
   if(!confirm('將這份譯稿移到回收區？原檔不受影響。'))return;
   try{const synced=await changeHistoryRecycle(backupFolderId=>historyStore.moveToRecycle(doc.key,{generation,backupFolderId}),{retireRepeat:[doc.key]});$('history-reading').replaceChildren();await refreshHistory();void recycleUI?.refresh();historyStatus(synced?'已移到回收區。':'已移到本機回收區；暫存或備份尚未同步，請重新確認。');}
   catch{historyStatus('未確認移入回收區，請重新讀取紀錄。');}
  };
  li.append(b);return li;
 }));
}
const clearHistoryRecords=async(confirmed=false)=>{
 if(!historyStore||!confirmed&&!confirm('所有譯稿移入回收區並清除同檔快取？原檔和詞庫不變。'))return;
 try{
  const snap=await historyStore.snapshot();
  const synced=await changeHistoryRecycle(backupFolderId=>historyStore.moveAllToRecycle({generation:snap.generation,backupFolderId}));
  if(!(await historyStore.snapshot()).legacyBlocked)throw Error('clear readback');
  await clearRepeatStorage(localStorage);
  $('history-reading').replaceChildren();await refreshHistory();void recycleUI?.refresh();historyStatus(synced?'已將文件紀錄移至回收區。':'已移至本機回收區；備份尚未同步。');
 }catch{historyStatus('未能確認文件回收。');}
};
$('history-clear').onclick=()=>clearHistoryRecords(false);
const historyRecipe=()=>document.querySelector('meta[name="paperflow-build"]')?.content;
async function historyIdentity(j,{forRepeat=false}={}){
 if(!historyStore||!forRepeat&&!historyOption.checkbox.checked)return null;
 const recipe=historyRecipe(),fileDigest=j.doc?.fileDigest;
 if(!/^[a-f0-9]{64}$/u.test(recipe??'')||!/^[a-f0-9]{64}$/u.test(fileDigest??''))return null;
 const [key]=await repeatLookupKeys(j,{history:true});
 return key?{key,fileDigest,recipe}:null;
}
// A document removed to recycle or permanently purged must not fall back to
// an older localStorage receipt (even with history saving switched off).
// This does not prevent the ordinary pipeline translating a selected original.
async function historyRepeatAllowed(j){
 if(!historyStore)return true;
 if(!Number.isSafeInteger(j.historyGeneration))return false;
 try{const identity=await historyIdentity(j,{forRepeat:true});if(!identity)return false;
  const state=await historyStore.get(identity);
  return state.generation===j.historyGeneration&&!state.deleted;
 }catch{return false;}
}
async function saveHistory(j,observe){
 const phase=stage=>{try{observe?.(stage);}catch{}};
 phase('history-entered');
 if(fullSopOffline||j.storedQualityHeld||!historyStore||!historyOption.checkbox.checked||!readyDocument(j)||j.error||j.publicResultRevision||j.catalogMixed||
    !Number.isSafeInteger(j.historyGeneration))return false;
 const stamp=activeGlossary(j);
 if(j.doc.hasEnglish!==false&&j.glossary!==stamp||j.autoOcr&&j.imageGlossary!==stamp)return false;
 const identity=await historyIdentity(j),type=j.file.name.split('.').at(-1).toLowerCase();
 phase('history-identity-returned');
 if(!identity)return false;
 try{
  phase('history-evidence-entered');
  const associationEvidence=readTranslationAssociationEvidence(j.doc,j.sections);
  phase('history-evidence-returned');
  phase('history-store-entered');
  const saved=await historyStore.save({...identity,name:j.file.name,type,associationEvidence,
   body:j.sections,images:j.imageSections??[],repairs:j.repairs??[],layout:j.layout??[],completed:true,
   status:j.lastOutputVisualDraft===true||!j.layout?.length||j.protected||j.incomplete||j.overflow?.length||j.sections.some(x=>x.review||x.caution)?'draft':'approved',
   exportMeta:{pageCount:j.doc.sections.length,sectionCount:j.sections.length,ocrSectionCount:j.imageSections?.length??0,
    warningCount:(j.overflow?.length??0)+(j.incomplete??0)+(j.protected??0),lastPage:j.historyPage??1}
  },{generation:j.historyGeneration,associationCurrent:()=>{
   phase('history-current-entered');
   try{return JSON.stringify(readTranslationAssociationEvidence(j.doc,j.sections))===JSON.stringify(associationEvidence);}
   finally{phase('history-current-returned');}
  }});
  phase('history-store-returned');
  if(saved.saved){
   phase('history-readback-entered');
   const seen=await historyStore.get(identity);
   phase('history-readback-returned');
   if(!seen.record||seen.generation!==j.historyGeneration||associationEvidence.length>0&&JSON.stringify(seen.record.associationEvidence??[])!==JSON.stringify(associationEvidence))throw Error('History readback mismatch');
   j.historyIdentity=identity;phase('history-refresh-entered');await refreshHistory();phase('history-refresh-returned');historyStatus('已自動保存譯文；不必匯出 JSON。');queueFolderBackup();
  }
  return saved.saved;
 }catch(e){historyStatus(e?.name==='QuotaExceededError'?'本機容量不足，這次沒有保存；先前成功保存的資料保留。':
  e?.name==='InvalidStateError'?'紀錄已清除或變更；這次正在處理的文件不會重新寫回。':'未能確認這次文件已保存；先前紀錄不會被替換。');return false;}
}
// Optional desktop folder backup. The picker is reached only from its own
// trusted action. Translation and automatic saving never await disk access.
const portableStatus=message=>{$('portable-backup-status').textContent=message;};
let portableBusy=false;
const portableButtons=()=>{$('portable-backup-export').disabled=portableBusy;$('portable-backup-import').disabled=portableBusy;};
$('portable-backup-export').onclick=async event=>{
 if(!event.isTrusted||fullSopOffline||portableBusy||loading||running||memoryPending)return;
 portableBusy=true;portableButtons();portableStatus('準備備份…');
 try{
  await historyBootstrap;await memoryBootstrap;
  if(!historyStore||!vettedMemory)throw Error('Storage unavailable');
  const history=await historyStore.exportPortable(),memory=await vettedMemory.exportPortable();
  const raw=await createPortableBackup({history,memory,publicLearned:publicCatalog.exportPortable(),build:historyRecipe()});
  save(new Blob([raw],{type:'application/json;charset=utf-8'}),'翻譯翻譯_完整本機備份.json');
  portableStatus('已匯出本機資料；不含未保存在工具中的原始文件。');
 }catch(e){portableStatus((e instanceof RangeError||e?.name==='QuotaExceededError'?'目前裝置記憶體或儲存空間不足，未能完成備份。':'未能確認完整備份，')+'原資料保留。');}
 finally{portableBusy=false;portableButtons();}
};
$('portable-backup-import').onchange=async e=>{
 const file=e.target.files?.[0];e.target.value='';
 const receipt=$('portable-backup-status'),phase=value=>{receipt.dataset.importPhase=value;},outcome=value=>{receipt.dataset.importOutcome=value;};
 if(!file||fullSopOffline||portableBusy||loading||running||memoryPending){if(!portableBusy&&file){delete receipt.dataset.importPhase;outcome('not-admitted');}return;}
 outcome('pending');phase('file-read');
 portableBusy=true;portableButtons();portableStatus('檢查備份…');
 let historyResult=null,memoryResult=null;
 try{
  const raw=await file.text(),first=JSON.parse(raw);
  if(first?.schema==='paperflow-corrections-v1'){
   phase('legacy-import');await $('memory-import').onchange({target:{files:[file],value:''}});
   portableStatus('已處理舊版詞句備份。');outcome('legacy-handled');return;
  }
  phase('envelope-verify');const decoded=await readPortableBackup(raw);
  phase('remaining-bootstrap');
  await historyBootstrap;await memoryBootstrap;
  if(!historyStore||!vettedMemory)throw Error('Storage unavailable');
  phase('memory-authorization');const admitted=decoded.memory?await authorizePortableMemory(decoded.memory,{confirm:({count,documents})=>window.confirm('此備份含 '+documents+' 份原文件、'+count+' 筆已核對原位譯文。確認只還原本機資料？')}):null;
  if(decoded.memory&&!admitted){portableStatus('已取消匯入，原資料保留。');outcome('cancelled');return;}
  memoryPending=true;setButtons();
  phase('history-import');const generation=(await historyStore.snapshot()).generation;
  historyResult=await historyStore.importPortable(decoded.history,{generation,restoreCleared:true});
  phase('memory-import');if(admitted)memoryResult=await vettedMemory.importPortable(admitted.record,{contextualApproval:admitted.capability,restoreCleared:true});
  phase('public-merge');if(decoded.publicLearned)publicCatalog.importPortable(decoded.publicLearned,{restoreCleared:true});
  phase('receiver-refresh');memoryPending=false;await loadVettedMemory();await refreshHistory();void recycleUI?.refresh();relationUI?.render();
  portableStatus('已合併備份，既有資料不覆蓋。');outcome('merged');
 }catch{outcome(historyResult||memoryResult?'partially-merged':'failed');portableStatus(historyResult||memoryResult?'部分資料已合併，其餘無法確認；既有資料保留。':'無法確認備份，原資料保留。');}
 finally{memoryPending=false;portableBusy=false;setButtons();portableButtons();}
};
const folderDrafts=storageOption('folder-backup-drafts','paperflow.folder-backup-drafts');
// Distinct selected inventory, explicit actions and automatic save messages.
const folderStatusPart=id=>{const span=document.createElement('span');span.id=id;return span;};
const folderSelectionStatus=folderStatusPart('folder-backup-selection-status'),folderActionStatus=folderStatusPart('folder-backup-action-status'),folderSaveStatus=folderStatusPart('folder-backup-save-status');
$('folder-backup-status').replaceChildren(folderSelectionStatus,document.createTextNode(' '),folderActionStatus,document.createTextNode(' '),folderSaveStatus);
const folderStatus=message=>{folderActionStatus.textContent=message;};
const folderSelectionCount=count=>{folderSelectionStatus.textContent='已選取本機資料夾。可還原 '+count+' 份，或等候下一次自動備份。';};
// A completed write cannot publish status for a subsequently selected folder.
function publishFolderSaveStatus(backup,result){
 if(backup!==folderBackup||folderDeleting)return false;
 folderSelectionCount(result.documents);
 folderSaveStatus.textContent='已在本機資料夾驗證備份 '+result.documents+' 份'+(result.terms?'及本機詞句。':'。');
 return true;
}
let folderBackup=null,folderPref=null,folderBackupId=null,folderBackupQueued=false,folderBackupRunning=false,folderDeleting=false;
const folderCapable=!fullSopOffline&&typeof globalThis.showDirectoryPicker==='function'&&!!globalThis.navigator?.locks&&!!globalThis.indexedDB;
const folderErrorMessage=e=>e?.name==='NotAllowedError'?'備份資料夾權限已失效。重選原資料夾即可繼續，不影響翻譯。':e?.name==='QuotaExceededError'?'備份空間不足，保留上次確認成功的備份。':'無法確認本機備份；沒有將此操作標為完成。';
function folderError(e){folderStatus(folderErrorMessage(e));}
const folderBootstrap=folderCapable?(async()=>{
 $('folder-backup').hidden=true;
 try{
  folderPref=await openBackupFolderPreference();
  folderBackupId=await folderPref.rememberedFolderId();const d=await folderPref.remembered();
  if(d){folderBackup=makeLocalBackup({directory:d});$('folder-backup-restore').disabled=false;queueFolderBackup();}
 }catch(e){folderError(e);}
})():Promise.resolve();
if(folderCapable)window.addEventListener('focus',()=>{if(folderBackup)queueFolderBackup();});
function queueFolderBackup(){
 if(!folderCapable)return;
 folderBackupQueued=true;
 if(folderBackupRunning)return;
 folderBackupRunning=true;
 setTimeout(async()=>{
  try{
   await folderBootstrap;
   while(folderBackupQueued&&folderBackup&&!folderDeleting){
    folderBackupQueued=false;
    const backup=folderBackup; if(!backup||folderDeleting)return;
    try{await navigator.locks.request('paperflow-local-backup-coherence-v1',async()=>{
    if(backup!==folderBackup||folderDeleting)return;
    await historyBootstrap;
    const state=await flushFolderPending(backup,await backup.load());
    if(backup!==folderBackup||folderDeleting)return;
    folderSelectionCount(state.documents.length);
    const includeDrafts=folderDrafts.checkbox.checked;
    const documents=historyOption.checkbox.checked?await historyStore?.exportForBackup({includeDrafts})??[]:[];
    let terms=null;
    if(memoryOption.checkbox.checked){
     const v=await vettedMemory.peek();
     if(v&&!v.cleared&&Object.values(v.data).some(Boolean))terms=v;
    }
    if(folderDeleting||backup!==folderBackup||!documents.length&&!terms)return;
    const result=await backup.save({epoch:state.epoch,documents,terms},{includeDrafts});
    publishFolderSaveStatus(backup,result);
    });}catch(e){if(backup===folderBackup&&!folderDeleting)folderSaveStatus.textContent=folderErrorMessage(e);}
   }
  }catch(e){folderError(e);}
  finally{folderBackupRunning=false;}
 },0);
}
async function flushFolderPending(backup,state){
 state=await flushFolderRecycleChanges(historyStore,backup,state,{includeDrafts:folderDrafts.checkbox.checked});
 let memory;try{memory=await vettedMemory.peek();}catch{return {...state,terms:null};}
 const fence=memory?.recycleFences?.find(x=>x.folderId===state.folderId);
 if(fence){
  if((state.terms?.revision??0)>fence.floor||state.terms?.revision===fence.floor&&await backupTermsDigest(state.terms)!==fence.beforeDigest)throw Error('備份詞庫版本不同，請先核對原備份；本機回收紀錄仍保留。');
  if(state.termFloor<fence.floor)await backup.applyDeletion({epoch:state.epoch,termRevision:fence.floor});
  state=await backup.load();if(state.termFloor<fence.floor)throw Error('未確認備份詞庫刪除屏障。');
  await vettedMemory.confirmRecycleBackupFence(fence.folderId,fence.floor,{revision:memory.revision,readOnly:true});
 }
 return state;
}
async function changeHistoryRecycle(operation,{retireRepeat=[]}={}){
 await folderBootstrap;
 async function local(folderId){await operation(folderId);if(!retireRepeat.length)return true;
  try{repeatReuseRevision++;await removeRepeatStorage(localStorage,retireRepeat);return true;}
  catch{return false;}
 }
 if(!folderBackupId)return local(undefined);
 return navigator.locks.request('paperflow-local-backup-coherence-v1',async()=>{
  const repeatSynced=await local(folderBackupId);
  try{
   if(!folderBackup)throw Error('Backup unavailable');const state=await folderBackup.load();if(state.folderId!==folderBackupId)throw Error('Different backup folder');
   await flushFolderRecycleChanges(historyStore,folderBackup,state,{includeDrafts:folderDrafts.checkbox.checked});
   const pending=[...await historyStore.pendingFolderRemovals(),...await historyStore.pendingFolderRecycleRemovals(),...await historyStore.pendingFolderRestores()];
   if(pending.some(x=>x.folderId===folderBackupId))return false;
   folderStatus('已驗證備份資料夾同步回收操作。');return repeatSynced;
  }catch{folderStatus('已更新本機，備份尚未同步。請重連同一備份資料夾。');return false;}
 });
}
async function applyMemoryRecycle(action){
 if(fullSopOffline||memoryPending||loading||running&&action.type!=='move-all')throw Error('目前作業中，請稍後再試。');
 memoryPending=true;memoryEpoch++;memoryNeedsRetry=false;setButtons();
 const immediate=action.type==='move-all'?{corrections,automaticMemory,onlineDraftMemory,automaticMemoryStoredBytes,automaticMemoryBasis,contextualBackfillSummary,terms:$('terms').value}:null;
 ocrConfirmationRevision++;automaticMemoryBasis=null;invalidateReviewedCrossPageCards();
 if(immediate){contextualBackfillSummary=null;automaticMemoryStoredBytes='';}
 // Preserve the existing synchronous revocation fence while a draft is in
 // flight. Roll the visible state back if the durable move does not commit.
 if(immediate){corrections=[];onlineDraftMemory=[];automaticMemory=fenceRemovableAutomaticRows(automaticMemory);$('terms').value=defaultTerms($('profile').value);localCache.clear();}
 let committed=false;
 try{
  await folderBootstrap;const prior=await vettedMemory.start();
  if(action.type==='purge'){const row=prior.recycle?.find(x=>x.id===action.id&&x.deletedAt===action.deletedAt);if(row?.kind==='correction')action={...action,slotDigest:await correctionSlotDigest(row.value),slotRecord:row.value};}
  const deleting=['move-custom','move-correction','move-automatic','move-local-draft','delete-online-cache','move-all'].includes(action.type);
  const backupFence=folderBackupId&&deleting?{folderId:folderBackupId,floor:prior.revision,beforeDigest:await backupTermsDigest(prior)}:null;
  const preset=$('profile').value;
  const result=await vettedMemory.changeRecycle(state=>changeLocalMemoryRecycle(state,action,{parse:parseGlossary,baseline:defaultTerms,preset}),{backupFence});committed=true;
  if(memoryOption.checkbox.checked||action.type==='move-all'){
   const nextCorrections=result.data.corrections?readCorrections(result.data.corrections,{contextual:'trusted-local'}):[];
   const nextAutomatic=memoryOption.checkbox.checked&&result.data.automatic?readAutomaticMemory(result.data.automatic):[];
   // The synchronous revocation already changed the semantic draft revision.
   // Do not replace its live snapshots with equal deserialized arrays after
   // durable acknowledgement: a bounded current-page retry may be in flight.
   if(!immediate||serializeCorrections(corrections)!==serializeCorrections(nextCorrections))corrections=nextCorrections;
   if(!immediate||serializeAutomaticMemory(automaticMemory)!==serializeAutomaticMemory(nextAutomatic))automaticMemory=nextAutomatic;
   onlineDraftMemory=result.data.drafts?readOnlineDraftMemory(result.data.drafts):[];
   if(result.data.glossary){const g=JSON.parse(result.data.glossary);lastPreset='auto';$('terms').value=normalizeAutomaticGlossary(g.preset,g.terms);}else $('terms').value=defaultTerms(preset);
   automaticMemoryStoredBytes=result.data.automatic??'';
   automaticMemoryBasis=memoryOption.checkbox.checked?Object.freeze({corrections:result.data.corrections??'',glossary:result.data.glossary??''}):null;
   localCache.clear();refreshReviewedCrossPageCards();refreshMemory();localMemoryUI?.render();
  }
  queueFolderBackup();relationUI?.render();return result;
 }catch(e){if(immediate&&!committed){corrections=immediate.corrections;automaticMemory=immediate.automaticMemory;onlineDraftMemory=immediate.onlineDraftMemory;automaticMemoryStoredBytes=immediate.automaticMemoryStoredBytes;automaticMemoryBasis=immediate.automaticMemoryBasis;contextualBackfillSummary=immediate.contextualBackfillSummary;$('terms').value=immediate.terms;localCache.clear();}throw e;}finally{memoryPending=false;refreshReviewedCrossPageCards();setButtons();void recycleUI?.refresh();}
}
$('folder-backup-drafts').onchange=()=>{folderDrafts.write();if(folderDrafts.checkbox.checked)queueFolderBackup();};
$('folder-backup-pick').onclick=async e=>{
 if(!folderCapable||!e.isTrusted)return;
 try{
  const chosen=await chooseLocalBackupDirectory();
  await folderBootstrap;
  const selected=makeLocalBackup({directory:chosen});
  await selected.initialize();
  let info=await selected.load();
  await historyBootstrap;
  const outstanding=[...await historyStore.pendingFolderRemovals(),...await historyStore.pendingFolderRecycleRemovals(),...await historyStore.pendingFolderRestores(),...(await vettedMemory.peek())?.recycleFences??[]];
  if(outstanding.some(x=>x.folderId!==info.folderId)){
   folderStatus('有尚未同步的刪除紀錄，請先重連原備份資料夾。沒有切換備份目的地。');return;
  }
  info=await flushFolderPending(selected,info);
  await folderPref.remember(chosen,info.folderId);folderBackup=selected;folderBackupId=info.folderId;$('folder-backup-restore').disabled=false;
  $('folder-backup-inventory').hidden=true;$('folder-backup-inventory').replaceChildren();
  folderStatus('');folderSaveStatus.textContent='';folderSelectionCount(info.documents.length);
  queueFolderBackup();
 }catch(err){if(err?.name!=='AbortError')folderError(err);}
};
$('folder-backup-restore').onclick=async()=>{
 if(!folderBackup)return;
 try{
  await historyBootstrap;
  const backup=folderBackup;
  const inventory=await navigator.locks.request('paperflow-local-backup-coherence-v1',async()=>{
   const before=await backup.load();
   return flushFolderPending(backup,before);
  });
  if(backup!==folderBackup)return;
  folderSelectionCount(inventory.documents.length);
  const wrap=$('folder-backup-inventory');wrap.hidden=false;wrap.replaceChildren();
  const title=document.createElement('h5'),warning=document.createElement('p');
  const at=new Date(inventory.savedAt??NaN);
  title.textContent='還原清單 · 備份時間 '+(Number.isFinite(at.getTime())?at.toLocaleString('zh-TW'):'無法確認');
  warning.textContent='這是資料夾上次成功寫入的清單。若你在資料夾斷開時移除文件、又先清除網站資料，本機無法知道那筆移除。請逐項核對，只勾你確定要恢復的資料。';
  wrap.append(title,warning);
  const control=(text)=>{
   const label=document.createElement('label'),box=document.createElement('input');box.type='checkbox';
   label.append(box,document.createTextNode(text));wrap.append(label,document.createElement('br'));return box;
  };
  const picks=inventory.documents.map(r=>{
   const changed=new Date(r.updatedAt);
   return {key:r.key,box:control(r.name+' · '+(r.status==='approved'?'已通過':'待校對草稿')+
    ' · '+(Number.isFinite(changed.getTime())?changed.toLocaleString('zh-TW'):'日期不明'))};
  });
  const termsBox=inventory.terms?control('同時還原已驗證本機詞句（不覆蓋既有詞句）'):null;
  const acknowledge=control('已核對日期與清單，只還原我勾選的項目');
  const restore=document.createElement('button');restore.type='button';restore.textContent='確認還原已勾選資料';wrap.append(restore);
  restore.onclick=async()=>{
   if(!acknowledge.checked||!picks.some(x=>x.box.checked)&&!termsBox?.checked){
    folderStatus('請先勾選要還原的資料，並確認已核對清單。');return;
   }
   restore.disabled=true;
   try{
    await navigator.locks.request('paperflow-local-backup-coherence-v1',async()=>{
     if(backup!==folderBackup)throw Error('Folder changed');
     const current=await flushFolderPending(backup,await backup.load());
     const selected=selectBackupRestore(inventory,current,{acknowledged:acknowledge.checked,keys:picks.filter(x=>x.box.checked).map(x=>x.key),includeTerms:termsBox?.checked});
     let contextualRestore=null;
     if(selected.terms&&memoryOption.checkbox.checked&&hasContextualStoredRows(selected.terms.data?.corrections)){
      const entries=readCorrections(selected.terms.data.corrections,{contextual:'transport-only'}),contextual=entries.filter(x=>x.association?.version===2),ordinary=entries.filter(x=>x.association?.version!==2);
      contextualRestore=await authorizeContextualFolderRestore(selected.terms,{entries:contextual,ordinary,serialize:serializeCorrections,
       confirm:info=>window.confirm('資料夾備份含 '+info.documents+' 份原檔、'+info.count+' 筆原位譯文。批次指紋 '+info.batchSha.slice(0,12)+'。請確認信任這整批原位譯文；不會上傳。是否還原？')});
      if(!contextualRestore){folderStatus('原位譯文批次未核准，這次沒有還原任何項目。');return;}
     }
     const {generation}=await historyStore.snapshot();
     const {restored,blockedByClear}=await historyStore.restoreFromBackup(selected.documents,{generation});
     let restoredTerms=false;
     if(selected.terms&&memoryOption.checkbox.checked){
      restoredTerms=await vettedMemory.restoreIfEmpty(contextualRestore?.record??selected.terms,{contextualApproval:contextualRestore?.capability});
      if(restoredTerms)await loadVettedMemory();
     }
     await refreshHistory();
     wrap.replaceChildren();wrap.hidden=true;
     folderStatus(blockedByClear?'文件紀錄已明確清除，沒有從備份恢復舊譯文。'+(restoredTerms?'已還原本機詞句。':''):'已還原 '+restored+' 份'+(restoredTerms?'及本機詞句。':'。既有紀錄不覆蓋。'));
    });
   }catch(e){folderError(e);}
   finally{restore.disabled=false;}
  };
 }catch(e){folderError(e);}
};
const repeatOption=storageOption('repeat-enabled',repeatKey,{defaultEnabled:historyOption.checkbox.checked});
let repeatReuseRevision=0;const repeatRevision=()=>repeatReuseRevision;
window.addEventListener('storage',event=>{if(event.key===null)repeatReuseRevision++;});
$('repeat-clear').onclick=async()=>{
 if(fullSopOffline)return;
 repeatReuseRevision++;
 try{await clearRepeatStorage(localStorage);$('repeat-note').textContent='已清除這個瀏覽器的同檔暫存。';}
 catch{$('repeat-note').textContent='瀏覽器沒有開放清除暫存。';}
};
async function repeatLookupKeys(j,{legacy=false,visual=false,history=false}={}){
 const recipe=document.querySelector('meta[name="paperflow-build"]')?.content;
 if(exactPrivateSlotsFor(j)||!history&&!$('repeat-enabled').checked||!j.doc.fileDigest||!recipe||!globalThis.crypto?.subtle)return [];
 const legacyRecipe=legacy?document.querySelector('meta[name="paperflow-legacy-recipe"]')?.content:'';
 try{
   const identity=visual?await snapshotContentKey(j):j.doc.fileDigest;
  if(!identity)return [];
  return await repeatKeyCandidates({recipe,fileDigest:identity,scope:scopeFor(j),
   glossary:activeGlossary(j),catalog:catalogStamp(j.docConsumables),corrections:serializeCorrections(corrections),
   reviewed:catalogStamp(j.reviewedTerms),liteAgent:__LITE__?navigator.userAgent:'',
   sourceLayout:JSON.stringify([automaticImageReview(j),j.doc.illustratedPages,j.doc.sections.map(s=>[s.label,s.units.map(u=>u.text)])])
  },{legacyRecipe});
 }catch{return [];}
}
async function snapshotContentKey(j){
 if(!j.doc.snapshotPageContent)return null;
 if(!j.contentProof)j.contentProof=j.doc.snapshotPageContent().catch(()=>null);
 const pages=await j.contentProof;
 return pages?'whole-visual-pages-v1:'+JSON.stringify(pages):null;
}
// Partial repeat is not a whole-file alias. Global source translation
// dependencies remain exact; only the current page owns its graphic plan.
function partialRepeatContext(j){
 const recipe=document.querySelector('meta[name="paperflow-build"]')?.content;
 const scope=memoryScopeFor(j),revision=coverageRevision(j);
 if(!recipe||!revision)return null;
 const correctionScope=scope?.includes(':document-')&&!hasScopedCorrections(corrections,scope)?'per-file-scope':scope;
 return [recipe,scopeFor(j),chamberScopeFor(j),correctionScope,activeGlossary(j),j.cassetteFeedContext,
  catalogStamp(j.docConsumables),catalogStamp(j.reviewedTerms),serializeCorrections(corrections),scopedLexicalRevision,
  !__LITE__&&!!j.doc.scanIllustrations,__LITE__?navigator.userAgent:'',j.doc.hasEnglish,
  repeatAutomaticScope(j.automaticScope,j.doc.fileDigest).matchScope,!!verifiedPublicSource(j.doc.fileDigest),memoryOption.checkbox.checked,$('public-auto').checked,$('public-sentence-enable').checked,$('native-fallback-disable').hidden,fullSopOffline];
}
function partialRepeatFence(j){
 const doc=j.doc,context=captureImageCoverageContext(doc,1,coverageRevision(j));
 return ()=>j.doc===doc&&!exactPrivateSlotsFor(j)&&pageSourceContextCurrent(context,doc,1,coverageRevision(j));
}
function partialRepeatReuseFence(j,started){
 const sourceCurrent=partialRepeatFence(j),revision=repeatRevision();
 return ()=>repeatOption.checkbox.checked&&repeatRevision()===revision&&
  isRepeatReuseCurrent(localStorage,started)&&sourceCurrent();
}
async function sameContextPageProofs(j){
 if(exactPrivateSlotsFor(j)||!j.contentProof)return null;
 const doc=j.doc,current=partialRepeatFence(j),context=partialRepeatContext(j);
 if(!context||!current())return null;
 const full=!__LITE__&&!!doc.scanIllustrations,plans=doc.sections.map(s=>({scanned:doc.scannedPages?.includes(s.p)??false,
  inventory:full?doc.graphicInventoryAt?.(s.p):'ocr-disabled'}));
 const pages=await j.contentProof;
 if(!pages||!current())return null;
 const proof=await repeatPageProofs(context,pages,doc.sections,plans,{exactEditionScope:repeatAutomaticScope(j.automaticScope,doc.fileDigest).exactEditionScope});
 return current()?proof:null;
}
const automaticImageReview=j=>!__LITE__&&!!j.doc?.scanIllustrations&&(j.doc.illustratedPages.length>0||j.doc.hasEnglish===false);
// An authenticated full SOP handoff is manual-start but must still include
// the document's local illustration reading on Go. Focus/region handoffs
// pass no full page and retain their single selected region/page behavior.
const fullSopDocumentImageReview=(j,fullPage)=>Boolean(fullSopOffline&&!__LITE__&&Number.isSafeInteger(fullPage)&&fullPage>0&&
 j.doc?.scanIllustrations&&(automaticImageReview(j)||j.doc.sections.some(s=>bulkClaimAt(j,s.p).length||graphicSourceUnknownAt(j.doc.fileDigest,s.p))));

// Processed draft readiness is not a semantic or paint acceptance. For
// documents with no native English rows the image path is their only work.
const originalOnlyCurrent=j=>j?.originalOnlySource===j?.doc&&originalNativeReadingCurrent(j.doc,j.sections)&&!j.incomplete&&!j.imageSections?.length&&!j.autoOcr;
const readyDocument=j=>Boolean(j?.doc&&!j.error&&!awaitingImages(j)&&(j.originalOnlySource?originalOnlyCurrent(j):finished(j)||j.doc.hasEnglish===false&&ocrReady(j)));
async function saveRepeat(j,{fromSnapshot=false}={}){
 if(fullSopOffline||j.storedQualityHeld||!$('repeat-enabled').checked||!readyDocument(j)||j.error||(j.resumed&&!j.storedDraftRepaired)||j.publicResultRevision||j.catalogMixed)return false;
 if(fromSnapshot&&automaticImageReview(j)&&!ocrReady(j))return false;
 const stamp=activeGlossary(j);
 if(j.doc.hasEnglish!==false&&j.glossary!==stamp||(j.autoOcr||fromSnapshot&&ocrReady(j))&&j.imageGlossary!==stamp)return;
 try{
  const started=readRepeatStorage(localStorage);
  if(!started||!await historyRepeatAllowed(j))return false;
  const [key]=await repeatLookupKeys(j);
  if(!key||!repeatOption.checkbox.checked)return false;
  const packed=packRepeat(j.sections,j.imageSections??[],j.repairs??[]);
  const aliases=await repeatLookupKeys(j,{visual:true});
  const pageProof=await sameContextPageProofs(j);
  if(!repeatOption.checkbox.checked||!await historyRepeatAllowed(j))return false;
  const saved=await commitRepeatStorage(localStorage,started,key,packed,{aliases,pageProof});if(saved)storageUI?.schedule();return saved;
 }catch{return false;}
}
// An image page owns its translated display as soon as the current BODY
// commits. Restored history uses the same current preview preparation;
// Save itself never starts image painting or recognition.
function prepareCommittedImagePreview(job,index=null){
 const doc=job?.doc;if(!doc||typeof doc.prepareImagePreviewPage!=='function'||job.error)return;
 if(job.imagePreviewFailure&&job.imagePreviewFailedRevision===doc.imagePreviewRevision?.()&&!doc.imagePreviewCurrent?.())return;
 try{
  if(index===null){if(!finished(job))return;if(!doc.imagePreviewCurrent?.())for(let i=0;i<job.sections.length;i++)doc.prepareImagePreviewPage(i);}
  else if(job.sections[index]&&doc.sections[index])doc.prepareImagePreviewPage(index);
  job.imagePreviewFailure=null;job.imagePreviewFailedRevision=null;
 }catch(error){job.imagePreviewFailedRevision=doc.imagePreviewRevision?.();job.imagePreviewFailure=typeof error?.message==='string'?error.message:'圖片預覽未完成。';}
}
function documentSaveAvailable(job){
 const q=typeof ordinaryVisualCompletionStates==='undefined'?null:ordinaryVisualCompletionStates.get(job),partial=(!!job?.ordinaryExactFigureReadiness||q&&job?.doc&&q.doc===job.doc&&q.generation?.current()===true&&q.complete.size<job.doc.sections.length)&&currentIndependentMountedVisualDraft(job,()=>job===current).length>0;
 return (partial||strictNativePreparationReady(job))&&job?.doc?.sameFormatExportAvailable!==false&&(typeof job?.doc?.imagePreviewCurrent!=='function'||job.doc.imagePreviewCurrent())&&!job?.opening&&(partial||!job?.ordinaryReconstructedReadingPending?.size)&&(partial||!job?.ordinaryExactFigureReadiness?.blocked(job.imageSections))&&!loading&&!queuedExport&&(typeof independentBatchExport==='undefined'||!independentBatchExport)&&(!running||!!activeBatch)&&(partial||readyDocument(job))&&(!syntheticPublic||syntheticFixtureCurrent(job));
}
// Independent Save is only a read-only serialization of the already
// mounted complete PDF. True current source/frame proof is captured now;
// an unrelated batch cannot confer or revoke that document's authority.
function currentReadOnlyCompletePdfSave(j,current,generation=null){
 try{if(!j?.doc?.renderComparison||fullSopOffline||syntheticPublic||__LITE__||j.reviewedAtlas||!current())return null;
  const doc=j.doc,stage=$('pdf-compare-stage'),page=Number(stage.dataset.page),ticket=compareTicket,q=ordinaryVisualCompletionStates.get(j);
  const mounted=()=>current()&&j.doc===doc&&compareJob===j&&compareTicket===ticket&&stage===$('pdf-compare-stage')&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&Number(stage.dataset.page)===page&&Number($('pdf-compare-page').value)===page;
  if(!mounted())return null;
  if(stage.dataset.preparedNativeSHA){const g=generation??captureDocumentRenderGeneration(j,coverageRevision),expected=stage.dataset.preparedNativeSHA,read=()=>mounted()&&stage.dataset.preparedNativeSHA===expected&&g.current()&&readCompletedNativePreviewFile(j,g),native=read();return native?.preparedNativeCurrent&&native.preparedNativeSHA===expected?Object.freeze({kind:'native',current:()=>{const out=read();return out?.preparedNativeCurrent===true&&out.preparedNativeSHA===expected;}}):null;}
  const visual=captureCurrentCompleteVisualSave({job:j,queue:q,queueCurrent:()=>ordinaryVisualCompletionStates.get(j)===q,current,mountedCurrent:mounted,mountedFrame:()=>q?.mountedVisualDraftFrames?.get(page)??q?.currentDirectMountedSnapshots?.get(page)?.frame,selectedPage:page,isCapturedFrame:isCapturedVisualDraftFrame});
  return visual?Object.freeze({kind:'visual',current:visual.current,visual}):null;
 }catch{return null;}
}
// The batch owns its entire lifetime, including early memory learning and
// final history. A ready Save may queue, but never starts another writer.
async function reserveDocumentExport(observe=()=>{}){
 observe('intent-requested');const job=current;if(!documentSaveAvailable(job)){observe('intent-unavailable');return null;}
 const batch=activeBatch,doc=job.doc,epoch=nativeSelectionEpoch;
 let generation,context;
 try{
  generation=doc.renderComparison?captureDocumentRenderGeneration(job,coverageRevision):null;
  if(doc.renderComparison)requireCurrentRenderGeneration(generation);
  context=generation?.context??captureOutputCoverageContext(doc,job.sections,job.imageSections,coverageRevision(job));
  if(!context){observe('intent-context-held');return null;}
 }catch{observe('intent-generation-held');return null;}
 let valid=true;
 const sourceCurrent=()=>{try{return valid=valid&&(!batch||!cancelled)&&current===job&&jobs.includes(job)&&job.doc===doc&&nativeSelectionEpoch===epoch&&(readyDocument(job)||(!!job.ordinaryExactFigureReadiness||typeof ordinaryVisualCompletionStates!=='undefined'&&ordinaryVisualCompletionStates.get(job)?.doc===doc&&ordinaryVisualCompletionStates.get(job).generation?.current()===true&&ordinaryVisualCompletionStates.get(job).complete.size<doc.sections.length)&&currentIndependentMountedVisualDraft(job,()=>job===current&&job.doc===doc).length>0)&&(typeof doc.imagePreviewCurrent!=='function'||doc.imagePreviewCurrent())&&(!syntheticPublic||syntheticFixtureCurrent(job))&&(!generation||generation.current())&&outputCoverageCurrent(context,doc,job.sections,job.imageSections,coverageRevision(job));}catch{return valid=false;}};
 const readOnlyPdf=batch?.multiDocument&&doc.renderComparison&&!documentWorkActive(job)?currentReadOnlyCompletePdfSave(job,sourceCurrent,generation):null;
 const independent=Boolean(batch?.multiDocument&&!documentWorkActive(job)&&(!doc.renderComparison||readOnlyPdf?.current()===true));
 const intent=Object.freeze({batch,job,doc,epoch,generation,context,independent,readOnlyPdf,current:()=>sourceCurrent()&&(independent?independentBatchExport===intent&&!documentWorkActive(job)&&(!readOnlyPdf||readOnlyPdf.current()===true):loading&&!running&&!activeBatch)});
 if(!sourceCurrent()){observe('intent-source-held');return null;}
 if(independent){if(independentBatchExport){observe('intent-busy-held');return null;}independentBatchExport=intent;observe('intent-acquired');return intent;}
 if(!batch){if(running||loading){observe('intent-busy-held');return null;}loading=true;observe('intent-acquired');return intent;}
 queuedExport=intent;let acquired=false;
 try{
  observe('intent-queued');setButtons();await batch.done;
  if(!batch.completed||!batch.success||activeBatch!==batch||queuedExport!==intent||loading||running){observe('intent-batch-held');return null;}
  if(!sourceCurrent()){observe('intent-handoff-source-held');return null;}
  // No await between releasing the active batch and reserving the export.
  loading=true;acquired=true;observe('intent-acquired');return intent;
 }catch{observe('intent-exception-held');return null;}finally{
  if(queuedExport===intent)queuedExport=null;
  if(batch.completed&&activeBatch===batch){activeBatch=null;if(!acquired){redraw();void retrySettledEvidence();}}
 }
}
function requireDocumentExportIntent(intent){
 if(!intent?.current())throw new StaleRenderGenerationError();
}
function setButtons(){
  $('translation-result').hidden=!(jobs.length||current||loading||running||$('status').dataset.bad==='true');
  $('document-actions').hidden=!current?.doc;
  if(!current?.doc)$('document-actions').open=false;
  $('go').disabled=syntheticPublic&&!publicSyntheticCurrent(current?.syntheticBinding)||loading||!!running||!!activeBatch||!jobs.some(j=>j.doc&&(awaitingImages(j)||j.doc.hasEnglish!==false&&!finished(j)));$('stop').disabled=!activeBatch&&(!running||!halt);
  $('go').hidden=$('go').disabled; $('stop').hidden=$('stop').disabled;
  $('view-source').disabled=$('view-translation').disabled=!current?.sections?.length&&!current?.imageSections?.length;
  $('view-source').hidden=$('view-translation').hidden=$('view-source').disabled;
  $('pdf-compare-open').hidden=!current?.doc?.renderComparison;
  $('office-compare-open').hidden=typeof current?.doc?.renderOfficeComparison!=='function';$('office-compare-open').disabled=loading||typeof current?.doc?.renderOfficeComparison!=='function';
  $('pdf-compare-open').disabled=syntheticPublic&&(!finished(current)||!syntheticFixtureCurrent(current))||loading||!previewReadyCount(current);
  if(compareJob===current)syncPdfPreviewOptions(current);
  $('save').disabled=!documentSaveAvailable(current);$('reading').disabled=syntheticPublic||loading||awaitingImages(current)||(!finished(current)&&!ocrReady(current))||typeof current?.doc?.exportImageReading==='function'&&!current.doc.imagePreviewCurrent?.();$('prep').disabled=loading||!!running||!!activeBatch||!!session;
  if(usesPrivatePortableModel())$('private-model-file').disabled=!!session||!!engineBoot||loading||!!running||!!activeBatch;
 $('file').disabled=syntheticPublicChild||memoryPending||loading||!!running||!!activeBatch;$('terms').disabled=memoryPending||loading||!!running||!!activeBatch;
  $('ocr').hidden=__LITE__||!current?.doc?.scanIllustrations;
  $('ocr').disabled=syntheticPublic||loading||!!running||!!activeBatch||!current?.doc?.scanIllustrations;
  $('region-mode').hidden=__LITE__;
  $('region-mode').disabled=syntheticPublic||loading||!!running||!!activeBatch||regionBusy||!compareJob||fullSopOffline&&!!compareJob.reviewedAtlas||$('pdf-compare-stage').dataset.ready!=='true';
  $('region-translate').disabled=$('region-save').disabled=!!activeBatch||regionBusy||!repairDraft;
  $('region-remember').hidden=fullSopOffline;$('region-remember').disabled=fullSopOffline||!!activeBatch||regionBusy||!repairDraft;
  $('ocr-save').hidden=!current?.imageSections?.length;
  $('ocr-download-option').hidden=$('ocr-save').hidden;
  // The completed OCR reading download is read-only, unlike document Save.
  $('ocr-save').disabled=loading||!!running;
  $('workspace-save').disabled=syntheticPublic||loading||!!running||!!activeBatch||!jobs.length;$('workspace-open').disabled=syntheticPublic||loading||!!running||!!activeBatch;
  if(current?.lazyDraftPrior&&!loading&&!running&&!activeBatch&&!regionBusy)$('save').disabled=false;
  if(current?.earlyDraft&&!current.doc&&!loading&&!current.earlyDraft.current()&&!current.earlyDraft.materializing){closeComparison();void materializeEarlyDraft(current,1);return;}
  if(current?.earlyDraft&&!current.doc&&!loading){$('document-actions').hidden=false;$('pdf-compare-open').hidden=false;$('pdf-compare-open').disabled=false;$('save').disabled=earlyVisualExportBusy||Boolean(activeBatch&&(!activeBatch.multiDocument||current.earlyDraft.prior.completedFramePages?.length!==current.earlyDraft.prior.body.length));$('reading').disabled=false;$('region-mode').hidden=false;$('region-mode').disabled=false;$('workspace-save').disabled=false;}
  if(current?.ordinaryExactFigureReadiness?.blocked(current.imageSections)&&currentIndependentMountedVisualDraft(current,()=>!!current).length===0||fullSopOffline&&!partialSopFreshPagesReady(current))$('save').disabled=true;
  refreshMemory();
  refreshLearning();
  refreshConsentedExcerpts();
  refreshOrdinaryEquipment();
}
function showQueue(){
  const body=$('queue');const buttons=[];
  for(const j of jobs){
    const li=document.createElement('li');
    const b=document.createElement('button');b.type='button';b.className='doc-tab';b.dataset.job=j.id;b.setAttribute('aria-pressed',String(current===j));
    const earlyHeld=ordinaryEarlyMaterializationHold(j),bodyHeld=ordinaryBodyFailureHold(j),bodyFailure=ordinaryBodyFailureReceipt(j),figureFailure=ordinaryFigureFailureReceipt(j),figureHeld=ordinaryFigureFailureHold(j),ready=Boolean(j.earlyDraft)||!awaitingImages(j)&&(finished(j)||ocrReady(j));
    b.dataset.reviewedTerms=String(j.reviewedTerms?.size??0);
    if(typeof j.bundledDraftCheck==='string'&&/^[a-z-]{1,48}$/.test(j.bundledDraftCheck))b.dataset.bundledDraftCheck=j.bundledDraftCheck;
    b.dataset.stage=bodyHeld?'held':figureHeld?'held':ready?'ready':'pending';b.dataset.processing=j.error?'error':bodyHeld?'body-held':figureHeld?'figure-held':earlyHeld?'source-held':j.opening?'opening':documentWorkActive(j)?'working':ready?'ready':'waiting';
    const recognized=j.doc?.publicManual;
    if(recognized)b.dataset.publicManual=recognized.id;
    if(j.publicResultRevision)b.dataset.publicResult=j.publicResultRevision;
    if(j.historyRestored)b.dataset.historyRestored='true';
    if(j.storedRecoveryTrace)b.dataset.storedRecoveryTrace=JSON.stringify(j.storedRecoveryTrace);
    if(j.reviewedAtlas)b.dataset.publicAtlas=String(j.reviewedAtlas.pages.length);
    if(j.reviewedPackCheck)b.dataset.reviewedPackCheck=j.reviewedPackCheck;if(j.bundledDraftCheck)b.dataset.bundledDraftCheck=j.bundledDraftCheck;
    if(j.postBodyAftercare)b.dataset.postBodyAftercare=JSON.stringify(j.postBodyAftercare);
    if(j.bodyProgress&&j.bodyProgress.doc===j.doc)b.dataset.bodyProgress=JSON.stringify(j.bodyProgress.receipt);
    if(j.doc&&j.imagePipelineFailure&&j.imagePipelineFailure.doc===j.doc)b.dataset.imagePipelineFailure=JSON.stringify(j.imagePipelineFailure.receipt);
    if(bodyFailure){b.dataset.bodyFailure=JSON.stringify(bodyFailure);b.dataset.visualPrepare='body-'+bodyFailure.stage+'-held';}
    else if(figureFailure){b.dataset.figureFailure=JSON.stringify(figureFailure);b.dataset.visualPrepare='ocr-'+figureFailure.stage+'-held';}
    else if(j.ordinaryVisualPrepare&&j.ordinaryVisualPrepare.doc===j.doc){b.dataset.visualPrepare=j.ordinaryVisualPrepare.state;b.dataset.visualPrepareMs=String(j.ordinaryVisualPrepare.elapsed);}
    if(j.doc?.lazyNativeGeometry)b.dataset.nativeHydratedPages=String(j.doc.sections.filter(s=>j.doc.nativePageHydrated(s.p)).length);
    if(j.reviewedPhotoOnly?.size)b.dataset.photoOnly=String(j.reviewedPhotoOnly.size);
    const draft=j.incomplete||j.protected||j.overflow?.length||j.sections.some(s=>s.review)||j.imageSections?.some(hasPendingImageReading);
    const activity=j.error?'無法讀取':earlyHeld?'原稿來源待核對':figureHeld?'圖片辨識待繼續':j.translationError?'待繼續':documentWorkActive(j)?'處理中':awaitingImages(j)?'等待辨識圖片':ready?(originalOnlyCurrent(j)?'原文可預覽／儲存':draft?'草稿待校對':'譯稿可預覽'):j.doc?.hasEnglish===false?'掃描檔':'等待';
    b.textContent=j.file.name+' · '+activity+' '+j.sections.length+'/'+(j.doc?.sections.length??j.earlyDraft?.prior.body.length??'?');const visual=ordinaryVisualCompletionStates.get(j);if(visual?.generation?.current()){b.dataset.visualReady=String(visual.frames.size);b.dataset.visualComplete=String(visual.complete.size);b.dataset.visualTotal=String(visual.doc.sections.length);b.dataset.visualPeak=String(visual.peak);b.dataset.visualTerminalPages=JSON.stringify(ordinaryVisualTerminalSummary(j,visual));const last=[...visual.pageEvidence.values()].at(-1);if(last)b.dataset.visualLastPageEvidence=JSON.stringify(last);b.textContent=j.file.name+' · 原位預覽 '+visual.frames.size+'/'+visual.doc.sections.length;}else if(bodyHeld){b.dataset.visualReady='0';b.dataset.visualComplete='0';b.dataset.visualTerminalPages=JSON.stringify(bodyHeld);}else if(figureHeld){b.dataset.visualReady='0';b.dataset.visualComplete='0';b.dataset.visualTerminalPages=JSON.stringify(figureHeld);}else if(earlyHeld){b.dataset.visualReady='0';b.dataset.visualComplete='0';b.dataset.visualPrepare='archive-source-held';b.dataset.visualTerminalPages=JSON.stringify(earlyHeld);}else if(j.earlyDraft&&!j.doc&&j.retainedPreviewPlan){b.dataset.visualReady='0';b.dataset.visualComplete='0';b.dataset.visualPrepare=j.earlyDraft.materializing?'archive-source-preparing':'archive-source-queued';b.dataset.visualTerminalPages=JSON.stringify({complete:[],held:[],pending:j.retainedPreviewPlan.pages,persistence:{},publisher:{},checkpointPublisher:{}});}if(j.translationError)b.title='尚未完成：'+j.translationError;else if(recognized)b.title='已配對：'+recognized.title;
    b.addEventListener('click',()=>{current=j;redraw();openPdfPreview(j,{automatic:true,background:false});});
    const x=document.createElement('button');x.className='remove';x.type='button';x.setAttribute('aria-label','移除 '+j.file.name);x.disabled=loading||!!running||!!activeBatch;x.textContent='移除';x.onclick=()=>{publicCatalog.forget(j.doc?.sections);jobs=jobs.filter(k=>k!==j);if(current===j)current=jobs[0]??null;redraw();};
    li.append(b,x);buttons.push(li);
  }
  body.replaceChildren(...buttons);
}
// Independent source-only reconstruction lives inside the existing reading
// area, never replaces ordinary native rows, and is re-proved on reopen.
async function reconstructedBodySection(j,body){
 try{
  const doc=j?.doc;if(!doc?.publicReconstructedBodyReadingAt||!j.sections.includes(body))return null;
  const page=doc.sections.findIndex(x=>x.label===body.label)+1,sourcePage=doc.sections[page-1];
  if(!sourcePage||body.lines.length!==sourcePage.units.length||body.result.length!==body.lines.length||sourcePage.units.some((u,i)=>u.text!==body.lines[i]))return null;
  const proof=doc.publicReconstructedBodyReadingAt(page);if(!proof)return null;
  const revision=coverageRevision(j),termMap=termsFor(j),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
  if(!revision)return null;
  const bodyLines=body.lines,bodyTargets=body.result,pairs=JSON.stringify([bodyLines,bodyTargets]);
  const current=()=>{
   const now=coverageRevision(j),live=doc.publicReconstructedBodyReadingAt(page);
   return j.doc===doc&&j.sections.includes(body)&&doc.sections[page-1]===sourcePage&&body.lines===bodyLines&&body.result===bodyTargets&&
    JSON.stringify([bodyLines,bodyTargets])===pairs&&Array.isArray(now)&&revision.length===now.length&&revision.every((v,i)=>v===now[i])&&live?.readings===proof.readings&&live?.supersededReadings===proof.supersededReadings&&live?.durationReadings===proof.durationReadings;
  };
  const blocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,termMap))||findScopedCorrection(corrections,scope,source)!==null||findScopedCorrection(corrections,exactScope,source)!==null;
  if(proof.affectedRows.some(r=>!sourcePage.units[r.index]||blocked(sourcePage.units[r.index].text))||proof.readings.some(r=>blocked(r.source)))return null;
  const primary=readPublicReconstructedPrimaryGroups(proof,{edition:doc.fileDigest,section:sourcePage,sections:doc.sections})??[];
  const committed=g=>g.rows.every(r=>bodyTargets[r.index]===r.target&&readPublicPrimaryBodyReading(sourcePage.units[r.index])?.targetSHA===r.targetSHA);
  const skipped=primary.filter(committed);
  // Suppress only the identical source-only card while its independently
  // committed short group is actually available on the existing paragraph
  // card. If an unrelated source-card correction holds the latter, the
  // current paragraph remains visible; never suppress a different reading.
  const shortRecords=(nativeParagraphReadings.get(body)??[]).filter(r=>['native-reviewed-short-step','native-reviewed-singleton','native-reviewed-complete-reading'].includes(r.group?.role)),shortDuplicates=new Map();
  if(shortRecords.length)for(const record of shortRecords){
   const visible=()=>['native-reviewed-complete-reading','native-reviewed-singleton'].includes(record.group.role)&&!!mainBodyProjection(j,body)?.records.includes(record)||!!nativeParagraphSection(j,body,record.group.role==='native-reviewed-singleton'?{singletonOnly:true}:{excludeSingleton:true})?.current();
   if(!visible())continue;
   const ordinal=record.members[0].ordinal,prior=record.group.role==='native-reviewed-complete-reading'?reviewedNativeCompleteGroupTarget(record.group,doc):record.group.role==='native-reviewed-singleton'?readReviewedCompleteNativeSingleton(proof,{doc,page,ordinal,unit:sourcePage.units[ordinal],profile:j.profile,scope:j.automaticScope}):readReviewedCompleteNativeGroup(proof,{doc,page,ordinals:record.members.map(m=>m.ordinal),source:record.source,profile:j.profile,scope:j.automaticScope});
   if(prior?.text===record.text&&prior.current()&&continuedParagraphReadingCurrent(record,doc))shortDuplicates.set(prior.reading,{current:()=>prior.current()&&visible()});
  }
  const shortCurrent=()=>!shortDuplicates.size||[...shortDuplicates.values()].every(r=>r.current());
  // Restored/partial bodies have no fresh batch WeakMap receipt. Reprove
  // the same reviewed group from the current live native source, never
  // mistake absent runtime evidence for a legacy unconditional reading.
  const knownAssociations=proof.readings.filter(r=>r.reviewedAssociationRequired===true);
  let associated=reviewedCompleteAssociationReadings.get(body);
  if(!associated&&knownAssociations.length&&typeof doc.renderComparison==='function'&&!memoryPending&&scopeFor(j)===j.profile){
   const session=j.sessionContextualEntries,active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),termStamp=JSON.stringify([...termMap]),selection=nativeSelectionEpoch;
   let valid=true;
   const associationCurrent=()=>{if(!valid)return false;try{
    const live=activePrivateEntriesFor(j);
    return valid=current()&&!memoryPending&&nativeSelectionEpoch===selection&&scopeFor(j)===j.profile&&j.sessionContextualEntries===session&&JSON.stringify([...termsFor(j)])===termStamp&&
     live.length===activeRefs.length&&activeRefs.every((entry,i)=>live[i]===entry)&&JSON.stringify(live)===activeStamp;
   }catch{return valid=false;}};
   const associationBlocked=source=>blocked(source)||reviewedMemoryOverridePresent(corrections,scope,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source);
   associated=prepareReviewedCompleteNativeAssociations(doc,page-1,{profile:j.profile,scope:j.automaticScope,terms:termMap,current:associationCurrent,blocked:associationBlocked});
  }
  const activeAssociations=new Map(associated?.active.map(r=>[r.reading,r])??[]),usedAssociations=[];
  const mainRaw=proof.hasRawNativeOwnerGroups===true?mainBodyProjection(j,body):null,rawDuplicates=mainRaw?.current()?mainRaw.rawReconstructedReadings??[]:[];
  const rawDuplicateCurrent=()=>!rawDuplicates.length||mainRaw.current();
  const archiveCoverage=j.bundledDraftPrior&&!fullSopOffline?readCurrentArchiveCoveredReadings({prior:j.bundledDraftPrior,documentSHA:doc.fileDigest,section:sourcePage,body,image:j.imageSections[page-1]}):null;
  const archivedAlternates=[];
  const archiveCovers=r=>{if(!archiveCoverage?.covers(r.source,r.target))return false;archivedAlternates.push(r);return true;};
  const archiveCurrent=()=>!archivedAlternates.length||archiveCoverage.current()&&archivedAlternates.every(r=>archiveCoverage.covers(r.source,r.target));
  const lines=[],result=[],readingRecords=[];
  for(const [member,r] of proof.readings.entries()){
   // A reopened eager PDF exposes historical alternate readings that the
   // initial ordinary archive already represents. Retire only the exact
   // current independently accepted source, not adjacent/unknown readings.
   if(archiveCovers(r))continue;
   if(rawDuplicates.includes(r))continue;
   if(skipped.some(g=>g.member===member)||shortDuplicates.has(r))continue;
   if(proof.supersededReadings?.includes(r)){
    const replacement=associated?.supersessions.find(p=>p.previous===r);
    if(!replacement||replacement.legacyCompleteRole===true||activeAssociations.get(replacement.reading)?.current()||!compatibleReviewedParagraphTerms(termMap,j.profile,r.source))continue;
   }
   const association=activeAssociations.get(r);
   if(knownAssociations.includes(r)&&!association?.current())continue;
   if(association)usedAssociations.push(association);
   let target=association?.text??r.target;
   if(target===null){
    if(!Number.isSafeInteger(r.index)||bodyLines[r.index]!==r.source||typeof bodyTargets[r.index]!=='string')return null;
    target=bodyTargets[r.index];
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(target))),v=>v.toString(16).padStart(2,'0')).join('');
    if(hash!==r.retainTargetSHA||!current())return null;
   }
   if(guardDomainSenseDraft(r.source,{text:target}).issue)return null;
   lines.push(r.source);result.push(target);readingRecords.push(r);
  }
  // Duration is independent from prior readings. Presence of a raw
  // active owner entry (even a currently rejected/wrong-sense entry) and
  // any relevant glossary intent take precedence over this draft.
  const usedDurations=[];
  for(const r of proof.durationReadings??[]){
   if(archiveCovers(r))continue;
   const sources=[r.source,...r.indices.map(i=>sourcePage.units[i]?.text)],session=j.sessionContextualEntries,profile=j.profile;
   let valid=true;
   const durationCurrent=()=>{if(!valid)return false;try{
    const terms=termsFor(j),active=activePrivateEntriesFor(j),keys=terms.userKeys??new Set();
    const lexical=s=>compatibleReviewedParagraphTerms(terms,profile,s)&&keys instanceof Set&&![...keys].some(k=>typeof k!=='string'||!k.length||s.toLowerCase().includes(k.toLowerCase()));
    return valid=!memoryPending&&current()&&j.profile===profile&&scopeFor(j)===profile&&memoryScopeFor(j)===scope&&fileCorrectionScope(profile,doc.fileDigest)===exactScope&&j.sessionContextualEntries===session&&
      sources.every(s=>typeof s==='string'&&lexical(s)&&!blocked(s)&&!sourceConflictFor(s,j.docConsumables,terms)&&!reviewedMemoryOverridePresent(corrections,scope,exactScope,s)&&!reviewedMemoryOverridePresent(active,scope,exactScope,s));
   }catch{return valid=false;}};
   if(!durationCurrent()||guardDomainSenseDraft(r.source,{text:r.target}).issue)continue;
   usedDurations.push(durationCurrent);lines.push(r.source);result.push(r.target);readingRecords.push(null);
  }
  if(!current()||!skipped.every(committed)||!shortCurrent()||!usedAssociations.every(r=>r.current())||!usedDurations.every(f=>f())||!rawDuplicateCurrent()||!archiveCurrent()||!lines.length)return null;
  return {records:Object.freeze(readingRecords),current:()=>current()&&skipped.every(committed)&&shortCurrent()&&usedAssociations.every(r=>r.current())&&usedDurations.every(f=>f())&&rawDuplicateCurrent()&&archiveCurrent(),section:{label:'PDF 第 '+page+' 頁 · 核對來源閱讀（原圖未覆蓋）',lines,result,review:true,caution:true}};
 }catch{return null;}
}
// Whole source paragraph readings are separate from the physical-row
// result. No synthetic row, original-position stamp, restored TM or
// durable automatic relation can acquire this review-only reading.
const nativeParagraphReadings=new WeakMap();
const reviewedCompleteAssociationReadings=new WeakMap();
const nativeParagraphAttempts=new WeakMap();
const revokedNativeParagraphAttempts=new WeakSet();
const unboundNativeParagraphAttempts=new WeakSet();
function nativeParagraphObservation(j,body){
 try{
  const doc=j?.doc,attempts=nativeParagraphAttempts.get(body);
  if(!doc||!attempts?.length||!j.sections.includes(body))return [];
  return attempts.map(attempt=>{
   const {group,reading,current,failure}=attempt,members=group.members.map(m=>({page:m.page,ordinal:m.ordinal+1}));
   const bound=()=>j.doc===doc&&j.sections.includes(body)&&nativeSemanticGroupCurrent(group,doc)&&group.members.every(m=>{
    const u=doc.sections[m.page-1]?.units[m.ordinal];return u&&body.lines[m.ordinal]===u.text&&body.result[m.ordinal]===u.text&&body.unresolved?.[m.ordinal]===true;
   });
   if(!bound())unboundNativeParagraphAttempts.add(attempt);
   if(unboundNativeParagraphAttempts.has(attempt))return {members,status:'whole-reading-unbound',source:null,target:null};
   let live=false;
   try{live=current()===true&&(!reading||continuedParagraphReadingCurrent(reading,doc));}catch{}
   if(!bound())unboundNativeParagraphAttempts.add(attempt);
   if(unboundNativeParagraphAttempts.has(attempt))return {members,status:'whole-reading-unbound',source:null,target:null};
   if(!live)revokedNativeParagraphAttempts.add(attempt);
   if(revokedNativeParagraphAttempts.has(attempt))return {members,status:'whole-reading-stale',source:group.source,target:null};
   return {members,status:reading?'whole-reading-screened':'whole-reading-held',source:group.source,target:reading?reading.text:null,...(!reading&&failure?{failure}: {})};
  });
 }catch{return [];}
}
const nativeParagraphPhysicalTokens=new WeakMap();
const nativeCompleteGroupPhysicalTokens=new WeakMap();
function registerNativeParagraphPhysicalReadings(j,entry,{excludePinned=false,excludeRestoredSingletons=false}={}){
 // Keep the prior source/singleton lane independent of the new group.
 try{const doc=j.doc,records=nativeParagraphReadings.get(entry)?.filter(r=>!['native-reviewed-short-step','native-reviewed-complete-reading'].includes(r.group?.role)&&(!excludePinned||r.reviewedPinnedParagraph!==true)&&(!excludeRestoredSingletons||r.group?.role!=='native-reviewed-singleton'));if(records?.length&&j.sections.includes(entry)&&typeof doc.prepareNativeParagraphReadingSource==='function'){
  const tokens=records.map(reading=>bindNativeParagraphPhysicalReading({doc,reading,body:entry,current:()=>j.doc===doc&&j.sections.includes(entry)}));
  if(tokens.every(Boolean)){const sealed=Object.freeze(tokens);nativeParagraphPhysicalTokens.set(entry,sealed);doc.registerNativeSingletonReadings?.(entry,sealed);}
 }}catch{/* Existing source-only lane remains held. */}
 try{const doc=j.doc,all=nativeParagraphReadings.get(entry);if(!j.sections.includes(entry))return;
  nativeCompleteGroupPhysicalTokens.delete(entry);doc.clearNativeCompleteGroupReadings?.(entry);
  if(!all?.length)return;
  const current=()=>j.doc===doc&&j.sections.includes(entry),complete=all.filter(r=>r.group?.role==='native-reviewed-complete-reading'&&!reviewedNativeCompleteGroupTarget(r.group,doc)?.joinedNativeAliasRole);
  if(!complete.length||typeof doc.registerNativeCompleteGroupReadings!=='function'||typeof doc.prepareNativeCompleteGroupReadingSource!=='function')return;
  // Never share any member with another current reading/transaction.
  if(complete.some(r=>all.some(other=>other!==r&&r.members.some(m=>other.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal)))))return;
  const tokens=complete.map(reading=>bindNativeParagraphPhysicalReading({doc,reading,body:entry,current}));
  if(tokens.every(Boolean)){const sealed=Object.freeze(tokens);if(doc.registerNativeCompleteGroupReadings(entry,sealed)===true)nativeCompleteGroupPhysicalTokens.set(entry,Object.freeze({job:j,doc,tokens:sealed}));}
 }catch{/* Source-only lane remains held. */}
}
function nativeCompleteGroupPhysicalReadingsFor(j,entry){
 const record=nativeCompleteGroupPhysicalTokens.get(entry);return record?.job===j&&record.doc===j.doc&&j.sections.includes(entry)&&record.tokens.every(nativeParagraphPhysicalReadingCurrent)?record.tokens:null;
}
// Private current source-only bridge for a future independently attested whole
// paragraph carrier. No current Preview/Save path paints these candidates.
function nativeParagraphPhysicalReadingsFor(j,entry){
 const tokens=nativeParagraphPhysicalTokens.get(entry);return j.sections.includes(entry)&&tokens?.every(nativeParagraphPhysicalReadingCurrent)?tokens:null;
}
const nativeSplitClipReadings=new WeakMap(),nativeSplitClipAttempts=new WeakMap(),revokedNativeSplitClipAttempts=new WeakSet();
// Session entries are not part of coverageRevision. Bind presence *and
// absence* before any source or bounded provider await; observed drift is
// irreversible for the current page, even if the old value is restored.
function captureSplitClipSessionCurrent(j,session=j.sessionContextualEntries,state=JSON.stringify(session??null)){
 let valid=true;return ()=>{if(!valid)return false;try{
  valid=j.sessionContextualEntries===session&&JSON.stringify(j.sessionContextualEntries??null)===state;
 }catch{valid=false;}return valid;};
}
// Owner-controlled contextual v2 slots for a corrected logical source are
// independent of the old damaged physical row and its TM key. No owner slot
// means the existing bounded reading path; a known but refused slot holds.
async function prepareLogicalOwnerPage(j,{doc,section,byUnit,terms,context,revision,readRevision,current,scope,exactScope,signal,ordinaryRetainedSingles=null}){
 const out=new Map();
  if(!byUnit.size||!doc.renderComparison||!current())return out;
  const active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),entries=privateEntriesFor(j),entryStamp=JSON.stringify(entries),
   correctionSnapshot=corrections,sessionSnapshot=j.sessionContextualEntries;
  let valid=true;
  const live=()=>{if(!valid)return false;try{
   const nowActive=activePrivateEntriesFor(j),now=privateEntriesFor(j);
   valid=current()&&j.doc===doc&&j.sessionContextualEntries===sessionSnapshot&&corrections===correctionSnapshot&&
    nowActive.length===activeRefs.length&&nowActive.every((e,i)=>e===activeRefs[i])&&JSON.stringify(nowActive)===activeStamp&&
    now.length===entries.length&&now.every((e,i)=>e===entries[i])&&JSON.stringify(now)===entryStamp;
  }catch{valid=false;}return valid;};
  const claims=[],selected=[];
  for(const [unit,token] of byUnit){
   const proof=readSplitClipNativeInput(token,doc,section.p,unit);
   if(proof?.kind!=='damaged-ligature')continue;
   claims.push({token,page:section.p,unit});
   const rolePin=reviewedLogicalRolePin(doc,section.p,unit),role=rolePin?reviewedLogicalRoleProjection({doc,page:section.p,unit,tokens:[{token,page:section.p,unit}]}):null;
   const matching=e=>e.scope===exactScope&&(e.source===proof.source||role&&e.source===role.source)&&e.association?.version===2&&e.association.edition===doc.fileDigest&&e.association.page===section.p;
   const known=active.filter(matching),usable=entries.filter(matching);
   if(rolePin||known.length||ordinaryRetainedSingles instanceof Map)selected.push({unit,token,proof,rolePin,role,known,usable:rolePin&&!role?false:known.length===0?!!role:known.length===1&&usable.length===1&&known[0]===usable[0]&&(!role||known[0].source===role.source)});
  }
  if(!selected.length)return out;
  // Preserve correction precedence on both old physical and new logical
  // source. The exact reviewed slot is not its own ordinary correction.
  const overridden=(unit,logical)=>reviewedMemoryOverride(j,unit)||reviewedMemoryOverridePresent(active,scope,exactScope,unit.text)||
   reviewedMemoryOverridePresent([...correctionSnapshot,...active].filter(e=>!e.association),scope,exactScope,logical)||
   Boolean(sourceConflictFor(unit.text,j.docConsumables,terms)||sourceConflictFor(logical,j.docConsumables,terms))||
   findScopedCorrection(correctionSnapshot,scope,logical)!==null||findScopedCorrection(correctionSnapshot,exactScope,logical)!==null;
  const neighborClaims=new Map();
  for(const {unit,token,proof,usable,rolePin,role,known} of selected){
   if(!live())throw Error('原始字形來源或用語已變更。');
   // Ordinary exact independent row reading was previously blocked by the
   // bundled logical role even when no user-owned slot existed. Reserve it
   // only with the genuine whole role projection, exact current retained row
   // witness and the same current override fence (including other members).
   if(ordinaryRetainedSingles instanceof Map&&(!rolePin||role)&&known.length===0){
    const blocked=(u,logical)=>overridden(u,logical)||!!role&&(overridden(unit,role.source)||role.members.slice(1).some(m=>{const member=doc.sections[m.page-1]?.units[m.ordinal];return !member||overridden(member,member.orig);}));
    const retained=prepareOrdinaryExactRecoveredRoleReading({token,doc,page:section.p,unit,terms,context,current:live,blocked});
    if(retained?.current()){ordinaryRetainedSingles.set(unit,retained);continue;}
    if(!rolePin&&!known.length)continue;
   }
   // A wrong-sense or ambiguous active slot is known-but-refused, not an
   // absent slot entitled to another model call. No extra source work.
   if(!usable){out.set(unit,Object.freeze({reviewed:null,current:live}));continue;}
   // Each selected occurrence has the same fixed projection input policy:
   // all proved repaired rows on its own page, plus only its immediate
   // cross-page damaged neighbor if one is needed. No extra fuzzy lookup.
   const selectedClaims=rolePin?claims.filter(c=>c.unit===unit):claims.slice();
   const selectedOverride=(u,logical)=>overridden(u,logical)||!!role&&(overridden(unit,proof.source)||role.members.slice(1).some(m=>{const member=doc.sections[m.page-1]?.units[m.ordinal];return !member||overridden(member,member.orig);}));
   const before=proof.ordinal===0?doc.sections[section.p-2]?.units?.at(-1):null;
   const after=proof.ordinal===section.units.length-1?doc.sections[section.p]?.units?.[0]:null;
   for(const [neighbor,p] of rolePin?[]:[[before,section.p-1],[after,section.p+1]]){
    if(!neighbor?.orig?.includes('\ufffd'))continue;
    if(!neighborClaims.has(neighbor)){
     const candidates=doc.nativeSplitClipCandidatesAt?.(p)??[];
     let claim=null;
     if(candidates.includes(neighbor)&&live()){
      const tokens=await doc.prepareNativeSplitClipInputs(p,{revision,readRevision,current:live,signal});
      for(const token of tokens??[])if(readSplitClipNativeInput(token,doc,p,neighbor)?.kind==='damaged-ligature'){
       if(claim)throw Error('原始字形來源不唯一。');claim={token,page:p,unit:neighbor};
      }
     }
     neighborClaims.set(neighbor,claim);
    }
    const claim=neighborClaims.get(neighbor);if(claim)selectedClaims.push(claim);
   }
   if(!live())throw Error('原始字形來源或用語已變更。');
   const reviewed=selectedOverride(unit,role?.source??proof.source)?null:await resolveReviewedLogicalSource({doc,page:section.p,unit,tokens:selectedClaims,
    entries,terms,context,scope:exactScope,revision,readRevision,current:live,overridden:selectedOverride});
   if(!live()||reviewed&&!reviewed.current())throw Error('原始字形來源或用語已變更。');
   // A known entry which loses any source/target/context/authority proof
   // remains held and never pays for a fallback or reuses an old draft.
   const selectedCurrent=()=>live()&&(!reviewed||reviewed.current());
   out.set(unit,Object.freeze({reviewed,current:selectedCurrent}));
  }
  return out;
}
function nativeSplitClipSection(j,body,{excludedOrdinals=null}={}){
 try{
  const records=nativeSplitClipReadings.get(body)?.filter(r=>!excludedOrdinals?.has(r.ordinal)&&!nativeReviewedSplitBodyProjectionRevoked(body,r.logicalOwner?.group??r.token)),doc=j?.doc;
  if(!records?.length||!doc||!j.sections.includes(body))return null;
  const current=()=>j.doc===doc&&j.sections.includes(body)&&records.every(r=>{
   const u=doc.sections[r.page-1]?.units[r.ordinal];
   const proof=u&&(r.token?readSplitClipNativeInput(r.token,doc,r.page,u):r.logicalOwner?.group&&readAdjacentLogicalIntactMember(r.logicalOwner.group,doc,r.page,u));
   return !!u&&body.lines[r.ordinal]===u.text&&body.result[r.ordinal]===u.text&&body.unresolved?.[r.ordinal]===true&&proof?.sourceSHA===r.sourceSHA&&(!r.logicalOwner||r.logicalOwner.current());
  });
  return current()?{current,source:records.map(r=>r.logicalOwner?.reviewed?.reviewedLogicalRole?r.logicalOwner.reviewed.source:r.source),targets:records.map(r=>{
   const u=doc.sections[r.page-1].units[r.ordinal],proof=readSplitClipNativeInput(r.token,doc,r.page,u),terms=termsFor(j);
   if(r.logicalOwner)return r.logicalOwner.current()?r.logicalOwner.reviewed?.text??null:null;
   if(proof?.kind==='overprint'){
    const literal=readSplitClipPrintedManufacturer(r.token,doc,r.page,u,terms);
    if(literal&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(proof.source,j.docConsumables,terms)&&findScopedCorrection(corrections,memoryScopeFor(j),proof.source)===null&&findScopedCorrection(corrections,fileCorrectionScope(scopeFor(j),doc.fileDigest),proof.source)===null)
     return literal.text+'（已核對製造商原文；原位待核對）';
   }
   if(proof?.kind==='multi-clip')return '原文片段未完整；待完整上下文核對';
   return readSplitClipLogicalDraft(r.token,doc,r.page,u)?.text??null;
  })}:null;
 }catch{return null;}
}
function nativeParagraphSection(j,body,{singletonOnly=false,excludeSingleton=false,excludedRecords=null}={}){
 try{
  const records=nativeParagraphReadings.get(body)?.filter(r=>!excludedRecords?.includes(r)&&(!['native-reviewed-complete-reading','native-reviewed-singleton'].includes(r.group?.role)&&r.reviewedPinnedParagraph!==true||!nativeMainBodyProjectionRevoked(body,r))&&(singletonOnly?r.group?.role==='native-reviewed-singleton':excludeSingleton?r.group?.role!=='native-reviewed-singleton':true)),doc=j?.doc;
  if(!doc||!records?.length||!j.sections.includes(body))return null;
  const current=()=>!records.some(r=>r.group?.role==='native-reviewed-singleton'&&memoryPending)&&j.doc===doc&&j.sections.includes(body)&&records.every(r=>continuedParagraphReadingCurrent(r,doc)&&r.members.every(m=>{
   const u=doc.sections[m.page-1]?.units[m.ordinal];return u&&body.lines[m.ordinal]===u.text&&body.result[m.ordinal]===u.text&&body.unresolved?.[m.ordinal]===true;
  }));
  if(!current())return null;
  return {current,section:{label:body.label+' · 完整段落閱讀（原位待核對）',lines:records.map(r=>r.source),result:records.map(r=>r.text),review:true,caution:true}};
 }catch{return null;}
}
// Main BODY displays an independently approved complete group once, while
// all underlying physical rows remain original/unresolved for Save and QA.
async function restoreClosedCaptionPlan(j,doc,section,receipt,context,terms,current,independent){
 try{
  if(typeof current!=='function'||!current()||memoryPending||scopeFor(j)!==j.profile||!hasClosedPublisherCaptionSource(section)||!receipt?.result)return null;
  const scope=memoryScopeFor(j),exact=fileCorrectionScope(scopeFor(j),doc.fileDigest),blocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,terms))||reviewedMemoryOverridePresent(corrections,scope,exact,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exact,source)||findScopedCorrection(corrections,scope,source)!==null||findScopedCorrection(corrections,exact,source)!==null;
  const associations=prepareReviewedCompleteNativeAssociations(doc,section.p-1,{profile:j.profile,scope:j.automaticScope,terms,current,blocked}),groups=reviewedNativeCompleteGroupsForPage(doc,section.p-1,associations);
  const candidates=[];
  for(const group of groups){
   const proof=prepareClosedPublisherCaptionGroup({doc,group,context,current})??await prepareReviewedClosedFragmentGroup({doc,group,context,terms,current});if(!proof||proof.units.some(independent))continue;
   const ordinals=group.members.map(m=>m.ordinal),raw=ordinals.every((i,k)=>receipt.lines[i]===proof.units[k].text&&receipt.result[i]===proof.units[k].text&&receipt.unresolved?.[i]===true),fragments=ordinals.every((i,k)=>receipt.lines[i]===proof.units[k].text&&(proof.closedFragmentRole&&proof.targets[k]===null?receipt.result[i]===proof.units[k].text&&receipt.unresolved?.[i]===true:receipt.result[i]===proof.targets[k]&&receipt.unresolved?.[i]!==true));
   if(!raw&&!fragments)continue;
   const memory=memoryOption.checkbox.checked?await captureAutomaticMemberMemory(automaticMemory,j.automaticScope,proof.units.map(u=>u.text)):null;
   if(memoryOption.checkbox.checked&&(!memory||!memory([])))continue;
   const live=()=>current()&&proof.current()&&(!memory||memory(automaticMemory))&&!blocked(group.source)&&proof.units.every(u=>!blocked(u.text)&&!independent(u));
   if(live())candidates.push({proof,current:live});
  }
  if(candidates.length!==1)return null;return candidates[0];
 }catch{return null;}
}
function mainBodyProjection(j,body,{includeRaw=true}={}){
 const doc=j?.doc,records=nativeParagraphReadings.get(body),splitRecords=nativeSplitClipReadings.get(body),page=doc?.sections?.find(s=>s.label===body.label)?.p;
 const rawCandidate=includeRaw&&Number.isSafeInteger(page)&&doc.publicReconstructedBodyReadingAt?.(page)?.hasRawNativeOwnerGroups===true;
 const wholeCandidate=Number.isSafeInteger(page)&&hasCurrentApprovedNativeWholeRecipe(doc,page);
 if(!doc||!records&&!splitRecords?.length&&!rawCandidate&&!wholeCandidate)return null;
 const current=()=>!memoryPending&&j.doc===doc&&j.sections.includes(body)&&j.sections.filter(x=>x.label===body.label).length===1&&nativeParagraphReadings.get(body)===records;
 let splitProjection=null,reconstructed=null,approvedWhole=null;
 if(current()&&(splitRecords?.length||rawCandidate||wholeCandidate))try{
  const lexical=captureNativeMainLexicalCurrent(j),terms=lexical.terms,revision=coverageRevision(j),profile=j.profile,scope=j.automaticScope,scopeKey=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
  const active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),correctionRefs=corrections,correctionStamp=JSON.stringify(corrections),session=j.sessionContextualEntries,sessionStamp=JSON.stringify(session??null);
  let valid=true;const splitCurrent=()=>{if(!valid)return false;try{
   const now=coverageRevision(j),liveActive=activePrivateEntriesFor(j);
   return valid=current()&&nativeSplitClipReadings.get(body)===splitRecords&&scopeFor(j)===profile&&j.profile===profile&&j.automaticScope===scope&&memoryScopeFor(j)===scopeKey&&
    revision&&now&&revision.length===now.length&&revision.every((v,i)=>v===now[i])&&lexical.current()&&
    j.sessionContextualEntries===session&&JSON.stringify(session??null)===sessionStamp&&corrections===correctionRefs&&JSON.stringify(corrections)===correctionStamp&&liveActive.length===activeRefs.length&&activeRefs.every((r,i)=>liveActive[i]===r)&&JSON.stringify(liveActive)===activeStamp;
  }catch{return valid=false;}};
  const blocked=(u,source)=>reviewedMemoryOverride(j,u)||!!sourceConflictFor(source,j.docConsumables,terms)||reviewedMemoryOverridePresent(corrections,scopeKey,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scopeKey,exactScope,source)||findScopedCorrection(corrections,scopeKey,source)!==null||findScopedCorrection(corrections,exactScope,source)!==null;
  if(splitRecords?.length)splitProjection=prepareNativeReviewedSplitBodyProjection({doc,body,records:splitRecords,terms,current:splitCurrent,blocked});
  if(rawCandidate)reconstructed={terms,profile,current:splitCurrent,blocked,excludedOrdinals:Object.freeze((splitRecords??[]).map(r=>r.ordinal))};
  if(wholeCandidate)approvedWhole={terms,profile,current:splitCurrent,blocked};
 }catch{/* No source-only projection when current source policy is unavailable. */}
 const projection=prepareNativeMainBodyProjection({doc,body,records:records??[],current,splitProjection,reconstructed,approvedWhole});
 // This route resolves current raw original native owners at logical
 // projection time, possibly after the initial per-fragment commit. Report
 // each exact authenticated whole immediately; the owner callback dedupes
 // an identical prior comparison without replaying a historical frame.
 if(projection&&approvedWhole)for(const reading of readNativeMainApprovedWholeComparisons(projection,doc,body,page,current))noteImmediateSemanticComparison(j,{kind:'body-group',page,ordinal:reading.ordinals[0],source:reading.source,target:reading.target,state:'verified-current-relation',unresolved:false,ownerBound:true,members:reading.ordinals.map(n=>({page,ordinal:n})),journaled:false});
 return projection;
}
// Same intrinsic exact lexical fence as the existing adaptive Preview.
// A known unchanged input need not parse/resolve the full glossary again
// on every nested source/omission/paint currentness checkpoint. Unsupported
// input shapes keep the old full resolver check; no term or target is changed.
function captureNativeMainLexicalCurrent(j){
 const read=()=>({profile:j.profile,defaults:defaultTerms(j.profile),current:activeGlossary(j),catalogue:j.docConsumables,reviewed:j.reviewedTerms,edition:j.doc?.fileDigest,reviewedAuthoritative:!!verifiedPublicSource(j.doc?.fileDigest)});
 const input=captureScopedLexicalInputCurrent(read),terms=termsFor(j),resolved=captureScopedLexicalResultCurrent(terms);
 const stamp=JSON.stringify([...terms]),userStamp=JSON.stringify([...terms.userKeys??[]]);
 const sealed=!!input&&!!resolved;
 let valid=true;const current=()=>{if(!valid)return false;try{
  if(sealed)return valid=resolved()&&input()&&resolved();
  const now=termsFor(j);
  return valid=JSON.stringify([...now])===stamp&&JSON.stringify([...now.userKeys??[]])===userStamp;
 }catch{return valid=false;}};
 return Object.freeze({terms,current});
}
const reviewedDamagedBodyViews=new WeakMap(),reviewedDamagedExportCovers=new WeakMap();
function currentReviewedDamagedBodyView(j,body){
 const doc=j.doc,prior=reviewedDamagedBodyViews.get(body);if(prior&&doc.nativeReviewedDamagedBodyViewCurrent?.(body,prior)===true)return prior;
 const projected=mainBodyProjection(j,body,{includeRaw:false});
 if(projected?.splitGroups?.length&&typeof doc.registerNativeReviewedDamagedBodyView==='function'){
  try{const registered=doc.registerNativeReviewedDamagedBodyView(body,projected,async(unit,guard)=>{
   const section=doc.sections.find(s=>s.label===body.label);if(!section?.units.includes(unit)||!guard()||!projected.current())return null;
   const lexical=captureNativeMainLexicalCurrent(j),terms=lexical.terms,scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest),profile=j.profile,revision=coverageRevision(j);
   let valid=true;const live=()=>{if(!valid)return false;try{const now=coverageRevision(j);return valid=guard()&&projected.current()&&j.doc===doc&&j.profile===profile&&memoryScopeFor(j)===scope&&fileCorrectionScope(scopeFor(j),doc.fileDigest)===exactScope&&revision&&now&&revision.length===now.length&&revision.every((v,i)=>v===now[i])&&lexical.current();}catch{return valid=false;}};
   const blocked=u=>u!==unit||reviewedMemoryOverride(j,u)||!!sourceConflictFor(u.text,j.docConsumables,terms)||activePrivateEntriesFor(j).some(e=>e.scope===exactScope&&e.source===u.text&&e.association?.version===2&&e.association.edition===doc.fileDigest&&e.association.page===section.p)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,u.text)||findScopedCorrection(corrections,scope,u.text)!==null||findScopedCorrection(corrections,exactScope,u.text)!==null;
   if(!live()||blocked(unit))return null;const index=await bundledReviewedPairIndex();if(!live())return null;
   const context=maintenanceRenderingContext(doc,section.p-1,chamberScopeFor(j),documentMaintenanceFor(doc),j.cassetteFeedContext,j.automaticScope),hits=await prepareContextBatchPage(index,{doc,units:section.units,current:live,terms,context,overridden:blocked}),receipt=hits.get(unit);
   return live()&&!blocked(unit)&&receipt?.state==='approved-complete'&&receipt.text===unit.tr?{receipt,target:receipt.text,terms}:null;
  });if(registered){reviewedDamagedBodyViews.set(body,projected);return projected;}}catch{/* existing main body remains visible; no physical admission */}
 }
 return null;
}
// Capture all independently active body owners before native host starts.
const ordinaryAdaptivePreviewCovers=new WeakMap();
// Bounded, read-only diagnostic sequence; successful later owners must not
// erase the earlier first physical refusal. No layout or acceptance effect.
function appendAdaptivePreviewTrace(trace,phase){
 if(!Array.isArray(trace)||typeof phase!=='string'||!(/^[a-z0-9-]{1,80}$/u.test(phase))||trace.at(-1)===phase)return false;
 const essential=s=>/(?:-held|-refused|-missing|-ambiguous|-unavailable|-drift|-budget|-unbound)$/u.test(s)||s.startsWith('asp-')||s.startsWith('avm-')||['adaptive-group-hook-enter','adaptive-owner-prepare-current','adaptive-owner-compose-current','adaptive-owner-accepted'].includes(s);
 if(trace.length>=48){const i=trace.findIndex((s,j)=>j>=8&&!essential(s));trace.splice(i>=8?i:8,1);}
 trace.push(phase);return true;
}
function prepareOrdinaryAdaptivePreviewCover(j,page,surface,onStage){
 ordinarySourceStage('cover-enter');
 const note=phase=>{try{onStage?.(phase);}catch{}};const held=phase=>{note(phase);return null;};
 try{
  if(__LITE__||!['normal','sop','mobile'].includes(surface))return held('adaptive-cover-surface-held');
  const doc=j.doc,section=doc.sections[page-1],body=j.sections[page-1],lines=section?.units.map(u=>u.text);
  if(!section||!body||typeof doc.prepareOrdinaryAdaptiveParagraphPreview!=='function')return held('adaptive-cover-document-held');
  let map=ordinaryAdaptivePreviewCovers.get(j);if(!map){map=new Map();ordinaryAdaptivePreviewCovers.set(j,map);}const key=page+':'+surface,old=map.get(key);if(old?.current()){note('adaptive-cover-cache-current');return old;}map.delete(key);
  const readLexicalInputs=()=>({profile:j.profile,defaults:defaultTerms(j.profile),current:activeGlossary(j),catalogue:j.docConsumables,reviewed:j.reviewedTerms,edition:j.doc?.fileDigest,reviewedAuthoritative:!!verifiedPublicSource(j.doc?.fileDigest)});
  const lexicalCurrent=captureScopedLexicalInputCurrent(readLexicalInputs);
  const terms=termsFor(j),resolvedCurrent=captureScopedLexicalResultCurrent(terms);if(!resolvedCurrent||!resolvedCurrent()||lexicalCurrent&&!lexicalCurrent())return held('adaptive-cover-lexical-held');
  const context=maintenanceRenderingContext(doc,page-1,chamberScopeFor(j),documentMaintenanceFor(doc),j.cassetteFeedContext,j.automaticScope),rows=[];
  for(const [ordinal,u] of section.units.entries()){
   const mark=readPublicPrimaryBodyReading(u);if(!mark?.primaryOnly||mark.nativeOnly===true||u.tr!==null)continue;
   const target=resolvePublisherResidueToolCommittedTarget(u.orig.replace(/\s+/gu,' ').trim(),{prev:lines[ordinal-1],prev2:lines[ordinal-2],next:lines[ordinal+1],next2:lines[ordinal+2]},body.result[ordinal]);
   if(target&&body.lines[ordinal]===u.orig&&(!target.variant||body.result[ordinal]===mark.text))rows.push(Object.freeze({ordinal,source:u.orig,target:target.target,mark,bodyTarget:body.result[ordinal],context:Object.freeze({...context,sourceOrdinal:ordinal})}));
  }
  const groupRecords=nativeParagraphReadings.get(body),groupRefs=groupRecords?.slice()??null;
  const groupRecordsCurrent=()=>nativeParagraphReadings.get(body)===groupRecords&&(!groupRefs||groupRecords.length===groupRefs.length&&groupRefs.every((r,i)=>r===groupRecords[i]));
  note(groupRecords?.length?'adaptive-cover-group-records-current':'adaptive-cover-group-records-absent');
  if(groupRecords?.length&&typeof doc.prepareReviewedNativeParagraphAdaptivePreview==='function'){
   const fixedGroups=groupRefs;
   const groupCurrent=()=>j.doc===doc&&j.sections[page-1]===body&&groupRecordsCurrent();
   for(const reading of fixedGroups){
    if(!groupCurrent())return held('adaptive-cover-group-current-held');
    if(!['native-continued-paragraph','native-reviewed-complete-reading'].includes(reading.group?.role)||reading.reviewedWholeParagraph!==true){note('adaptive-cover-group-reviewed-role-held');continue;}
    const members=reading.members.map(m=>m.ordinal);
    if(reading.members.some(m=>m.page!==page)||members.some(i=>readPublicPrimaryBodyReading(section.units[i])||rows.some(r=>r.ordinal===i||r.group?.ordinals.includes(i)))||fixedGroups.some(other=>other!==reading&&other.members.some(m=>m.page===page&&members.includes(m.ordinal)))){note('adaptive-cover-group-competing-owner-held');continue;}
    const token=bindNativeParagraphPhysicalReading({doc,reading,body,current:groupCurrent}),group=token&&readReviewedNativeParagraphAdaptiveOwner(token,doc);
    if(group?.current()&&group.page===page&&groupCurrent()){rows.push(Object.freeze({ordinal:group.ordinals[0],source:group.source,target:group.target,group,token}));note('adaptive-cover-group-selected');}
    else note(token?'adaptive-cover-group-approved-role-held':'adaptive-cover-group-commit-held');
   }
  }
  // Exact approved-complete ordinary native BODY rows, not arbitrary
  // Chinese-screen drafts. The metadata census has no source/paint authority.
  const pairCandidates=section.units.some((u,i)=>typeof u.tr==='string'&&u.boxes?.length>=2&&matchesBundledApprovedCompleteNativeProse({edition:doc.fileDigest,page,ordinal:i,source:u.orig,target:u.tr}));
  const pairRevision=pairCandidates?coverageRevision(j):null,pairScope=pairCandidates?memoryScopeFor(j):null,pairExactScope=pairCandidates?fileCorrectionScope(scopeFor(j),doc.fileDigest):null;
  const pairBlocked=u=>reviewedMemoryOverride(j,u)||!!sourceConflictFor(u.text,j.docConsumables,terms)||activePrivateEntriesFor(j).some(e=>e.scope===pairExactScope&&e.source===u.text&&e.association?.version===2&&e.association.edition===doc.fileDigest&&e.association.page===page)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),pairScope,pairExactScope,u.text)||findScopedCorrection(corrections,pairScope,u.text)!==null||findScopedCorrection(corrections,pairExactScope,u.text)!==null;
  if(typeof doc.prepareOrdinaryAdaptiveParagraphPreview==='function')for(const [ordinal,u] of section.units.entries()){
   if(typeof u.tr!=='string'||u.boxes?.length<2||u.orig!==u.text||readPublicPrimaryBodyReading(u)||body.lines[ordinal]!==u.orig||body.result[ordinal]!==u.tr||body.unresolved?.[ordinal]===true||rows.some(r=>r.ordinal===ordinal||r.group?.ordinals.includes(ordinal))||groupRefs?.some(g=>g.members.some(m=>m.page===page&&m.ordinal===ordinal))||!matchesBundledApprovedCompleteNativeProse({edition:doc.fileDigest,page,ordinal,source:u.orig,target:u.tr})||pairBlocked(u))continue;
   const target=u.tr,source=u.orig,ownerContext=Object.freeze({...context,sourceOrdinal:ordinal});
   const readReviewedPair=async live=>{if(!live()||pairBlocked(u))return null;const index=await bundledReviewedPairIndex();if(!live()||pairBlocked(u))return null;
    const hits=await prepareContextBatchPage(index,{doc,units:section.units,current:live,terms,context:ownerContext,overridden:v=>v!==u||pairBlocked(u)}),receipt=hits.get(u);
    return live()&&!pairBlocked(u)&&receipt?.state==='approved-complete'&&receipt.text===target&&u.tr===target?receipt:null;};
   rows.push(Object.freeze({ordinal,unit:u,source,target,bodyTarget:target,context:ownerContext,reviewedCompletePair:true,readReviewedPair}));
  }
  // Recovered whole native sentences keep their original noOverlay marker;
  // only the distinct private per-physical-line source and exact current
  // canonical committed BODY reading can select the independent carrier.
  const recoveredBlocked=u=>reviewedMemoryOverride(j,u)||!!sourceConflictFor(u.text,j.docConsumables,terms);
  for(const [ordinal,u] of section.units.entries()){
   const physical=readNativeRunInCelsiusPhysicalGroup(section,ordinal);
   if(!physical?.current()||physical.ordinal!==ordinal)continue;
   const members=physical.members,units=members.map(i=>section.units[i]),targets=units.map(q=>q.tr);
   const accepted=()=>physical.current()&&members.every((i,k)=>{
    const q=units[k],source=physical.sources[k],target=targets[k];
    return section.units[i]===q&&q.boxes?.length===1&&q.boxes[0].recoveredRunInCelsiusSource===true&&q.boxes[0].noOverlay===true&&
      typeof target==='string'&&q.orig===source&&q.text===source&&q.tr===target&&!readPublicPrimaryBodyReading(q)&&body.lines[i]===source&&body.result[i]===target&&body.unresolved?.[i]!==true&&
      !recoveredBlocked(q)&&resolveCompleteChamberWipePair(source,section.units.map(q=>q.text),terms)?.text===target;
   })&&physical.current();
   if(members.some(i=>rows.some(r=>r.ordinal===i||r.group?.ordinals.includes(i))||groupRefs?.some(g=>g.members.some(m=>m.page===page&&m.ordinal===i)))||!accepted())continue;
   const ownerContext=Object.freeze({...context,sourceOrdinal:ordinal}),group=Object.freeze({role:physical.role,ordinals:members,current:accepted});
   rows.push(Object.freeze({ordinal,unit:u,source:physical.source,target:targets.join(' '),bodyTarget:targets.join(' '),context:ownerContext,recoveredRunIn:true,physical,group}));
  }
  // Ordinary current authenticated native BODY draft may use independent
  // visual source proof, without prior public approval or a publisher role.
  // Source and host/target occupancy are still independently measured.
  const draftRevision=coverageRevision(j),draftScope=memoryScopeFor(j),draftExactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
  const draftBlocked=u=>{
   if(sourceConflictFor(u.text,j.docConsumables,terms))return true;
   const byScope=findScopedCorrection(corrections,draftScope,u.text),byFile=findScopedCorrection(corrections,draftExactScope,u.text);
   // An actual current correction agreeing with the committed target is not
   // a reason to hold its visual preview. A competing or unidentified
   // override cannot silently certify a different current target.
   if(byScope!==null&&!isReviewedCorrection(corrections,draftScope,u.text,u.tr)||byFile!==null&&!isReviewedCorrection(corrections,draftExactScope,u.text,u.tr))return true;
   return reviewedMemoryOverride(j,u)&&byScope===null&&byFile===null;
  };
  const draftCurrent=()=>{const revision=coverageRevision(j);return j.doc===doc&&j.sections[page-1]===body&&doc.sections[page-1]===section&&Array.isArray(draftRevision)&&draftRevision.length===revision?.length&&draftRevision.every((v,i)=>v===revision[i])&&draftScope===memoryScopeFor(j)&&draftExactScope===fileCorrectionScope(scopeFor(j),doc.fileDigest)&&resolvedCurrent()&&(!lexicalCurrent||lexicalCurrent());};
  const ordinaryOwnerCandidates=section.units.flatMap((u,i)=>typeof u.tr==='string'&&u.orig!==u.tr&&u.boxes?.length?[i]:[]);
  const ordinaryMemberships=captureNativeOwnedOrdinaryLineMemberships(doc,page,ordinaryOwnerCandidates);
  for(const [ordinal,u] of section.units.entries()){
   if(readPublicPrimaryBodyReading(u)||!u.boxes?.length||rows.some(r=>r.ordinal===ordinal||r.group?.ordinals.includes(ordinal))||groupRefs?.some(g=>g.members.some(m=>m.page===page&&m.ordinal===ordinal))||draftBlocked(u))continue;
   const membership=ordinaryMemberships?.get(ordinal);if(!membership)continue;
   const ownerContext=Object.freeze({...context,sourceOrdinal:ordinal}),capture=u.boxes.length===1?captureOrdinarySingleLineDraftNativeOwner:captureOrdinaryDraftNativeOwner,token=capture({doc,section,body,ordinal,terms,context:ownerContext,current:()=>draftCurrent()&&!draftBlocked(u)&&draftCurrent(),membership});
   if(token)rows.push(Object.freeze({ordinal,unit:u,source:u.orig,target:u.tr,bodyTarget:u.tr,context:ownerContext,ordinaryDraftOwner:token}));
  }
  ordinarySourceStage('cover-supplement-enter');
  const ordinarySingleReadings=!fullSopOffline&&surface!=='sop'?(groupRefs??[]).map(reading=>currentApprovedCommittedParagraphReading(reading,doc,page)).filter(r=>r?.ordinals.length===1&&r.current()):[];
  const localMultilineRows=captureCurrentLocalMultilineReadings({section,body,current:draftCurrent,blocked:draftBlocked,readPrimary:readPublicPrimaryBodyReading,approvedReadings:ordinarySingleReadings,ordinaryTerms:!fullSopOffline&&surface!=='sop'?terms:null});
  const supplementalGroups=currentOrdinaryCompleteSupplementGroups({doc,section,body,terms,current:draftCurrent,blocked:draftBlocked,blockedGroup:u=>draftBlocked(u)||reviewedMemoryOverride(j,u)||findScopedCorrection(corrections,draftScope,u.text)!==null||findScopedCorrection(corrections,draftExactScope,u.text)!==null});
  ordinarySourceStage('cover-supplement-end');
  if(!rows.length&&!localMultilineRows.length&&!supplementalGroups.length)return held('adaptive-cover-no-owner-held');Object.freeze(rows);
  const fingerprint=m=>JSON.stringify([Array.from(Map.prototype.entries.call(m)),Array.from(Set.prototype.values.call(Object.getOwnPropertyDescriptor(m,'userKeys')?.value??new Set()))]);
  const termsStamp=fingerprint(terms),glossary=j.glossary,bodyLines=body.lines,bodyResults=body.result,all=j.sections;
  const sameResolved=()=>{const m=termsFor(j),seal=captureScopedLexicalResultCurrent(m);return !!seal&&seal()&&fingerprint(m)===termsStamp&&seal();};
  const termsCurrent=()=>resolvedCurrent()&&(lexicalCurrent?lexicalCurrent():sameResolved()&&sameResolved())&&resolvedCurrent();
  const pairCurrent=r=>{const u=r.unit,sameRow=()=>section.units[r.ordinal]===u&&u?.orig===r.source&&u.text===r.source&&u.tr===r.target&&!readPublicPrimaryBodyReading(u)&&body.lines[r.ordinal]===r.source&&body.result[r.ordinal]===r.target&&body.unresolved?.[r.ordinal]!==true;if(!sameRow())return false;const revision=coverageRevision(j);return sameRow()&&Array.isArray(pairRevision)&&pairRevision.length===revision?.length&&pairRevision.every((v,i)=>v===revision[i])&&pairScope===memoryScopeFor(j)&&pairExactScope===fileCorrectionScope(scopeFor(j),doc.fileDigest)&&!pairBlocked(u)&&sameRow();};
  const recoveredCurrent=r=>r.physical.current()&&r.group.current()&&r.physical.current();
  let valid=true;const structureCurrent=()=>{try{return valid=valid&&j.doc===doc&&j.sections===all&&j.glossary===glossary&&all[page-1]===body&&doc.sections[page-1]===section&&body.lines===bodyLines&&body.result===bodyResults&&groupRecordsCurrent()&&termsCurrent()&&groupRecordsCurrent();}catch{return valid=false;}};
  const rowCurrent=r=>r.recoveredRunIn?recoveredCurrent(r):r.group?r.group.current()===true&&nativeParagraphReadings.get(body)===groupRecords&&r.group.ordinals.every(i=>section.units[i]?.tr===null&&!readPublicPrimaryBodyReading(section.units[i])&&body.lines[i]===section.units[i].text&&body.result[i]===body.lines[i]&&body.unresolved?.[i]===true):r.reviewedCompletePair?pairCurrent(r):r.ordinaryDraftOwner?!!readOrdinaryDraftNativeOwner(r.ordinaryDraftOwner,{doc,section,ordinal:r.ordinal,target:r.target,terms,context:r.context}):section.units[r.ordinal]?.orig===r.source&&section.units[r.ordinal].tr===null&&readPublicPrimaryBodyReading(section.units[r.ordinal])===r.mark&&body.lines[r.ordinal]===r.source&&body.result[r.ordinal]===r.bodyTarget;
  const current=()=>{try{return valid=valid&&structureCurrent()&&rows.every(rowCurrent)&&termsCurrent()&&groupRecordsCurrent();}catch{return valid=false;}};
  ordinarySourceStage('cover-terminal-enter');
  if(!current())return held('adaptive-cover-terminal-current-held');
  ordinarySourceStage('cover-terminal-end');const cover=Object.freeze({page,surface,rows,localMultilineRows,supplementalGroups,terms,body,current});
  bindOrdinaryAdaptiveCoverOperation(cover,{structureCurrent,rowCurrent});map.set(key,cover);while(map.size>4)map.delete(map.keys().next().value);return cover;
 }catch{return held('adaptive-cover-exception-held');}finally{ordinarySourceStage('cover-end');}
}
function prepareReviewedDamagedExportCover(j,page=null,onHold){
 const hold=reason=>{try{onHold?.('damaged-cover-'+reason+'-held');}catch{}return null;};
 try{
  const doc=j.doc,all=j.sections,selected=page===null?doc.sections:[doc.sections[page-1]],snap=[];
  let cache=reviewedDamagedExportCovers.get(j);if(!cache){cache=new Map();reviewedDamagedExportCovers.set(j,cache);}const prior=cache.get(page);if(prior?.current())return prior;cache.delete(page);
  const found=[];let valid=true;
  for(const s of selected){
   if(!s)return hold('page');const matches=all.filter(b=>b.label===s.label);if(matches.length!==1)return hold('body');
   const body=matches[0],paragraphs=nativeParagraphReadings.get(body),split=nativeSplitClipReadings.get(body);
   if(paragraphs?.length||doc.publicCrossPageReviewedReadingAt?.(s.p)||s.p>1&&doc.publicCrossPageReviewedReadingAt?.(s.p-1))return hold('competing-owner');
   if(split?.length){const view=currentReviewedDamagedBodyView(j,body);if(!view?.current())return hold('projection');if(view.groups.length||!view.splitGroups?.length||view.splitGroups.some(g=>g.members.length!==1))return hold('group-role');
    let previewSubset=null;
    if(view.splitGroups.length!==split.length){
     if(page===null||page!==s.p)return hold('subset');
     previewSubset=captureReviewedDamagedPreviewSubset({doc,body,view,records:split,current:()=>j.doc===doc&&j.sections===all&&doc.sections[s.p-1]===s&&all.includes(body)&&nativeSplitClipReadings.get(body)===split});
     if(!previewSubset)return hold('subset');
    }
    found.push(Object.freeze({page:s.p,view,body,previewSubset}));}
   snap.push({s,body,paragraphs,split});
  }
  if(!found.length)return selected.some(s=>s?.units?.some(u=>u.orig?.includes('\ufffd')))?hold('no-reading'):null;Object.freeze(found);
  const registered=()=>found.every(f=>doc.nativeReviewedDamagedBodyViewCurrent?.(f.body,f.view)===true&&(!f.previewSubset||readReviewedDamagedPreviewSubset(f.previewSubset,doc,f.view)===f.previewSubset));
  const live=()=>{try{return valid=valid&&j.doc===doc&&j.sections===all&&registered()&&snap.every(x=>doc.sections[x.s.p-1]===x.s&&all.filter(b=>b.label===x.body.label).length===1&&all.includes(x.body)&&nativeParagraphReadings.get(x.body)===x.paragraphs&&nativeSplitClipReadings.get(x.body)===x.split&&!doc.publicCrossPageReviewedReadingAt?.(x.s.p)&&!(x.s.p>1&&doc.publicCrossPageReviewedReadingAt?.(x.s.p-1)))&&registered();}catch{return valid=false;}};
  if(!live())return hold('current');const cover=Object.freeze({selection:page,pages:Object.freeze(found.map(f=>Object.freeze({page:f.page,view:f.view}))),...(found.length===1?{page:found[0].page,view:found[0].view,...(found[0].previewSubset?{previewSubset:found[0].previewSubset}:{})}:{}),current:live});cache.set(page,cover);while(cache.size>3)cache.delete(cache.keys().next().value);return cover;
 }catch{return hold('exception');}
}
// A displayed body row can contain an approved explicit hard line.
 // Keep only the boundaries when joining would make them ambiguous; do not
 // duplicate document text in the DOM or infer separate source owners.
function displayBodyRows(pre,rows){
 if(!pre)return;
 pre.textContent=rows.join('\n');
 if(rows.some(row=>/[\r\n]/u.test(row)))pre.dataset.nativeBodyRowLengths=JSON.stringify(rows.map(row=>row.length));
 else delete pre.dataset.nativeBodyRowLengths;
}
function clearMainBodyProjection(record){
 const {pre,note,body}=record;
 displayBodyRows(pre,body.result);delete pre.dataset.nativeBodyResults;delete pre.dataset.nativeBodyProjectedResults;delete pre.dataset.nativeBodyGroups;delete pre.dataset.nativeBodyRawReconstructedGroups;delete pre.dataset.nativeBodySplitGroups;delete pre.dataset.nativeCrossPageGroups;
 note.hidden=true;record.projection=null;
}
function refreshMainBodyProjection(record){
 const {j,body,pre,note}=record;
 if(record.projection?.current()&&j===current){
  if(pre.dataset.nativeCrossPageGroups!==undefined){const p=record.projection;pre.textContent=p.result.join('\n');pre.dataset.nativeBodyResults=JSON.stringify(p.raw);pre.dataset.nativeBodyProjectedResults=JSON.stringify(p.result);pre.dataset.nativeBodyGroups=JSON.stringify(p.groups);if(p.rawReconstructedGroups?.length)pre.dataset.nativeBodyRawReconstructedGroups=JSON.stringify(p.rawReconstructedGroups);else delete pre.dataset.nativeBodyRawReconstructedGroups;if(p.splitGroups?.length)pre.dataset.nativeBodySplitGroups=JSON.stringify(p.splitGroups);else delete pre.dataset.nativeBodySplitGroups;delete pre.dataset.nativeCrossPageGroups;note.textContent='完整段落譯文已顯示於正文；各原始位置仍須獨立核對，不代表 PDF 已覆蓋。';note.hidden=false;}
  return record.projection;
 }
 clearMainBodyProjection(record);
 if(j!==current||!j.sections.includes(body))return null;
 const projection=mainBodyProjection(j,body);if(!projection?.current())return null;
 pre.textContent=projection.result.join('\n');
 pre.dataset.nativeBodyResults=JSON.stringify(projection.raw);pre.dataset.nativeBodyProjectedResults=JSON.stringify(projection.result);pre.dataset.nativeBodyGroups=JSON.stringify(projection.groups);if(projection.rawReconstructedGroups?.length)pre.dataset.nativeBodyRawReconstructedGroups=JSON.stringify(projection.rawReconstructedGroups);else delete pre.dataset.nativeBodyRawReconstructedGroups;if(projection.splitGroups?.length)pre.dataset.nativeBodySplitGroups=JSON.stringify(projection.splitGroups);
 if(!projection.current()){clearMainBodyProjection(record);return null;}
 note.hidden=false;record.projection=projection;return projection;
}
function mountMainBodyProjection(el,j,body){
 const page=j?.doc?.sections.find(s=>s.label===body.label)?.p,cross=publicReviewedCrossPageSourcePages.some(x=>x.edition===j?.doc?.fileDigest&&x.page===page);
 // The current exact approved whole-source projection is deliberately independent
 // from historical raw reconstruction and legacy paragraph records. Mounting
 // its existing reader does not itself grant source, target or paint authority.
 const whole=body.unresolved?.some(Boolean)&&Number.isSafeInteger(page)&&hasCurrentApprovedNativeWholeRecipe(j?.doc,page);
 if(j!==current||!cross&&!whole&&!nativeParagraphReadings.get(body)?.some(r=>['native-reviewed-complete-reading','native-reviewed-singleton'].includes(r.group?.role)||r.reviewedPinnedParagraph===true)&&!nativeSplitClipReadings.get(body)?.length&&!(body.unresolved?.some(Boolean)&&j.doc.publicReconstructedBodyReadingAt?.(page)?.hasRawNativeOwnerGroups===true))return null;
 const pre=el.querySelector(':scope > pre[data-side="translation"]');if(!pre)return null;
 const note=document.createElement('p');note.className='hint';note.dataset.nativeBodyGroupNotice='true';note.textContent='完整段落譯文已顯示於正文；各原始位置仍須獨立核對，不代表 PDF 已覆蓋。';note.hidden=true;pre.before(note);
 const record={j,body,pre,note,projection:null};visibleNativeMainBodyCards.set(pre,record);
 return refreshMainBodyProjection(record);
}
// Reopening a workspace never trusts saved target text or creates a provider
// request. Only current independently reviewed complete group source can
// remint the same committed reading while every native member is unresolved.
async function restoreMainBodyGroups(j,body,priorIndependent=new Set()){
 try{
  const doc=j.doc,index=doc.sections.findIndex(s=>s.label===body.label),section=doc.sections[index];
  if(!section||!doc.renderComparison||!body.unresolved?.some(Boolean)||!j.sections.includes(body)||j.sections.filter(x=>x.label===body.label).length!==1||nativeParagraphReadings.has(body)||memoryPending||scopeFor(j)!==j.profile)return;
  const terms=termsFor(j),termStamp=JSON.stringify([...terms]),userStamp=JSON.stringify([...terms.userKeys??[]]),revision=coverageRevision(j),profile=j.profile,scope=j.automaticScope,scopeKey=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
  const active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),session=j.sessionContextualEntries;
  const rows=JSON.stringify([body.lines,body.result,body.unresolved]),token=captureImageCoverageContext(doc,section.p,revision);
  if(!revision||!token)return;
  let valid=true;const sourceCurrent=()=>{if(!valid)return false;try{
   const now=coverageRevision(j),live=activePrivateEntriesFor(j),map=termsFor(j);
   return valid=!memoryPending&&j.doc===doc&&doc.sections[index]===section&&j.sections.includes(body)&&j.sections.filter(x=>x.label===body.label).length===1&&j.profile===profile&&scopeFor(j)===profile&&j.automaticScope===scope&&j.sessionContextualEntries===session&&
    Array.isArray(now)&&now.length===revision.length&&now.every((v,i)=>v===revision[i])&&pageSourceContextCurrent(token,doc,section.p,now)&&JSON.stringify([...map])===termStamp&&JSON.stringify([...map.userKeys??[]])===userStamp&&
    live.length===activeRefs.length&&activeRefs.every((v,i)=>v===live[i])&&JSON.stringify(live)===activeStamp&&JSON.stringify([body.lines,body.result,body.unresolved])===rows;
  }catch{return valid=false;}};
  const blocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,terms))||reviewedMemoryOverridePresent(corrections,scopeKey,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scopeKey,exactScope,source)||findScopedCorrection(corrections,scopeKey,source)!==null||findScopedCorrection(corrections,exactScope,source)!==null;
  const associations=doc.publicReconstructedBodyReadingAt?.(index+1)?prepareReviewedCompleteNativeAssociations(doc,index,{profile,scope,terms,current:sourceCurrent,blocked}):null;
  const pinned=reviewedPinnedParagraphCandidatesForPage(doc,index),singletons=reviewedNativeSingletonGroupsForPage(doc,index,{profile,scope});
  if(!associations&&!pinned.length&&!singletons.length||!sourceCurrent())return;
  const complete=associations?reviewedNativeCompleteGroupsForPage(doc,index,associations):[],overlap=(g,other)=>other.members.some(n=>g.members.some(m=>m.page===n.page&&m.ordinal===n.ordinal)),
   existing=[...complete,...pinned.filter(g=>!complete.some(other=>overlap(g,other)))],groups=[...existing,...singletons.filter(g=>!existing.some(other=>overlap(g,other)))],context=maintenanceRenderingContext(doc,index,chamberScopeFor(j),documentMaintenanceFor(doc),j.cassetteFeedContext,scope),readings=[],attempts=[];
  const eligible=g=>g.members.every(m=>{const u=section.units[m.ordinal];return m.page===section.p&&u&&!priorIndependent.has(u)&&u.text===body.lines[m.ordinal]&&body.result[m.ordinal]===u.text&&body.unresolved?.[m.ordinal]===true&&!u.tr&&!readPublicPrimaryBodyReading(u)&&!blocked(u.text);})&&!blocked(g.source);
  for(const g of groups){
   if(!sourceCurrent()||!eligible(g)||groups.some(other=>other!==g&&g.members.some(m=>other.members.some(n=>m.page===n.page&&m.ordinal===n.ordinal))))continue;
   const caption=prepareClosedPublisherCaptionGroup({doc,group:g,context,current:sourceCurrent})??await prepareReviewedClosedFragmentGroup({doc,group:g,context,terms,current:sourceCurrent});
   let independent=false;
   for(const m of g.members){const u=section.units[m.ordinal],parts=completeParagraphSentences(u.text)??[u.text];
    if((!caption||!closedPublisherCaptionMember(caption,u))&&await nativeParagraphMemberEstablished(u.text,terms,context)||!sourceCurrent()){independent=true;break;}
    if((!caption||!closedPublisherCaptionMember(caption,u))&&parts.length>1){let all=true;for(const part of parts){if(!await nativeParagraphMemberEstablished(part,terms,context)){all=false;break;}if(!sourceCurrent())break;}if(all||!sourceCurrent()){independent=true;break;}}
   }
   if(independent||!sourceCurrent()||!eligible(g))continue;
   const memory=memoryOption.checkbox.checked?await captureAutomaticMemberMemory(automaticMemory,scope,g.members.map(m=>section.units[m.ordinal].text)):null;
   // Any existing relevant record (including a blocked record) wins.
   if(memoryOption.checkbox.checked&&(!memory||!memory([])))continue;
   const live=()=>sourceCurrent()&&eligible(g)&&(!caption||caption.current())&&(!memory||memory(automaticMemory));
   if(!live())continue;
   const reading=await translateNativeContinuedParagraph(g,doc,{current:live,maintenance:context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,reviewedPinnedOnly:g.role==='native-continued-paragraph',translate:()=>{throw Error('Reviewed complete group restore cannot infer');},accept:text=>acceptsApprovedEtchText(g.source,text)&&acceptsApprovedBrandText(g.source,text)});
   if(!reading||!live()||!commitContinuedParagraphReading(reading,doc,live))continue;
   readings.push(reading);attempts.push(Object.freeze({group:g,reading,current:live,failure:null}));
  }
  if(!readings.length||!sourceCurrent()||readings.some(r=>!continuedParagraphReadingCurrent(r,doc)))return;
  nativeParagraphReadings.set(body,Object.freeze(readings));nativeParagraphAttempts.set(body,Object.freeze(attempts));
  if(associations)reviewedCompleteAssociationReadings.set(body,associations);registerNativeParagraphPhysicalReadings(j,body,{excludePinned:true,excludeRestoredSingletons:true});
 }catch{/* Existing raw body stays unchanged. */}
}

// The complete reading spans two original native page boundaries. It is
// exposed once, on the first page, only while BOTH existing body results
// and the independently proved source remain current. It is not a row
// target, a placement token, or a translation-memory proposal.
function reviewedCrossPageSection(j,body,{requireRawPair=false}={}){
 try{
  const doc=j?.doc,read=doc?.publicCrossPageReviewedReadingAt;if(memoryPending||typeof read!=='function'||!j.sections.includes(body))return null;
  const page=doc.sections.findIndex(x=>x.label===body.label)+1,proof=read.call(doc,page);
  if(!proof?.current()||requireRawPair&&readReviewedCrossPageCurrent(proof,doc)!==proof||proof.sourceOnly!==true||proof.paintAuthority!==false||proof.automaticStore!==false||proof.profile!==j.profile||proof.profile!==scopeFor(j)||proof.scope!==j.automaticScope)return null;
  const revision=coverageRevision(j),terms=termsFor(j),termStamp=JSON.stringify([...terms]),userStamp=JSON.stringify([...terms.userKeys??[]]),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
  if(!revision||!compatibleReviewedParagraphTerms(terms,j.profile,proof.source)||requireRawPair&&[...(terms.userKeys??[])].some(k=>typeof k!=='string'||!k.length||proof.source.toLowerCase().includes(k.toLowerCase())))return null;
  const active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),session=j.sessionContextualEntries;
  const members=[];
  for(const m of proof.members){
   const native=doc.sections[m.page-1],unit=native?.units[m.index],rows=j.sections.filter(s=>s.label===native?.label);
   if(!unit||rows.length!==1||rows[0].lines[m.index]!==unit.text||typeof rows[0].result[m.index]!=='string'||readPublicPrimaryBodyReading(unit))return null;
   const row=rows[0],target=row.result[m.index],unresolved=row.unresolved?.[m.index]===true,partial=unresolved||target===unit.text||!/\p{Script=Han}/u.test(target)||regionIssues(unit.text,target,false).length>0;
   members.push({m,native,unit,row,target,source:unit.text,unresolved,partial,lines:row.lines,results:row.result});
  }
  if(members.length!==2||members[0].row!==body||members[0].m.page!==page||members[1].m.page!==page+1||!members.some(m=>m.partial)||requireRawPair&&members.some(m=>m.target!==m.source||!m.unresolved||m.unit.tr))return null;
  const blocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,terms))||reviewedMemoryOverridePresent(corrections,scope,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)||findScopedCorrection(corrections,scope,source)!==null||findScopedCorrection(corrections,exactScope,source)!==null;
  let valid=true;
  const current=()=>{if(!valid)return false;try{
   const now=coverageRevision(j),activeNow=activePrivateEntriesFor(j);
   valid=!memoryPending&&!blocked(proof.source)&&members.every(m=>!blocked(m.source))&&
    j.doc===doc&&doc.publicCrossPageReviewedReadingAt===read&&j.profile===proof.profile&&scopeFor(j)===proof.profile&&j.automaticScope===proof.scope&&j.sessionContextualEntries===session&&
    Array.isArray(now)&&now.length===revision.length&&revision.every((v,i)=>v===now[i])&&JSON.stringify([...termsFor(j)])===termStamp&&(!requireRawPair||JSON.stringify([...termsFor(j).userKeys??[]])===userStamp)&&
    activeRefs.length===activeNow.length&&activeRefs.every((e,i)=>e===activeNow[i])&&JSON.stringify(activeNow)===activeStamp&&
    members.every(({m,native,unit,row,target,source,unresolved,lines,results})=>
     doc.sections[m.page-1]===native&&native.units[m.index]===unit&&unit.text===source&&j.sections.filter(s=>s.label===native.label).length===1&&j.sections.includes(row)&&row.label===native.label&&
     row.lines===lines&&row.result===results&&lines[m.index]===source&&results[m.index]===target&&(row.unresolved?.[m.index]===true)===unresolved&&!readPublicPrimaryBodyReading(unit)&&(!requireRawPair||!unit.tr))&&proof.current()&&(!requireRawPair||readReviewedCrossPageCurrent(proof,doc)===proof);
  }catch{valid=false;}return valid;};
  if(!current()||guardDomainSenseDraft(proof.source,{text:proof.target}).issue||!current())return null;
  return {current,...(requireRawPair?{proof,left:members[0].row,right:members[1].row}:{}),section:{label:'PDF 第 '+page+'–'+(page+1)+' 頁 · 完整段落閱讀（原位待核對）',lines:[proof.source],result:[proof.target],review:true,caution:true}};
 }catch{return null;}
}
function crossMainPair(j,left,right){
 if(!left||!right||nativeCrossMainPairRevoked(left,right))return null;
 let byRight=crossMainLeases.get(left);const old=byRight?.get(right);
 if(old)return old.current()?old:null;
 const reading=reviewedCrossPageSection(j,left,{requireRawPair:true});
 if(!reading?.current()||reading.right!==right)return null;
 const pair=prepareCrossPageMainProjection({doc:j.doc,proof:reading.proof,left,right,current:reading.current});
 if(!pair?.current())return null;
 if(!byRight){byRight=new WeakMap();crossMainLeases.set(left,byRight);}byRight.set(right,pair);return pair;
}
function crossMainNeighbor(j,body){
 const page=j?.doc?.sections.find(s=>s.label===body.label)?.p;
 const native=j?.doc?.sections[page];if(!native)return null;
 const rows=j.sections.filter(s=>s.label===native.label);return rows.length===1?rows[0]:null;
}
function refreshCrossMainBodyProjections(){
 for(const pair of activeCrossMainPairs)pair.current();
 activeCrossMainPairs.clear();activeCrossMainBodies.clear();activeCrossMainLeftBodies.clear();
 const slots=[...visibleNativeMainBodyCards.values()].filter(r=>r.j===current&&r.pre.isConnected&&r.j.sections.includes(r.body));
 const byBody=new Map(slots.map(r=>[r.body,r]));
 for(const left of slots){
  const rightBody=crossMainNeighbor(left.j,left.body),right=byBody.get(rightBody);if(!right)continue;
  if(activeCrossMainBodies.has(left.body)||activeCrossMainBodies.has(right.body))continue;
  const pair=crossMainPair(left.j,left.body,right.body),sides=pair&&readCrossPageMainProjection(pair,left.projection,right.projection);
  if(!sides||!pair.current())continue;
  // Both main sections are updated synchronously, with the exact native
  // per-member results retained separately. No standalone right blank.
  for(const [i,slot] of [left,right].entries()){
   const part=sides[i],pre=slot.pre;
   pre.textContent=part.result.join('\n');pre.dataset.nativeBodyResults=JSON.stringify(part.raw);pre.dataset.nativeBodyProjectedResults=JSON.stringify(part.result);pre.dataset.nativeBodyGroups=JSON.stringify(part.groups);if(part.rawReconstructedGroups?.length)pre.dataset.nativeBodyRawReconstructedGroups=JSON.stringify(part.rawReconstructedGroups);else delete pre.dataset.nativeBodyRawReconstructedGroups;if(part.splitGroups?.length)pre.dataset.nativeBodySplitGroups=JSON.stringify(part.splitGroups);else delete pre.dataset.nativeBodySplitGroups;pre.dataset.nativeCrossPageGroups=JSON.stringify(part.cross);
   slot.note.textContent=i?'承接前頁完整正文譯文；本頁原位仍待核對。':'跨頁完整段落譯文已顯示於正文；兩頁原位仍待核對。';slot.note.hidden=false;
  }
  if(!pair.current()){refreshMainBodyProjection(left);refreshMainBodyProjection(right);continue;}
  activeCrossMainPairs.add(pair);activeCrossMainBodies.add(left.body);activeCrossMainBodies.add(right.body);activeCrossMainLeftBodies.add(left.body);
 }
}

// Passive hash-only current paired observation, independently checking
// both mounted main slots. A stale DOM marker is not a live source receipt.
function nativeCrossMainObservation(j,selectedBody=null){
 try{
  if(j!==current||!j?.doc)return [];
  const slots=[...visibleNativeMainBodyCards.values()].filter(r=>r.j===j&&r.pre.isConnected&&j.sections.includes(r.body)),groups=[];
  for(const pair of activeCrossMainPairs){
   if(selectedBody&&pair.left!==selectedBody&&pair.right!==selectedBody)continue;
   const left=slots.filter(r=>r.body===pair.left),right=slots.filter(r=>r.body===pair.right);
   if(left.length!==1||right.length!==1||!pair.current()||!activeCrossMainBodies.has(pair.left)||!activeCrossMainBodies.has(pair.right))continue;
   const sides=readCrossPageMainProjection(pair,left[0].projection,right[0].projection);if(!sides)continue;
   if([left[0],right[0]].every(({pre},i)=>{const x=sides[i];return pre.textContent===x.result.join('\n')&&pre.dataset.nativeBodyResults===JSON.stringify(x.raw)&&pre.dataset.nativeBodyProjectedResults===JSON.stringify(x.result)&&pre.dataset.nativeBodyGroups===JSON.stringify(x.groups)&&pre.dataset.nativeCrossPageGroups===JSON.stringify(x.cross)&&pre.dataset.nativeBodyRawReconstructedGroups===(x.rawReconstructedGroups?.length?JSON.stringify(x.rawReconstructedGroups):undefined);})&&pair.current())groups.push(pair.group);
  }
  return groups;
 }catch{return [];}
}
// Passive hash-only observation of the exact current source-bound damaged
// main projection, never a marker copied from an old DOM or history.
function nativeSplitMainObservation(j,selectedBody=null){
 try{
  if(j!==current||!j?.doc)return [];
  const slots=[...visibleNativeMainBodyCards.values()].filter(r=>r.j===j&&r.pre.isConnected&&j.sections.includes(r.body)),groups=[];
  for(const slot of slots){
   if(selectedBody&&slot.body!==selectedBody)continue;
   if(slots.filter(r=>r.body===slot.body).length!==1)continue;
   const p=readNativeMainBodyProjection(slot.projection,j.doc,slot.body);if(!p?.splitGroups?.length)continue;
   let view=p;
   if(activeCrossMainBodies.has(slot.body)){
    const pair=[...activeCrossMainPairs].find(q=>q.left===slot.body||q.right===slot.body);if(!pair?.current())continue;
    const left=slots.filter(r=>r.body===pair.left),right=slots.filter(r=>r.body===pair.right);if(left.length!==1||right.length!==1)continue;
    const sides=readCrossPageMainProjection(pair,left[0].projection,right[0].projection);if(!sides)continue;
    const exact=[left[0],right[0]].every(({pre},i)=>{const x=sides[i];return pre.textContent===x.result.join('\n')&&pre.dataset.nativeBodyResults===JSON.stringify(x.raw)&&pre.dataset.nativeBodyProjectedResults===JSON.stringify(x.result)&&pre.dataset.nativeBodyGroups===JSON.stringify(x.groups)&&pre.dataset.nativeCrossPageGroups===JSON.stringify(x.cross)&&pre.dataset.nativeBodyRawReconstructedGroups===(x.rawReconstructedGroups?.length?JSON.stringify(x.rawReconstructedGroups):undefined)&&pre.dataset.nativeBodySplitGroups===(x.splitGroups?.length?JSON.stringify(x.splitGroups):undefined);});
    if(!exact||!pair.current())continue;view=sides[slot.body===pair.left?0:1];
   }
   const pre=slot.pre;if(pre.textContent!==view.result.join('\n')||pre.dataset.nativeBodyResults!==JSON.stringify(view.raw)||pre.dataset.nativeBodyProjectedResults!==JSON.stringify(view.result)||
      pre.dataset.nativeBodyGroups!==JSON.stringify(view.groups)||pre.dataset.nativeBodyRawReconstructedGroups!==(view.rawReconstructedGroups?.length?JSON.stringify(view.rawReconstructedGroups):undefined)||pre.dataset.nativeBodySplitGroups!==JSON.stringify(view.splitGroups)||!p.current())continue;
   groups.push(...p.splitGroups);
  }
  return groups;
 }catch{return [];}
}
// Only visible left-boundary slots are tracked. Refresh is synchronous and
// local: stale text is removed before an event returns, with no page redraw,
// provider, task mutation or physical replacement. A later valid revision
// is independently re-proved rather than reviving a revoked reading.
function hideReviewedCrossPageCard(slot){
 slot.hidden=true;delete slot.dataset.reviewedCrossPageReading;delete slot.dataset.reviewedNativeSingletonReading;slot.replaceChildren();
}
function refreshReviewedCrossPageCard(record){
 const {slot,j,body}=record;
 if(!record.marker&&(activeCrossMainLeftBodies.has(body)||nativeCrossMainPairRevoked(body,crossMainNeighbor(j,body)))){hideReviewedCrossPageCard(slot);record.reading=null;return;}
 if(record.reading?.current()&&j===current&&record.marker!=='reviewedNativeSingletonReading')return;
 hideReviewedCrossPageCard(slot);record.reading=null;
 if(j!==current||!j.sections.includes(body))return;
 const reading=(record.read??reviewedCrossPageSection)(j,body);if(!reading?.current())return;
 const title=document.createElement('h4');title.textContent=reading.section.label;
 const target=document.createElement('pre');target.dataset.nativeGroupTranslation='true';target.textContent=reading.section.result.join('\n');
 const source=document.createElement('pre');source.dataset.nativeGroupSource='true';source.textContent=reading.section.lines.join('\n');
 if(!reading.current())return;
 slot.replaceChildren(title,target,source);slot.dataset[record.marker??'reviewedCrossPageReading']='true';slot.hidden=false;record.reading=reading;
}
function mountReviewedCrossPageCard(el,j,body){
 try{
  const doc=j?.doc;if(!doc||j!==current)return;
  const page=doc.sections.findIndex(s=>s.label===body.label)+1;
  if(!doc.publicCrossPageReviewedReadingAt?.(page)?.current())return;
  const slot=document.createElement('aside');hideReviewedCrossPageCard(slot);el.append(slot);
  const record={slot,j,body,reading:null};visibleReviewedCrossPageCards.set(slot,record);refreshReviewedCrossPageCard(record);
 }catch{/* Unproved reading remains hidden. */}
}
function mountReviewedSingletonCard(el,j,body){
 try{
  if(j!==current||!nativeParagraphReadings.get(body)?.some(r=>r.group?.role==='native-reviewed-singleton'))return;
  const slot=document.createElement('aside');hideReviewedCrossPageCard(slot);el.append(slot);
  const record={slot,j,body,reading:null,marker:'reviewedNativeSingletonReading',read:(job,row)=>{
   const mounted=[...visibleNativeMainBodyCards.values()].filter(x=>x.j===job&&x.body===row&&x.projection?.current());
   return nativeParagraphSection(job,row,{singletonOnly:true,excludedRecords:mounted.length===1?mounted[0].projection.records:null});
  }};visibleReviewedCrossPageCards.set(slot,record);refreshReviewedCrossPageCard(record);
 }catch{/* Unproved reading remains hidden. */}
}
// Early exact reviewed logical roles are a separate source-only reading,
// not a committed page, placed translation, physical Preview or association.
const pendingRawCanonicalCards=new Map();
function clearPendingRawCanonicalCards(job=null){
 for(const [j,r] of pendingRawCanonicalCards)if(!job||job===j){
  try{r.view.current();}catch{}
  r.el.remove();pendingRawCanonicalCards.delete(j);
 }
}
function refreshPendingRawCanonicalCards(){
 for(const [j,r] of pendingRawCanonicalCards)if(j!==current||!r.el.isConnected||!r.view.current())clearPendingRawCanonicalCards(j);
}
function mountPendingRawCanonicalCard(job,section,receipt){
 try{
  const doc=job.doc,live=()=>current===job&&job.doc===doc&&doc.sections[section.p-1]===section&&job.sections.length===section.p-1&&!cancelled;
  if(!live())return false;
  const view=readPendingReconstructedCanonical({doc,section,receipt});if(!view?.current()||!live())return false;
  clearPendingRawCanonicalCards(job);
  const el=document.createElement('aside');el.dataset.nativeFullRawCanonicalPending='true';el.dataset.page=String(section.p);el.dataset.nativeFullRawCanonicalGroups=JSON.stringify(view.groups);
  const title=document.createElement('h4');title.textContent=view.section.label;
  const target=document.createElement('pre');target.dataset.side='translation';target.textContent=view.section.result.join('\n');
  const source=document.createElement('pre');source.dataset.side='source';source.textContent=view.section.lines.join('\n');
  if(!view.current()||!live())return false;
  el.append(title,target,source);$('results').append(el);
  if(!view.current()||!live()){el.remove();return false;}
  pendingRawCanonicalCards.set(job,{el,view});return true;
 }catch{return false;}
}
function refreshReviewedCrossPageCards(){
 refreshPendingRawCanonicalCards();
 for(const [pre,record] of visibleNativeMainBodyCards){if(!pre.isConnected||record.j!==current){clearMainBodyProjection(record);visibleNativeMainBodyCards.delete(pre);continue;}refreshMainBodyProjection(record);}
 refreshCrossMainBodyProjections();
 for(const [slot,record] of visibleReviewedCrossPageCards){
  if(!slot.isConnected||record.j!==current){hideReviewedCrossPageCard(slot);visibleReviewedCrossPageCards.delete(slot);continue;}
  refreshReviewedCrossPageCard(record);
 }
}
function invalidateReviewedCrossPageCards(){
 clearPendingRawCanonicalCards();
 for(const pair of activeCrossMainPairs)pair.current();activeCrossMainPairs.clear();activeCrossMainBodies.clear();activeCrossMainLeftBodies.clear();
 for(const record of visibleNativeMainBodyCards.values()){record.projection?.current();clearMainBodyProjection(record);}
 for(const [slot,record] of visibleReviewedCrossPageCards){hideReviewedCrossPageCard(slot);record.reading=null;}
}
function nativeParagraphCoverage(j){
 return j?.doc?j.sections.flatMap(body=>nativeParagraphObservation(j,body).map(({members,status})=>({members,status}))):[];
}
function appendNativeParagraphObservation(el,j,s){
  // Separate exact group boundaries; never infer member placement or approval.
  for(const group of j?nativeParagraphObservation(j,s):[]){
   const node=document.createElement('aside');node.hidden=true;node.dataset.nativeParagraphObservation=group.status;
   node.dataset.members=JSON.stringify(group.members);
   if(group.failure)node.dataset.nativeParagraphFailure=JSON.stringify(group.failure);
   if(group.source!==null){const src=document.createElement('pre');src.dataset.nativeParagraphSource='true';src.textContent=group.source;node.append(src);}
   if(group.target!==null){const target=document.createElement('pre');target.dataset.nativeParagraphTarget='true';target.textContent=group.target;node.append(target);}
   el.append(node);
  }
}
function freshRotatedDisplayRow(j,row){
 const doc=j?.doc,p=doc?.sections?.find(s=>s.label===row.label)?.p,section=doc?.sections?.[p-1];
 if(!section||!row.retainedReadingAlignment||!j.sections.includes(row))return null;
 const terms=termsFor(j),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
 const current=()=>j.doc===doc&&j.sections[p-1]===row&&doc.sections[p-1]===section;
 const sourceGroups=readFreshRotatedRetainedSource(doc,section),groups=readCurrentRetainedOrdinaryGroups({doc,page:p,body:j.sections,current,blocked:(_p,i)=>reviewedMemoryOverride(j,section.units[i])||Boolean(sourceConflictFor(section.units[i].text,j.docConsumables,terms))}).filter(g=>sourceGroups.some(r=>r.current()&&r.sourceSHA===g.sourceSHA&&r.targetSHA===g.targetSHA&&JSON.stringify(r.indices)===JSON.stringify(g.indices))&&
  projectRequiredTerminology(g.source,g.target,terms)===g.target&&findScopedCorrection(corrections,scope,g.source)===null&&findScopedCorrection(corrections,exactScope,g.source)===null);
 if(!groups.length||!current())return null;
 const byIndex=new Map();for(const g of groups)for(const i of g.indices)byIndex.set(i,g);
 const lines=[],result=[];for(let i=0;i<row.lines.length;i++){const g=byIndex.get(i);if(!g){lines.push(row.lines[i]);result.push(row.result[i]);}else if(i===g.indices[0]){lines.push(g.source);result.push(g.target);}}
 return current()&&groups.every(g=>g.current())?{...row,lines,result}:null;
}
function card(s,j=null){
  const el=document.createElement('section');
  el.innerHTML='<h3>'+escapeHTML(s.label)+'</h3>'+(s.caution||s.review?'<small>請核對原文'+(s.review?' · 有待校對':' · 含操作指令，請核原文')+'</small>':'')+'<pre data-side="translation">'+escapeHTML(s.result.join('\n'))+'</pre><pre data-side="source">'+escapeHTML(s.lines.join('\n'))+'</pre>';
  for(const [side,rows] of [['translation',s.result],['source',s.lines]])if(rows.some(row=>/[\r\n]/u.test(row)))displayBodyRows(el.querySelector(':scope > pre[data-side='+side+']'),rows);
  const rotated=freshRotatedDisplayRow(j,s);
  if(rotated){const tp=el.querySelector(':scope > pre[data-side=translation]'),sp=el.querySelector(':scope > pre[data-side=source]');tp.dataset.nativeBodyResults=JSON.stringify(s.result);sp.dataset.nativeBodySources=JSON.stringify(s.lines);tp.dataset.recoveredSourceOnlyGroupCount=String(s.retainedReadingAlignment.groups.length);tp.textContent=rotated.result.join('\n');sp.textContent=rotated.lines.join('\n');}
  const main=j&&!rotated?mountMainBodyProjection(el,j,s):null;
  if(j?.doc&&!rotated&&!main?.current()&&j.sections.includes(s)){
   const doc=j.doc,index=j.sections.indexOf(s),section=doc.sections[index],stamp=activeGlossary(j),terms=termsFor(j,stamp);
   const groups=prepareBundledHistoricalDraftPage({doc,section,terms,current:()=>j.doc===doc&&j.sections[index]===s&&doc.sections[index]===section&&activeGlossary(j)===stamp,blocked:u=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,terms)),maintenance:maintenanceContext(s.lines)})?.readRecoveredGroups()??[];
   const reading=groups.filter(g=>g.current()&&g.indices.every(i=>s.lines[i]===section.units[i]?.orig&&s.result[i]===s.lines[i]));
   if(reading.length){
    const byIndex=new Map();for(const g of reading)for(const i of g.indices)byIndex.set(i,g);
    const target=[],source=[];for(let i=0;i<s.lines.length;i++){const g=byIndex.get(i);if(!g){target.push(s.result[i]);source.push(s.lines[i]);}else if(i===Math.min(...g.indices)){target.push(g.text);source.push(g.source);}}
    if(reading.every(g=>g.current())){const tp=el.querySelector(':scope > pre[data-side=translation]'),sp=el.querySelector(':scope > pre[data-side=source]');tp.dataset.nativeBodyResults=JSON.stringify(s.result);sp.dataset.nativeBodySources=JSON.stringify(s.lines);tp.dataset.recoveredSourceOnlyGroupCount=String(reading.length);tp.textContent=target.join('\n');sp.textContent=source.join('\n');}
   }
  }

  const excludedSplitOrdinals=new Set((main?.current()?main.splitGroups:null)?.flatMap(g=>g.members.map(m=>m.ordinal-1))??[]);
  const splitClip=j&&nativeSplitClipSection(j,s,{excludedOrdinals:excludedSplitOrdinals});
  if(splitClip?.current()){
    const extra=document.createElement('aside');extra.dataset.nativeSplitClipSourceOnly='true';
    const title=document.createElement('h4');title.textContent='獨立來源閱讀草稿（語意及原位未驗收）';
    const target=document.createElement('pre');target.dataset.nativeLogicalTranslation='true';target.textContent=splitClip.targets.map(t=>t??'中文草稿待核對').join('\n');
    const source=document.createElement('pre');source.dataset.nativeLogicalSource='true';source.textContent=splitClip.source.join('\n');extra.append(title,target,source);el.append(extra);
  }
  if(j){
   const groups=[...new Set((nativeSplitClipReadings.get(s)??[]).map(r=>r.logicalOwner?.group).filter(Boolean))];
   for(const group of groups){
    if(nativeReviewedSplitBodyProjectionRevoked(s,group))continue;
    if(main?.current()&&main.splitGroups?.some(g=>g.sourceSHA===group.sourceSHA&&g.members.length===group.members.length&&g.members.every((m,i)=>m.page===group.members[i].page&&m.ordinal===group.members[i].ordinal+1)))continue;
    if(!j.sections.includes(s)||!group.members.every(m=>{const u=j.doc.sections[m.page-1]?.units[m.ordinal];return u&&s.lines[m.ordinal]===u.orig&&s.result[m.ordinal]===u.orig&&s.unresolved?.[m.ordinal]===true&&(nativeSplitClipReadings.get(s)??[]).some(r=>r.ordinal===m.ordinal&&r.logicalOwner?.group===group&&r.logicalOwner.current());}))continue;
    const reading=readAdjacentLogicalDraft(group,j.doc);if(!reading)continue;
    const extra=document.createElement('aside');extra.dataset.nativeAdjacentLogicalReading='true';
    const title=document.createElement('h4');title.textContent='完整來源閱讀草稿（語意及原位未驗收）';
    const target=document.createElement('pre');target.textContent=reading.text;
    const source=document.createElement('pre');source.textContent=group.source;extra.append(title,target,source);el.append(extra);
   }
  }
  // Fresh committed attempt metadata only. No source or target text, no
  // inferred meaning/placement, and no marker from a restored history row.
  if(j)for(const attempt of nativeSplitClipAttempts.get(s)??[]){
   if(revokedNativeSplitClipAttempts.has(attempt))continue;
   const attemptDoc=j.doc,u=attemptDoc?.sections[attempt.page-1]?.units[attempt.ordinal];
   if(!j.sections.includes(s)||!u||s.lines[attempt.ordinal]!==u.orig||s.result[attempt.ordinal]!==u.orig||s.unresolved?.[attempt.ordinal]!==true){revokedNativeSplitClipAttempts.add(attempt);continue;}
   // One fresh owner projection for this synchronous observation. The
   // standalone runtime returns identity with its diagnostic state; group
   // and owner states use their own current proof before the one identity read.
   const r=attempt.observe();
   if(!r||r.page!==attempt.page||r.ordinal!==attempt.ordinal||r.logicalSourceSHA!==attempt.logicalSourceSHA||r.originalSourceSHA!==attempt.originalSourceSHA||r.ownerSHA!==attempt.ownerSHA||r.edition!==attempt.edition||j.doc!==attemptDoc||j.doc.sections[attempt.page-1]?.units[attempt.ordinal]!==u||s.lines[attempt.ordinal]!==u.orig||s.result[attempt.ordinal]!==u.orig||s.unresolved?.[attempt.ordinal]!==true){revokedNativeSplitClipAttempts.add(attempt);continue;}
   const state=r.state;if(!state)continue;
   const node=document.createElement('aside');node.hidden=true;node.dataset.nativeLogicalAttempt=state;
   node.dataset.page=String(attempt.page);node.dataset.ordinal=String(attempt.ordinal);
   node.dataset.edition=attempt.edition;node.dataset.ownerSha=attempt.ownerSHA;node.dataset.originalSourceSha=attempt.originalSourceSHA;node.dataset.logicalSourceSha=attempt.logicalSourceSHA;el.append(node);
  }
  const paragraph=j&&nativeParagraphSection(j,s,{excludeSingleton:true,excludedRecords:main?.records});
  if(paragraph?.current()){
   const extra=document.createElement('aside');extra.dataset.nativeContinuedParagraphReading='true';
   const title=document.createElement('h4');title.textContent=paragraph.section.label;
   const target=document.createElement('pre');target.dataset.nativeGroupTranslation='true';target.textContent=paragraph.section.result.join('\n');
   const src=document.createElement('pre');src.dataset.nativeGroupSource='true';src.textContent=paragraph.section.lines.join('\n');
   extra.append(title,target,src);el.append(extra);
  }
  if(j){mountReviewedCrossPageCard(el,j,s);mountReviewedSingletonCard(el,j,s);}
  appendNativeParagraphObservation(el,j,s);
  if(j)void reconstructedBodySection(j,s).then(reading=>{
   const canonical=readReconstructedFullRawDraftSection({doc:j.doc,body:s,canonical:true});
   if(canonical?.current())reading=canonical.withoutDuplicates(reading);
   if(!reading?.current()||current!==j||!el.isConnected)return;
   const extra=document.createElement('aside');extra.dataset.reconstructedBodyReading='true';
   const title=document.createElement('h4');title.textContent=reading.section.label;
   const target=document.createElement('pre');target.dataset.reconstructedTranslation='true';target.dataset.side='translation';target.textContent=reading.section.result.join('\n');
   const source=document.createElement('pre');source.dataset.reconstructedSource='true';source.dataset.side='source';source.textContent=reading.section.lines.join('\n');
   extra.append(title,target,source);el.append(extra);
  });
  if(j)for(const canonical of [true,false]){
   const fullRaw=readReconstructedFullRawDraftSection({doc:j.doc,body:s,canonical});
   if(!fullRaw?.current())continue;
   const extra=document.createElement('aside');
   if(canonical){extra.dataset.nativeFullRawCanonicalReading='true';extra.dataset.nativeFullRawCanonicalGroups=JSON.stringify(fullRaw.groups);}
   else extra.dataset.nativeFullRawDraftReading='true';
   const title=document.createElement('h4');title.textContent=fullRaw.section.label;
   const target=document.createElement('pre');target.dataset.side='translation';target.textContent=fullRaw.section.result.join('\n');
   const source=document.createElement('pre');source.dataset.side='source';source.textContent=fullRaw.section.lines.join('\n');
   if(fullRaw.current()){extra.append(title,target,source);el.append(extra);}
  }
  const liveTerms=j?.doc?termsFor(j):null;
  const conflictRows=s.lines.map((line,i)=>s.retainedCatalogConflicts?.[i]??(liveTerms?sourceConflictFor(line,j.docConsumables,liveTerms):null));
  const conflicts=[...new Set(conflictRows.filter(Boolean))];
  if(conflicts.length){
   const warning=document.createElement('p');warning.className='hint';warning.dataset.reviewedConflict='true';
   warning.textContent=(conflictRows.some((v,i)=>v&&s.unresolved?.[i])?'料號資料有不同品名或規格，中文仍需核對：':'料號資料有不同品名或規格，品名依原文翻譯，料號與數值照錄，請核對：')+conflicts.join('、')+'。';
   el.querySelector('h3').after(warning);
  }
  if(j&&s.lines.some(completeVerifiedRelationSource)){
    const scope=memoryScopeFor(j),retained=memoryReviewCardCustody.read(j,s,scope);
    if(retained){el.append(retained.node);return el;}
    const details=document.createElement('details');
    details.className='memory-review';
    const summary=document.createElement('summary');summary.textContent='校對並記住段落';details.append(summary);
    const ticket=memoryReviewCardCustody.retain(j,s,scope,details);
    const reviewCurrent=()=>j===current&&memoryReviewCardCustody.current(ticket,j,s,memoryScopeFor(j));
    details.addEventListener('toggle',()=>{
      if(!details.open||details.childElementCount>1||!reviewCurrent())return;
      const selector=document.createElement('select');selector.setAttribute('aria-label','原文段落');
      const translation=document.createElement('textarea');translation.setAttribute('aria-label','已校對的繁中譯文');
      const hint=document.createElement('p');hint.className='hint';hint.setAttribute('role','status');
      const confirm=document.createElement('button');confirm.type='button';confirm.textContent='記住已校對譯文';
      for(const [i,line] of s.lines.entries())if(completeVerifiedRelationSource(line))selector.add(new Option(line,String(i)));
      const select=()=>{translation.value=s.result[Number(selector.value)]??'';hint.textContent='適用範圍：'+(memoryScopeFor(j).includes(':document-')?'僅同一份原檔':memoryScopeFor(j))+'。僅在遇到相同原文時沿用。';};
      selector.addEventListener('change',select);
      confirm.addEventListener('click',async()=>{
        if(loading||running||activeBatch){hint.textContent='請等目前文件處理完成。';return;}
        if(!reviewCurrent()){hint.textContent='來源或譯文已變更，請重新開啟校對。';return;}
        try{
          const ordinal=Number(selector.value),source=s.lines[ordinal],candidate=j.doc?.sections?.find(q=>q.label===s.label),nativeAction=candidate&&captureLocalNativeActionOwner({doc:j.doc,page:candidate.p,ordinals:[ordinal],source,profile:j.profile,terms:termsFor(j)});
          const approvedCorrection={scope:memoryScopeFor(j),source,translation:translation.value,...(nativeAction?{nativeActions:[nativeAction]}:{})};
          hint.textContent=await explicitCorrectionMessage(approvedCorrection,'已記住。下次讀到相同原文時會直接沿用。','本次分頁有效，未保存到瀏覽器；需要可匯出。');
        }catch(e){hint.textContent=e.message;}
      });
      details.append(selector,translation,confirm,hint);select();
    });
    el.append(details);
  }
  return el;
}
function startImagePipelineTiming(j){
 const doc=j?.doc,sections=doc?.sections?.slice()??[];
 j.ocrPipelineTiming=createImagePipelineTiming({pageCurrent:p=>j.doc===doc&&doc.sections[p-1]===sections[p-1]&&sections[p-1]?.p===p});
 j.ocrCropReuseScopes=new WeakMap();j.ocrCropReuse=0;if(current===j)$('progress').dataset.ocrCropReuse='0';
 reportImagePipelineTiming(j,j.ocrPipelineTiming);
}
function reportImagePipelineTiming(j,timing){
 try{if(timing&&j?.ocrPipelineTiming===timing&&current===j){const progress=$('progress'),snapshot=timing.snapshot();progress.dataset.ocrPipelineTiming=JSON.stringify(snapshot);
  // Actual ready/commit progress events are already observed at the
  // producer. The closed numeric snapshot need not be polled on a busy
  // native renderer, and never grants reading/paint/Save authority.
  progress.dispatchEvent(new CustomEvent('paperflow-figure-pipeline-observation',{detail:{edition:j.doc.fileDigest,timing:snapshot}}));}}catch{/* Passive observation only. */}
}
function showImageProgress(j){
 const total=j?.doc?.sections.length??0;
 const available=Boolean(j?.doc?.scanIllustrations&&(j.doc.illustratedPages?.length||j.doc.hasEnglish===false));
 $('ocr-progress-row').hidden=!available;
 if(!available){$('ocr-count').textContent='';return;}
 const emitted=j.imageSections?.length??0;
 const scanned=Math.max(emitted,j.imageScanned??0);
 $('ocr-progress').max=total||1;
 $('ocr-progress').value=scanned;
 $('ocr-count').textContent='圖片頁面 '+scanned+' / '+total+(scanned>emitted?'（已整理譯文 '+emitted+' 頁）':'');
}
const reportFor=j=>[...(j?.layout??[]),...imageReviewReport(j?.imageSections)];
function showCurrent(observe){
  if(current?.earlyDraft&&!current.doc){
   if(compareJob&&compareJob!==current||earlyDraftPreviewJob&&earlyDraftPreviewJob!==current)closeComparison();
   const j=current,n=j.sections.length;$('filename').textContent=j.file.name;$('notes').textContent='同一原檔的既有繁中草稿；切頁、框選或匯出時才讀取原稿位置。';
   $('chamber-context').hidden=true;$('results').replaceChildren(...j.sections.map(r=>card(r)));$('ocr-results').replaceChildren(...j.imageSections.map(r=>card(r)));$('repair-results').replaceChildren();
   $('progress').max=n;$('progress').value=n;$('count').textContent='正文 '+n+' / '+n;$('ocr-progress').max=n;$('ocr-progress').value=n;$('ocr-count').textContent='圖片頁面 '+n+' / '+n;
   return;
  }
  const phase=stage=>{try{observe?.(stage);}catch{}};
  const j=current;
  if(compareJob&&compareJob!==j)closeComparison();
  $('filename').textContent=j?.file.name??'尚未選擇文件';
  $('notes').textContent=j?.error??j?.imagePreviewFailure??(j?.doc?.notes?(($('profile').value==='auto'&&$('terms').value===defaultTerms('auto')?'辨識用語：'+(j.profile==='litho'?'黃光／量測':'共用設備／薄膜')+'。':'')+j.doc.notes):'');
  const chamber=chamberScopeFor(j)?j.contextChamber:null;
  $('chamber-context').hidden=!chamber;
  $('chamber-context').textContent=chamber?'腔室用途：'+chamber.machine+'／'+chamber.module+'。'+chamber.role:'';
  for(const pair of activeCrossMainPairs)pair.current();activeCrossMainPairs.clear();activeCrossMainBodies.clear();activeCrossMainLeftBodies.clear();visibleNativeMainBodyCards.clear();
  visibleReviewedCrossPageCards.clear();
  clearPendingRawCanonicalCards();
  $('results').replaceChildren(...(j?.sections??[]).map(s=>card(s,j)));
  $('ocr-results').replaceChildren(...(j?.imageSections??[]).map(s=>card(s)));
  $('repair-results').replaceChildren(...(j?.repairs??[]).map(repairCard).map(s=>card(s)));
  refreshReviewedCrossPageCards();
  phase('redraw-cards-returned');
  $('progress').max=j?.doc?.sections.length??1;
  $('progress').value=j?.sections.length??0;
  if(j?.automaticBatchSummary)$('progress').dataset.automaticBatchSummary=JSON.stringify(j.automaticBatchSummary);else delete $('progress').dataset.automaticBatchSummary;
  phase('redraw-terminal-entered');updateAssociationBatchTerminal(j);phase('redraw-terminal-returned');
  $('progress').dataset.batchMemoryHits=String(j?.batchMemoryHits??0);$('progress').dataset.memoryHits=String(j?.memoryHits??0);$('progress').dataset.procedureHits=String(j?.procedureHits??0);
  $('count').textContent='正文 '+(j?.sections.length??0)+' / '+(j?.doc?.sections.length??0);
  showImageProgress(j);
  phase('redraw-coverage-entered');updateUploadCoverage(j);phase('redraw-coverage-returned');
  showLayoutResult(j);refreshNativePlacementPassive(j);scheduleNativePlacementVerification(j);
}
function coverageRevision(j){
  try{return [activeGlossary(j),scopeFor(j),memoryScopeFor(j),chamberScopeFor(j),scopedLexicalRevision,catalogStamp(j.docConsumables),catalogStamp(j.reviewedTerms),corrections,serializeCorrections(corrections),JSON.stringify(j.cassetteFeedContext??null),j.automaticScope,memoryEpoch,memoryOption.checkbox.checked,$('public-auto').checked,$('public-sentence-enable').checked,$('native-fallback-disable').hidden,fullSopOffline];}catch{return null;}
}
function reviewedMemoryOverride(j,u){
 return reviewedMemoryOverridePresent(corrections,memoryScopeFor(j),fileCorrectionScope(scopeFor(j),j.doc.fileDigest),u.text);
}
function reviewedMemorySource(j,section,terms,current=()=>true){
 const doc=j.doc;
 return captureReviewedMemorySource({doc,section,terms,profile:j.profile,
  current:()=>j.doc===doc&&current(),revision:()=>coverageRevision(j),
  readTerms:()=>termsFor(j),readProfile:()=>j.profile});
}
// Recheck only ordinary saved PDF drafts; current reviewed/owner readings
// keep their independent authority and established physical gates.
async function recheckStoredOrdinary(j,section,u,ordinal,target,terms,context,approved,token,current,signal,{coldOwnerRecovery=false,onStage}={}){
 if(!j.doc.renderComparison)return null;
 const doc=j.doc,source=u.text,revision=()=>coverageRevision(j);
 const same=()=>current()&&j.doc===doc&&section.units[ordinal]===u&&u.text===source&&pageSourceContextCurrent(token,doc,section.p,revision());
 const sourceContext={maintenance:context.maintenanceContext,documentDigest:doc.fileDigest,sourcePage:section.p,sourceOrdinal:ordinal,nativePageLines:context.nativePageLines,nativePageUnits:section.units,nativePageRotation:section.view?.rotation,nativePageView:section.view};
 return revalidateOrdinaryStoredDraft({source,target,context:sourceContext,proof:{token,doc,page:section.p,ordinal,revision},current:same,approved,onStage,
  // A user-selected automatic reopen of a previously failed exact owner can
  // start the local engine once even when neither an active session nor a
  // running translation batch exists. This is local draft repair only.
  repair:(session||signal||coldOwnerRecovery===true)&&!reviewedMemoryOverride(j,u)?async text=>{
   const pieces=modelInputForOwnedSource(text,()=>[text],true),drafts=[];
   const renderPart=(part,count)=>renderText(part,terms,async(x,reason)=>{
    onStage?.(session?'model-request-warm':'model-request-cold');
    // Reopening the exact current ordinary source is still a real body
    // owner, not a generic translation request. Supply the same already
    // verified lexical/source context as fresh body reading; transformed
    // subparts and stale/foreign contexts cannot inherit this authority.
    const exactCurrentOwner=x===source&&same()&&context.nativeDocumentRef===doc&&context.nativeSectionRef===section&&context.nativePageUnits===section.units&&context.sourcePage===section.p&&context.documentDigest===doc.fileDigest&&u.orig===source;
    const provenance=exactCurrentOwner?requestMeta('body',{...context,nativeActiveTerms:terms},u,reason):requestMeta('restore',context,u,reason);
    try{const value=await translateOnDemand(x,signal,provenance);onStage?.('model-response');return value;}
    catch(error){onStage?.(error?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'model-request-native-source-held':error?.code==='MOZILLA_EMPTY_TARGET'?'model-request-empty-target':'model-request-failed');throw error;}
   },{...context,sourceOrdinal:count===1?ordinal:null,bodyPrintedRole:count===1});
   for(const part of pieces){if(!same())return null;drafts.push(await renderPart(part,pieces.length));}
   const accept=(en,zh)=>printedNumericInvariant(en,zh).exact&&!regionIssues(en,zh,context.maintenanceContext).length&&admitsDomainSentence(en,zh)&&conditionScreen(en,zh)&&exactBrandOrder(en,zh)&&acceptsApprovedEtchText(en,zh)&&acceptsApprovedBrandText(en,zh);
   let draft=(drafts.length===1&&await recoverActualModelCapacity(text,drafts[0],{current:same,translate:renderPart,accept}))||composeSemanticChunkDraft(text,pieces,drafts,{maintenance:context.maintenanceContext,current:same});
   if(!(typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__)&&draft.untranslated&&!drafts.some(isMarianBudgetHold))draft=await repairSemanticChunkDraft(text,pieces,drafts,{maintenance:context.maintenanceContext,current:same,
     translate:part=>renderText(part,terms,(x,reason)=>translateOnDemand(x,signal,requestMeta('restore',context,u,reason==='primary'?'sentence-retry':reason)),context)});
   return draft&&{...draft,text:canonicalMiraWipeReading(text,draft.text)};
  }:undefined,accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
}
const uploadOutputReceipts=new WeakMap(),requestResidualAssociationAudit=createResidualAssociationAudit();
// A document-local ledger starts when source extraction finishes, then
// receives actual row/page and image receipt commits. Never scans a PDF or
// dispatches an alternate from the progress path.
const liveReaderLedgers=new WeakMap(),liveReaderPublished=new WeakMap();
// Actual comparison receipts, not translation provider completions. Only
// counts and last state are exposed; source text remains in the document.
const immediateSemanticComparisons=new WeakMap();
function noteImmediateSemanticComparison(job,{kind,page,ordinal,source,target,state,unresolved,ownerBound,members,journaled}){
 if(typeof source!=='string'||typeof target!=='string'||!Number.isSafeInteger(page)||!Number.isSafeInteger(ordinal)||typeof state!=='string')return;
 let record=immediateSemanticComparisons.get(job);
 if(!record||record.doc!==job.doc||record.memoryEpoch!==memoryEpoch||record.lexicalRevision!==scopedLexicalRevision){record={doc:job.doc,memoryEpoch,lexicalRevision:scopedLexicalRevision,rows:new Map()};immediateSemanticComparisons.set(job,record);}
 const key=kind+':'+page+':'+ordinal,old=record.rows.get(key);
 if(old?.source===source&&old.target===target&&old.state===state&&old.unresolved===unresolved&&old.ownerBound===ownerBound&&JSON.stringify(old.members??[])===JSON.stringify(members??[])&&old.journaled===journaled)return;
 record.rows.set(key,{source,target,state,unresolved,ownerBound,members,journaled});
 if(current===job)$('count').dataset.immediateSemanticComparison=JSON.stringify({schema:'immediate-owner-comparison-v1',compared:record.rows.size,last:{kind,page,ordinal,state,unresolved,ownerBound,members,journaled},paintAuthority:false});
}

function liveReaderOutput(){
 let out=$('live-reader-coverage');
 if(!out){out=document.createElement('output');out.id='live-reader-coverage';out.hidden=true;$('count').parentElement.after(out);}
 return out;
}
function liveReader(j,{sync=false,force=false,row=null,page=null,scan=null,immediate=false}={}){
 if(!j?.doc){if(current===j){delete $('count').dataset.liveReaderCoverage;liveReaderOutput().textContent='';}return null;}
 try{
  const revision=coverageRevision(j);let r=liveReaderLedgers.get(j);
  if(!r||r.doc!==j.doc||!r.ledger.current(revision)){
   r={doc:j.doc,ledger:createLiveReaderLedger(j.doc,revision,{maintenance:documentMaintenanceFor(j.doc)})};
   if(!r.ledger)throw Error('source ledger unavailable');
   liveReaderLedgers.set(j,r);sync=true;
  }
  if(sync&&!r.ledger.sync(j.sections,j.imageSections,revision,documentWorkActive(j)))throw Error('source ledger stale');
  if(row){
   if(!r.ledger.row(...row,revision))throw Error('source row stale');
   if(immediate){const [page,ordinal,unit,target,unresolved]=row,compared=r.ledger.comparedRow(page,ordinal);if(compared)noteImmediateSemanticComparison(j,{kind:'body',page:page+1,ordinal,source:unit.text,target,state:compared.state,unresolved,ownerBound:compared.ownerBound});}
  }
  if(scan)r.ledger.recordGraphicScan(...scan,revision);
  if(page!==null&&!r.ledger.refreshPage(page,j.sections[page],j.imageSections?.[page],revision))throw Error('source page stale');
  if(current!==j)return null;
  const now=performance.now();
  if(!force&&now-(liveReaderPublished.get(j)??-Infinity)<250)return null;
  liveReaderPublished.set(j,now);
  const output=uploadOutputReceipts.get(j),valid=output&&output.selectionEpoch===nativeSelectionEpoch&&(output.generation?output.generation.current():outputCoverageCurrent(output.context,j.doc,j.sections,j.imageSections,revision));
  const report=r.ledger.snapshot({bodyFinished:finished(j)||j.doc.hasEnglish===false&&ocrReady(j),output:valid?{overflow:output.overflow,layoutRows:output.layoutRows}:null});
  if(!report)throw Error('source ledger stale');
  $('count').dataset.liveReaderCoverage=JSON.stringify(report);liveReaderOutput().textContent=liveCoverageLabel(report);return report;
 }catch{liveReaderLedgers.delete(j);if(current===j){delete $('count').dataset.liveReaderCoverage;liveReaderOutput().textContent=liveCoverageLabel(null);}return null;}
}

// Current source-owner/group/association/actual Preview evidence. The
// source-only observation is available on each page commit, before export.
const currentNativeCompletionNotes=new WeakMap(),nativeDocumentPlacementQueues=new WeakMap();
let activeNativeUiRenderTicket=null,pendingInitialNativePreview=null;
const attemptedDeferredNativeFrames=new WeakSet();
function inspectCurrentNativePageCompletion(j,page,live,readPlacement,checkpoint=null,auditPhase=null){
 const doc=j.doc,entry=j.sections[page-1];
 const args={doc,entry,page,current:live,readCoverage:checkpoint?(current,cooperate)=>pageCoverageYielding(doc,page-1,entry,{maintenance:documentMaintenanceFor(doc),current,checkpoint:cooperate}):()=>pageCoverage(doc,page-1,entry,{maintenance:documentMaintenanceFor(doc)}),readAssociation:()=>readTranslationAssociationPageEvidence(doc,entry,page),readParagraphs:()=>nativeParagraphObservation(j,entry),readPlacement,onPhase:auditPhase};
 return checkpoint?observeCurrentNativePageYielding(args,checkpoint):observeCurrentNativePage(args);
}
function nativePlacementQueue(j){
 if(!j?.doc?.renderComparison)return null;let q=nativeDocumentPlacementQueues.get(j);
 if(!q||q.doc!==j.doc){q={doc:j.doc,pending:new Set(),records:new Map(),pages:new Map(),scheduled:false,active:false};nativeDocumentPlacementQueues.set(j,q);}return q;
}
const placementRecordCurrent=r=>{try{return r?.current()===true;}catch{return false;}};
function showNativePlacementQueue(j,q,last=null){
 if(j!==current||nativeDocumentPlacementQueues.get(j)!==q)return;
 const settled=!q.active&&!q.pending.size;
 if(settled){for(const [page,r] of q.records)if(!placementRecordCurrent(r))q.records.delete(page);for(const [page,r] of q.pages)if(!placementRecordCurrent(r))q.pages.set(page,{report:{state:'stale'},current:()=>false});}
 try{
 const output=$('count');
 const records=[...q.records.values()],observed=records.filter(r=>r.kind==='detached'),verified=records.filter(r=>r.report.groups.some(g=>g.placementState==='verified-preview')),currentVerified=settled?verified.length:null;
 output.dataset.nativeDocumentPlacement=JSON.stringify({schema:'native-document-background-placement-v1',edition:q.doc.fileDigest,pendingPages:q.pending.size,active:q.active,observedPages:observed.length,pagesWithOwnerPixelProofAtObservation:verified.length,pagesWithCurrentOwnerPixelProof:currentVerified,sourcePageStates:[...q.pages].sort(([a],[b])=>a-b).map(([page,r])=>({page,stateAtObservation:r.report.state,current:settled?placementRecordCurrent(r):null})),wholeDocumentAcceptance:false,lastPage:last?.page??null,lastState:last?.state??null});
 let note=$('native-placement-progress');if(!note){note=document.createElement('output');note.id='native-placement-progress';note.hidden=true;liveReaderOutput().after(note);}
 note.textContent=q.active?'正在背景核對本文件可驗證的原位預覽，不影響目前選擇頁。':q.pending.size?'原位背景核對排隊中；目前頁面先顯示。':records.length?'已背景核對 '+observed.length+' 頁的原位候選；'+(currentVerified??0)+' 頁至少有一組目前來源版本的實際像素證據（含使用中的頁面）。其他來源、語境、圖像或位置仍保留待核對狀態。':last?.page&&last.state==='no-current-owner-route'?'第 '+last.page+' 頁尚無可獨立核對的原位來源路徑，保留待核對。' :'原位核對依目前可證明的來源及版面路徑進行；未證明的內容不視為完成。';
 }catch{/* Optional progress display cannot own or poison the verification queue. */}
}
// Passive source/target/figure updates revoke stale per-page compact pixel
// evidence even when no supported current target remains to dispatch.
function refreshNativePlacementPassive(j,page=null,report=undefined,readCurrent=null){
 const q=j&&nativeDocumentPlacementQueues.get(j);if(!q||q.doc!==j.doc)return;
 if(Number.isSafeInteger(page)&&page>0){
  const previous=q.records.get(page),preserved=report!==null&&placementRecordCurrent(previous);
  if(previous&&!preserved)q.records.delete(page);
  if(preserved){q.pages.set(page,previous);q.pending.delete(page);}
  else if(report&&typeof readCurrent==='function'){
   q.pages.set(page,{report,current:readCurrent});
   if(!report.groups.some(g=>g.placementState==='held'&&['reading-screen-clear','whole-reading-screened'].includes(g.readingState)))q.pending.delete(page);
  }else if(report===null){q.pages.set(page,{report:{state:'stale'},current:()=>false});q.pending.delete(page);}
 }
 showNativePlacementQueue(j,q,Number.isSafeInteger(page)?{page,state:report?.state??'held'}:null);
}
function queueNativePlacementVerification(j,page,report){
 if(!report||__LITE__||syntheticPublic||j.reviewedAtlas||hasSourceReviewedRaster(j)||$('page-step').checked)return;
 const q=nativePlacementQueue(j);if(!q||placementRecordCurrent(q.records.get(page)))return;
 if(report.groups.some(g=>g.placementState==='held'&&['reading-screen-clear','whole-reading-screened'].includes(g.readingState)))q.pending.add(page);
 scheduleNativePlacementVerification(j);
}
// Both routes report actual mounted, current ordinary-owner regions.
function readOrdinaryPagePlacementObservation(args){
 const fast=readOrdinaryFastPagePlacementObservation(args),adaptive=readAdaptivePlacementObservation(args);
 if(!fast)return adaptive;if(!adaptive)return fast;
 const rows=[...fast.rows,...adaptive.rows];return new Set(rows.map(r=>r.ordinal)).size===rows.length?Object.freeze({...fast,rows:Object.freeze(rows)}):null;
}
function scheduleNativePlacementVerification(j){
 if(currentMountedPreparedNativePreviewFile(j))return;
 if(sharedOrdinaryVisualRun||ordinaryVisualCompletionStates.get(j)?.run)return;
 const q=j&&nativeDocumentPlacementQueues.get(j);if(!q||q.active||q.scheduled||!q.pending.size||j!==current)return;
 q.scheduled=true;setTimeout(()=>{q.scheduled=false;void drainNativePlacementVerification(j,q).catch(()=>{q.active=false;showNativePlacementQueue(j,q,{state:'held'});});},0);
}
async function drainNativePlacementVerification(j,q){
 if(currentMountedPreparedNativePreviewFile(j))return;
 if(sharedOrdinaryVisualRun||ordinaryVisualCompletionStates.get(j)?.run)return;
 if(q.active||nativeDocumentPlacementQueues.get(j)!==q||j!==current||j.doc!==q.doc||loading||cancelled||pdfPreviewSaveReserved()||$('page-step').checked)return;
 const stage=$('pdf-compare-stage'),selected=compareJob===j?Number($('pdf-compare-page').value):null;
 if(activeNativeUiRenderTicket!==null)return;
 // A protected first automatic preview may wait for its own image before
 // compareJob is assigned. Do not privately render then discard that same
 // intended visible page. Other pages still run through the detached queue.
 const ready=selected===null&&!j.previewWasOpened?previewReadyCount(j):0;
 const intendedPage=ready>0?initialPdfPreviewPage(j,ready):null;
 const page=[...q.pending].find(p=>p!==selected&&p!==intendedPage);if(!page){if(selected!==null)q.pending.delete(selected);showNativePlacementQueue(j,q);return;}
 q.pending.delete(page);
 const doc=j.doc,entry=j.sections[page-1],section=doc.sections[page-1],revision=coverageRevision(j),ticket=compareTicket;
 if(!entry||!section||!revision||j.glossary!==activeGlossary(j)){scheduleNativePlacementVerification(j);return;}
 const surface=matchMedia("(max-width: 767px)").matches?"mobile":"normal",cover=prepareOrdinaryAdaptivePreviewCover(j,page,surface);
 let valid=true;const live=()=>{if(!valid)return false;try{const now=coverageRevision(j);return valid=j.doc===doc&&doc.sections[page-1]===section&&j.sections[page-1]===entry&&j.glossary===activeGlossary(j)&&Array.isArray(now)&&now.length===revision.length&&now.every((v,i)=>v===revision[i])&&cover?.current()===true;}catch{return valid=false;}};
 const currentPrior=q.records.get(page);
 if(currentPrior?.current()===true){scheduleNativePlacementVerification(j);return;}
 const report=cover&&live()?inspectCurrentNativePageCompletion(j,page,live,()=>null):null;
 if(!report||!hasCurrentPlacementWork(report,cover)){showNativePlacementQueue(j,q,{page,state:report?.state??'no-current-owner-route'});scheduleNativePlacementVerification(j);return;}
 q.active=true;showNativePlacementQueue(j,q,{page,state:'checking'});
 let result;
 try{
  result=await verifyBackgroundPdfPage(j,page,()=>[document.createElement('canvas'),document.createElement('canvas')],{current:live,shouldContinue:()=>j===current&&compareTicket===ticket&&!loading&&!cancelled&&!$('page-step').checked,cover,
   begin:()=>claimBackgroundPlacementAttempt(j,page,cover,live),observe:({before,after,current:frameCurrent,edition})=>inspectCurrentNativePageCompletion(j,page,()=>live()&&frameCurrent(),()=>({ordinary:readOrdinaryPagePlacementObservation({before,after,edition,page}),group:readAdaptiveGroupPlacementObservation({before,after,edition,page})}))});
  if(result?.state==='busy')q.pending.add(page);
  else if(result?.state==='observed-current-input'&&result.current()===true&&live()){const record={kind:'detached',report:result.report,current:result.current};q.records.set(page,record);q.pages.set(page,record);}
 }finally{
  q.active=false;showNativePlacementQueue(j,q,{page,state:result?.state??'held'});
  // Busy means a user-frame or Save is in flight. Wait for its existing
  // completion/redraw hook rather than polling or immediately retrying.
  if(result?.state!=='busy'){scheduleOrdinaryVisualCompletion(j);scheduleNativePlacementVerification(j);}
 }
}

function publishCurrentNativePageCompletion(j,page,{preview=false,cover=null,checkpoint=null,auditPhase=null}={}){
 try{
  if(preview&&j){currentNativeCompletionNotes.delete(j);delete $('pdf-compare-stage').dataset.currentNativePageCompletion;}
  if(currentMountedPreparedNativePreviewFile(j))return null; // Reuse this exact already verified native artifact; changed input invalidates its current receipt.
  if(__LITE__||!j?.doc?.renderComparison||!Number.isSafeInteger(page)||page<1||j.glossary!==activeGlossary(j)){if(!preview)refreshNativePlacementPassive(j,page,null);return null;}
  const doc=j.doc,entry=j.sections[page-1],section=doc.sections[page-1],revision=coverageRevision(j),epoch=nativeSelectionEpoch;
  if(!entry||!section||!revision){if(!preview)refreshNativePlacementPassive(j,page,null);return null;}
  const stage=$('pdf-compare-stage'),before=$('pdf-compare-before'),after=$('pdf-compare-after'),generation=committedRenderFrameGeneration(before),ticket=compareTicket;
  const sameFrameMount=()=>preview&&j===current&&compareJob===j&&compareTicket===ticket&&Number($('pdf-compare-page').value)===page&&stage.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.updating!=='true'&&before===$('pdf-compare-before')&&after===$('pdf-compare-after')&&before!==after&&before.isConnected&&after.isConnected&&before.width>0&&before.height>0&&before.width===after.width&&before.height===after.height&&generation!==undefined;
  const generationCheck=generation?.current,dimensions=[before?.width,before?.height,after?.width,after?.height];
  const sameDimensions=()=>before.width===dimensions[0]&&before.height===dimensions[1]&&after.width===dimensions[2]&&after.height===dimensions[3];
  const frameBound=()=>sameFrameMount()&&sameDimensions()&&committedRenderFramePairBound(before,after,generation,generationCheck)&&sameFrameMount()&&sameDimensions();
  const frameCurrent=()=>frameBound()&&committedRenderFramePairCurrent(before,after,generation)&&frameBound();
  const frame=checkpoint?frameBound():frameCurrent();
  if(checkpoint&&!frame)return null;
  let sourceValid=true;const sourceLive=()=>{if(!sourceValid)return false;try{const now=coverageRevision(j);return sourceValid=j.doc===doc&&doc.sections[page-1]===section&&j.sections[page-1]===entry&&j.glossary===activeGlossary(j)&&Array.isArray(now)&&now.length===revision.length&&now.every((v,i)=>v===revision[i]);}catch{return sourceValid=false;}};
  // A cooperative source-only phase checks its exact source revision and
  // mounted generation bindings, not the bitmap/physical lease. The latter
  // is still mandatory at the actual pixel read and again at publication.
  const live=()=>sourceLive()&&(!frame||nativeSelectionEpoch===epoch&&(checkpoint?frameBound():frameCurrent()));
  const strictLive=()=>live()&&(!frame||!checkpoint||frameCurrent())&&sourceLive();
  const readPlacement=()=>{if(!frame)return null;if(!strictLive()){sourceValid=false;return null;}
   return {ordinary:readOrdinaryPagePlacementObservation({before,after,edition:doc.fileDigest,page}),group:readAdaptiveGroupPlacementObservation({before,after,edition:doc.fileDigest,page})};};

  const finish=report=>{
  // A selected asynchronous read-only audit may be superseded while the
  // user interacts. Never clear/publish the newer page's audit from it.
  if(checkpoint&&(!strictLive()||!preview||j!==current||compareJob!==j||compareTicket!==ticket||Number($('pdf-compare-page').value)!==page||stage.dataset.page!==String(page)||before!==$('pdf-compare-before')||after!==$('pdf-compare-after')))return null;
  if(!preview){const q=nativePlacementQueue(j),input=report?capturePdfPageRenderGeneration(j,page):null;if(q)refreshNativePlacementPassive(j,page,report,()=>sourceLive()&&input?.current()===true);if(report)queueNativePlacementVerification(j,page,report);}
  if(report&&frame&&live()&&cover?.current()===true&&report.groups.some(g=>g.placementState==='verified-preview')){
   const input=capturePdfPageRenderGeneration(j,page),q=nativePlacementQueue(j);
   if(input?.current()&&live()&&q){let valid=true;const observedInputCurrent=()=>{try{return valid=valid&&sourceLive()&&input.current()===true&&cover.current()===true&&sourceLive();}catch{return valid=false;}};
    const record={kind:'selected',report,current:observedInputCurrent};q.records.set(page,record);q.pages.set(page,record);q.pending.delete(page);showNativePlacementQueue(j,q,{page,state:'observed-current-input'});}
  }
  if(j===current){
   if(report)$('count').dataset.currentNativePageCompletion=JSON.stringify(report);else delete $('count').dataset.currentNativePageCompletion;
   if(preview&&report){stage.dataset.currentNativePageCompletion=JSON.stringify(report);currentNativeCompletionNotes.set(j,{page,report,live:strictLive});}
  }
  return report;
  };
  if(checkpoint)return Promise.resolve(inspectCurrentNativePageCompletion(j,page,live,readPlacement,checkpoint,auditPhase)).then(finish,()=>null);
  return finish(inspectCurrentNativePageCompletion(j,page,live,readPlacement));
 }catch{if(!preview)refreshNativePlacementPassive(j,page,null);return null;}
}
function currentNativeCompletionNote(report){
 return ({'source-held':'本頁仍有來源所有權待核對。','translation-held':'本頁仍有來源組尚未取得完整中文。','association-held':'本頁仍有完整譯文語境關聯待核對。','placement-held':'本頁仍有完整譯文原位預覽證據待核對。','native-reading-and-preview-proof-observed':'本頁需改譯的原生文字已有完整閱讀、語境關聯與原位預覽證據；原始標記、圖像及匯出仍另行核對。'})[report?.state]??'';
}
function currentNativeCompletionNoteFor(j,page){
 const record=currentNativeCompletionNotes.get(j);
 try{if(record?.page===page&&record.live()===true)return ' '+currentNativeCompletionNote(record.report);}catch{}
 currentNativeCompletionNotes.delete(j);delete $('pdf-compare-stage').dataset.currentNativePageCompletion;
 if(record&&$('count').dataset.currentNativePageCompletion===JSON.stringify(record.report))delete $('count').dataset.currentNativePageCompletion;
 return '';
}
function refreshResidualAssociationAudit(j){
 const count=$('count');
 if(!j?.doc?.renderComparison||!finished(j)){delete count.dataset.residualAssociationQueue;return;}
 const read=()=>({doc:j.doc,sections:j.sections,images:j.imageSections,revision:coverageRevision(j),selectionEpoch:nativeSelectionEpoch,maintenance:documentMaintenanceFor(j.doc)});
 const readOutput=()=>{
  const revision=coverageRevision(j),output=uploadOutputReceipts.get(j),valid=output&&(output.generation?output.generation.current():outputCoverageCurrent(output.context,j.doc,j.sections,j.imageSections,revision));
  return valid&&output.selectionEpoch===nativeSelectionEpoch?output:null;
 };
 requestResidualAssociationAudit({job:j,read,readOutput,current:()=>current===j&&finished(j),publish:report=>{
  if(current!==j)return;
  if(report)count.dataset.residualAssociationQueue=JSON.stringify(report);
  else delete count.dataset.residualAssociationQueue;
 }});
}
function updateUploadCoverage(j){
  liveReader(j,{sync:true,force:true});
  if(!j?.doc){delete $('count').dataset.sourceCoverage;delete $('count').dataset.residualAssociationQueue;$('user-note').hidden=true;return;}
  const audit=uploadCoverage(j.doc,j.sections,j.imageSections,{maintenance:documentMaintenanceFor(j.doc),revision:coverageRevision(j),reviewedBitmapReading:typeof readBundledFigureReadingDisposition==='function'&&!fullSopOffline?(page,inventory)=>(typeof readReviewedZeroRasterVectorDisposition==='function'?readReviewedZeroRasterVectorDisposition(j.doc,page,{bytes:j.file.size,inventory}):null)??readRetrospectiveReviewedPhotoDisposition(j.doc,page,{bytes:j.file.size,inventory})??readBundledFigureReadingDisposition(j.doc,page,{bytes:j.file.size,inventory}):undefined});
  const output=uploadOutputReceipts.get(j),valid=output&&(output.generation?output.generation.current():outputCoverageCurrent(output.context,j.doc,j.sections,j.imageSections,coverageRevision(j)));
  audit.actualOutputOverflow=valid?output.overflow:null;
  audit.actualOutputLayoutRows=valid?output.layoutRows:null;
  audit.nativeParagraphObservation=nativeParagraphCoverage(j);
  const retained=readRetainedReadingCoverage({edition:j.doc.fileDigest,body:j.sections});
  audit.retainedReadingCoverage={groups:retained.groups,members:retained.members,readingComplete:retained.readingComplete,readingNeedsReview:retained.readingNeedsReview,literal:retained.literal};
  $('count').dataset.sourceCoverage=JSON.stringify(audit);
  refreshResidualAssociationAudit(j);
  const pending=audit.body-(audit.counts['reading-screen-clear']??0)-(audit.counts['exact-printed-literal']??0);
  const unknownReading=Math.max(0,audit.graphicSourceUnknown-(audit.graphicReadingReviewedPages?.length??0));
  const notice=$('user-note');const relevant=finished(j)&&!awaitingImages(j)&&(pending>0||audit.placementHeld>0||unknownReading>0||j.incomplete||j.protected||j.overflow?.length);
  notice.hidden=!relevant;notice.textContent=relevant?(j.networkBackupNotice==='quota'?'連網補譯額度已用完，已保留本機草稿。':j.networkBackupNotice==='network'?'連網補譯暫不可用，已保留本機草稿。':'部分內容仍待核對，請對照原文。'):'';
  $('notes').textContent+='｜來源／譯文檢查：'+pending+' 段待核對；'+audit.placementHeld+' 段尚未確認原位回填；'+unknownReading+' 頁圖像來源待核對。此為檢查結果，非語意或視覺驗收。';
  if(audit.graphicReadingReviewedPages?.length)$('notes').textContent+=' 已逐圖核對 '+audit.graphicReadingReviewedPages.length+' 頁；不可辨的原始細字另保留，不代表原生匯出驗收。';
  if(audit.nativeGroupReview)$('notes').textContent+='另有 '+audit.nativeGroupReview+' 組來源文字因排版拆開，須按完整上下文核對；不代表新增未翻譯段落。';
  if(retained.members)$('notes').textContent+=' 已載入 '+retained.groups+' 組既有完整閱讀資料；原位與校對仍分開，並非新增未翻譯。';
}
function showLayoutResult(j){
  const layout=j?.layout??[], imageReport=imageReviewReport(j?.imageSections);
  const showReport=layout.length||imageReport.length;
  $('layout-report').hidden=!showReport;
  $('layout-download-option').hidden=$('layout-report').hidden;
  $('layout-summary').hidden=!showReport;
  const office=layout[0]?.state?.startsWith('office-')===true;
  $('layout-summary').textContent=!layout.length?'':office?'有 '+layout.filter(x=>x.state==='office-reflow-risk').length+' 處譯文變長或新增換行，Office 可能重新換行；'+layout.filter(x=>x.state==='office-style-placement-held').length+' 處樣式對應未確認，原始位置保留原文；這不是實際頁數判定。':'排版自動檢查：'+layout.filter(x=>x.state==='adjusted').length+' 處縮字或使用不同行數；'+(j.overflow?.length??0)+' 處保留原文。';
  const imageNotice=imageReviewNotice(imageReport);
  if(imageNotice)$('layout-summary').textContent+=($('layout-summary').textContent?' ':'')+imageNotice;
  $('issues').hidden=!j?.overflow?.length;$('overflow').hidden=$('issues').hidden;
  $('overflow-download-option').hidden=$('overflow').hidden;
  if(!$('issues').hidden)$('issues').textContent='有 '+j.overflow.length+' 行不能安全覆蓋，PDF 原處保留英文。'+j.overflow.slice(0,12).map(x=>'\n第 '+x.page+' 頁：'+(x.reason?'（'+x.reason+'）':'')+x.source+' → '+x.translation).join('');
}
function viewText(side){
  if(side===viewSide)return;
  const sections=[...document.querySelectorAll('#results > section,#ocr-results > section,#repair-results > section')];
  const found=sections.find(x=>x.getBoundingClientRect().bottom>=80);
  const top=found?.getBoundingClientRect().top;
  viewSide=side;
  $('reading-pane').dataset.side=side;
  $('view-source').setAttribute('aria-pressed',String(side==='source'));
  $('view-translation').setAttribute('aria-pressed',String(side==='translation'));
  if(found&&top<innerHeight)window.scrollBy(0,found.getBoundingClientRect().top-top);
}
$('view-source').onclick=()=>viewText('source');
$('view-translation').onclick=()=>viewText('translation');
function closeComparison(){
  earlyDraftPreviewJob=null;delete $('pdf-compare-stage').dataset.earlyDraft;
  const j=compareJob;
  compareTicket++;compareJob=null;$('pdf-compare').hidden=true;setRegionMode(false);
  const stage=$('pdf-compare-stage');
  // The old canvases are destroyed below. Their display flags must not be
  // reused by a later document merely because its first page number matches.
  stage.dataset.ready='false';
  for(const key of ['page','imagesReady','updating','nativeProofDeferred','nativeBodyOnly','preparedNativeSHA','visualDraftSnapshot','mountedVisualFrameSHA','mountedVisualOriginalSHA','renderPath','layoutPages','pageNote'])delete stage.dataset[key];
  try{stage.dataset.previewCloseDiagnostic=JSON.stringify({job:/^\d+$/u.test(j?.id??'')?j.id:null,edition:/^[a-f0-9]{64}$/u.test(j?.doc?.fileDigest??'')?j.doc.fileDigest:null,ticket:compareTicket});}catch{}
  if(j){currentNativeCompletionNotes.delete(j);delete $('pdf-compare-stage').dataset.currentNativePageCompletion;if(j===current)delete $('count').dataset.currentNativePageCompletion;}
  clearPdfDirectPreview(j);
  void j?.doc.closeComparison?.();
  for(const id of ['pdf-compare-before','pdf-compare-after'])$(id).width=$(id).height=0;
}
$('pdf-compare-close').onclick=closeComparison;
function applySplit(){$('pdf-compare-stage').style.setProperty('--split',$('pdf-compare-range').value+'%');}
$('pdf-compare-range').oninput=applySplit;
function clearCanonicalRegion(){
 const stage=$('pdf-compare-stage');
 delete stage.dataset.regionMask;
 for(const key of ['--roi-top','--roi-right','--roi-bottom','--roi-left'])stage.style.removeProperty(key);
 $('region-undo').hidden=true;
}
// Read-only product witness for independent Preview-only corpus observation.
$('pdf-compare-stage').addEventListener('paperflow-preview-frame-observe',()=>{
 const stage=$('pdf-compare-stage');delete stage.dataset.previewFrameObservation;delete stage.dataset.provisionalFrameObservation;delete stage.dataset.bodyPreviewFrameObservation;delete stage.dataset.basePreviewFrameObservation;
 try{
  const before=$('pdf-compare-before'),after=$('pdf-compare-after'),j=compareJob,doc=j?.doc,ticket=compareTicket;
  const page=Number(stage.dataset.page),edition=doc?.fileDigest,generation=committedRenderFrameGeneration(before),width=before.width,height=before.height;
  const imageState=stage.dataset.imagesReady,deferred=stage.dataset.nativeProofDeferred,bodyState=stage.dataset.nativeBodyOnly,bodyOnly=imageState==='false'&&bodyState==='true'&&deferred!=='true',provisional=imageState==='false'&&deferred==='true',baseOnly=imageState==='true'&&deferred==='true'&&bodyState!=='true';
  if(!bodyOnly&&!provisional&&!baseOnly&&(imageState!=='true'||deferred==='true'||bodyState==='true'))return;
  const same=()=>j===current&&compareJob===j&&j?.doc===doc&&doc?.fileDigest===edition&&compareTicket===ticket&&
   stage===$('pdf-compare-stage')&&stage.isConnected&&!$('pdf-compare').hidden&&Number($('pdf-compare-page').value)===page&&stage.dataset.page===String(page)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady===imageState&&stage.dataset.nativeProofDeferred===deferred&&stage.dataset.nativeBodyOnly===bodyState&&(bodyOnly||baseOnly||stage.dataset.updating!=='true')&&
   before===$('pdf-compare-before')&&after===$('pdf-compare-after')&&before!==after&&before.isConnected&&after.isConnected&&width>0&&height>0&&before.width===width&&before.height===height&&after.width===width&&after.height===height&&
   generation!==undefined&&committedRenderFrameGeneration(before)===generation&&committedRenderFrameGeneration(after)===generation;
  if(!Number.isSafeInteger(page)||page<1||!/^[a-f0-9]{64}$/u.test(edition??'')||!same()||
    !committedRenderFrameCurrent(before,generation)||!same()||!committedRenderFrameCurrent(after,generation)||!same())return;
  // Passive evidence of the earlier *current* visible body frame only.
  // It cannot supply a physical-owner or current complete-frame receipt.
  if(provisional){stage.dataset.provisionalFrameObservation=JSON.stringify({schema:'current-provisional-frame-v1',edition,page,width,height,current:true,imagesReady:false,nativeProofDeferred:true});return;}
  // A useful full-image base is genuinely visible before optional native
  // proof. Record only this exact mounted current generation, even while
  // its optional replacement is pending; never issue a complete/Save receipt.
  if(baseOnly){stage.dataset.basePreviewFrameObservation=JSON.stringify({schema:'current-base-preview-frame-v1',edition,page,width,height,current:true,imagesReady:true,nativeProofDeferred:true,saveVerified:false});return;}
  const adaptive=readOrdinaryPagePlacementObservation({before,after,edition,page});
  if(!same()||!committedRenderFrameCurrent(before,generation)||!same()||!committedRenderFrameCurrent(after,generation)||!same())return;
  const adaptiveGroups=readAdaptiveGroupPlacementObservation({before,after,edition,page});
  if(!same()||!committedRenderFrameCurrent(before,generation)||!same()||!committedRenderFrameCurrent(after,generation)||!same())return;
  const damagedGroups=readReviewedDamagedPlacementObservation({before,after,edition,page});
  if(!same()||!committedRenderFrameCurrent(before,generation)||!same()||!committedRenderFrameCurrent(after,generation)||!same())return;
  if(bodyOnly){stage.dataset.bodyPreviewFrameObservation=JSON.stringify({...(adaptive?{adaptive}:{}),...(adaptiveGroups?{adaptiveGroups}:{}),...(damagedGroups?{damagedGroups}:{}),schema:'current-body-preview-frame-v1',edition,page,width,height,current:true,imagesReady:false,nativeBodyOnly:true});return;}
  stage.dataset.previewFrameObservation=JSON.stringify({...(adaptive?{adaptive}:{}),...(adaptiveGroups?{adaptiveGroups}:{}),...(damagedGroups?{damagedGroups}:{}),schema:'current-preview-frame-v1',edition,page,width,height,current:true});
 }catch{/* absent witness is held */}
});
function showCanonicalRegion(box,j,page){
 const stage=$('pdf-compare-stage'),before=$('pdf-compare-before'),after=$('pdf-compare-after');
 if(j!==compareJob||stage.dataset.ready!=='true'||stage.dataset.page!==String(page)||
  !before.width||!before.height||before.width!==after.width||before.height!==after.height)return false;
 const {x,y,w,h}=box;
 if(![x,y,w,h].every(Number.isFinite)||x<0||y<0||w<=0||h<=0||x+w>1.000001||y+h>1.000001)return false;
 // This is the very same immutable pair used by the original/translated slider.
 // No region parsing, reflow, raster transfer, OCR, or document/export mutation.
 for(const [key,n] of Object.entries({top:y,right:1-x-w,bottom:1-y-h,left:x}))
  stage.style.setProperty('--roi-'+key,(Math.max(0,n)*100)+'%');
 stage.dataset.regionMask='true';
 $('region-undo').hidden=false;
 return true;
}
$('region-undo').onclick=()=>{
 setRegionMode(true);
 $('region-status').textContent='已還原成原文預覽，文件與譯稿沒有更動。';
};
function setRegionMode(active){
 clearCanonicalRegion();standaloneRegionSelection=null;
 $('region-ocr').hidden=true;$('region-repair-tools').hidden=!fullSopOffline;
 const stage=$('pdf-compare-stage');stage.dataset.region=String(active);
 $('region-mode').setAttribute('aria-pressed',String(active));
 stage.setAttribute('aria-label',active?(fullSopOffline?'在原頁拖曳框選要補譯的文字':'拖曳框選要顯示整份譯稿的區域'):'原文在左、繁中在右，拖曳分隔線');
 $('pdf-compare-range').disabled=active;
 $('region-form').hidden=!active;$('region-box').hidden=true;
 $('region-source').value=$('region-translation').value='';
 $('region-status').textContent=active?(fullSopOffline?'在原頁用滑鼠或手指框住要補譯的文字。':'拖曳框出想看譯稿的範圍；框外維持原文。'):'';
 repairDraft=null;setButtons();
}
$('region-mode').onclick=async()=>{if(current?.earlyDraft&&!current.doc){const selected=current;if(current!==selected||!await materializeEarlyDraft(selected,Number($('pdf-compare-page').value)||1))return;}setRegionMode($('pdf-compare-stage').dataset.region!=='true');};
function showBox(box){
 const range=$('region-box');
 range.hidden=!box;if(!box)return;
 for(const [prop,val] of Object.entries({left:box.x,top:box.y,width:box.w,height:box.h}))range.style[prop]=val*100+'%';
}
async function renderPatch(source,j){
 const terms=termsFor(j,activeGlossary(j)),lines=source.split(/\r?\n/u).filter(t=>t.trim());
 if(!lines.length)throw Error('所選原文沒有可翻譯文字。');
 const out=[];let review=false;
 for(const line of lines){
   for(const piece of modelInputForOwnedSource(line,()=>[line],true)){
     let r=sourceConflictFor(piece,j.docConsumables,terms)?await readPrintedConflict(piece,j.docConsumables,terms,(x,reason)=>session.translate(x,{provenance:requestMeta('region',lines,null,reason)}),{nativePageLines:lines,maintenanceContext:maintenanceContext(lines)}):await renderText(piece,terms,(x,reason)=>session.translate(x,{provenance:requestMeta('region',lines,null,reason)}));
     if(actualMarianCapacityHold(r)){const accept=(en,zh)=>printedNumericInvariant(en,zh).exact&&!regionIssues(en,zh,maintenanceContext(lines)).length&&admitsDomainSentence(en,zh)&&conditionScreen(en,zh)&&exactBrandOrder(en,zh)&&acceptsApprovedEtchText(en,zh)&&acceptsApprovedBrandText(en,zh);r=await recoverActualModelCapacity(piece,r,{current:()=>compareJob===j&&!cancelled,translate:part=>renderText(part,terms,(x,reason)=>session.translate(x,{provenance:requestMeta('region',lines,null,reason)})),accept})||r;}
     out.push(r.text);review||=Boolean(r.untranslated||r.review);
   }
 }
 return {translation:out.join('\n'),review};
}
async function recognizeRegion(box,{manual=false}={}){
 const j=compareJob,p=Number($('pdf-compare-page').value),ticket=compareTicket;
 if(__LITE__||regionBusy||!j)return;
 if(fullSopOffline||manual){
  if(!j.doc.regionCanvas)return;
  clearCanonicalRegion();$('region-repair-tools').hidden=false;
  return recognizeManualRegion(j,p,box,ticket);
 }
 clearCanonicalRegion();repairDraft=null;
 $('region-source').value=$('region-translation').value='';$('region-repair-tools').hidden=true;
 standaloneRegionSelection=null;$('region-ocr').hidden=true;
 if(!showCanonicalRegion(box,j,p)){
  $('region-status').textContent='這頁的整份譯稿預覽還沒準備好。原頁沒有更動。';return;
 }
 standaloneRegionSelection={j,p,box,ticket};
 // OCR is an explicitly separate action, never a side effect of drawing a box.
 $('region-ocr').hidden=!j.doc.regionCanvas;
 $('region-status').textContent='框內顯示整份譯稿的同一畫面，框外保留原文。整份譯稿未翻到的文字在框內也不會改動。';
}
// SOP's existing isolated image draft retains its original model→crop→OCR
// ordering and stays independent of the standalone canonical selection.
async function recognizeManualRegion(j,p,box,ticket){
 regionBusy=true;repairDraft={j,p,box,ticket};setButtons();
 $('region-source').value=$('region-translation').value='';
 $('region-status').textContent='正在這台裝置辨識框選範圍…';
 let crop,worker;
 try{
   if(!await prepareEngine())throw Error('本機翻譯引擎未就緒。');
   crop=await j.doc.regionCanvas(p,box);worker=await openOCR();
   let lines=await worker.recognize(crop,11);
   if(!lines.some(x=>x.confidence>=32&&typeof x.text==='string'&&/[A-Za-z]/u.test(x.text)))lines=await worker.recognize(crop,7);
   const source=lines.filter(x=>x.confidence>=32&&typeof x.text==='string'&&/[A-Za-z]/u.test(x.text)).map(x=>x.text.trim()).join('\n');
   if(compareJob!==j||ticket!==compareTicket||!repairDraft)return;
   $('region-source').value=source;
   if(!source){$('region-status').textContent='沒有讀到清楚的英文。可重新小範圍框選，或自己輸入原文再翻。';return;}
   const r=await renderPatch(source,j);
   if(compareJob!==j||ticket!==compareTicket||!repairDraft)return;
   $('region-translation').value=r.translation;
   $('region-status').textContent='這是獨立的手動辨識草稿，不會取代畫面或整份譯稿；如要保存請先核對。';
 }catch(e){if(compareJob===j&&ticket===compareTicket)$('region-status').textContent=e.message;}
 finally{
  if(worker)await worker.close().catch(()=>{});if(crop)crop.width=crop.height=0;regionBusy=false;setButtons();
 }
}
$('region-ocr').onclick=event=>{
 const a=standaloneRegionSelection;
 if(event.isTrusted&&a&&a.j===current&&a.j===compareJob&&a.ticket===compareTicket)void recognizeRegion(a.box,{manual:true});
};
$('region-translate').onclick=async()=>{
 const a=repairDraft;if(!a||regionBusy)return;
 regionBusy=true;setButtons();
 try{
  if(!await prepareEngine())throw Error('本機翻譯引擎未就緒。');
  const r=await renderPatch($('region-source').value.trim(),a.j);
  if(repairDraft!==a)return;
  $('region-translation').value=r.translation;
  $('region-status').textContent='已重翻框選文字，請核對後再存。';
 }catch(e){if(repairDraft===a)$('region-status').textContent=e.message;}
 finally{regionBusy=false;setButtons();}
};
$('region-remember').onclick=async()=>{
 if(fullSopOffline)return;
 const a=repairDraft;if(!a||regionBusy)return;
 try{
  const approvedCorrection={scope:memoryScopeFor(a.j),source:$('region-source').value,translation:$('region-translation').value};
  $('region-status').textContent=await explicitCorrectionMessage(approvedCorrection,'已記住這個原句和修正。相同領域、相同原句才套用。','本次已記住，未保存到瀏覽器；需要可匯出。');
 }catch(e){$('region-status').textContent=e.message;}
};
$('region-save').onclick=()=>{
 const a=repairDraft;if(!a||regionBusy)return;
 try{
   a.j.repairs=rememberRepair(a.j.repairs??[],{page:a.p,box:a.box,source:$('region-source').value.trim(),translation:$('region-translation').value.trim()},a.j.doc.sections.length);
   showCurrent();repairDraft=null;setButtons();
   void renderComparisonPage();
 }catch(e){$('region-status').textContent=e.message;}
};

$('pdf-compare-stage').addEventListener('pointerdown',e=>{
  if(e.button!==0||$('pdf-compare-stage').dataset.ready!=='true')return;
  const stage=$('pdf-compare-stage');
  if(stage.dataset.region==='true'){
    if(regionBusy)return;
    if(!fullSopOffline)clearCanonicalRegion();
    const from=[e.clientX,e.clientY], pid=e.pointerId;
    const box=ev=>boxFromPoints(stage.getBoundingClientRect(),from,[ev.clientX,ev.clientY]);
    const move=ev=>{if(ev.pointerId===pid)showBox(box(ev));};
    const stop=ev=>{
      if(ev.pointerId!==pid)return;
      for(const [type,fn] of [['pointermove',move],['pointerup',stop],['pointercancel',stop],['lostpointercapture',stop]])stage.removeEventListener(type,fn);
      const b=ev.type==='pointerup'?box(ev):null;showBox(b);
      if(b)recognizeRegion(b);
      else if(ev.type==='pointerup'&&!fullSopOffline){
        setRegionMode(true);
        $('region-status').textContent='框選的長寬必須大於零。原頁沒有更動。';
      }
    };
    e.preventDefault();stage.setPointerCapture(pid);
    for(const [type,fn] of [['pointermove',move],['pointerup',stop],['pointercancel',stop],['lostpointercapture',stop]])stage.addEventListener(type,fn);
    return;
  }
  stage.setPointerCapture(e.pointerId);
  const move=ev=>{
    const r=stage.getBoundingClientRect();$('pdf-compare-range').value=String(Math.max(0,Math.min(100,Math.round((ev.clientX-r.left)/r.width*100))));applySplit();
  };
  move(e);stage.addEventListener('pointermove',move);
  stage.addEventListener('lostpointercapture',()=>stage.removeEventListener('pointermove',move),{once:true});
});
async function reviewedRasterNotes(j,page,base=j.imageSections?.[page-1]){
  if(!j?.doc?.prepareReviewedRotatedRasterSlot||!j.doc.fileDigest||!corrections.some(q=>
    q.association?.role==='rotated-raster'&&q.association.edition===j.doc.fileDigest&&q.association.page===page))return base;
  const snapshot=corrections;
  const doc=j.doc,correctionState=serializeCorrections(snapshot);
  if(j.reviewedRasterCache?.correctionState!==correctionState||j.reviewedRasterCache?.snapshot!==snapshot||j.reviewedRasterCache?.doc!==doc)j.reviewedRasterCache={snapshot,doc,correctionState,prepared:new Map(),combined:new Map()};
  const cache=j.reviewedRasterCache;
  const source=doc.sections[page-1],sourceState=JSON.stringify(nativeSourceGraph(source));
  const previous=cache.prepared.get(page);
  if(!previous||previous.source!==source||previous.sourceState!==sourceState){cache.prepared.set(page,{source,sourceState,promise:resolveReviewedRasterPage(snapshot,doc,page).then(note=>({note,current:captureDerivedFigure(note)}))});cache.combined.delete(page);}
  const prepared=cache.prepared.get(page),sealed=await prepared.promise;
  const reviewed=sealed.note;
  if(j.reviewedRasterCache!==cache||cache.prepared.get(page)!==prepared||snapshot!==corrections||serializeCorrections(corrections)!==correctionState||j.doc!==doc||doc.sections[page-1]!==source||JSON.stringify(nativeSourceGraph(source))!==sourceState)throw new StaleRenderGenerationError();
  if(!sealed.current()){if(cache.prepared.get(page)===prepared){cache.prepared.delete(page);cache.combined.delete(page);}throw new StaleRenderGenerationError();}
  if(!reviewed)return base;
  const baseState=JSON.stringify(base);
  const prior=cache.combined.get(page);
  if(prior&&!prior.current()){if(cache.prepared.get(page)===prepared){cache.prepared.delete(page);cache.combined.delete(page);}throw new StaleRenderGenerationError();}
  if(prior&&prior.base===base&&prior.baseState===baseState)return prior.note;
  const note=combineReviewedRasterNotes(base,reviewed);
  cache.combined.set(page,{base,baseState,note,current:captureDerivedFigure(note)});
  return note;
}
// Original source-only graphic readings are not paint authority, but the
// exact source image must remain a native object rather than a PNG of the
// whole preview page. Re-use the existing cached owner proof and current
// glossary lease; serialized markers alone cannot select this route.
async function currentSourceProtectedPages(j,current){
 const doc=j.doc,terms=termsFor(j),pages=[];
 for(const [i,entry] of j.imageSections.entries()){
  if(!entry?.publicImageSourceReadings?.length)continue;
  const page=i+1,fence=bulkSourceFence(j,page,terms),claim=publicTechnicalImageClaimAt(j,page);
  if(!current()||!fence.current())throw new StaleRenderGenerationError();
  const token=await doc.preparePublicTechnicalImageSource?.(page);
  if(!current()||!fence.current()||j.imageSections[i]!==entry)throw new StaleRenderGenerationError();
  if(verifiedBulkSavedMarkers(token,entry,fence.edition,page,fence.rotation,fence.overridden).length||
    claim&&!publicTechnicalImageOverridden(j,page,terms)&&revalidatePublicTechnicalImageSection(token,entry,claim)===entry)pages.push(page);
 }
 return pages;
}
async function ordinaryNativePagePlan({j,doc,current,damagedCover,signal,selectedPage,knownDraft,hasCurrentFrame,protectedSourcePages=[]}){
 if(typeof doc.hasCurrentStrictNativeSaveRoute!=='function'||typeof current!=='function'||!current())return null;
 const boundary=createOrdinaryVisualBoundaryCheck({cheap:()=>j.doc===doc&&!signal?.aborted,exact:current});
 if(!boundary?.terminal())return null;
 const audit=await doc.hasCurrentStrictNativeSaveRoute({audit:true,current:boundary.current,damagedCover,signal});
 if(!boundary.terminal()||signal?.aborted||!Array.isArray(audit?.pages)||!Array.isArray(protectedSourcePages))return null;
 const images=j.imageSections.map(entry=>entry.lines.some((source,k)=>entry.unresolved?.[k]!==true&&/[A-Za-z]/u.test(source)&&/\p{Script=Han}/u.test(entry.result[k]??'')&&entry.result[k]!==source));
 // Preserve exact source-bound native carrier intents for the existing
 // strict route, never infer a native page from unrelated covered rows.
 // The ordinary completed archive path does not need this source audit.
 const nativeKinds=new Set(['paired-reservation-emphasis','two-line','single-line','trailing-url','scoped-save']);
 const nativePages=audit.pages.filter(p=>p?.sourceOnly===true&&p.paintAuthority===false&&p.hasStrictIntent===true&&Array.isArray(p.nativeOnlySourceRows)&&p.nativeOnlySourceRows.some(r=>nativeKinds.has(r.kind)&&p.intents?.includes(r.kind)&&Array.isArray(r.ordinals)&&r.ordinals.length>0&&new Set(r.ordinals).size===r.ordinals.length&&r.ordinals.every(i=>Number.isSafeInteger(i)&&i>=0&&p.coveredRows?.some(row=>row.ordinal===i&&typeof row.source==='string'&&typeof row.target==='string'&&row.source!==row.target)))).map(p=>p.page);
 const nativeOnlyPages=Object.freeze([...new Set([...protectedSourcePages,...nativePages])].sort((a,b)=>a-b));
 const plan=currentOrdinarySaveRoute({audit,selectedPage,knownDraft,hasCurrentFrame,images,protectedSourcePages:nativeOnlyPages});
 return plan?Object.freeze({...plan,protectedSourcePages:nativeOnlyPages,reuseProtectedPages:Object.freeze([...new Set([...nativeOnlyPages,...audit.pages.filter(p=>p.hasStrictIntent).map(p=>p.page)])]),parallelFirst:Object.freeze(audit.pages.filter(p=>!p.hasStrictIntent).map(p=>p.page))}):null;
}
// Closed, bounded page timing only. Never store rendered data, source text,
 // model input, filenames or arbitrary observer strings.
function visualDraftPageTiming(pageCount,publish,now=()=>performance.now()){
 const stages=new Set(['ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-remainder-start','ui-layout-ordinary-remainder-end','ui-layout-ordinary-initial-groups-start','ui-layout-ordinary-initial-groups-end','ui-layout-ordinary-row-loop-start','ui-layout-ordinary-row-loop-end','ui-layout-ordinary-end','ui-layout-compose-end','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end']);
 // Keep this observer self-contained for actual export fixture extraction.
 const adaptiveStages=new Set([...['input','backdrop','source-vacancy','canvas','plan','ink-role','empty-run','alpha-outside','exception'].map(reason=>'local-multiline-target-fit-'+reason+'-held'),'local-multiline-begin','local-multiline-owner-skipped','local-multiline-foreign-geometry-held','local-multiline-mounted-source-held','local-multiline-selected-source-backing-current','local-multiline-source-exact','local-multiline-prepared','local-multiline-target-fit-held','local-multiline-prior-overlap-held','local-multiline-host-protection-held','local-multiline-committed','ordinary-white-label-source-ready','ordinary-white-label-target-ready','ordinary-white-label-host-conflict-held','ordinary-white-label-committed','ordinary-fast-begin','ordinary-fast-layout-current','ordinary-fast-source-ink-held','ordinary-fast-source-scope-protected-delta-held-held','ordinary-primary-source-protected-overlap-held','adaptive-owner-loop-enter','adaptive-owner-competing-or-nondirect-held','direct-adaptive-committed','direct-owner-composition-boundary']);
 const phases=new Set(['capture-start','capture-end','compose-start','compose-end','archive-reused','history-reused','preview-reused']),start=now(),events=[],counts=new Map();
 return event=>{try{
  if(events.length>=100||!Number.isSafeInteger(event?.page)||event.page<1||event.page>pageCount)return;
  if(event.phase==='layout-stage'?!stages.has(event.stage):event.phase==='adaptive-stage'?!adaptiveStages.has(event.stage):!phases.has(event.phase))return;
  if(event.phase==='adaptive-stage'){const key=event.page+':'+event.stage,n=counts.get(key)??0;if(n>=2)return;counts.set(key,n+1);}

  const elapsed=Math.max(0,Math.floor(now()-start));if(!Number.isSafeInteger(elapsed))return;
  events.push({page:event.page,phase:event.phase,...(['layout-stage','adaptive-stage'].includes(event.phase)?{stage:event.stage}:{}),elapsed});
  publish(JSON.stringify(events));
 }catch{/* passive only */}};
}
// The PDF facade deliberately exposes no originalBytes() method. Read the
// already admitted original File locally (or its already authenticated
// exact native-base bytes), then bind its identity for the composer. No
// retrieval, OCR, renderer repeat, or source authority is granted here.
function visualDraftSourceLinkObserver(){let firstHeld=null;return detail=>{try{if(!firstHeld&&/(?:held|unconfirmed|exception)$/u.test(detail.stage))firstHeld=detail;$('save').dataset.visualDraftLinkStage=JSON.stringify({firstHeld,last:detail});}catch{}};}
async function currentVisualOriginalSource(j,doc,current,reusedBytes=null){
 try{const file=j?.file,sha=doc?.fileDigest,live=()=>current()===true&&j.doc===doc&&j.file===file&&doc.fileDigest===sha;if(!file||typeof file.arrayBuffer!=='function'||!/^[a-f0-9]{64}$/u.test(sha??'')||!live())return null;
  const bytes=reusedBytes instanceof Uint8Array?reusedBytes:new Uint8Array(await file.arrayBuffer());if(!bytes.length||!live())return null;return {bytes,sha,current:live};
 }catch{return null;}
}
// Current ordinary preview that really mounted the exact immutable visual
// snapshot. A failed native-protection preview never records this handoff.
function currentOrdinaryMountedVisualDraftFrames(j,selectedPage,protectedSourcePages,current){
 try{
  const q=ordinaryVisualCompletionStates.get(j),doc=j?.doc;
  if(!doc||q?.doc!==doc||!q.generation?.current()||!current()||selectedPage!==null&&!Number.isSafeInteger(selectedPage)||!Array.isArray(protectedSourcePages)||selectedPage!==null&&!q.mountedVisualDraftFrames?.has(selectedPage)||!q.mountedVisualDraftFrames)return [];
  const frames=[];
  for(const [page,frame] of q.mountedVisualDraftFrames){
   const rawBody=j.sections[page-1],projection=q.projectedFrameBodies?.get(page),body=projection?.frame===frame&&projection.rawBody===rawBody&&projection.current()===true?projection.body:rawBody;
   if(q.frames.get(page)!==frame||protectedSourcePages.includes(page)||q.strictPreviewPages.get(page)===true||!q.attempted.has(page)||!isCapturedVisualDraftFrame(frame)||!eligibleCurrentMountedVisualDraftReading({frame,evidence:q.pageEvidence.get(page),body,image:j.imageSections[page-1],section:doc.sections[page-1],edition:doc.fileDigest,page}))continue;
   frames.push(frame);
  }
  // No handoff for a fully complete document: retain the existing ordinary
  // whole-document/native/SOP routes and their actual source obligations.
  return current()&&q.generation.current()&&(selectedPage===null||frames.some(f=>f.page===selectedPage))&&q.complete.size<doc.sections.length?frames.sort((a,b)=>a.page-b.page):[];
 }catch{return [];}
}
// These already-mounted private snapshots need neither a live native renderer
// nor its reservation. A held selected page stays original; only the exact
// successfully mounted current sibling frames are eligible. Strict native,
// authenticated SOP, reviewed raster/source-link owners and complete archived
// documents retain the existing reservation and export path.
// Mixed complete ordinary pages: preserve the user's actual selected direct
// canvas and independently current installed siblings, never recompose them.
function currentFreshOrdinaryInspection(q,j,page,fresh){
 try{return !!fresh&&ordinaryVisualCompletionStates.get(j)===q&&q.doc===j.doc&&q.generation?.current()===true&&q.complete.has(page)&&!j.publicTechnicalImagePending?.has(page)&&q.strictPreviewPages?.get(page)!==true&&q.currentFreshCompleteInspectionInputs?.get(page)===fresh&&q.frames.get(page)===fresh.frame&&q.pageEvidence.get(page)===fresh.evidence&&fresh.proof.current()&&fresh.frame.current()&&j.doc.sections[page-1]===fresh.section&&j.sections[page-1]===fresh.rawBody&&j.imageSections[page-1]===fresh.image;}catch{return false;}
}
function rememberCurrentDirectOrdinaryDisplay(j,page,{ticket,before,after,uiCurrent,settled}){
 try{
  const q=ordinaryVisualCompletionStates.get(j),doc=j.doc;if(!q||q.doc!==doc||fullSopOffline||syntheticPublic||__LITE__||j.reviewedAtlas||j.reviewedPackCheck!=='draft')return;
  const source={body:j.sections[page-1],image:j.imageSections[page-1],section:doc.sections[page-1],glossary:j.glossary,repairs:j.repairs,ticket};
  (q.currentNonSnapshotDisplays??=new Map()).set(page,source);q.currentDirectMountedSnapshots?.delete(page);
  const fresh=q.currentFreshCompleteInspectionInputs?.get(page);
  const sourceCurrent=()=>currentFreshOrdinaryInspection(q,j,page,fresh)&&j===current&&j.glossary===activeGlossary(j)&&j.glossary===source.glossary&&j.repairs===source.repairs&&q.currentNonSnapshotDisplays.get(page)===source;
  if(!settled||!sourceCurrent())return;
  const intent=currentSettledMountedOrdinaryVisualIntent(j,page,{before,after,figureRevision:()=>coverageRevision(j),current:uiCurrent});
  if(!intent)return;
  // Encoding the actual selected screen once while its current source/input
  // is live lets another already-complete selected page be saved later with
  // this exact frame, without rerendering either or stealing its background.
  void captureSettledMountedOrdinaryVisualSnapshot({job:j,intent,body:fresh.inputs.body,current:sourceCurrent}).then(frame=>{
   if(!frame||!sourceCurrent())return;
   const proof=inspectOrdinaryVisualPage({...fresh.inputs,frame});
   if(!proof.complete||!proof.current()||!sourceCurrent())return;
   (q.currentDirectMountedSnapshots??=new Map()).set(page,Object.freeze({source,fresh,frame,proof}));
  }).catch(()=>{});
 }catch{}
}
function currentCompleteMixedMountedVisualPlan(j,current){
 try{
  const doc=j?.doc,q=ordinaryVisualCompletionStates.get(j),prior=j?.bundledDraftPrior;
  if(!doc?.renderComparison||!q||q.doc!==doc||fullSopOffline||syntheticPublic||__LITE__||j.reviewedAtlas||j.repairs?.length||j.sessionContextualEntries?.length||j.reviewedPackCheck!=='draft'||!prior||!current())return null;
  const partial=q.complete.size<doc.sections.length;
  const stage=$('pdf-compare-stage'),page=Number(stage.dataset.page),before=$('pdf-compare-before'),after=$('pdf-compare-after'),ticket=compareTicket,fresh=q.currentFreshCompleteInspectionInputs?.get(page);
  if(!currentFreshOrdinaryInspection(q,j,page,fresh))return null;
  const siblings=[];
  const sourceDisplayCurrent=(display,p)=>!!display&&display.body===j.sections[p-1]&&display.image===j.imageSections[p-1]&&display.section===doc.sections[p-1]&&display.glossary===j.glossary&&display.repairs===j.repairs;
  const siblingCurrent=o=>{
   const {page:p,frame:f,body,image}=o;
   if(!q.complete.has(p)||q.strictPreviewPages?.get(p)===true||j.sections[p-1]!==body||j.imageSections[p-1]!==image||!f?.current())return false;
   if(o.archive)return q.frames.get(p)===f&&eligibleCurrentInstalledVisualArchive({job:j,prior,page:p,ordinaryVerifiedAdjacent:true})&&currentOrdinaryArchiveReader.proof(f,{page:p,body,image})?.current()===true&&(!sourceDisplayCurrent(q.currentNonSnapshotDisplays?.get(p),p)||q.mountedVisualDraftFrames?.get(p)===f);
   if(!currentFreshOrdinaryInspection(q,j,p,o.fresh))return false;
   if(o.direct)return q.currentNonSnapshotDisplays?.get(p)===o.direct.source&&q.currentDirectMountedSnapshots?.get(p)===o.direct&&sourceDisplayCurrent(o.direct.source,p)&&o.direct.proof.current()===true&&o.direct.frame===f;
   return q.frames.get(p)===f&&(q.mountedVisualDraftFrames?.get(p)===f||!sourceDisplayCurrent(q.currentNonSnapshotDisplays?.get(p),p));
  };
  for(const {p} of doc.sections){
   if(!q.complete.has(p)||q.strictPreviewPages?.get(p)===true){if(partial)continue;return null;}
   if(p===page)continue;
   const frame=q.frames.get(p),body=j.sections[p-1],image=j.imageSections[p-1],display=q.currentNonSnapshotDisplays?.get(p);
   if(eligibleCurrentInstalledVisualArchive({job:j,prior,page:p,ordinaryVerifiedAdjacent:true})&&currentOrdinaryArchiveReader.proof(frame,{page:p,body,image})?.current()&&frame?.current()&&(!sourceDisplayCurrent(display,p)||q.mountedVisualDraftFrames?.get(p)===frame)){
    siblings.push(Object.freeze({page:p,frame,body,image,archive:true}));continue;
   }
   const sibling=q.currentFreshCompleteInspectionInputs?.get(p);
   if(!currentFreshOrdinaryInspection(q,j,p,sibling)){if(partial)continue;return Object.freeze({held:true,reason:'sibling-inspection-held',page:p});}
   const direct=q.currentDirectMountedSnapshots?.get(p),captured=direct?.fresh===sibling&&direct.source===display&&sourceDisplayCurrent(display,p)&&direct.proof.current()&&direct.frame.current()?direct:null;
   if(q.mountedVisualDraftFrames?.get(p)===frame||!sourceDisplayCurrent(display,p))siblings.push(Object.freeze({page:p,frame,body,image,fresh:sibling}));
   else if(captured)siblings.push(Object.freeze({page:p,frame:captured.frame,body,image,fresh:sibling,direct:captured}));
   else if(!partial)return Object.freeze({held:true,reason:'sibling-mounted-held',page:p});
  }
  const live=()=>current()&&j.doc===doc&&j.glossary===activeGlossary(j)&&(partial||q.complete.size===doc.sections.length)&&currentFreshOrdinaryInspection(q,j,page,fresh)&&siblings.every(siblingCurrent);
  const mounted=()=>live()&&compareJob===j&&compareTicket===ticket&&stage===$('pdf-compare-stage')&&stage.dataset.page===String(page)&&Number($('pdf-compare-page').value)===page&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&before===$('pdf-compare-before')&&after===$('pdf-compare-after');
  const existing=mounted()&&stage.dataset.visualDraftSnapshot==='true'&&q.mountedVisualDraftFrames?.get(page)===fresh.frame;
  const intent=existing||!mounted()?null:currentSettledMountedOrdinaryVisualIntent(j,page,{before,after,figureRevision:()=>coverageRevision(j),current:mounted});
  if(!existing&&!intent)return Object.freeze({held:true,reason:'selected-mounted-held',page});
  const chosenDirect=q.currentDirectMountedSnapshots?.get(page),selectedSnapshot=!existing&&chosenDirect?.fresh===fresh&&chosenDirect.source===q.currentNonSnapshotDisplays?.get(page)&&chosenDirect.source.ticket===ticket&&sourceDisplayCurrent(chosenDirect.source,page)&&chosenDirect.frame.current()&&chosenDirect.proof.current()?chosenDirect:null;
  return Object.freeze({page,partial,fresh,siblings:Object.freeze(siblings),existing:!!existing,intent,selectedSnapshot,current:()=>mounted()&&(existing?q.mountedVisualDraftFrames?.get(page)===fresh.frame:intent.current()&&(!selectedSnapshot||q.currentDirectMountedSnapshots?.get(page)===selectedSnapshot&&selectedSnapshot.frame.current()&&selectedSnapshot.proof.current()))});
 }catch{return null;}
}
function currentIndependentMountedVisualDraft(j,current){
 try{
  const doc=j?.doc;if(!doc?.renderComparison||__LITE__||fullSopOffline||syntheticPublic||j.reviewedAtlas||!current())return [];
  // The same authenticated selected fresh frame is eligible irrespective
  // of whether a bundled logical draft exists without its raw visual archive.
  const queue=ordinaryVisualCompletionStates.get(j);
  const selectedFreshPartial=()=>{
   const q=queue;if(q?.doc!==doc||q.generation?.current()!==true||q.complete.size>=doc.sections.length||!q.currentFreshCompleteInspectionInputs?.size)return [];
   const stage=$('pdf-compare-stage'),selected=Number(stage.dataset.page),fresh=q.currentFreshCompleteInspectionInputs.get(selected),frame=q.mountedVisualDraftFrames?.get(selected);
   return stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&stage.dataset.visualDraftSnapshot==='true'&&Number($('pdf-compare-page').value)===selected&&compareJob===j&&fresh?.frame===frame&&q.frames.get(selected)===frame&&q.strictPreviewPages?.get(selected)!==true&&doc.requiresCurrentNativePreview?.(selected)!==true&&currentFreshOrdinaryInspection(q,j,selected,fresh)&&isCapturedVisualDraftFrame(frame)&&eligibleCurrentMountedVisualDraftReading({frame,evidence:fresh.evidence,body:fresh.inputs?.body??fresh.rawBody,image:fresh.image,section:fresh.section,edition:doc.fileDigest,page:selected})&&current()?[frame]:[];
  };
  // A mounted verified archive selected by the user can be exported even
  // while other pages are waiting for their current source. Only its exact
  // privately owned visual proof qualifies; strict native input remains.
  if(j.bundledDraftRevision&&j.reviewedPackCheck==='draft'){
   const q=ordinaryVisualCompletionStates.get(j),prior=j.bundledDraftPrior,stage=$('pdf-compare-stage'),selected=Number(stage.dataset.page);
   // A completely assessed queue may still lack independent physical
   // custody for an unrelated sibling. A genuine current selected snapshot
   // then remains eligible for the existing explicitly partial writer ONLY;
   // never borrow the failed sibling, rerender it, or imply complete output.
   if(q?.doc===doc&&q.generation?.current()===true&&q.complete.size===doc.sections.length&&q.currentFreshCompleteInspectionInputs?.has(selected)&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&stage.dataset.visualDraftSnapshot==='true'&&Number($('pdf-compare-page').value)===selected&&compareJob===j&&current()){
    const mixed=currentCompleteMixedMountedVisualPlan(j,current);
    if(mixed?.held&&['sibling-inspection-held','sibling-mounted-held'].includes(mixed.reason)&&mixed.page!==selected){
     const fresh=q.currentFreshCompleteInspectionInputs.get(selected),frame=q.mountedVisualDraftFrames?.get(selected);
     if(fresh?.frame===frame&&q.frames.get(selected)===frame&&q.strictPreviewPages?.get(selected)!==true&&currentFreshOrdinaryInspection(q,j,selected,fresh)&&isCapturedVisualDraftFrame(frame)&&eligibleCurrentMountedVisualDraftReading({frame,evidence:fresh.evidence,body:fresh.inputs?.body??fresh.rawBody,image:fresh.image,section:fresh.section,edition:doc.fileDigest,page:selected})&&current())return [frame];
    }
   }

   // The selected fresh UI frame owns its exact source regardless of
   // whether unrelated sibling pages are pending or already assessed.
   // A separately valid joint plan still wins at export; otherwise only
   // these individually mounted frames enter the explicit partial writer.
   if(q?.currentFreshUIFrameProofs?.size&&q.doc===doc&&q.generation?.current()===true&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&stage.dataset.visualDraftSnapshot==='true'&&Number($('pdf-compare-page').value)===selected&&compareJob===j&&current()&&currentFreshReviewedUIVisualFrame(j,q,selected)===q.mountedVisualDraftFrames?.get(selected)){
    const fresh=[...q.mountedVisualDraftFrames].filter(([page,f])=>currentFreshReviewedUIVisualFrame(j,q,page)===f&&q.strictPreviewPages.get(page)!==true).map(([,f])=>f).sort((a,b)=>a.page-b.page);
    if(fresh.some(f=>f.page===selected))return fresh;
   }
   const selectedFresh=selectedFreshPartial();if(selectedFresh.length)return selectedFresh;
   if(!q||q.doc!==doc||q.generation?.current()!==true||q.complete.size>=doc.sections.length||stage.dataset.ready!=='true'||stage.dataset.imagesReady!=='true'||stage.dataset.updating==='true'||Number($('pdf-compare-page').value)!==selected||stage.dataset.visualDraftSnapshot!=='true'||compareJob!==j||!q.mountedVisualDraftFrames?.has(selected))return [];
   const frames=[...q.mountedVisualDraftFrames].filter(([page,f])=>q.frames.get(page)===f&&q.complete.has(page)&&q.strictPreviewPages.get(page)!==true&&eligibleCurrentInstalledVisualArchive({job:j,prior,page,ordinaryVerifiedAdjacent:true})&&currentOrdinaryArchiveReader.proof(f,{page,body:j.sections[page-1],image:j.imageSections[page-1]})?.current()===true&&f?.current()===true).map(([,f])=>f).sort((a,b)=>a.page-b.page);
   return current()&&frames.some(f=>f.page===selected)?frames:[];
  }
  const selectedFresh=selectedFreshPartial();if(selectedFresh.length)return selectedFresh;
  if(j.historyVisualPages>0||j.imageSections.some(e=>e?.publicImageSourceReadings?.length))return [];
  return currentOrdinaryMountedVisualDraftFrames(j,null,[],current);
 }catch{return [];}
}
async function saveIndependentMountedVisualDraft(j,generation,writeCurrent,observe,frames){
 const doc=j.doc,q=ordinaryVisualCompletionStates.get(j),evidence=frames.map(f=>q.pageEvidence.get(f.page)),retainedOriginalDraftPages=doc.sections.map(s=>s.p).filter(p=>!frames.some(f=>f.page===p));
 const live=()=>generation.current()&&writeCurrent()&&j.doc===doc&&ordinaryVisualCompletionStates.get(j)===q&&q.generation?.current()===true&&frames.every((f,i)=>q.frames.get(f.page)===f&&q.mountedVisualDraftFrames.get(f.page)===f&&q.pageEvidence.get(f.page)===evidence[i]&&q.strictPreviewPages.get(f.page)!==true&&f.current());
 const finalCurrent=()=>{if(!live())return false;const verified=currentIndependentMountedVisualDraft(j,live);return frames.every(f=>verified.includes(f));};
 if(!finalCurrent())throw new StaleRenderGenerationError();
 observe('visual-draft-mounted-independent');
 const originalSource=await currentVisualOriginalSource(j,doc,live);
 if(!originalSource||!finalCurrent())throw new StaleRenderGenerationError();
 const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
 const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:live,originalSource,allowOriginalLinkFallback:true,onStage:visualDraftSourceLinkObserver(),nativeBase:{bytes:originalSource.bytes,sha:originalSource.sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:live}});
 if(!draft?.visualDraft||!finalCurrent()){observe('visual-draft-frame-held');throw Error('目前原位草稿或原始連結尚未完整核對，未改用不同的原始文字匯出。');}
 const report=mixedVisualDraftReport({layout:[],overflow:[]},frames,null,draft.sourceLinkRefusals);
 for(const page of retainedOriginalDraftPages){const row={page,kind:'original-source-page-held',state:'output-reading-pending',source:'原始頁面',translation:'',reason:'此頁尚未有完整原位譯文，保留原始頁面與連結，不視為翻譯完成。',saveVerified:false};report.layout.push(row);report.overflow.push(row);}
 observe('visual-draft-current');
 return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,retainedOriginalDraftPages,visualDraft:true,mixedVisualDraft:true,saveVerified:false,selectableRows:draft.selectableRows};
}
async function exportResult(j,generation,writeCurrent=()=>generation?.current(),observe=()=>{},draftHandoff=null,requireMountedPartial=false,mixedCompletePlan=null,readOnlyPdf=null){
  if(!j.doc.renderComparison)return j.doc.export(j.imageSections);
  if(readOnlyPdf&&readOnlyPdf.current()!==true)throw new StaleRenderGenerationError();
  const preparedDirect=readCompletedNativePreviewFile(j,generation),stage=$('pdf-compare-stage'),mountedPreparedSHA=compareJob===j&&stage.dataset.ready==='true'&&stage.dataset.updating!=='true'?stage.dataset.preparedNativeSHA:null;
  if(mountedPreparedSHA){
    if(preparedDirect?.preparedNativeCurrent&&mountedPreparedSHA===preparedDirect.preparedNativeSHA&&generation.current()&&writeCurrent()){observe('native-preview-artifact-reused');return preparedDirect;}
    observe('native-preview-artifact-current-held');throw new StaleRenderGenerationError();
  }
  // A freshly completed strict/native sibling can already have the exact
  // same source-owned current preview. Native routing is not authority to
  // replace it with different text. Only a true pre-existing prepared native
  // artifact above, or a missing current proof below, needs the old route.
  if(!fullSopOffline&&!syntheticPublic&&!__LITE__&&!j.reviewedAtlas){
    const doc=j.doc,q=ordinaryVisualCompletionStates.get(j),page=Number(stage.dataset.page),ticket=compareTicket;
    const completeVisual=readOnlyPdf?.visual?{frames:readOnlyPdf.visual.frames,current:()=>readOnlyPdf.current()&&generation?.current()===true&&writeCurrent()===true}:captureCurrentCompleteVisualSave({job:j,queue:q,queueCurrent:()=>ordinaryVisualCompletionStates.get(j)===q,current:()=>generation?.current()===true&&writeCurrent()===true,mountedCurrent:()=>compareJob===j&&compareTicket===ticket&&stage===$('pdf-compare-stage')&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&Number(stage.dataset.page)===page&&Number($('pdf-compare-page').value)===page,mountedFrame:()=>q?.mountedVisualDraftFrames?.get(page)??q?.currentDirectMountedSnapshots?.get(page)?.frame,selectedPage:page,isCapturedFrame:isCapturedVisualDraftFrame});
    if(completeVisual){
      observe('visual-draft-mounted-independent');
      const originalSource=await currentVisualOriginalSource(j,doc,completeVisual.current);
      if(!originalSource||!completeVisual.current())throw new StaleRenderGenerationError();
      const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
      finalQaObserveFrames(doc.fileDigest,completeVisual.frames);const draft=await composeCurrentVisualDraftPdf({frames:completeVisual.frames,sourceSHA:doc.fileDigest,current:completeVisual.current,originalSource,allowOriginalLinkFallback:true,onStage:visualDraftSourceLinkObserver()});
      if(!draft?.visualDraft||draft.saveVerified!==false||!completeVisual.current()){observe('visual-draft-compose-held');throw Error('目前原位畫面或原始連結尚未完整核對，不再重新處理原稿。');}
      const report=mixedVisualDraftReport({layout:[],overflow:[]},completeVisual.frames,null,draft.sourceLinkRefusals);
      observe('visual-draft-current');
      return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,visualDraft:true,mixedVisualDraft:draft.mixedVisualDraft===true,retainedOriginalDraftPages:draft.heldOriginalPages??[],saveVerified:false,selectableRows:draft.selectableRows};
    }
  }
  if(readOnlyPdf){observe('visual-draft-frame-held');throw new StaleRenderGenerationError();}
  const mounted=currentIndependentMountedVisualDraft(j,()=>generation?.current()===true&&writeCurrent()===true);
  if(mounted.length&&!mixedCompletePlan)return saveIndependentMountedVisualDraft(j,generation,writeCurrent,observe,mounted);
  if(requireMountedPartial){observe('visual-draft-frame-held');throw new StaleRenderGenerationError();}
  // Capture the exact selected UI task before reserving the existing renderer.
  // Its renderer release is not yet the UI mount. Await this same task's
  // terminal event, then read its current mounted/native artifact; never
  // dispatch another preview just to satisfy a pending Save.
  const pending=typeof pendingInitialNativePreview==='undefined'?null:pendingInitialNativePreview;
  const selectedPending=pending?.job===j&&pending.doc===j.doc&&pending.ticket===compareTicket&&compareJob===j&&pending.background===false&&pending.done?pending:null;
  const reservation=reservePdfPreviewForSave(j,generation,writeCurrent);
  if(!reservation){observe('preview-reservation-held');throw new StaleRenderGenerationError();}
  observe('preview-reservation-acquired');
  try{return await currentDocumentExport(j,generation,async current=>{
    observe('preview-drain-wait');
    if(!await reservation.ready()){observe(reservation.heldStage());throw new StaleRenderGenerationError();}
    if(!reservation.current()){observe('preview-drain-current-held');throw new StaleRenderGenerationError();}
    observe('preview-drained');
    if(selectedPending){
      const stillSelected=()=>current()&&reservation.current()&&compareTicket===selectedPending.ticket&&compareJob===j&&j.doc===selectedPending.doc;
      if(!await waitCurrentPreviewResource(selectedPending.done,{current:stillSelected})||!stillSelected()){observe('preview-drain-current-held');throw new StaleRenderGenerationError();}
      const delivered=reservation.visibleFrame?.();
      if(delivered&&delivered.generation.current()!==true){observe('preview-drain-current-held');throw new StaleRenderGenerationError();}
      const preparedNow=readCompletedNativePreviewFile(j,generation),s=$('pdf-compare-stage'),mountedPreparedSHA=stillSelected()&&s.dataset.ready==='true'&&s.dataset.updating!=='true'?s.dataset.preparedNativeSHA:null;
      if(mountedPreparedSHA){
       if(preparedNow?.preparedNativeCurrent&&mountedPreparedSHA===preparedNow.preparedNativeSHA){observe('native-preview-artifact-reused');return preparedNow;}
       observe('native-preview-artifact-current-held');throw new StaleRenderGenerationError();
      }
      const finishedMounted=currentIndependentMountedVisualDraft(j,()=>stillSelected()&&(!delivered||delivered.generation.current()===true));
      if(finishedMounted.length&&!mixedCompletePlan)return saveIndependentMountedVisualDraft(j,generation,()=>writeCurrent()&&stillSelected()&&(!delivered||delivered.generation.current()===true),observe,finishedMounted);
    }
    if(mixedCompletePlan){
      const doc=j.doc,plan=mixedCompletePlan,live=()=>current()&&reservation.current()&&plan.current();
      if(!live())throw new StaleRenderGenerationError();
      const f=plan.existing?plan.fresh.frame:plan.selectedSnapshot?.frame??await captureSettledMountedOrdinaryVisualFrameForSave({job:j,intent:plan.intent,reservation,body:plan.fresh.inputs.body,current:live});
      const proof=f&&inspectOrdinaryVisualPage({...plan.fresh.inputs,frame:f});
      if(!f||!proof?.complete||!proof.current()||!live()){observe('visual-draft-frame-held');throw Error('目前選定的原位譯文尚未完整核對，不再重新處理原稿。');}
      const frames=[f,...plan.siblings.map(o=>o.frame)].sort((a,b)=>a.page-b.page);
      const originalSource=await currentVisualOriginalSource(j,doc,live);
      if(!originalSource||!live())throw new StaleRenderGenerationError();
      const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
      const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:()=>live()&&proof.current(),originalSource,allowOriginalLinkFallback:true,onStage:visualDraftSourceLinkObserver(),...(plan.partial?{nativeBase:{bytes:originalSource.bytes,sha:originalSource.sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:live}}:{})});
      if(!draft?.visualDraft||!live()||!proof.current()){observe('visual-draft-compose-held');throw Error('目前原位畫面或原始連結尚未完整核對，不再重新處理原稿。');}
      const retainedOriginalDraftPages=[...new Set([...(draft.heldOriginalPages??[]),...(plan.partial?doc.sections.map(s=>s.p).filter(p=>!frames.some(f=>f.page===p)):[])])].sort((a,b)=>a-b);
      const report=mixedVisualDraftReport({layout:[],overflow:[]},frames,null,draft.sourceLinkRefusals);
      if(plan.partial)for(const page of retainedOriginalDraftPages){const row={page,kind:'original-source-page-held',state:'output-reading-pending',source:'原始頁面',translation:'',reason:'此頁未取得完整現行原位譯文，保留原始頁面與連結，不視為翻譯完成。',saveVerified:false};report.layout.push(row);report.overflow.push(row);}
      observe('visual-draft-current');
      return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,visualDraft:true,mixedVisualDraft:plan.partial||draft.mixedVisualDraft===true,retainedOriginalDraftPages,saveVerified:false,selectableRows:draft.selectableRows};
    }
    const completedArchive=currentCompleteArchiveFrames(j,()=>current()&&reservation.current());
    if(completedArchive){
      const doc=j.doc,live=()=>{
       if(!current()||!reservation.current()||j.doc!==doc)return false;
       const now=currentCompleteArchiveFrames(j,()=>current()&&reservation.current());return now?.length===completedArchive.length&&now.every((f,i)=>f===completedArchive[i]);
      };
      const originalSource=await currentVisualOriginalSource(j,doc,live);
      if(!originalSource||!live())throw new StaleRenderGenerationError();
      const unchanged=fullSopOffline?[]:completedArchive.filter(f=>unchangedNativeVisualPage(j,f,live)),frames=completedArchive.filter(f=>!unchanged.includes(f));
      if(!frames.length)return {blob:new Blob([originalSource.bytes],{type:'application/pdf'}),layout:[],overflow:[],saveVerified:false};
      const nativeBase=unchanged.length?{bytes:originalSource.bytes,sha:originalSource.sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:()=>live()&&unchanged.every(f=>unchangedNativeVisualPage(j,f,live))}:undefined;
      const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
      const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:live,originalSource,allowOriginalLinkFallback:!fullSopOffline,onStage:visualDraftSourceLinkObserver(),...(nativeBase?{nativeBase}:{})});
      if(draft?.visualDraft===true&&draft.saveVerified===false&&live()){
       observe('visual-draft-current');
       return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...mixedVisualDraftReport({layout:[],overflow:[]},completedArchive,null,draft.sourceLinkRefusals),visualDraft:true,mixedVisualDraft:draft.mixedVisualDraft===true,retainedOriginalDraftPages:draft.heldOriginalPages??[],saveVerified:false,selectableRows:draft.selectableRows};
      }
      observe('visual-draft-compose-held');throw Error('目前已完成的原位畫面或原始連結尚未完整核對，不再重新處理原稿。');
    }
    const preparedNative=typeof readCompletedNativePreviewFile==='function'?readCompletedNativePreviewFile(j,generation):null;
    if(preparedNative&&(!preparedNative.preparedNativeCurrent||compareJob===j&&$('pdf-compare-stage').dataset.ready==='true'&&$('pdf-compare-stage').dataset.preparedNativeSHA===preparedNative.preparedNativeSHA&&$('pdf-compare-stage').dataset.updating!=='true')&&current()&&reservation.current()&&!(fullSopOffline&&authenticatedSopVisualArchiveEligible(j))){observe('native-preview-artifact-reused');return preparedNative;}
    const snapshot=corrections,doc=generation.doc;
    const touched=new Set(snapshot.filter(q=>q.association?.role==='rotated-raster'&&q.association.edition===doc.fileDigest)
      .map(q=>q.association.page));
    const notes=j.imageSections.slice();
    for(const p of touched){
      notes[p-1]=await reviewedRasterNotes(j,p,notes[p-1]);
      requireCurrentRenderGeneration(generation);
    }
    if(!current()||!reservation.current())throw new StaleRenderGenerationError();
    // Full-SOP generic PDF download can use a complete independently verified
    // visual-only archive, not native Save. Unknown, edited, owner-session or
    // native-only pages must continue the existing strict source path.
    if(fullSopOffline&&authenticatedSopVisualArchiveEligible(j)){
      const live=()=>current()&&reservation.current()&&authenticatedSopVisualArchiveEligible(j);
      const collected=await collectVisualDraftFramesInOrder({pageCount:doc.sections.length,current:live,canRenderMissing:()=>false,render:()=>null,
        reuse:async(page,workCurrent)=>{
          const q=ordinaryVisualCompletionStates.get(j),mounted=q?.doc===doc&&q.generation?.current()===true&&q.complete.has(page)?q.frames.get(page):null;
          if(workCurrent()&&currentFullSopVisualArchiveFrame(mounted,{job:j,page}))return mounted;
          const frame=await captureBundledVisualDraftFrameForSave({job:j,page,reservation,figureRevision:()=>coverageRevision(j),workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(frame,{job:j,page})?frame:null;
        }});
      const frames=collected?.frames;
      if(live()&&frames?.length===doc.sections.length&&frames.every((f,i)=>currentFullSopVisualArchiveFrame(f,{job:j,page:i+1}))){
        const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');
        const originalSource=await currentVisualOriginalSource(j,doc,live),onStage=visualDraftSourceLinkObserver();if(!originalSource){observe('visual-draft-original-source-held');throw new StaleRenderGenerationError();}
        const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:live,originalSource,onStage});
        if(draft?.visualDraft===true&&draft.saveVerified===false&&live()&&frames.every(f=>f.current())){
          observe('visual-draft-current');
          return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...mixedVisualDraftReport({layout:[],overflow:[]},frames),visualDraft:true,saveVerified:false,selectableRows:draft.selectableRows};
        }
      }
      if(!current()||!reservation.current())throw new StaleRenderGenerationError();
      if(preparedNative&&current()&&reservation.current()){observe('native-preview-artifact-reused');return preparedNative;}
    }
    // A source-current archive may have only one changed native source
    // page. Do not discard its independent current preview siblings, or
    // rerender those verified images through an unrelated native exporter.
    // Missing pages must already have a current complete preview. A normal
    // full-SOP Save does not silently substitute an unfinished original page.
    const sopPartial=fullSopOffline?currentAuthenticatedPartialSopArchive(j):null;
    if(sopPartial){
      const samePlan=()=>{const now=currentAuthenticatedPartialSopArchive(j);return now&&now.archivePages.length===sopPartial.archivePages.length&&now.archivePages.every((p,i)=>p===sopPartial.archivePages[i])&&now.heldPages.length===sopPartial.heldPages.length&&now.heldPages.every((p,i)=>p===sopPartial.heldPages[i]);};
      const live=()=>current()&&reservation.current()&&j.doc===doc&&!!samePlan();
      const collected=await collectVisualDraftFramesInOrder({pageCount:doc.sections.length,pages:sopPartial.archivePages,canRenderMissing:()=>false,render:()=>null,current:live,
        reuse:async(page,workCurrent)=>{
         const q=ordinaryVisualCompletionStates.get(j),mounted=q?.doc===doc&&q.generation?.current()===true&&q.complete.has(page)?q.frames.get(page):null;
         if(workCurrent()&&currentFullSopVisualArchiveFrame(mounted,{job:j,page}))return mounted;
         const f=await captureBundledVisualDraftFrameForSave({job:j,page,reservation,figureRevision:()=>coverageRevision(j),workCurrent,protectedSourcePages:[]});return currentFullSopVisualArchiveFrame(f,{job:j,page})?f:null;
        }});
      if(!collected?.frames||!live())throw Error('目前已核對的預覽有變動，未改用其他原稿內容匯出。');
      const frames=collected.frames.slice(),freshFrames=[];
      for(const page of sopPartial.heldPages){
       if(!live())throw new StaleRenderGenerationError();
       const b=j.sections[page-1],im=j.imageSections[page-1];
       if(!b||!im||b.nativeLabelReadings?.length||b.nativeStepReadings?.length||im.publicImageSourceReadings?.length)continue;
       const fresh=readCurrentPartialSopFreshFrame(j,page);
       if(fresh){freshFrames.push(fresh);frames.push(fresh.frame);continue;}
       const frame=await capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate:()=>[document.createElement('canvas'),document.createElement('canvas')],figureRevision:()=>coverageRevision(j),workCurrent:live,reuseOnly:true,expectedCover:prepareOrdinaryAdaptivePreviewCover(j,page,matchMedia('(max-width: 767px)').matches?'mobile':'normal')});
       if(!frame||!live()||frame.reusedCurrentPreview!==true||frame.reusedArchive===true)continue;
       const proof=inspectOrdinaryVisualPage({page,frame,body:b,image:im,nativeSection:doc.sections[page-1],nativeDocumentRef:doc});
       if(!proof.complete||!proof.current())continue;
       freshFrames.push({frame,proof,body:b,image:im});frames.push(frame);
      }
      frames.sort((a,b)=>a.page-b.page);
      const finalCurrent=()=>live()&&collected.frames.every(f=>currentFullSopVisualArchiveFrame(f,{job:j,page:f.page}))&&freshFrames.every(r=>j.sections[r.frame.page-1]===r.body&&j.imageSections[r.frame.page-1]===r.image&&r.proof.current()&&(!r.queue||readCurrentPartialSopFreshFrame(j,r.frame.page)?.frame===r.frame));
      if(!finalCurrent())throw new StaleRenderGenerationError();
      const heldPages=doc.sections.map(s=>s.p).filter(page=>!frames.some(f=>f.page===page));
      if(heldPages.length){
       observe('visual-draft-frame-held');
       throw Error('第 '+heldPages.join('、')+' 頁仍未確認完整原位譯文，保留已核對預覽，尚未匯出完整 PDF。');
      }
      const originalSource=await currentVisualOriginalSource(j,doc,finalCurrent);if(!originalSource||!finalCurrent())throw new StaleRenderGenerationError();
      const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
      const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:finalCurrent,originalSource,onStage:visualDraftSourceLinkObserver()});
      if(!draft?.visualDraft||draft.saveVerified!==false||draft.heldOriginalPages?.length||!finalCurrent())throw Error('目前原位預覽或原頁連結尚未完整核對，未改用不同的原文匯出。');
      const report=mixedVisualDraftReport({layout:[],overflow:[]},frames,null,draft.sourceLinkRefusals);
      observe('visual-draft-current');
      return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,visualDraft:true,mixedVisualDraft:draft.mixedVisualDraft===true,saveVerified:false,selectableRows:draft.selectableRows};
    }
    // Known bundled ordinary readings and a newly uploaded ordinary PDF
    // with an actually mounted current OCR-draft glyph both share the same
    // original-position draft export. Neither supplies native Save authority.
    // Strict authenticated SOP and reviewed raster/atlas routes remain native.
    const visualCandidate=/^[a-f0-9]{64}$/u.test(doc.fileDigest??'')&&doc.sections.length>0&&!__LITE__&&!fullSopOffline&&!j.reviewedAtlas;
    observe('save-source-bind-entered');
    const strictDamagedCover=visualCandidate?prepareReviewedDamagedExportCover(j):null;
    let knownVisualDraft=!!(visualCandidate&&(j.bundledDraftRevision&&j.reviewedPackCheck==='draft'||j.historyVisualPages>0));
    const draftCurrent=()=>current()&&reservation.current(),signal=running===j?halt?.signal:undefined;
    const archiveOptions=visualCandidate?ordinaryArchiveReadOptions(j):null;
    const retainedPageInputs=page=>({retainedOrdinaryBlocked:archiveOptions?.blocked,retainedOrdinaryTerms:archiveOptions?.terms,retainedOrdinarySplitReadings:nativeSplitClipReadings.get(j.sections[page-1])??[]});
    const observePageTiming=visualDraftPageTiming(doc.sections.length,value=>{if(draftCurrent())$('save').dataset.visualDraftPageTiming=value;});
    observe('save-history-reuse-entered');
    let visualHistory=null;
    const historyPageStages=[],observeHistoryPage=(page,stage)=>{try{if(Number.isSafeInteger(page)&&page>=1&&page<=doc.sections.length&&typeof stage==='string'&&/^[a-z-]{1,30}$/u.test(stage)&&historyPageStages.length<24){historyPageStages.push({page,stage});$('save').dataset.visualPageHistory=JSON.stringify(historyPageStages);}}catch{}};
    if(visualCandidate&&typeof historyStore!=='undefined'&&historyStore?.readVisualPage&&historyStore?.saveVisualPage&&historyOption.checkbox.checked&&!syntheticPublic){
      // The currently prepared history reader is already source-bound.
      // Creating, hashing, or rewriting a history document before a Save
      // cannot aid the PDF: new history belongs to the post-download path.
      const q=ordinaryVisualCompletionStates.get(j);
      if(q?.doc===doc&&q.generation?.current())visualHistory=q.visualHistory??null;
      if(!visualHistory&&j.historyVisualPages>0){
        const identity=await historyIdentity(j);
        if(identity&&draftCurrent()){
          const existing=await historyStore.get(identity);
          if(existing.record&&existing.generation===j.historyGeneration&&draftCurrent()){
            const {createVisualPageHistory}=await import('./visual-page-history.mjs');
            visualHistory=createVisualPageHistory({job:j,store:historyStore,identity,generation:j.historyGeneration,current:draftCurrent,pageCurrent:page=>capturePdfPageRenderGeneration(j,page,undefined,{figureRevision:()=>coverageRevision(j)})?.current,observe:observeHistoryPage,
              readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({doc:j.doc,page,body,readings:nativeParagraphReadings.get(body)??[],current:draftCurrent,...archiveOptions})});
          }
        }
      }
    }

    observe('save-mounted-frame-entered');
    const handoff=knownVisualDraft&&draftHandoff?claimLazyVisualDraftHandoff(draftHandoff,j,reservation):null;
    // The background renderer has already certified this exact current page.
    // Read its immutable final frame directly, not the original archive or
    // renderer again. A native/protected page still uses its native route.
    const currentCompletedFrame=(page,workCurrent)=>{
      try{
        const q=typeof ordinaryVisualCompletionStates==='undefined'?null:ordinaryVisualCompletionStates.get(j),f=q?.frames.get(page);
        if(q?.doc!==doc||!q.generation?.current()||!q.complete.has(page)||!f||f.page!==page||f.sourceSHA!==doc.fileDigest||f.partial===true||f.sourceOnly!==true||f.saveVerified!==false||!workCurrent()||!f.current())return null;
        return f;
      }catch{return null;}
    };
    const currentHeldPage=page=>{
      try{
        const q=typeof ordinaryVisualCompletionStates==='undefined'?null:ordinaryVisualCompletionStates.get(j);
        return q?.doc===doc&&q.generation?.current()===true&&q.attempted.has(page)&&!q.complete.has(page);
      }catch{return false;}
    };
    // Fresh uploads already have the same complete, immutable background
    // visual results as retained known documents. Do not require an
    // unrelated mounted graphic or re-render just to recognize them. A
    // strictly native owner still goes through the same source audit.
    if(visualCandidate&&!knownVisualDraft&&doc.sections.every(({p})=>currentCompletedFrame(p,draftCurrent)))knownVisualDraft=true;
    let mountedDraft=null,selectedPage=null;
    if(visualCandidate){
      const stage=$('pdf-compare-stage'),page=Number(stage.dataset.page),surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal',epoch=nativeSelectionEpoch;
      const mountedCurrent=()=>draftCurrent()&&!cancelled&&nativeSelectionEpoch===epoch&&stage===$('pdf-compare-stage')&&stage.dataset.ready==='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true'&&Number($('pdf-compare-page').value)===page&&(matchMedia('(max-width: 767px)').matches?'mobile':'normal')===surface;
      if(mountedCurrent()&&Number.isSafeInteger(page)&&page>=1&&page<=doc.sections.length){
        selectedPage=page;
        mountedDraft=currentCompletedFrame(page,mountedCurrent)??(knownVisualDraft?
          await capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate:()=>[document.createElement('canvas'),document.createElement('canvas')],figureRevision:()=>coverageRevision(j),handoff,reuseOnly:true,expectedCover:prepareOrdinaryAdaptivePreviewCover(j,page,surface),nativeOrdinaryVisualDraftOverlay:true,workCurrent:mountedCurrent}):
          await captureMountedGraphicVisualDraftForSave({job:j,page,before:$('pdf-compare-before'),after:$('pdf-compare-after'),epoch,surface,current:mountedCurrent,reservation,figureRevision:()=>coverageRevision(j)}));
      }
    }
    observe('save-source-role-entered');
    let protectedSourcePages=visualCandidate&&j.imageSections.some(entry=>entry.publicImageSourceReadings?.length)?await currentSourceProtectedPages(j,draftCurrent):[];
    // A source-bound mounted ordinary draft is already composed and
    // positioned. Preserve those exact preview bytes, never emit an old
    // native fallback whose searchable text and visible result differ.
    const selectedStage=$('pdf-compare-stage');
    if(visualCandidate&&!fullSopOffline&&!knownVisualDraft&&selectedStage.dataset.visualDraftSnapshot==='true'&&selectedStage.dataset.ready==='true'&&selectedStage.dataset.imagesReady==='true'&&selectedStage.dataset.updating!=='true'&&Number.isSafeInteger(selectedPage)){
     const frames=currentOrdinaryMountedVisualDraftFrames(j,selectedPage,protectedSourcePages,draftCurrent);
     if(frames.length){
      const q=ordinaryVisualCompletionStates.get(j),replaced=new Set(frames.map(f=>f.page)),evidence=frames.map(f=>q.pageEvidence.get(f.page));
      const live=()=>current()&&reservation.current()&&draftCurrent()&&ordinaryVisualCompletionStates.get(j)===q&&q.generation?.current()===true&&frames.every((f,i)=>q.frames.get(f.page)===f&&q.mountedVisualDraftFrames.get(f.page)===f&&q.pageEvidence.get(f.page)===evidence[i]&&q.strictPreviewPages.get(f.page)!==true);
      const finalCurrent=()=>{if(!live())return false;const now=currentOrdinaryMountedVisualDraftFrames(j,selectedPage,protectedSourcePages,draftCurrent);return now.length===frames.length&&now.every((f,i)=>f===frames[i]);};
      const originalSource=await currentVisualOriginalSource(j,doc,live);
      if(!originalSource||!finalCurrent())throw new StaleRenderGenerationError();
      const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');observe('visual-draft-pdf-compose-entered');
      const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:live,originalSource,allowOriginalLinkFallback:true,onStage:visualDraftSourceLinkObserver(),nativeBase:{bytes:originalSource.bytes,sha:originalSource.sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:live}});
      if(!draft?.visualDraft||!finalCurrent()){observe('visual-draft-frame-held');throw Error('目前原位草稿或原始連結尚未完整核對，未改用不同的原始文字匯出。');}
      const report=mixedVisualDraftReport({layout:[],overflow:[]},frames,null,draft.sourceLinkRefusals),retainedOriginalDraftPages=doc.sections.map(s=>s.p).filter(p=>!replaced.has(p));
      for(const page of retainedOriginalDraftPages){const row={page,kind:'original-source-page-held',state:'output-reading-pending',source:'原始頁面',translation:'',reason:'此頁尚未有完整原位譯文，保留原始頁面與連結，不視為翻譯完成。',saveVerified:false};report.layout.push(row);report.overflow.push(row);}
      observe('visual-draft-current');
      return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,retainedOriginalDraftPages,visualDraft:true,mixedVisualDraft:true,saveVerified:false,selectableRows:draft.selectableRows};
     }
    }
    observe('save-native-plan-entered');
    let planned=null;
    if(visualCandidate&&(knownVisualDraft||mountedDraft?.current()))planned=await ordinaryNativePagePlan({j,doc,current:draftCurrent,damagedCover:strictDamagedCover,signal,selectedPage,knownDraft:knownVisualDraft,hasCurrentFrame:selectedPage!==null||mountedDraft?.current()===true,protectedSourcePages});
    if(planned)protectedSourcePages=planned.protectedSourcePages;
    if(planned)try{$('save').dataset.ordinaryNativePagePlan=JSON.stringify({selectedPage,route:planned.route,completePages:planned.completePages,parallelFirst:planned.parallelFirst});}catch{}
    const strictRoute=protectedSourcePages.length?true:planned?planned.route==='native':visualCandidate&&typeof doc.hasCurrentStrictNativeSaveRoute==='function'?await doc.hasCurrentStrictNativeSaveRoute({current:draftCurrent,damagedCover:strictDamagedCover,signal}):false;
    if(strictRoute===null||!draftCurrent())throw new StaleRenderGenerationError();
    const visualEligible=visualCandidate&&!strictRoute;
    if(visualEligible&&(knownVisualDraft||mountedDraft?.current())){
      // A prior attempted preview is not the authority for an independent
      // current archive/history frame. Reuse first; only refuse repeated
      // rendering if the same exact page is still held and no verified frame
      // can be bound. Source-reading holds are checked at Save admission.
      observe('visual-draft-frame-collection-entered');
      const assemblyStarted=performance.now();let historyWriteMs=0;
      const allocationTiming=()=>{try{$('save').dataset.visualDraftAssemblyTiming=JSON.stringify({collection:Math.round(performance.now()-assemblyStarted),historyWriteMs:Math.round(historyWriteMs)});}catch{}};
      const allocate=()=>[document.createElement('canvas'),document.createElement('canvas')];
      const surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal';
      const maximumWorkers=createAdaptivePageWorkController({pages:doc.sections.length,bytes:j.file?.size??1,cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,capacityKind:'shared-visual'}).available({first:0,last:doc.sections.length-1,costAt:i=>nativePageWorkCost(doc,i)});
      let maxActive=0;const independentOrdinary=new Set(),cacheHeld=[];const workerObserve=event=>{observePageTiming(event);if(event?.phase==='compose-start'&&Number.isSafeInteger(event.active)&&event.active>=1&&event.active<=maximumWorkers){maxActive=Math.max(maxActive,event.active);if(event.ordinary===true&&Number.isSafeInteger(event.page))independentOrdinary.add(event.page);}else if(event?.phase==='cache-held'&&Number.isSafeInteger(event.page)&&typeof event.reason==='string'&&/^cache-[a-z-]{1,30}$/.test(event.reason)&&cacheHeld.length<24)cacheHeld.push({page:event.page,reason:event.reason});};
      const capture=(page,extra)=>capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate,figureRevision:()=>coverageRevision(j),handoff,nativeOrdinaryVisualDraftOverlay:true,...(extra.reuseOnly?{}:retainedPageInputs(page)),...(extra.reuseOnly?{expectedCover:prepareOrdinaryAdaptivePreviewCover(j,page,surface)}:{}),...extra});
      const collected=await collectVisualDraftFramesInOrder({pageCount:doc.sections.length,maximumWorkers,priorityPages:planned?.parallelFirst??[],current:()=>current()&&reservation.current(),waitOnFrame:false,canRenderMissing:page=>!currentHeldPage(page),
        reuse:async(page,workCurrent)=>{
          const preview=currentCompletedFrame(page,workCurrent)??(mountedDraft?.page===page&&workCurrent()&&mountedDraft.current()?mountedDraft:await capture(page,{reuseOnly:true,workCurrent,workerObserve}));
          if(preview){observePageTiming({page,phase:'preview-reused'});return preview;}
          const history=await visualHistory?.read(page);if(history){observePageTiming({page,phase:'history-reused'});return history;}
          const archive=await captureBundledVisualDraftFrameForSave({job:j,page,reservation,figureRevision:()=>coverageRevision(j),workCurrent,protectedSourcePages,readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({doc,page,body,readings:nativeParagraphReadings.get(body)??[],current:workCurrent,...archiveOptions})});
          if(archive)observePageTiming({page,phase:'archive-reused'});return archive;
        },
        onFrame:async f=>{if(!visualHistory)return;const start=performance.now();try{return await visualHistory.write(f);}finally{historyWriteMs+=performance.now()-start;}},
        render:(page,worker,workCurrent)=>capture(page,{worker,workCurrent,workerObserve,cover:prepareOrdinaryAdaptivePreviewCover(j,page,surface),damagedCover:prepareReviewedDamagedExportCover(j,page)}),
        openWorker:typeof doc.openVisualDraftPageWorker==='function'?workCurrent=>doc.openVisualDraftPageWorker({current:workCurrent}):undefined});
      allocationTiming();
      if(collected){
        observe('visual-draft-frame-collection-completed');
        const {frames}=collected;
        try{$('save').dataset.visualDraftFrameReuse=JSON.stringify({reused:frames.filter(f=>f.reusedCurrentPreview===true).map(f=>f.page),fresh:frames.filter(f=>f.reusedCurrentPreview!==true).map(f=>f.page),workers:collected.workers,maxActive,independentOrdinary:[...independentOrdinary].sort((a,b)=>a-b),cacheHeld});}catch{}
        const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');
        const composeStarted=performance.now();observe('visual-draft-pdf-compose-entered');
        // A genuinely unchanged printed native identifier should never be
        // PNG-stamped just because adjacent pages use a visual draft.
        const live=()=>current()&&reservation.current(),unchanged=frames.filter(f=>unchangedNativeVisualPage(j,f,live));
        const visualFrames=frames.filter(f=>!unchanged.includes(f));
        let nativeBase;
        if(unchanged.length){
          const bytes=new Uint8Array(await j.file.arrayBuffer()),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
          if(sha!==doc.fileDigest||!live()||!unchanged.every(f=>unchangedNativeVisualPage(j,f,live)))throw new StaleRenderGenerationError();
          if(!visualFrames.length)return {blob:new Blob([bytes],{type:'application/pdf'}),layout:[],overflow:[],saveVerified:false};
          nativeBase={bytes,sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:()=>live()&&unchanged.every(f=>unchangedNativeVisualPage(j,f,live))};
        }
        const originalSource=await currentVisualOriginalSource(j,doc,live,nativeBase?.bytes),onStage=visualDraftSourceLinkObserver();
        if(!originalSource){observe('visual-draft-original-source-held');throw new StaleRenderGenerationError();}
        const draft=await composeCurrentVisualDraftPdf({frames:visualFrames,sourceSHA:doc.fileDigest,current:live,originalSource,allowOriginalLinkFallback:true,onStage,...(nativeBase?{nativeBase}:{})});
        const finalizeStarted=performance.now(),ready=draft?.visualDraft===true&&draft.saveVerified===false&&current()&&reservation.current()&&frames.every(f=>f.current());
        try{$('save').dataset.visualDraftAssemblyTiming=JSON.stringify({collection:Math.round(composeStarted-assemblyStarted),historyWriteMs:Math.round(historyWriteMs),compose:Math.round(finalizeStarted-composeStarted),finalCheck:Math.round(performance.now()-finalizeStarted)});}catch{}
        if(ready){
          observe('visual-draft-current');
          return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...mixedVisualDraftReport({layout:[],overflow:[]},frames,null,draft.sourceLinkRefusals),visualDraft:true,mixedVisualDraft:draft.mixedVisualDraft===true,saveVerified:false,selectableRows:draft.selectableRows};
        }
        observe('visual-draft-compose-held');
      }else observe('visual-draft-frame-held');
      // Do not silently reintroduce English through independent layout.
      // Native Save for other document types remains exactly as before.
      throw Error('目前的原位預覽無法安全匯出；請重新開啟文件後再試。');
    }
    // A genuine current mounted ordinary page must survive the whole-document
    // strict native exporter. Capture its immutable pixels before that exporter
    // can retire unrelated renderer resources. This is draft-only custody.
    const mixedCached=new Map(),mixedLive=()=>current()&&reservation.current();
    const mixedAllocate=()=>[document.createElement('canvas'),document.createElement('canvas')];
    if(strictRoute&&(knownVisualDraft||mountedDraft?.current())){
      if(mountedDraft?.current()&&!protectedSourcePages.includes(mountedDraft.page))mixedCached.set(mountedDraft.page,mountedDraft);
      if(knownVisualDraft)for(const page of doc.sections.map(s=>s.p)){
        if(mixedCached.has(page)||protectedSourcePages.includes(page))continue;
        if(!mixedLive())throw new StaleRenderGenerationError();
        const frame=currentCompletedFrame(page,mixedLive)??await capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate:mixedAllocate,figureRevision:()=>coverageRevision(j),handoff,reuseOnly:true,expectedCover:prepareOrdinaryAdaptivePreviewCover(j,page,matchMedia('(max-width: 767px)').matches?'mobile':'normal'),nativeOrdinaryVisualDraftOverlay:true,workCurrent:mixedLive})??await captureBundledVisualDraftFrameForSave({job:j,page,reservation,figureRevision:()=>coverageRevision(j),workCurrent:mixedLive,protectedSourcePages,readBodyForPage:(page,body)=>captureOrdinaryArchiveBody({doc,page,body,readings:nativeParagraphReadings.get(body)??[],current:mixedLive,...ordinaryArchiveReadOptions(j)})});
        if(frame?.current())mixedCached.set(page,frame);
      }
    }
    // Mixed export does not make ordinary pages native again just because
    // one original owner truly needs native preservation. Reuse current
    // pages; fill only missing ordinary pages through the same fast
    // completion renderer. A known held page must never be tried again by
    // the unrelated full-document native lane.
    const ordinaryPages=planned&&knownVisualDraft&&strictRoute?doc.sections.map(s=>s.p).filter(p=>!planned.reuseProtectedPages.includes(p)):[];
    const missingOrdinaryPages=ordinaryPages.filter(p=>!mixedCached.has(p)&&!currentHeldPage(p));
    if(missingOrdinaryPages.length){
      observe('visual-draft-frame-collection-entered');
      const surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal',maximumWorkers=createAdaptivePageWorkController({pages:doc.sections.length,bytes:j.file?.size??1,cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,capacityKind:'shared-visual'}).available({first:0,last:doc.sections.length-1,costAt:i=>nativePageWorkCost(doc,i)});
      const collected=await collectVisualDraftFramesInOrder({pageCount:doc.sections.length,pages:missingOrdinaryPages,allowPartial:true,maximumWorkers,current:mixedLive,
        reuse:()=>null,render:(page,worker,workCurrent)=>capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate:mixedAllocate,figureRevision:()=>coverageRevision(j),worker,workCurrent,workerObserve:observePageTiming,nativeOrdinaryVisualDraftOverlay:true,...retainedPageInputs(page),cover:prepareOrdinaryAdaptivePreviewCover(j,page,surface),damagedCover:prepareReviewedDamagedExportCover(j,page)}),
        openWorker:typeof doc.openVisualDraftPageWorker==='function'?workCurrent=>doc.openVisualDraftPageWorker({current:workCurrent}):undefined});
      if(!mixedLive())throw new StaleRenderGenerationError();
      for(const f of collected?.frames??[])if(f.current())mixedCached.set(f.page,f);
    }
    // The mixed/native route must not stamp an unchanged identifier
    // page merely because a neighboring page needs a visual replacement.
    const unchangedMixed=new Map();
    for(const [p,f] of mixedCached)if(unchangedNativeVisualPage(j,f,mixedLive)){unchangedMixed.set(p,f);mixedCached.delete(p);}
    const mixedReuse=!fullSopOffline&&!__LITE__&&planned&&mixedCached.size?captureOrdinaryMixedNativeReuse({job:j,reservation,frames:[...mixedCached.values()],protectedSourcePages:planned.reuseProtectedPages,current:mixedLive}):null;
    const ordinaryHeldPages=ordinaryPages.filter(p=>!unchangedMixed.has(p)&&!mixedReuse?.pages.includes(p));
    if(ordinaryHeldPages.length){
      observe('visual-draft-frame-held');
      throw Error('第 '+ordinaryHeldPages.join('、')+' 頁原位譯文或圖形來源尚未完整確認；保留目前結果，不再重跑原位排版。');
    }
    observe('native-export-entered');
    let nullStage=null;const nullStages=new Set(['native-export-null-atomic-current','native-export-null-bom-current','native-export-null-composite-current','native-export-null-display-current','native-export-null-fallback-empty','native-export-null-fo13-current','native-export-null-fo13-owner-held','native-export-null-fo13-preview-artifact-held','native-export-null-fallback-stale','native-export-null-fit-current','native-export-null-initial-current','native-export-null-kla-current','native-export-null-legacy-current','native-export-null-pending-current','native-export-null-pending-stale','native-export-null-retry-stale','native-export-null-scoped-current','native-export-null-tel-current','native-export-null-url-current']);
    const genericStages=new Set(['generic-plan-entered','generic-vector-source','generic-document-bind','generic-stamp-page','generic-stamp-owner-bind-held','generic-stamp-legacy-paint-held','generic-stamp-source-raster','generic-stamp-source-raster-held','generic-stamp-fit-held','generic-stamp-group-held','generic-stamp-tile-shape-held','generic-stamp-tile-proof-held','generic-stamp-collector-stage-held','generic-stamp-owner-finish-held','generic-stamp-protected-overlap-held','generic-stamp-exception-held','generic-finalize-entered','generic-collector-freeze','generic-source-prepare','generic-materialize','generic-physical-verify','generic-ledger-seal','generic-join-entered','native-export-fallback-entered']);
    let firstComposition=false;
    const observeNative=(stage,detail)=>{
      if(stage==='native-export-fallback-composition-held'){
        try{const first=reviewedSingletonCompositionDiagnostic('composition-held',detail);if(!firstComposition&&first&&current()&&reservation.current()){firstComposition=true;observe(stage,first);}}catch{/* passive only */}
      }else if(nullStages.has(stage))nullStage=stage;else if(genericStages.has(stage))observe(stage);
    };
    const result=await doc.export(notes,j.repairs,null,null,{signal:running===j?halt?.signal:undefined,nativeExplicitSave:true,nativeOrdinarySearchableStamps:!fullSopOffline&&!__LITE__,nativeOrdinaryMixedReuse:mixedReuse?.token,nativeReviewedCurrent:current,nativeReviewedDamagedCover:prepareReviewedDamagedExportCover(j),nativeGenericObserve:observeNative});
    observe('native-export-returned');
    if(result==null)observe(nullStage??'native-export-null-held');
    else if(typeof result==='symbol')observe('native-export-rejected-held');
    else if(typeof result!=='object')observe('native-export-invalid-held');
    if(!reservation.current()||[...unchangedMixed.values()].some(f=>!unchangedNativeVisualPage(j,f,mixedLive))||mixedReuse&&(!mixedReuse.current()||!(result?.blob instanceof Blob)||!Array.isArray(result.layout)||!Array.isArray(result.overflow)))throw new StaleRenderGenerationError();
    if(strictRoute&&mixedCached.size&&result?.blob instanceof Blob&&Array.isArray(result.layout)&&Array.isArray(result.overflow)){
      const reported=mixedVisualDraftPages({pageCount:doc.sections.length,layout:result.layout,overflow:result.overflow,known:!!knownVisualDraft,cachedPages:[...mixedCached.keys()],mountedPage:mountedDraft?.page,protectedSourcePages});
      const required=[...new Set([...reported.filter(p=>mixedCached.has(p)),...(mixedReuse?.pages??[])])];
      if(required.length){
        if(!mixedLive()||required.some(p=>!mixedCached.get(p).current()))throw new StaleRenderGenerationError();
        const bytes=new Uint8Array(await result.blob.arrayBuffer()),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
        // The native report may omit entirely untranslated ordinary rows.
        // Read the actual resulting PDF text once, with no raster/OCR work.
        const nativeObservation=await doc.readCurrentNativeOutputText?.({bytes,pages:doc.sections.map(s=>s.p),current:mixedLive});
        if(!nativeObservation||nativeObservation.pageCount!==doc.sections.length||!mixedLive())throw Error('目前的原位預覽無法安全匯出；請重新開啟文件後再試。');
        const expectedBody=j.sections.map((entry,i)=>{
          const rows=entry.lines.map((source,k)=>({source,target:entry.result[k],unresolved:entry.unresolved?.[k]===true}));
          const grouped=nativeParagraphSection(j,entry);
          if(grouped?.current())for(const [k,source] of grouped.section.lines.entries())rows.push({source,target:grouped.section.result[k],unresolved:false});
          for(const [k,u] of doc.sections[i].units.entries()){const mark=readPublicPrimaryBodyReading(u);if(mark?.primaryOnly&&!mark.literal&&u.tr===null&&entry.lines[k]===u.orig&&entry.result[k]===mark.text)rows[k]={source:u.orig,target:mark.text,unresolved:false};}
          return rows;
        });
        const expectedImages=j.imageSections.map(entry=>entry.lines.map((source,k)=>({source,target:entry.result[k],unresolved:entry.unresolved?.[k]===true})));
        const incomplete=mixedNativeOutputIncompletePages({nativeText:nativeObservation.pages,body:expectedBody,images:expectedImages,layout:result.layout,protectedSourcePages});
        if(!incomplete||!mixedLive())throw new StaleRenderGenerationError();
        const pages=[...new Set([...required,...reported,...incomplete.filter(p=>knownVisualDraft||mixedCached.has(p))])].filter(p=>!unchangedMixed.has(p)).sort((a,b)=>a-b);
        try{$('save').dataset.mixedDraftPlan=JSON.stringify({cached:[...mixedCached.keys()],reported,incomplete,pages,required});}catch{}
        observe('visual-draft-frame-collection-entered');
        const surface=matchMedia('(max-width: 767px)').matches?'mobile':'normal',maximumWorkers=createAdaptivePageWorkController({pages:doc.sections.length,bytes:j.file?.size??1,cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,capacityKind:'shared-visual'}).available({first:0,last:doc.sections.length-1,costAt:i=>nativePageWorkCost(doc,i)});
        let maxActive=0;const independentOrdinary=new Set(),workerObserve=event=>{observePageTiming(event);if(event?.phase==='compose-start'&&Number.isSafeInteger(event.active)&&event.active>=1&&event.active<=maximumWorkers){maxActive=Math.max(maxActive,event.active);if(event.ordinary===true&&Number.isSafeInteger(event.page))independentOrdinary.add(event.page);}};
        const collected=await collectVisualDraftFramesInOrder({pageCount:doc.sections.length,pages,allowPartial:true,maximumWorkers,current:mixedLive,
          reuse:(page,workCurrent)=>workCurrent()===true?mixedCached.get(page):null,
          render:(page,worker,workCurrent)=>capturePdfVisualDraftFrameForSave({job:j,page,reservation,allocate:mixedAllocate,figureRevision:()=>coverageRevision(j),worker,workCurrent,workerObserve,nativeOrdinaryVisualDraftOverlay:true,...retainedPageInputs(page),cover:prepareOrdinaryAdaptivePreviewCover(j,page,surface),damagedCover:prepareReviewedDamagedExportCover(j,page)}),
          openWorker:typeof doc.openVisualDraftPageWorker==='function'?workCurrent=>doc.openVisualDraftPageWorker({current:workCurrent}):undefined});
        const frames=collected?.frames.filter(f=>mixedFrameRetainsNativeReadings(f,result.layout,nativeObservation.pages));
        if(!frames||required.some(page=>!frames.some(f=>f.page===page&&f.current()))||!mixedLive())throw Error('目前的原位預覽無法安全匯出；請重新開啟文件後再試。');
        const nativeBase={bytes,sha,sourceSHA:doc.fileDigest,pageCount:doc.sections.length,current:mixedLive};
        const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs');
        const originalSource=await currentVisualOriginalSource(j,doc,mixedLive),onStage=visualDraftSourceLinkObserver();
        if(!originalSource){observe('visual-draft-original-source-held');throw new StaleRenderGenerationError();}
        const draft=await composeCurrentVisualDraftPdf({frames,sourceSHA:doc.fileDigest,current:mixedLive,nativeBase,originalSource,allowOriginalLinkFallback:true,onStage});
        if(draft?.visualDraft!==true||draft.saveVerified!==false||!mixedLive()||!frames.every(f=>f.current()))throw Error('目前的原位預覽無法安全匯出；請重新開啟文件後再試。');
        observe('visual-draft-current');
        const report=mixedVisualDraftReport(result,frames,{body:expectedBody,nativeText:nativeObservation.pages},draft.sourceLinkRefusals);
        try{$('save').dataset.visualDraftFrameReuse=JSON.stringify({reused:frames.filter(f=>f.reusedCurrentPreview===true).map(f=>f.page),fresh:frames.filter(f=>f.reusedCurrentPreview!==true).map(f=>f.page),workers:collected.workers,maxActive,independentOrdinary:[...independentOrdinary].sort((a,b)=>a-b),nativePages:draft.nativePages,visualPages:draft.visualPages,heldOriginalPages:draft.heldOriginalPages??[]});}catch{}
        return {blob:new Blob([draft.bytes],{type:'application/pdf'}),...report,visualDraft:true,mixedVisualDraft:draft.mixedVisualDraft===true,saveVerified:false,selectableRows:draft.selectableRows};
      }
    }
    return result;
  });}finally{reservation.release();if(typeof refreshPdfPreviewProgress==='function')queueMicrotask(()=>refreshPdfPreviewProgress(j));}
}
let sopWarmComparison=null;
// The actual body or full direct frame has already passed independent
// render generation admission and is mounted. The completion audit is informational,
// not a native placement or Save authorization. Let the browser present the
// verified frame first, then report only the exact still-current frame.
function isCurrentOrdinarySinglePageCover(cover,page){
 try{return cover?.page===page&&Array.isArray(cover.rows)&&cover.rows.length>0&&cover.current()===true&&cover.rows.every(r=>r.ordinaryDraftOwner&&!r.group&&!r.recoveredRunIn&&!r.reviewedCompletePair&&!r.mark)&&cover.current()===true;}catch{return false;}
}
function currentOrdinaryMountedFit({cover,page,pdf,before,after,edition}){
 try{
  if(!isCurrentOrdinarySinglePageCover(cover,page)||pdf?.direct!==true||pdf.nativeRegion?.page!==page||!Array.isArray(pdf.nativeRegion.placements)||!pdf.nativeOrdinaryAdaptiveCurrent?.())return false;
  const proof=readOrdinaryFastPagePlacementObservation({before,after,page,edition});
  return !!proof?.rows?.length&&cover.rows.every(r=>pdf.nativeRegion.placements.filter(p=>p.rowId===r.ordinal&&p.source===r.source&&p.translation===r.target&&Array.isArray(p.boxes)&&p.boxes.length).length===1)&&cover.current()===true;
 }catch{return false;}
}
function deferMountedNativeBodyCompletion(j,page,cover,ticket,generation,before,after,uiPhase,bodyOnly=true,onPaint=null,onStalePaint=null,audit=true){
 let releasePaint=()=>{};try{
  const doc=j.doc,stage=$('pdf-compare-stage'),sameMount=()=>{try{return j===current&&compareJob===j&&j.doc===doc&&compareTicket===ticket&&stage===$('pdf-compare-stage')&&stage.dataset.page===String(page)&&stage.dataset.ready==='true'&&(bodyOnly?stage.dataset.nativeBodyOnly==='true'&&stage.dataset.imagesReady==='false':stage.dataset.nativeBodyOnly!=='true'&&stage.dataset.imagesReady==='true'&&stage.dataset.updating!=='true')&&Number($('pdf-compare-page').value)===page&&before===$('pdf-compare-before')&&after===$('pdf-compare-after');}catch{return false;}},live=()=>sameMount()&&committedRenderFramePairCurrent(before,after,generation)&&sameMount();
  const generationCheck=generation?.current,dimensions=[before?.width,before?.height,after?.width,after?.height], auditInputLive=()=>sameMount()&&before.width===dimensions[0]&&before.height===dimensions[1]&&after.width===dimensions[2]&&after.height===dimensions[3]&&committedRenderFramePairBound(before,after,generation,generationCheck)&&sameMount();
  // A body paint may be retired by the very figure commit whose progress
  // was waiting on this latch. Reconcile the still-selected mounted UI
  // after releasing it; this requests a fresh actual generation, never
  // audits or grants pixels to the retired one.
  const resumeAfterPaint=stale=>{if(typeof onPaint==='function'||bodyOnly&&typeof onStalePaint==='function')setTimeout(()=>{if(!stale&&live()){onPaint?.();return;}if(bodyOnly&&sameMount())onStalePaint?.();},0);};
  if(!live()||typeof requestAnimationFrame!=='function')return false;
  const pending={live};releasePaint=()=>{if(pendingMountedBodyPaints.get(before)===pending)pendingMountedBodyPaints.delete(before);};
  if(bodyOnly||typeof onPaint==='function')pendingMountedBodyPaints.set(before,pending);
  requestAnimationFrame(()=>{if(!live()){releasePaint();resumeAfterPaint(true);return;}requestAnimationFrame(()=>{
   if(!live()){releasePaint();resumeAfterPaint(true);return;}releasePaint();uiPhase('ui-first-paint');
   resumeAfterPaint(false);
   if(!audit||currentMountedPreparedNativePreviewFile(j))return; // The mounted issued artifact already has independent source/physical proof.
   // Normal user input/frame observation is allowed before every expensive
   // passive audit phase, not only before the first paint. Never hold up
   // the already committed current Canvas or change Save eligibility.
   let last=performance.now();const checkpoint=(force=false)=>{
    if(!force&&performance.now()-last<12)return null;
    if(!mountedCompletionAuditIdle()||!auditInputLive())return Promise.resolve(false);
    const resume=()=>{last=performance.now();return mountedCompletionAuditIdle()&&auditInputLive();};
    // Native passive QA is background-priority work, never a user-visible
    // render/interaction task. Keep the existing exact post-yield live fence
    // and old task fallback for browsers without the Scheduling API.
    try{if(typeof globalThis.scheduler?.postTask==='function')return globalThis.scheduler.postTask(resume,{priority:'background'}).catch(()=>false);}catch{}
    return new Promise(resolve=>setTimeout(()=>resolve(resume()),0));
   };
   mountedCompletionAudits.retain(live,async()=>{if(await checkpoint(true)!==true||!auditInputLive())return;uiPhase('ui-completion-audit-start');
    const auditPhase=phase=>{if(auditInputLive()&&/^(?:coverage|association|paragraphs|placement|finish)-(?:entered|returned)$/u.test(phase))stage.dataset.mountedCompletionAudit=JSON.stringify({page,ticket,phase});};
    delete stage.dataset.mountedCompletionAudit;
    await publishCurrentNativePageCompletion(j,page,{preview:true,cover,checkpoint,auditPhase});
    if(!live())return;uiPhase('ui-completion-audit-end');$('pdf-compare-note').textContent=previewPartial(j,page)+(stage.dataset.pageNote??'')+currentNativeCompletionNoteFor(j,page);
   });drainMountedCompletionAudit();
  });});return true;
 }catch{releasePaint();return false;/* read-only audit unavailable, no frame or Save state changes */}
}
const nativeUiPreviewPhases=new Set([...preparedNativePreviewPhases.map(stage=>'ui-layout-'+stage),...atomicPrimaryHostPreviewPhases,...ordinaryOwnerTimingStages,...atomicIntentHoldStages,...atomicOrdinaryAdmissionPhases,...adaptiveFinalGuardStages,...ordinaryFastHoldStages.map(stage=>'ui-layout-'+stage),'ui-preview-export-cancelled','ui-direct-generation-held','ui-direct-proof-descriptor-held','ui-direct-proof-adaptive-cover-held','ui-direct-proof-adaptive-current-held','ui-direct-proof-damaged-cover-held','ui-direct-proof-damaged-current-held','ui-direct-proof-exception-held','ui-direct-region-held','ui-layout-atomic-background-deferred','ui-layout-atomic-intent-current','ui-layout-atomic-intent-held','ui-layout-atomic-worker-start','ui-layout-atomic-worker-end','ui-layout-atomic-worker-held','ui-layout-atomic-host-start','ui-layout-atomic-host-proved','ui-layout-atomic-host-held','ui-layout-atomic-incompatible','ui-layout-ordinary-bom-held-source','ui-layout-ordinary-bom-held-link','ui-layout-ordinary-bom-held-geometry','ui-layout-ordinary-bom-held-separator','ui-layout-ordinary-bom-held-anchor','ui-layout-ordinary-bom-held-blocker','ui-layout-ordinary-bom-held-right','ui-layout-ordinary-bom-held-dimensions','ui-layout-ordinary-bom-held-white','ui-layout-ordinary-bom-held-fit','ui-layout-ordinary-bom-held-target','ui-layout-ordinary-bom-held-stamp','ui-layout-ordinary-bom-held-exception','ui-layout-ordinary-bom-group-eligible','ui-layout-ordinary-bom-fit-current','ui-layout-ordinary-bom-fit-held','ui-layout-ordinary-fast-begin','ui-layout-ordinary-fast-original-frame-current','ui-layout-ordinary-fast-source-ready','ui-layout-ordinary-fast-target-ready','ui-layout-ordinary-fast-committed','ui-layout-ordinary-fast-layout-current','ui-selected','ui-figure-start','ui-figure-end','ui-generation-start','ui-generation-end','ui-adaptive-cover-start','ui-adaptive-cover-end','ui-damaged-cover-start','ui-damaged-cover-end','ui-direct-request','ui-direct-queued','ui-direct-enter','ui-prior-retired','ui-background-drain-start','ui-background-drain-end','ui-active-drain-start','ui-active-drain-end','ui-direct-export-start','ui-direct-export-end','ui-layout-enter','ui-layout-host-admitted','ui-layout-legacy-start','ui-layout-legacy-end','ui-layout-admission-end','ui-layout-compose-start','ui-layout-original-ready','ui-layout-ordinary-start','ui-layout-ordinary-remainder-start','ui-layout-ordinary-remainder-end','ui-layout-ordinary-initial-groups-start','ui-layout-ordinary-initial-groups-end','ui-layout-ordinary-row-loop-start','ui-layout-ordinary-row-loop-end','ui-layout-ordinary-end','ui-layout-source-plane-cache-current','ui-layout-graphic-owner-reused','ui-layout-source-plane-cache-held','ui-layout-source-plane-white-current','ui-layout-source-plane-clean-current','ui-layout-source-plane-embedded-current','ui-layout-source-plane-retained','ui-layout-source-plane-direct-held','ui-layout-source-plane-page-held','ui-layout-source-plane-save-held','ui-layout-source-plane-generic-held','ui-layout-source-plane-lease-held','ui-layout-source-plane-viewport-held','ui-layout-source-plane-source-held','ui-layout-source-plane-route-current','ui-layout-source-plane-retain-held','ui-layout-source-plane-no-planes','ui-layout-ordinary-begin-context-held','ui-layout-ordinary-begin-frame-held','ui-layout-ordinary-begin-current','ui-layout-ordinary-begin-exception-held','ui-layout-ordinary-seal-context-held','ui-layout-ordinary-seal-prefix-held','ui-layout-ordinary-seal-source-pixels-held','ui-layout-ordinary-seal-deferred-held','ui-layout-ordinary-seal-guard-held','ui-layout-ordinary-seal-footprint-held','ui-layout-ordinary-seal-exterior-held','ui-layout-ordinary-seal-empty-current-held','ui-layout-ordinary-seal-current','ui-layout-ordinary-seal-exception-held','ui-layout-ordinary-bind-current-held','ui-layout-ordinary-bind-final-frame-held','ui-layout-ordinary-bind-current','ui-layout-ordinary-bind-exception-held','ui-layout-ordinary-carry-base-unbound','ui-layout-ordinary-carry-context-held','ui-layout-ordinary-carry-pre-ledger-held','ui-layout-ordinary-carry-source-pixels-held','ui-layout-ordinary-carry-pre-pixels-held','ui-layout-ordinary-carry-prior-pixels-held','ui-layout-ordinary-carry-guard-held','ui-layout-ordinary-carry-commit-held','ui-layout-ordinary-carry-current','ui-layout-ordinary-carry-exception-held','ui-layout-ordinary-base-context-held','ui-layout-ordinary-carry-route-held','ui-ordinary-prior-current','ui-ordinary-prior-mount-held','ui-ordinary-prior-input-held','ui-layout-damaged-prepare-start','ui-layout-damaged-prepare-end','ui-layout-damaged-merge-start','ui-layout-damaged-merge-end','ui-layout-compose-end','ui-layout-damage-intent-start','ui-layout-damage-intent-end','ui-layout-damage-source-start','ui-layout-damage-source-end','ui-layout-damage-omission-start','ui-layout-damage-omission-end','ui-layout-damage-omission-input-current','ui-layout-damage-omission-content-ready','ui-layout-damage-omission-original-reused','ui-layout-damage-omission-original-reopened','ui-layout-damage-omission-selection-ready','ui-layout-damage-omission-graph-session-ready','ui-layout-damage-omission-graph-session-fallback','ui-layout-damage-omission-hidden-writer-reused','ui-layout-damage-omission-hidden-writer-reopened','ui-layout-damage-omission-hidden-written','ui-layout-damage-omission-hidden-candidate-ready','ui-layout-damage-omission-hidden-native-ready','ui-layout-damage-omission-clean-candidate-ready','ui-layout-damage-omission-clean-native-ready','ui-layout-damage-omission-final-seal-ready','ui-layout-damage-carrier-start','ui-layout-damage-carrier-end','ui-layout-damage-style','ui-layout-damage-style-original-reused','ui-layout-damage-style-original-reopened','ui-ocr-background-deferred','ui-layout-damage-fit','ui-layout-damage-flow-original','ui-layout-damage-flow-clean','ui-layout-damage-flow-plan','ui-layout-damage-flow-current','ui-layout-damage-visible','ui-layout-damage-layer','ui-layout-damage-layer-current','ui-direct-return','ui-fallback-queued','ui-fallback-export-start','ui-fallback-export-end','ui-frame-mount-start','ui-frame-mounted','ui-first-paint','ui-completion-audit-start','ui-completion-audit-end','ui-stale','ui-error','ui-finished','ui-layout-adaptive-owner-loop-enter','ui-layout-adaptive-source-readback','ui-layout-adaptive-read-original','ui-layout-adaptive-read-clean','ui-layout-adaptive-preview-source-clip-current','ui-layout-adaptive-preview-source-neighbor-start','ui-layout-adaptive-preview-source-neighbor-original-reused','ui-layout-adaptive-preview-source-neighbor-end','ui-layout-adaptive-preview-source-vector-start','ui-layout-adaptive-preview-source-vector-original-reused','ui-layout-adaptive-preview-source-vector-end','ui-layout-adaptive-preview-source-recorded-envelope-start','ui-layout-adaptive-preview-source-recorded-envelope-end','ui-layout-adaptive-preview-source-filter-start','ui-layout-adaptive-preview-source-filter-end','ui-layout-adaptive-preview-source-measured-start','ui-layout-adaptive-preview-source-measured-end','ui-layout-adaptive-target-fit','ui-layout-adaptive-target-fit-current','ui-layout-adaptive-target-visible','ui-layout-adaptive-preview-optical-graph','ui-layout-adaptive-preview-direct-glyph-rows','ui-layout-adaptive-preview-direct-glyph-layer','ui-layout-adaptive-preview-direct-glyph-layer-current','ui-layout-adaptive-preview-direct-physical','ui-layout-adaptive-preview-direct-current','ui-layout-adaptive-preview-direct-source-claimed-held','ui-layout-adaptive-preview-optical-graph-current','ui-layout-adaptive-preview-optical-image-copy-current','ui-layout-adaptive-preview-reopen','ui-layout-adaptive-preview-physical','ui-layout-adaptive-filtered-source-cohort-render','ui-layout-adaptive-filtered-source-cohort-current','ui-layout-adaptive-filtered-source-cohort-held','ui-layout-adaptive-filtered-source-cohort-decoration-held','ui-layout-adaptive-filtered-source-cohort-geometry-held','ui-layout-adaptive-filtered-source-whole-owner-decoration-held','ui-layout-adaptive-filtered-source-whole-owner-geometry-held','ui-layout-adaptive-filtered-source-whole-owner-page-held','ui-layout-adaptive-filtered-source-whole-owner-opacity-held','ui-layout-adaptive-filtered-source-whole-owner-protected-held','ui-layout-adaptive-filtered-source-whole-owner-unowned-held','ui-layout-adaptive-filtered-source-whole-owner-ambiguous-held','ui-layout-adaptive-filtered-source-whole-owner-outside-own-held','ui-layout-adaptive-filtered-source-whole-owner-blank-held','ui-layout-adaptive-filtered-source-partial-owner-render','ui-layout-adaptive-filtered-source-partial-owner-current','ui-layout-adaptive-filtered-source-partial-owner-row-current','ui-layout-adaptive-filtered-source-whole-owner-render','ui-layout-adaptive-filtered-source-whole-owner-render-held','ui-layout-adaptive-filtered-source-whole-owner-current','ui-layout-adaptive-filtered-source-whole-owner-row-current','ui-layout-adaptive-preview-isolated-source','ui-layout-adaptive-preview-isolated-target','ui-layout-adaptive-target-image-operator-current','ui-layout-adaptive-target-image-render','ui-layout-adaptive-target-image-current','ui-layout-adaptive-preview-resource-current','ui-layout-adaptive-owner-prepare-current','ui-layout-adaptive-owner-prepare-held','ui-layout-adaptive-owner-compose-current','ui-layout-adaptive-owner-compose-held','ui-layout-adaptive-owner-accepted','ui-layout-adaptive-owner-body-carry-current','ui-layout-adaptive-owner-body-carry-prior-frame-held','ui-layout-adaptive-owner-body-carry-owner-held','ui-layout-adaptive-owner-body-carry-artifact-held','ui-layout-adaptive-owner-body-carry-source-current-held','ui-layout-adaptive-owner-body-carry-protected-delta-held','ui-layout-adaptive-owner-body-carry-region-held','ui-layout-adaptive-owner-body-carry-prior-token-held','ui-body-figure-no-paint-current','ui-body-figure-source-held']);
async function renderComparisonPage({preserveVisible=false,retryGeneration=false,explicitSelection=false,background=false}={}){
  const reserved=pdfPreviewSaveReserved();
  // Background progress must not replace an explicit deferred selection.
  if(reserved&&!explicitSelection)return;
  const j=compareJob,p=Number($('pdf-compare-page').value),stage=$('pdf-compare-stage');
  if(j&&explicitSelection&&!background&&!retryGeneration){const pending=promotePendingFullNativeUiTask(pendingInitialNativePreview,j,p,compareTicket,matchMedia("(max-width: 767px)").matches?"mobile":"normal");if(pending)return pending;}
  const ticket=++compareTicket;
  if(!j||p<1||p>previewReadyCount(j)||syntheticPublic&&(!finished(j)||!syntheticFixtureCurrent(j)))return;
  const uiCurrent=()=>ticket===compareTicket&&compareJob===j&&current===j,uiPhase=(phase,recorded)=>{
   try{const now=Math.floor(performance.now());if(!uiCurrent()||stage!==$('pdf-compare-stage'))return;
    if(phase==='ui-layout-damage-omission-subphases'){
     if(!Array.isArray(recorded)||!recorded.length||recorded.length>12||recorded.some(r=>!nativeUiPreviewPhases.has(r?.phase)||!r.phase.startsWith('ui-layout-damage-omission-')||!Number.isSafeInteger(r.at)||r.at<0||r.at>now))return;
     // Deliver the actual monotonic timings in one external callback;
     // the source transaction rechecks its exact live proof afterward.
     stage.dispatchEvent(new CustomEvent('paperflow-preview-ui-omission-phases',{detail:{page:p,ticket,phases:recorded}}));return;
    }
    if(nativeUiPreviewPhases.has(phase)){const styleOwner=recorded&&phase.startsWith('ui-layout-ordinary-fast-source-style-')?ordinaryStyleScopeWitness(phase,recorded):null;const timingOwner=ordinaryOwnerTimingWitness(phase,recorded);if(ordinaryOwnerTimingStages.includes(phase)&&!timingOwner)return;stage.dispatchEvent(new CustomEvent('paperflow-preview-ui-phase',{detail:{page:p,ticket,phase,at:now,...(styleOwner?{styleOwner}:{}),...(timingOwner?{timingOwner}:{})}}));}
   }catch{/* passive observation only */}
  };
  uiPhase('ui-selected');
  // A privately issued current complete ordinary archive is already tied
  // to this exact source. Hydrating an unselected native section replaces
  // its identity and needlessly revokes the completed frame before mount.
  // Native intent, unproved SOP, reserved operations and stale frames retain
  // the existing source/strict path below. Authenticated full SOP may read
  // the same complete private, explicitly non-native visual archive.
  const archiveRoute=!fullSopOffline||authenticatedSopVisualArchiveEligible(j,p);
  let archivedQueue=ordinaryVisualCompletionStates.get(j);
  const currentCapturedMount=()=>archivedQueue?.generation?.current()===true&&archivedQueue.frames.has(p)&&(currentFreshReviewedUIVisualFrame(j,archivedQueue,p)!==null&&uiCurrent()||canMountCurrentCapturedOrdinaryBeforeNativeHydration({...currentOrdinaryCapturedMountInput(j,archivedQueue,p),current:uiCurrent}));
  if(!reserved&&archiveRoute&&!__LITE__&&!syntheticPublic&&!currentCapturedMount()&&(!canMountCompletedArchiveBeforeNativeHydration({queue:archivedQueue,page:p,body:j.sections[p-1],image:j.imageSections[p-1],current:uiCurrent}))&&(j.bundledDraftPrior??j.lazyDraftPrior)?.completedFramePages?.includes(p)){
   archivedQueue=ensureOrdinaryVisualQueue(j);archivedQueue.generation??=captureOrdinaryVisualQueueGeneration(j,coverageRevision);
   if(archivedQueue.generation?.current()){
    if(stage.dataset.page!==String(p)){stage.dataset.ready='false';$('pdf-compare-note').textContent='正在讀取已完成的第 '+p+' 頁…';}
    const archiveStart=performance.now(),f=await currentOrdinaryArchiveReader.read(j,p,{current:()=>uiCurrent()&&!pdfPreviewSaveReserved()});
    if(!uiCurrent())return;
    if(f)publishCurrentOrdinaryArchive(j,archivedQueue,p,f,performance.now()-archiveStart);
   }
  }
  if(!reserved&&!pdfPreviewSaveReserved()&&archiveRoute&&!__LITE__&&!syntheticPublic&&(currentCapturedMount()||canMountCompletedArchiveBeforeNativeHydration({queue:archivedQueue,page:p,body:j.sections[p-1],image:j.imageSections[p-1],current:uiCurrent}))){
   clearCanonicalRegion();delete stage.dataset.currentNativePageCompletion;currentNativeCompletionNotes.delete(j);
   stage.dataset.ready='false';delete stage.dataset.preparedNativeSHA;delete stage.dataset.updating;delete stage.dataset.page;delete stage.dataset.nativeBodyOnly;setRegionMode(false);
   if(await mountOrdinaryVisualCompletionFrame(j,p,stage,uiCurrent,{explicitSelection})){if(!fullSopOffline||currentAuthenticatedPartialSopArchive(j))scheduleOrdinaryVisualCompletion(j);return;}
   if(!uiCurrent())return;
  }
  if(j.lazyDraftPrior&&!j.lazyPreparedPages?.has(p)){
   stage.dataset.ready='false';$('pdf-compare-note').textContent='正在讀取第 '+p+' 頁原稿位置…';
   if(!await prepareLazyDraftPage(j,p)||!uiCurrent()){if(uiCurrent())$('pdf-compare-note').textContent='此頁原稿位置尚未讀取。';return;}
  }
  clearCanonicalRegion();delete stage.dataset.currentNativePageCompletion;currentNativeCompletionNotes.delete(j);
  const imagesReady=!previewPageWaitingForImages(j,p);
  const bodyOnly=!imagesReady&&!__LITE__&&!j.reviewedAtlas&&!hasSourceReviewedRaster(j)&&j.doc.hasEnglish!==false&&!!j.sections[p-1]&&typeof j.doc.nativeNormalPreviewRevision==='function';
  const retain=(preserveVisible||background)&&stage.dataset.ready==='true'&&stage.dataset.page===String(p);
  if(retain){
    stage.dataset.updating='true';
    $('pdf-compare-note').textContent='本頁正文已顯示，正在加上圖中文字。';
  }else{
    delete stage.dataset.updating;
    if(stage.dataset.ready!=='false')stage.dataset.ready='false';
    delete stage.dataset.page;delete stage.dataset.nativeBodyOnly;setRegionMode(false);
    $('pdf-compare-note').textContent='正在本機準備第 '+p+' 頁…';
  }
  if(reserved){
    const sourceDoc=j.doc,epoch=nativeSelectionEpoch;
    deferPdfPreviewSelection(j,()=>!cancelled&&current===j&&compareJob===j&&j.doc===sourceDoc&&nativeSelectionEpoch===epoch&&ticket===compareTicket&&!$('pdf-compare').hidden&&Number($('pdf-compare-page').value)===p,
      ()=>{void renderComparisonPage({explicitSelection:true});});
    return;
  }
  if(!fullSopOffline&&!__LITE__&&!syntheticPublic){
    // Returning before the native render try/finally must settle only this
    // selected display's transient updating flag. A shared producer keeps
    // its own live lease, and only a genuinely mounted current pair can
    // continue to advertise ready.
    const settleSelectedJoin=()=>{
     if(!uiCurrent())return;
     const before=$('pdf-compare-before'),after=$('pdf-compare-after'),prior=committedRenderFrameGeneration(before);
     const keep=retain&&stage.dataset.ready==='true'&&stage.dataset.page===String(p)&&!$('pdf-compare').hidden&&stage===$('pdf-compare-stage')&&stage.isConnected&&before.isConnected&&after.isConnected&&before.width>0&&before.height>0&&after.width===before.width&&after.height===before.height&&committedRenderFramePairCurrent(before,after,prior);
     delete stage.dataset.updating;
     if(!keep){stage.dataset.ready='false';for(const key of ['page','imagesReady','nativeProofDeferred','nativeBodyOnly','preparedNativeSHA','visualDraftSnapshot','mountedVisualFrameSHA','mountedVisualOriginalSHA'])delete stage.dataset[key];}
    };
    if(background&&sharedOrdinaryVisualRun){
      const observeJoin=reason=>{try{if(!uiCurrent())return;stage.dataset.previewJoinDiagnostic=JSON.stringify({reason,job:/^\d+$/u.test(j?.id??'')?j.id:null,edition:/^[a-f0-9]{64}$/u.test(j.doc?.fileDigest??'')?j.doc.fileDigest:null,page:p,ticket:typeof ticket==='number'?ticket:null,current:uiCurrent(),imagesReady,shared:!!sharedOrdinaryVisualRun});}catch{}};
      observeJoin('join-enter');await waitForAutomaticOrdinaryPreviewPage(j,p,sharedOrdinaryVisualRun,uiCurrent);
      if(!uiCurrent()||pdfPreviewSaveReserved()){settleSelectedJoin();observeJoin('join-stale-or-save');return;}
      if(imagesReady&&await mountOrdinaryVisualCompletionFrame(j,p,stage,uiCurrent,{explicitSelection})){observeJoin('join-mounted');scheduleOrdinaryVisualCompletion(j);return;}
      if(sharedOrdinaryVisualRun){settleSelectedJoin();observeJoin('join-held-current-run');return;}
      observeJoin('join-run-ended');
    }
    await stopOrdinaryVisualCompletion(j);if(!uiCurrent()||pdfPreviewSaveReserved()){settleSelectedJoin();return;}
    if(imagesReady&&await mountOrdinaryVisualCompletionFrame(j,p,stage,uiCurrent,{explicitSelection})){scheduleOrdinaryVisualCompletion(j);return;}
  }
  delete stage.dataset.visualDraftSnapshot;
  let finishSelectedPreview;const selectedPreviewDone=new Promise(resolve=>{finishSelectedPreview=resolve;});
  activeNativeUiRenderTicket=ticket;pendingInitialNativePreview={job:j,doc:j.doc,page:p,ticket,imagesReady,background:background===true,done:selectedPreviewDone,superseded:false};let pendingCanvases,normalReviewReady=false;
  const previewTiming=j.ocrPipelineTiming,finishPreviewTiming=previewTiming?.begin(p,'preview');
  const onNativeNormalReviewReady=()=>{normalReviewReady=true;if(activeNativeUiRenderTicket!==ticket&&typeof refreshPdfPreviewProgress==='function'&&ticket===compareTicket&&compareJob===j)refreshPdfPreviewProgress(j);};
  try{
    uiPhase('ui-figure-start');const originalFigure=bodyOnly?undefined:effectiveFigureInput(j,p);
    const correctionSnapshot=corrections;
    const rasterCurrent=bodyOnly?null:captureReviewedFigureInput(j,p,originalFigure,()=>corrections===correctionSnapshot?serializeCorrections(corrections):null);
    const reviewedFigure=bodyOnly?originalFigure:await reviewedRasterNotes(j,p,originalFigure);
    if(ticket!==compareTicket||compareJob!==j||pdfPreviewSaveReserved())return;
    const hasReviewedRaster=reviewedFigure!==originalFigure;
    if(!bodyOnly)retainReviewedFigure(j,p,reviewedFigure,rasterCurrent);uiPhase('ui-figure-end');
    if((fullSopOffline||hasSourceReviewedRaster(j)||j.doc.hasEnglish===false)&&!hasCommittedPdfPreviewPage(j,p,imageOnlyPreviewCurrent)&&j.doc.regionCanvas&&!hasReviewedRaster){
      const sourceDoc=j.doc,originalGeneration=capturePdfPageRenderGeneration(j,p);
      requireCurrentRenderGeneration(originalGeneration);
      const original=await sourceDoc.regionCanvas(p,{x:0,y:0,w:1,h:1});pendingCanvases=[original];
      const disposition=originalPdfPreviewDisposition({job:j,sourceDoc,page:p,ticket,currentTicket:compareTicket,currentJob:compareJob,imageCurrent:imageOnlyPreviewCurrent});
      if(disposition!=='original'){
        original.width=original.height=0;
        if(disposition==='rerender')void renderComparisonPage({preserveVisible:retain,background,explicitSelection});
        return;
      }
      requireCurrentRenderGeneration(originalGeneration);
      const second=document.createElement('canvas');second.width=original.width;second.height=original.height;
      second.getContext('2d').drawImage(original,0,0);
      for(const [i,id] of ['pdf-compare-before','pdf-compare-after'].entries()){
        const canvas=[original,second][i];bindCommittedRenderFrame(canvas,originalGeneration);canvas.id=id;$(id).replaceWith(canvas);
      }
      stage.dataset.ready='true';stage.dataset.page=String(p);
      stage.dataset.renderPath='local-region-original';delete stage.dataset.nativeBodyOnly;delete stage.dataset.nativeProofDeferred;delete stage.dataset.atomicPrimaryProof;delete stage.dataset.atomicPrimaryStage;delete stage.dataset.reviewedSingletonStage;
      stage.dataset.imagesReady=j.doc.hasEnglish===false?String(imageOnlyPreviewCurrent(j,p)):'true';delete stage.dataset.updating;
      const hasFailedOwnerSlot=corrections.some(q=>q.association?.role==='rotated-raster'&&q.association.edition===j.doc.fileDigest&&q.association.page===p);
      $('pdf-compare-note').textContent=hasFailedOwnerSlot?'這頁有核對過的圖字，但這台裝置未能核對原圖位置，先顯示原頁。':
        '目前顯示原頁。框選只在本機處理選取區域，不必先翻整份。';
      setRegionMode(true);return;
    }
    // Bind the same current image-only receipt to the translated frame and
    // both caches. The committed token is rechecked after SOP encode/warm.
    const imageCurrent=j.doc.hasEnglish===false&&!hasReviewedRaster?imageOnlyPreviewCurrent:undefined;
    uiPhase('ui-generation-start');let generation=capturePdfPageRenderGeneration(j,p,imageCurrent,{bodyOnly,figureRevision:()=>coverageRevision(j)});requireCurrentRenderGeneration(generation);uiPhase('ui-generation-end');
    const allocate=()=>[document.createElement('canvas'),document.createElement('canvas')];
    const adaptiveTrace=[],observeAdaptive=phase=>{if(appendAdaptivePreviewTrace(adaptiveTrace,phase)&&ticket===compareTicket&&compareJob===j){stage.dataset.adaptivePreviewTrace=JSON.stringify(adaptiveTrace);stage.dataset.adaptivePreviewTracePage=String(p);}};
    // An automatic first frame can already show current ordinary placements
    // and reading while this same page's figures are pending. Don't start
    // the two optional expensive source-carrier paths on a provisional
    // figure generation that is about to be replaced. Never downgrade an
    // already-mounted full request; explicit selection is always full.
    const adaptiveSurface=matchMedia("(max-width: 767px)").matches?"mobile":"normal";
    uiPhase('ui-adaptive-cover-start');
    const protectedPrepared=imagesReady&&!bodyOnly&&!retain&&j.doc.nativePreviewPreparationPages?.().includes(p)?currentSettledFullPreviewInputs(j,p,{nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:!fullSopOffline,imageCurrent,figureRevision:()=>coverageRevision(j),uiCurrent}):null;
    const ordinaryReadyCover=!protectedPrepared&&!__LITE__&&!j.reviewedAtlas&&!hasReviewedRaster&&imagesReady&&!bodyOnly?prepareOrdinaryAdaptivePreviewCover(j,p,adaptiveSurface,observeAdaptive):null;
    // A current ordinary full-image page needs only one final composition.
    // Retain progressive display for figures still pending or special lanes.
    const ordinaryReady=isCurrentOrdinarySinglePageCover(ordinaryReadyCover,p);
    const settledFull=protectedPrepared??(!ordinaryReady&&!__LITE__&&!j.reviewedAtlas&&!hasReviewedRaster&&imagesReady&&!bodyOnly&&!retain?currentSettledFullPreviewInputs(j,p,{nativeScopedPreview:true,nativeOrdinaryVisualDraftOverlay:!fullSopOffline,imageCurrent,figureRevision:()=>coverageRevision(j),uiCurrent}):null);
    const settledFallback=!ordinaryReady&&!settledFull&&!__LITE__&&!j.reviewedAtlas&&!hasReviewedRaster&&imagesReady&&!bodyOnly&&!retain?currentSettledMountedFallback(j,p,{imageCurrent,figureRevision:()=>coverageRevision(j),uiCurrent}):null;
    const protectedReady=imagesReady&&!bodyOnly&&j.doc.requiresCurrentNativePreview?.(p)===true;
    // A fully restored same-content receipt has no pending figure generation.
    // Start its selected full proof once instead of painting a disposable
    // provisional canvas which an immediate return would replace.
    const deferNativeProof=!ordinaryReady&&!settledFull&&!settledFallback&&!__LITE__&&!j.reviewedAtlas&&!hasReviewedRaster&&!protectedReady&&!(j.resumed===true&&imagesReady&&!bodyOnly)&&(!explicitSelection||!imagesReady)&&(!retain||background&&!explicitSelection&&(bodyOnly||stage.dataset.nativeBodyOnly==='true'&&imagesReady||!imagesReady&&stage.dataset.nativeProofDeferred==='true'));
    const adaptiveCover=deferNativeProof?null:settledFull?settledFull.adaptive:ordinaryReadyCover??prepareOrdinaryAdaptivePreviewCover(j,p,adaptiveSurface,observeAdaptive);
    const refreshNativeOrdinaryAdaptiveCover=adaptiveCover&&!deferNativeProof?onStage=>{
      if(!uiCurrent()||(matchMedia("(max-width: 767px)").matches?"mobile":"normal")!==adaptiveSurface)return null;
      const fresh=prepareOrdinaryAdaptivePreviewCover(j,p,adaptiveSurface,onStage);
      return uiCurrent()?fresh:null;
    }:null;
    if(!deferNativeProof&&!__LITE__&&!j.reviewedAtlas&&!hasReviewedRaster)noteCurrentPreviewAttempt(j,p,adaptiveCover,()=>coverageRevision(j));
    uiPhase('ui-adaptive-cover-end');observeAdaptive(adaptiveCover?'cover-selected':'cover-not-selected');
    if(j.reviewedAtlas)observeAdaptive('direct-skipped-reviewed-atlas');else if(hasReviewedRaster)observeAdaptive('direct-skipped-reviewed-raster');
    uiPhase('ui-damaged-cover-start');const damagedCover=deferNativeProof?null:settledFull?settledFull.damaged:prepareReviewedDamagedExportCover(j,p);uiPhase('ui-damaged-cover-end');observeAdaptive(damagedCover?.previewSubset?'damaged-preview-subset-selected':damagedCover?'damaged-preview-cover-selected':'damaged-preview-cover-held');
    const graphicRetainEpoch=nativeSelectionEpoch,graphicUiCurrent=()=>uiCurrent()&&!cancelled&&nativeSelectionEpoch===graphicRetainEpoch&&stage===$('pdf-compare-stage')&&Number($('pdf-compare-page').value)===p&&(matchMedia("(max-width: 767px)").matches?"mobile":"normal")===adaptiveSurface;
    const priorBodyPreview=retain&&!bodyOnly?captureCurrentBodyOnlyPreview(j,p,$('pdf-compare-before'),$('pdf-compare-after')):null;
    if(pendingInitialNativePreview?.ticket===ticket){Object.assign(pendingInitialNativePreview,{surface:adaptiveSurface,fullDirect:imagesReady&&!bodyOnly&&!deferNativeProof&&!j.reviewedAtlas&&!hasReviewedRaster&&!settledFallback,current:()=>uiCurrent()&&generation.current()===true&&(!adaptiveCover||adaptiveCover.current()===true)&&(!damagedCover||damagedCover.current()===true)&&graphicUiCurrent()});}
    const retainedOrdinaryInputs=!fullSopOffline&&!__LITE__&&!deferNativeProof?{retainedOrdinaryBlocked:ordinaryArchiveReadOptions(j).blocked,retainedOrdinaryTerms:termsFor(j),retainedOrdinarySplitReadings:nativeSplitClipReadings.get(j.sections[p-1])??[]}:{};
    uiPhase('ui-direct-request');const frame=j.reviewedAtlas||hasReviewedRaster||settledFallback?null:await getPdfDirectPreview(j,p,allocate,{nativeScopedPreview:!__LITE__,nativeOrdinaryVisualDraftOverlay:!fullSopOffline&&!__LITE__,...retainedOrdinaryInputs,imageCurrent,background,nativeReviewedDamagedCover:damagedCover,nativeOrdinaryAdaptiveCover:adaptiveCover,nativeOrdinaryAdaptiveObserve:observeAdaptive,refreshNativeOrdinaryAdaptiveCover,nativeNormalPreviewReady:onNativeNormalReviewReady,bodyOnly,priorBodyPreview,figureRevision:()=>coverageRevision(j),uiCurrent,uiPhase,prioritizeRecognition:!retain,nativeBasePreviewOnly:deferNativeProof}).catch(error=>{if(error instanceof StaleRenderGenerationError)throw error;observeAdaptive(error instanceof TypeError?'direct-error-typeerror':error instanceof ReferenceError?'direct-error-referenceerror':error instanceof RangeError?'direct-error-rangeerror':'direct-error-other');return null;});
    uiPhase('ui-direct-return');observeAdaptive(frame?.pdf?.nativeOrdinaryAdaptiveCurrent?'direct-adaptive-committed':frame?'direct-other-committed':'direct-unavailable');
    if(ticket!==compareTicket||compareJob!==j||!frame&&pdfPreviewSaveReserved())return;
    if(!frame&&!bodyOnly&&retain&&retainNativeBodyOnlyFrameOnRefusal(j,p,$('pdf-compare-before'),$('pdf-compare-after'),generation)){
      delete stage.dataset.updating;
      $('pdf-compare-note').textContent=previewPartial(j,p)+(stage.dataset.pageNote??'')+' 已保留本頁核對過的原位正文；圖中文字更新尚未通過。';return;
    }
    if(!frame&&!bodyOnly&&retain&&!j.reviewedAtlas&&!hasReviewedRaster&&retainNativeGraphicFrameOnRefusal(j,p,$('pdf-compare-before'),$('pdf-compare-after'),generation,{epoch:graphicRetainEpoch,surface:adaptiveSurface,current:()=>graphicUiCurrent()&&stage.dataset.page===String(p)})){
      delete stage.dataset.updating;stage.dataset.nativeProofDeferred='true';normalReviewReady=false;sopWarmComparison=null;
      attemptedDeferredNativeFrames.add($('pdf-compare-before'));
      const heldGraphicNote=' 已保留本頁核對過的圖中文字原位；完整更新尚未通過。';
      stage.dataset.pageNote=(stage.dataset.pageNote??'').replace(heldGraphicNote,'')+heldGraphicNote;
      $('pdf-compare-note').textContent=previewPartial(j,p)+stage.dataset.pageNote;return;
    }
    const cs=pendingCanvases=frame?.canvases??settledFallback?.canvases??allocate();
    if(frame?.generation||settledFallback?.generation)generation=combineMountedPageRenderGenerations(generation,frame?.generation??settledFallback.generation);
    requireCurrentRenderGeneration(generation);
    const pdf=j.reviewedAtlas?{laidOutPages:0}:frame?.pdf??settledFallback?.pdf??await getPdfPreviewOutput(j,p,imageCurrent,{background,bodyOnly,figureRevision:()=>coverageRevision(j),uiCurrent,uiPhase,nativeBasePreviewOnly:deferNativeProof});
    if(ticket!==compareTicket||compareJob!==j)return;
    requireCurrentRenderGeneration(generation);
    if(!(j.reviewedAtlas?await paintAtlasImages(j.reviewedAtlas,p,cs):!!settledFallback||pdf.direct||await j.doc.renderComparison(p,cs,pdf.blob)))return;
    if(ticket!==compareTicket||compareJob!==j)return;
    if(syntheticPublic&&(!await syntheticOutputCurrent(j,'preview')||ticket!==compareTicket||compareJob!==j)){for(const c of cs)c.width=c.height=0;return;}
    requireCurrentRenderGeneration(generation);
    if(j.doc.hasEnglish===false&&!hasReviewedRaster&&!imageOnlyPreviewCurrent(j,p))throw new StaleRenderGenerationError();
    if(frame&&typeof j.doc.nativeNormalPreviewRevision==='function'&&!admitNativeNormalPreviewFrame(j,p,frame,$('pdf-compare-before'),$('pdf-compare-after'))){
      for(const c of cs)if(c&&!c.isConnected)c.width=c.height=0;
      delete stage.dataset.updating;publishCurrentNativePageCompletion(j,p,{preview:true,cover:adaptiveCover});
      $('pdf-compare-note').textContent=previewPartial(j,p)+(stage.dataset.pageNote??'')+currentNativeCompletionNoteFor(j,p)+' 已保留本頁先前核對過的原位結果；新的原位候選尚未通過。';return;
    }
    uiPhase('ui-frame-mount-start');bindCommittedRenderFramePair(cs[0],cs[1],generation);for(const [i,id] of ['pdf-compare-before','pdf-compare-after'].entries()){
      cs[i].id=id;$(id).replaceWith(cs[i]);
    }

    if(frame&&typeof j.doc.nativeNormalPreviewRevision==='function')noteNativeNormalPreviewFrame(j,p,frame,cs[0],cs[1]);
    if(frame&&!bodyOnly)noteMountedNativeGraphicFrame(j,p,frame,cs[0],cs[1],{epoch:graphicRetainEpoch,surface:adaptiveSurface,current:graphicUiCurrent});
    if(bodyOnly)noteMountedBodyFigureUpgrade(j,p,cs[0],cs[1],generation);
    if(document.documentElement.dataset.sopPdfBridge==='v1')
      sopWarmComparison=pdf.direct&&pdf.nativeRegion?{job:j,page:p,ticket,native:pdf.nativeRegion,before:cs[0],after:cs[1]}:null;
    stage.dataset.renderPath=j.reviewedAtlas?'reviewed-atlas':pdf.direct?'direct':'pdf';stage.dataset.adaptivePreviewTrace=JSON.stringify(adaptiveTrace);stage.dataset.adaptivePreviewTracePage=String(p);
    if(bodyOnly)stage.dataset.nativeBodyOnly='true';else delete stage.dataset.nativeBodyOnly;
    if(deferNativeProof)stage.dataset.nativeProofDeferred='true';else delete stage.dataset.nativeProofDeferred;
    const urlDiagnostic=publicTrailingUrlDiagnostic(pdf.layout?.find(r=>r.kind==='native-url-boundary'&&r.page===p));
    if(urlDiagnostic)stage.dataset.urlProof=JSON.stringify(urlDiagnostic);else delete stage.dataset.urlProof;
    const fo13Diagnostic=j.doc.fileDigest===fo13NativeEdition?publicFo13Diagnostic(pdf.layout?.find(r=>r.kind==='native-fo13-boundary'&&r.page===p)):null;
    if(fo13Diagnostic)stage.dataset.fo13Proof=JSON.stringify(fo13Diagnostic);else delete stage.dataset.fo13Proof;
    const atomicRows=(pdf.layout??[]).filter(r=>r.page===p&&r.state==='adjusted'&&r.kind==='native-searchable-atomic-primary');
    if(atomicRows.length>=2&&atomicRows.length<=4&&atomicRows.every(r=>Number.isSafeInteger(r.physicalMasks)&&r.physicalMasks>=1&&r.physicalMasks<=3))
      stage.dataset.atomicPrimaryProof=JSON.stringify({members:atomicRows.length,scopes:atomicRows.reduce((n,r)=>n+r.physicalMasks,0)});
    else delete stage.dataset.atomicPrimaryProof;
    const atomicDiagnostic=pdf.layout?.find(r=>r.kind==='native-atomic-primary-boundary'&&r.page===p);
    const atomicStages=['not-dispatched','atomic-primary-worker','atomic-primary-incompatible','atomic-primary-host-proved','atomic-primary-host-held','atomic-primary-worker-held'];
    const atomicWorkerStages=['not-dispatched','worker-timeout','worker-reply-admission','worker-receipt-verified','mixed-source','mixed-omission-raster','mixed-visible-fit','mixed-visible-foreground','mixed-search-carrier','mixed-visible-resource-projection','mixed-final-resource-projection','mixed-nonselected-pages','mixed-raw-carrier-occurrences','mixed-independent-reopen','mixed-pixel-proof'];
    if(atomicDiagnostic){const rasterEvidence=atomicPrimaryHostRasterEvidence(atomicDiagnostic.rasterEvidence);stage.dataset.atomicPrimaryStage=JSON.stringify({stage:atomicStages.includes(atomicDiagnostic.stage)?atomicDiagnostic.stage:'unknown',workerStage:atomicWorkerStages.includes(atomicDiagnostic.workerStage)?atomicDiagnostic.workerStage:'unknown',hostStage:atomicPrimaryHostStage(atomicDiagnostic.hostStage),fallback:atomicDiagnostic.fallback===true,...(rasterEvidence?{rasterEvidence}:{})});}
    else delete stage.dataset.atomicPrimaryStage;
    const singletonDiagnostic=pdf.layout?.find(r=>r.kind==='native-reviewed-singleton-boundary'&&r.page===p);
    const singletonStages=['competing-owner-held','source','source-held','dispatch-held','worker','worker-held','host','host-held','member-held','exception-held','composition-held','save-reopen-held','preview-proved','save-reopen-proved'];
    if(singletonDiagnostic&&singletonStages.includes(singletonDiagnostic.stage)&&Number.isSafeInteger(singletonDiagnostic.placed)&&singletonDiagnostic.placed>=0&&singletonDiagnostic.placed<=4)
     stage.dataset.reviewedSingletonStage=JSON.stringify({stage:singletonDiagnostic.stage,placed:singletonDiagnostic.placed,...(reviewedSingletonCompositionDiagnostic(singletonDiagnostic.stage,singletonDiagnostic.composition)?{composition:reviewedSingletonCompositionDiagnostic(singletonDiagnostic.stage,singletonDiagnostic.composition)}:{}),...(reviewedSingletonWorkerDiagnosticStage(singletonDiagnostic.workerStage)&&Number.isSafeInteger(singletonDiagnostic.workerPage)&&singletonDiagnostic.workerPage===p&&p>0?{workerStage:singletonDiagnostic.workerStage,workerPage:p}:{})});
    else delete stage.dataset.reviewedSingletonStage;
    const retainedPreviewDiagnostic=pdf.layout?.find(r=>r.page===p&&r.kind==='retained-native-preview-boundary');
    if(retainedPreviewDiagnostic)stage.dataset.retainedPreviewStage=JSON.stringify(retainedNativePreviewDiagnostic(retainedPreviewDiagnostic.diagnostic));else delete stage.dataset.retainedPreviewStage;
    const graphicDraftStage=bodyOnly?null:pdf.layout?.find(r=>r.page===p&&r.kind==='graphic-preview-draft-boundary');
    const graphicDraftPhysical=bodyOnly?null:graphicDraftStage?graphicDraftPhysicalObservation(graphicDraftStage.binding,graphicDraftStage.attempts):graphicDraftPhysicalObservation(graphicDraftBindingObservation(j.imageSections?.[p-1]),[]);
    if(graphicDraftPhysical)stage.dataset.graphicDraftPhysical=JSON.stringify(graphicDraftPhysical);else delete stage.dataset.graphicDraftPhysical;
    const contextualProof=contextualNativeSummary(j,p,pdf);if(contextualProof){stage.dataset.contextualExpected=String(contextualProof.expected);stage.dataset.contextualVerified=String(contextualProof.verified);}else{delete stage.dataset.contextualExpected;delete stage.dataset.contextualVerified;}
    if(!retain)stage.dataset.ready='true';stage.dataset.page=String(p);stage.dataset.layoutPages=String(pdf.laidOutPages);
    const preparedMounted=pdf.nativePreparedApprovedArtifact&&readProtectedNativePreparedArtifact(pdf.nativePreparedApprovedArtifact,j.doc);if(preparedMounted&&generation.current()&&noteMountedPreparedNativePreviewFile(j,pdf.nativePreparedApprovedArtifact,preparedMounted.digest,captureDocumentRenderGeneration(j,()=>coverageRevision(j))))stage.dataset.preparedNativeSHA=preparedMounted.digest;else delete stage.dataset.preparedNativeSHA;
    delete stage.dataset.updating;
    const marks=(pdf.layout??[]).filter(q=>q.page===p&&q.state.startsWith('manual-image-caption'));
    const placed=marks.filter(q=>q.state==='manual-image-caption').length,unplaced=marks.length-placed;
    const bodyEntry=j.sections[p-1];
    // Printed standalone websites are deliberately preserved, not prose.
    const retainedUrls=bodyEntry?.lines?.filter((source,i)=>typeof source==='string'&&source===bodyEntry.result?.[i]&&/^(?:https?:\/\/|www\.)[^\s]+$/iu.test(source)&&bodyEntry.unresolved?.[i]!==true).length??0;
    const kept=Math.max(0,(j.keptOriginalByPage?.[p-1]??0)-retainedUrls);
    const previewOnly=(pdf.layout??[]).filter(x=>x.page===p&&x.state==='preview-only'&&x.previewOnly===true).length;
    const immediateAtomicFit=imagesReady&&!bodyOnly&&!deferNativeProof&&redundantMountedAtomicAudit({pdf,page:p,current:generation.current});
    const immediateOrdinaryFit=imagesReady&&!bodyOnly&&!deferNativeProof&&currentOrdinaryMountedFit({cover:adaptiveCover,page:p,pdf,before:cs[0],after:cs[1],edition:j.doc.fileDigest});
    // Never count a prior ordinary paint refusal as a missing translation
    // once this exact source and target have actually mounted in the fast lane.
    const overflow=(pdf.overflow??[]).filter(x=>x.page===p&&x.previewOnly!==true&&!(immediateOrdinaryFit&&adaptiveCover.rows.filter(r=>r.source===x.source&&r.target===x.translation).length===1)).length;
    const pending=Math.max(kept,overflow);
    const caveat=(syntheticPublic?'本機合成審核閱讀；原位待核對。':'自動翻譯預覽。')+(pending?'第 '+p+' 頁至少 '+pending+' 段保留英文，尚未校對。':'')+(previewOnly?' '+previewOnly+' 處已在預覽原位顯示中文；PDF 原位匯出尚未驗證。':'');
    stage.dataset.imagesReady=String(imagesReady);
    if(imagesReady&&!deferNativeProof&&!bodyOnly&&!j.reviewedAtlas&&!hasReviewedRaster){const settled=noteSettledMountedPdfPreview(j,p,{frame,pdf,canvases:cs,generation,imageCurrent,figureRevision:()=>coverageRevision(j),uiCurrent});rememberCurrentDirectOrdinaryDisplay(j,p,{ticket,before:cs[0],after:cs[1],uiCurrent,settled});}
    uiPhase('ui-frame-mounted');
    const hasInPlaceImageText=(pdf.layout??[]).some(x=>x.page===p&&(x.state==='image-text-replaced'||x.kind==='verified-rotated-raster'||(x.compact===true||x.previewDraft===true&&x.tightMask===true)&&x.state==='ocr-image-text-replaced'));
    if(hasReviewedRaster){
      stage.dataset.pageNote=hasInPlaceImageText?
        '已將核對過的圖中文字換在原位。'+(!finished(j)?' 其餘內容尚未翻完。':''):
        '核對過的圖字位置未能安全覆蓋；原圖保留。';
      publishCurrentNativePageCompletion(j,p,{preview:true,cover:adaptiveCover});
      $('pdf-compare-note').textContent=previewPartial(j,p)+stage.dataset.pageNote+currentNativeCompletionNoteFor(j,p);
      setButtons();return;
    }
    stage.dataset.pageNote=j.reviewedAtlas?'整份 '+j.reviewedAtlas.pages.length+' 頁的已校對圖文對照皆已備妥。':caveat+(j.doc.hasEnglish?(hasInPlaceImageText?'已核對位置的圖字已在原位替換；其餘圖字保留原圖，可看閱讀對照。':(previewOnly?'其餘排版沿用 PDF 匯出路徑。':'目前頁面套用與 PDF 匯出相同的排版。')+'可安全放置的圖字譯文在圖旁，其餘列在閱讀對照；原圖不塗蓋。'):'掃描頁保留原圖；圖中文字請看對照閱讀區。')+
      (placed?' '+placed+' 處框選補譯已放在原圖旁。':'')+(unplaced?' '+unplaced+' 處補譯未放入 PDF，請看中英對照。':'');
    if(bodyOnly)stage.dataset.pageNote+=' 正文已按目前核對結果顯示，本頁未完成的圖中文字保留原圖；整頁及匯出仍待確認。';
    if(deferNativeProof)stage.dataset.pageNote+=' 本頁已先顯示目前可安全放置的譯文；尚未完成的原位核對會在目前畫面顯示後接續，不代表整頁完成或可匯出。';
    const controlNotes=(pdf.layout??[]).filter(q=>q.page===p&&(q.blocker==='reviewed-control-no-safe-fit'||q.blocker==='reviewed-bulk-source-reading-only'));
    if(controlNotes.length)stage.dataset.pageNote+=' 本頁控制圖字：'+controlNotes.map(q=>q.source+'＝'+q.translation+'（原圖保留，見圖字對照）').join('；')+'。';
    const compactControls=(pdf.layout??[]).filter(q=>q.page===p&&q.compact===true&&q.state==='ocr-image-text-replaced');
    if(compactControls.length)stage.dataset.pageNote+=' 本頁控制圖字採純中文：'+compactControls.map(q=>q.source+'＝'+q.translation).join('；')+'。';
    if(bodyOnly)deferMountedNativeBodyCompletion(j,p,adaptiveCover,ticket,generation,cs[0],cs[1],uiPhase,true,()=>refreshPdfPreviewProgress(j),()=>{if(!previewPageWaitingForImages(j,p))refreshPdfPreviewProgress(j);});
    else if(!(imagesReady&&(deferNativeProof||frame&&pdf.direct)&&deferMountedNativeBodyCompletion(j,p,adaptiveCover,ticket,generation,cs[0],cs[1],uiPhase,false,deferNativeProof?()=>refreshPdfPreviewProgress(j):null,null,!immediateOrdinaryFit&&!immediateAtomicFit)))publishCurrentNativePageCompletion(j,p,{preview:true,cover:adaptiveCover});
    $('pdf-compare-note').textContent=previewPartial(j,p)+stage.dataset.pageNote+currentNativeCompletionNoteFor(j,p);
    setButtons();
    if(imagesReady===previewPageWaitingForImages(j,p))refreshPdfPreviewProgress(j);
  }catch(e){
    if(e instanceof StaleRenderGenerationError){
      uiPhase('ui-stale');for(const c of pendingCanvases??[])if(c&&!c.isConnected)c.width=c.height=0;
      if(background&&pdfPreviewSaveReserved()&&ticket===compareTicket&&compareJob===j){
       // The canceled background never publishes its private frame. Retain
       // only an independently current prior pair for the displayed page.
       const before=$('pdf-compare-before'),after=$('pdf-compare-after'),prior=committedRenderFrameGeneration(before),kept=retain&&!!prior&&committedRenderFrameCurrent(before,prior)&&committedRenderFrameCurrent(after,prior);
       if(!kept){stage.dataset.ready='false';delete stage.dataset.page;}
       $('pdf-compare-note').textContent=kept?'已保留本頁核對過的預覽，先完成匯出。':'先完成匯出，這頁的預覽尚待更新。';return;
      }
      if(!retryGeneration&&ticket===compareTicket&&compareJob===j){void renderComparisonPage({preserveVisible:retain,retryGeneration:true,background,explicitSelection});return;}
    }
    uiPhase('ui-error');if(ticket===compareTicket){delete stage.dataset.updating;$('pdf-compare-note').textContent=(retain?'已保留本頁正文，圖字暫未更新：':'無法顯示對照：')+e.message;}
  }
  finally{finishPreviewTiming?.();if(previewTiming&&typeof reportImagePipelineTiming==='function')reportImagePipelineTiming(j,previewTiming);if(activeNativeUiRenderTicket===ticket)activeNativeUiRenderTicket=null;if(pendingInitialNativePreview?.ticket===ticket)pendingInitialNativePreview=null;if(ticket===compareTicket){delete stage.dataset.updating;if(compareJob===j&&current===j&&(normalReviewReady||stage.dataset.ready==='true'&&stage.dataset.page===String(p)&&(stage.dataset.nativeBodyOnly==='true'||stage.dataset.nativeProofDeferred==='true')&&stage.dataset.imagesReady==='false'&&!previewPageWaitingForImages(j,p)))refreshPdfPreviewProgress(j);if(stage.dataset.ready==='true'&&stage.dataset.page===String(p)&&stage.dataset.imagesReady==='true'){j.ordinaryFirstVisualMs??=Math.round(performance.now()-(j.ordinaryVisualStartedAt??performance.now()));scheduleOrdinaryVisualCompletion(j);}scheduleOrdinaryVisualCompletion();scheduleNativePlacementVerification(j);}uiPhase('ui-finished');finishSelectedPreview();}
}
function openPdfPreview(j,{automatic=false,background=automatic}={}){
 const observeAdmission=(reason,page=null)=>{try{if(!j||j!==current)return;const doc=j.doc,stage=$('pdf-compare-stage');stage.dataset.previewOpenDiagnostic=JSON.stringify({reason,job:/^\d+$/u.test(j.id??'')?j.id:null,edition:/^[a-f0-9]{64}$/u.test(doc?.fileDigest??'')?doc.fileDigest:null,page:Number.isSafeInteger(page)?page:null,ticket:compareTicket,comparisonCurrent:compareJob===j,panelHidden:$('pdf-compare').hidden===true,wasOpened:j.previewWasOpened===true,automatic,background});}catch{}};
 observeAdmission('open-enter');
 if(j?.earlyDraft?.pending&&j.opening)return j.earlyDraft.pending.then(()=>{if(current===j&&j.doc&&!j.error)return openPdfPreview(j,{automatic,background});});
 if(j?.earlyDraft&&!j.doc){
  if(j!==current||loading)return;
  if(automatic||background)return openEarlyDraftPreview(j,retainedPreviewFirst(j),{automatic:true});
  // Opening the comparison before its first actual archive presentation
  // joins that same current page-one decode. Once it has been presented,
  // an explicit reopen keeps the existing real native proof route.
  const entry=j.earlyDraft,p=Number($('pdf-compare-page').value),count=entry.prior.body.length,page=Number.isSafeInteger(p)&&p>=1&&p<=count?p:1;
  const initialArchive=page===1&&entry.initialPresentationCommitted!==true&&!!entry.prior.frame;
  return initialArchive||entry.prior.completedFramePages?.includes(page)?openEarlyDraftPreview(j,page):materializeEarlyDraft(j,page);
 }
  // The synthetic child cannot open/claim a preview before the parent has
  // authenticated its bitmap and activated the output gate. An early open
  // would leave a non-rendered panel that later clicks treat as already open.
  if(j!==current||loading||!previewReadyCount(j)||syntheticPublic&&(!finished(j)||!syntheticFixtureCurrent(j))){observeAdmission('open-not-ready');return;}
  const existing=compareJob===j&&!$('pdf-compare').hidden;
  if(automatic&&existing&&background){observeAdmission('already-open',Number($('pdf-compare-page').value));return;}
  if(automatic&&background&&!existing){const page=initialPdfPreviewPage(j,previewReadyCount(j)),explicitSop=fullSopOffline&&j.fullSopPage===page;if(deferAutomaticProtectedNativePreview(j,page,{automatic,background,explicitSop,imagesPending:previewPageWaitingForImages(j,page)})){observeAdmission('strict-image-pending',page);return;}}
  if(automatic&&background&&isAutomaticRetainedArchivePreview(j)&&ordinaryVisualCompletionEligible(j)&&!ordinaryVisualCompletionStates.get(j)?.frames.get(retainedPreviewFirst(j))?.current()){observeAdmission('retained-frame-queued',retainedPreviewFirst(j));scheduleOrdinaryVisualCompletion(j);return;}
  compareJob=j;j.previewWasOpened=true;$('pdf-compare').hidden=false;observeAdmission('panel-open');
  $('pdf-compare-range').value=automatic?'0':'50';applySplit();
  if(existing){
   if(!background){
    promotePdfPreview(j,Number($('pdf-compare-page').value));
    const stage=$('pdf-compare-stage');if(stage.dataset.ready!=='true'||stage.dataset.updating==='true'||stage.dataset.nativeProofDeferred==='true')void renderComparisonPage({preserveVisible:true,explicitSelection:true});
   }
   return;
  }
  $('pdf-compare-page').replaceChildren(...j.doc.sections.map((_,i)=>new Option('第 '+(i+1)+' 頁',String(i+1))));
  const visible=automatic?0:[...document.querySelectorAll('#results > section')].findIndex(x=>x.getBoundingClientRect().bottom>0);
  syncPdfPreviewOptions(j);
  $('pdf-compare-page').value=String(initialPdfPreviewPage(j,previewReadyCount(j),visible+1));
  const explicitSop=fullSopOffline&&j.fullSopPage===Number($('pdf-compare-page').value);
  if(j.fullSopPage===Number($('pdf-compare-page').value))j.fullSopPage=null;
  // The incoming SOP page is an exact native route, but an automatic
  // initial preview must retain its original background scheduling priority.
  return renderComparisonPage({background,explicitSelection:!automatic||explicitSop});
}
$('pdf-compare-open').onclick=()=>openPdfPreview(current);
$('pdf-compare-page').onchange=()=>{
 const j=compareJob;if(earlyDraftPreviewJob===current&&!j&&current?.earlyDraft){const page=Number($('pdf-compare-page').value);void (current.earlyDraft.prior.completedFramePages?.includes(page)?openEarlyDraftPreview(current,page):materializeEarlyDraft(current,page));return;}promotePdfPreview(j,Number($('pdf-compare-page').value));void renderComparisonPage({explicitSelection:true});
 if(j&&Number.isSafeInteger(Number($('pdf-compare-page').value))){
  j.historyPage=Number($('pdf-compare-page').value);
  if(j.historyIdentity&&historyOption.checkbox.checked)void historyStore?.updateView(j.historyIdentity,j.historyPage,{generation:j.historyGeneration}).catch(()=>{});
 }
};
let nativeSelectionEpoch=0,ocrConfirmationRevision=0;
// User-visible edits revoke even when the value returns to the old bytes.
for(const id of ['terms'])for(const event of ['input','change'])$(id).addEventListener(event,()=>{ocrConfirmationRevision++;clearPendingRawCanonicalCards();delete $('count').dataset.currentNativePageCompletion;delete $('count').dataset.nativeDocumentPlacement;const n=$('native-placement-progress');if(n)n.textContent='';if(compareJob){currentNativeCompletionNotes.delete(compareJob);delete $('pdf-compare-stage').dataset.currentNativePageCompletion;const stage=$('pdf-compare-stage'),page=Number($('pdf-compare-page').value);if(stage.dataset.ready==='true'&&stage.dataset.page===String(page))$('pdf-compare-note').textContent=previewPartial(compareJob,page)+(stage.dataset.pageNote??'');}});
const syncNativeSelection=createNativeWorkerSelectionTracker(previous=>{
  nativeSelectionEpoch++;clearPendingRawCanonicalCards();
  delete $('count').dataset.residualAssociationQueue;
  delete $('count').dataset.liveReaderCoverage;delete $('count').dataset.currentNativePageCompletion;delete $('count').dataset.nativeDocumentPlacement;delete $('pdf-compare-stage').dataset.currentNativePageCompletion;const n=$('native-placement-progress');if(n)n.textContent='';liveReaderOutput().textContent='';
  previous?.doc?.cancelNativeWorkerReview?.();
  nativePdfWorker?.discardPrepared?.();
  if(!activeBatch?.multiDocument)stopDocumentOCR(previous);
  delete $('progress').dataset.ocrPhase0;delete $('progress').dataset.ocrPhase1;
  delete $('progress').dataset.ocrWork;delete $('progress').dataset.ocrLanes;delete $('progress').dataset.ocrPipelineTiming;
});
// A terminal observation is only a same-job diagnostic, never a grant.
// Reuse the existing live receipt reader and exact source fence; nested
// output edits or revoked reviewed context invalidate the published marker.
function captureAssociationBatchTerminalCurrent(job){
 const doc=job.doc,output=job.sections,images=job.imageSections,revision=coverageRevision(job);
 const token=captureOutputCoverageContext(doc,output,images,revision);
 const evidence=JSON.stringify(readTranslationAssociationEvidence(doc,output));
 const incremental=job.automaticBatchSummary?.incrementalNewPairs>0?job.automaticIncrementalCurrent:null;
 if(job.automaticBatchSummary?.incrementalNewPairs>0&&typeof incremental!=='function')return ()=>false;
 let valid=true;
 return ()=>{if(!valid)return false;try{return valid=job.doc===doc&&job.sections===output&&job.imageSections===images&&readyDocument(job)&&
   outputCoverageCurrent(token,doc,output,images,coverageRevision(job))&&JSON.stringify(readTranslationAssociationEvidence(doc,output))===evidence&&
   (!incremental||job.automaticIncrementalCurrent===incremental&&incremental());}catch{valid=false;return false;}};
}
function updateAssociationBatchTerminal(job){
 if(job===current&&job?.associationBatchTerminal&&job.associationBatchTerminalCurrent?.())$('progress').dataset.associationBatchTerminal=JSON.stringify(job.associationBatchTerminal);
 else delete $('progress').dataset.associationBatchTerminal;
}
// A read-only diagnostic refresh revalidates the live graph on demand. It
// cannot write memory or restore an expired source receipt.
$('progress').addEventListener('paperflow-native-cross-main-observe',()=>{
 $('progress').dataset.nativeCrossMainObservation=JSON.stringify(nativeCrossMainObservation(current));
});
$('progress').addEventListener('paperflow-native-split-main-observe',()=>{
 $('progress').dataset.nativeSplitMainObservation=JSON.stringify(nativeSplitMainObservation(current));
});
$('progress').addEventListener('paperflow-native-paragraph-observe',()=>{
 $('progress').dataset.nativeParagraphObservation=JSON.stringify(current?.doc?current.sections.flatMap(body=>nativeParagraphObservation(current,body)):[]);
});
// Current selected-page reading observation uses the very same private
// native reproof functions as the full document observer. Unrelated emitted
// pages cannot delay inspection of a genuinely committed current Canvas.
function readSelectedNativeMainObservation(j,edition,page){
 try{
  if(j!==current||!j?.doc||j.doc.fileDigest!==edition||!Number.isSafeInteger(page)||page<1||page>120)return null;
  const doc=j.doc,sections=j.sections,native=doc.sections[page-1],body=sections[page-1];
  if(!native||native.p!==page||!body||!Array.isArray(native.units)||!Array.isArray(body.lines)||!Array.isArray(body.result))return null;
  const units=native.units,refs=units.slice(),lines=body.lines,targets=body.result,unresolved=body.unresolved,sourceState=JSON.stringify(nativeSourceGraph(native)),bodyState=JSON.stringify([lines,targets,unresolved,units.map(u=>u.tr)]);
  const live=()=>j===current&&j.doc===doc&&doc.fileDigest===edition&&j.sections===sections&&sections[page-1]===body&&doc.sections[page-1]===native&&native.p===page&&native.units===units&&units.length===refs.length&&refs.every((u,i)=>units[i]===u)&&body.lines===lines&&body.result===targets&&body.unresolved===unresolved&&JSON.stringify(nativeSourceGraph(native))===sourceState&&JSON.stringify([lines,targets,unresolved,units.map(u=>u.tr)])===bodyState;
  if(!live())return null;const paragraphs=nativeParagraphObservation(j,body);if(!live())return null;
  const cross=nativeCrossMainObservation(j,body);if(!live())return null;
  const split=nativeSplitMainObservation(j,body);if(!live())return null;
  return {schema:'current-selected-native-main-observation-v1',edition,page,paragraphs,cross,split};
 }catch{return null;}
}
$('progress').addEventListener('paperflow-native-selected-main-observe',e=>{
 const target=$('progress');delete target.dataset.nativeSelectedMainObservation;
 try{const v=e.detail;if(!v||Object.keys(v).sort().join('|')!=='edition|page'||typeof v.edition!=='string'||!(/^[a-f0-9]{64}$/u.test(v.edition)))return;const result=readSelectedNativeMainObservation(current,v.edition,v.page);if(result)target.dataset.nativeSelectedMainObservation=JSON.stringify(result);}catch{}
});
$('progress').addEventListener('paperflow-association-terminal-observe',()=>updateAssociationBatchTerminal(current));
// Opt-in local acceptance observer only. It exercises the same model
// request route for a genuine loaded native source when normal approved
// display reuse would deliberately skip inference. It cannot supply a
// target, mutate association data, or export source/target prose.
let nativeApprovalObservationBusy=false;
$('progress').addEventListener('paperflow-native-approval-observe',async event=>{
 if(!reviewedPairEligibilityObservationEnabled())return;
 const detail=event.detail,j=current,doc=j?.doc,page=detail?.page,ordinal=detail?.ordinal,nonce=detail?.nonce;
 if(!detail||Object.keys(detail).sort().join(',')!=='nonce,ordinal,page'||typeof nonce!=='string'||!/^[-a-zA-Z0-9]{1,80}$/u.test(nonce)||!Number.isSafeInteger(page)||page<1||!Number.isSafeInteger(ordinal)||ordinal<0)return;
 const refused=code=>{$('progress').dataset.nativeApprovalObservation=JSON.stringify({nonce,state:'not-admitted',code});};
 if(nativeApprovalObservationBusy||loading||running||activeBatch||memoryPending)return refused('busy');
 if(!doc?.renderComparison)return refused('native-document-required');
 const section=doc.sections[page-1],unit=section?.units[ordinal],source=unit?.orig,body=j.sections.find(s=>s.label===section?.label);
 if(typeof source!=='string'||!body||body.lines[ordinal]!==source||unit.text!==source)return refused('current-source-owner-required');
 const terms=termsFor(j),context=maintenanceRenderingContext(doc,page-1,chamberScopeFor(j),documentMaintenanceFor(doc),j.cassetteFeedContext,j.automaticScope);context.nativeActiveTerms=terms;
 const candidate=()=>captureLocalNativeActionOwner({doc,page,ordinals:[ordinal],source,profile:j.profile,terms});
 const owner=candidate(),ownerKey=localNativeActionKey(owner),revision=coverageRevision(j);
 if(!ownerKey||!revision)return refused('native-owner-proof-held');
 const currentOwner=()=>current===j&&j.doc===doc&&doc.sections[page-1]===section&&section.units[ordinal]===unit&&j.sections.includes(body)&&unit.text===source&&unit.orig===source&&body.lines[ordinal]===source&&localNativeActionKey(candidate())===ownerKey&&JSON.stringify(coverageRevision(j))===JSON.stringify(revision);
 const publish=result=>{$('progress').dataset.nativeApprovalObservation=JSON.stringify({nonce,edition:owner.edition,page,ordinal,sourceSHA:owner.sourceSHA,ownerKey,...result});};
 nativeApprovalObservationBusy=true;publish({state:'running'});try{
  const engine=await ensureEngine();if(!currentOwner())return publish({state:'stale'});
  let observed=null;await engine.translate(source,{provenance:requestMeta('body',context,unit,'primary'),nativeApprovalObservation:r=>{observed=r;}});
  if(!currentOwner())return publish({state:'stale'});
  if(!observed||observed.sourceSHA!==owner.sourceSHA)return publish({state:'unobserved'});
  publish({state:'complete',worker:observed});
 }catch(error){publish({state:currentOwner()?'held':'stale',code:error?.code==='MOZILLA_NATIVE_SOURCE_HELD'?'native-source-held':error?.name==='AbortError'?'aborted':'error'});}
 finally{nativeApprovalObservationBusy=false;}
});

// Office preview is independent of the PDF preview/export generation. A
// local OOXML DOM view is available as soon as a document is loaded and
// tracks the exact editable text nodes while translated units commit.
let officePreviewJob=null,officePreviewDocument=null;
function closeOfficeComparison(){
 const doc=officePreviewDocument;officePreviewJob=null;officePreviewDocument=null;try{doc?.closeOfficePreview?.();}catch{}
 $('office-compare').hidden=true;delete $('office-compare').dataset.receipt;
 $('office-compare-before').replaceChildren();$('office-compare-after').replaceChildren();$('office-compare-status').textContent='';
}
function refreshOfficeComparison(){
 const job=officePreviewJob,doc=officePreviewDocument;if(!job||!doc)return;
 if(current!==job||job.doc!==doc||!jobs.includes(job)||typeof doc.renderOfficeComparison!=='function'){closeOfficeComparison();return;}
 const live=()=>officePreviewJob===job&&officePreviewDocument===doc&&job.doc===doc&&current===job&&jobs.includes(job);
 const showReceipt=receipt=>{
  if(!live())return;
  if(!receipt){delete $('office-compare').dataset.receipt;$('office-compare-status').textContent='目前版面預覽無法完整顯示；不影響原稿。';return;}
  $('office-compare').dataset.receipt=JSON.stringify(receipt);
  const unmapped=receipt.sourceUnits-receipt.targetMapped,unplaced=receipt.translatedUnits-receipt.translatedVisible;
  $('office-compare-status').textContent=(receipt.windowed?'目前可見區域繁中原位顯示 ':'繁中原位顯示 ')+receipt.translatedVisible+'／'+receipt.translatedUnits+' 組，已識別 '+receipt.sourceUnits+' 組。'+(receipt.windowed?' 可切換至實際工作表列／欄查看其他內容；未掛載資料不代表漏譯。':unmapped>0||unplaced>0?' 部分原位或樣式尚未確認。':'')+(receipt.coverageHeld.length?' 有 '+receipt.coverageHeld.length+' 類版面功能尚未確認；此為本機版面近似預覽，不是 Office 原生排版驗收。':' 此為本機版面近似預覽。');
 };
 showReceipt(doc.renderOfficeComparison({before:$('office-compare-before'),after:$('office-compare-after'),current:live,onWindowChange:showReceipt}));
}
$('office-compare-open').addEventListener('click',()=>{
 if(typeof current?.doc?.renderOfficeComparison!=='function')return;
 if(officePreviewJob!==current||officePreviewDocument!==current.doc){closeOfficeComparison();officePreviewJob=current;officePreviewDocument=current.doc;}
 $('office-compare').hidden=false;refreshOfficeComparison();
});
$('office-compare-close').addEventListener('click',closeOfficeComparison);
for(const side of ['source','target'])$('office-compare-'+side).addEventListener('click',()=>{$('office-compare-pair').dataset.side=side;$('office-compare-source').setAttribute('aria-pressed',String(side==='source'));$('office-compare-target').setAttribute('aria-pressed',String(side==='target'));});
function redraw(observe){
  const phase=stage=>{try{observe?.(stage);}catch{}};
  syncNativeSelection(current);prepareCommittedImagePreview(current);
  const visual=ordinaryVisualCompletionStates.get(current),progress=$('ordinary-visual-progress');if(progress){if(visual?.generation?.current())publishOrdinaryVisualCompletion(current,visual,{validate:true});else if(!current?.earlyDraft)progress.hidden=true;}
  publicCatalog.updateDocument(current?.doc?.sections??null);showQueue();phase('redraw-queue-returned');showCurrent(observe);phase('redraw-current-returned');setButtons();phase('redraw-buttons-returned');refreshOfficeComparison();drainMountedCompletionAudit();scheduleOrdinaryVisualCompletion();scheduleUnselectedPartialArchives();
}
function save(blob,name){
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);
}
function translatedName(f,stem){return workspaceName(f.name).replace(/\.[^.]+$/u,'')+stem;}
$('terms').addEventListener('input',invalidateReviewedCrossPageCards);
$('terms').addEventListener('change',()=>{updateAssociationBatchTerminal(current);refreshReviewedCrossPageCards();});
let engineBoot=null;
let engineDiagnostic=null;
const engineDiagnosticKey='paperflow.engine-diagnostic.v1';
const liteCapabilityMessage=e=>{
 if(!__LITE__)return '';
 const message=e?.message;
 return ["這個桌面瀏覽器或目前網頁不提供本機翻譯。未改用雲端。","Chrome 未回報這頁可以直接使用英翻繁中。此版本不會觸發下載；請改用內嵌完整版，或請 IT 確認 Chrome 的語言包與政策。","此瀏覽器或公司政策不提供英翻繁中。"].includes(message)?message:'';
};
const engineErrorKind=e=>e?.name==='TimeoutError'?'timeout':e?.name==='NetworkError'?'transport':e?.name==='InvalidStateError'?'runtime-state':e?.name==='NotSupportedError'||liteCapabilityMessage(e)?'unsupported':e?.name==='AbortError'?'cancelled':'engine-error';
function recordEngineDiagnostic(stage,error,recovery){
 engineDiagnostic=Object.freeze({time:new Date().toISOString(),stage,error:engineErrorKind(error),recovery});
 if(!fullSopOffline&&!contextualSopReceiver)try{localStorage.setItem(engineDiagnosticKey,JSON.stringify(engineDiagnostic));}catch{}
 const box=$('engine-recovery');box.hidden=recovery==='recovered'||recovery==='automatic-retry'||engineDiagnostic.error==='cancelled';
 $('engine-error-detail').textContent=recovery==='recovered'?'本機引擎已恢復。':engineDiagnostic.error==='unsupported'?(liteCapabilityMessage(error)||'此瀏覽器無法啟用本機翻譯引擎，請以支援的 Chrome 或 Safari 重新開啟。'):'本機翻譯引擎啟用未完成。原檔與已翻譯結果仍保留，可重試未完成部分。';
}
async function ensureEngine(){
  if(session)return session;
  if(engineBoot)return engineBoot;
  const start=(async()=>{
    const report=(phase,name)=>{
      if(/^(?:waiting-for-package|module-import|runtime-module-ready|reopened-worker|inference-retry|asset-[a-z0-9.-]{1,55}|unpacked-[a-z0-9.-]{1,55})$/u.test(phase))$('status').dataset.enginePhase=phase;
      if(phase==='waiting-for-package')status('正在等本檔案內嵌的翻譯資源讀取完整…');
      else if(name)status('正在讀本檔案內嵌的翻譯資源… '+name);
    };
    for(let attempt=0;attempt<2;attempt++){
     let candidate=null,stage='boot';
     try{
      candidate=await (__LITE__||usesPrivatePortableModel()?openEngine(report):openPackagedEngine(openEngine,report));
      stage='health';const test=await candidate.translate('Safety check',{provenance:requestMeta('health',null,null,'health')});
      if(!/[\u3400-\u9fff]/u.test(test))throw Error('本機引擎試譯未回傳中文。');
      session=candidate;
      if(engineDiagnostic)recordEngineDiagnostic(engineDiagnostic.stage,{name:engineDiagnostic.error==='timeout'?'TimeoutError':engineDiagnostic.error==='transport'?'NetworkError':engineDiagnostic.error==='runtime-state'?'InvalidStateError':engineDiagnostic.error==='unsupported'?'NotSupportedError':'Error'},'recovered');
      status('本機翻譯已啟用。檔案只在這台電腦處理。');
      return session;
     }catch(error){
      try{candidate?.close?.();}catch{}
      // Only a typed boot timeout with no initialized worker may be retried
      // once. Never repeat an actual source translation or wrong test output.
      const retry=attempt===0&&stage==='boot'&&!candidate&&error?.name==='TimeoutError';
      recordEngineDiagnostic(stage,error,retry?'automatic-retry':'manual-retry-needed');
      if(!retry)throw error;
     }
    }
  })();
  engineBoot=start;
  try{return await start;}finally{if(engineBoot===start)engineBoot=null;}
}
async function translateOnDemand(text,signal,provenance,rawFigureAttempt=null){
  if(signal?.aborted)throw new DOMException('已暫停','AbortError');
  const engine=await ensureEngine();
  if(signal?.aborted)throw new DOMException('已暫停','AbortError');
  try{
   const primary=()=>engine.translate(text,{signal,provenance,...(rawFigureAttempt?{rawFigureAttempt}:{})});
   if(sharedBodyPool&&!rawFigureAttempt&&['body','body-conflict'].includes(provenance?.area))return await sharedBodyPool.body(primary,client=>client.translate(text,{signal,provenance}),signal);
   return await dispatchDocumentModel(primary,signal);
  }
  catch(error){
   if(!signal?.aborted&&['transport','runtime-state','timeout'].includes(engineErrorKind(error))&&session===engine){try{engine.close?.();}catch{}session=null;recordEngineDiagnostic('inference',error,'manual-retry-needed');}
   throw error;
  }
}
async function prepareEngine(){
  if(loading||running||session)return Boolean(session);
  loading=true;setButtons();
  try{await ensureEngine();}
  catch(e){status(usesPrivatePortableModel()&&!privatePortableSelected()?'請先匯入私有模型套件。':liteCapabilityMessage(e)||'本機翻譯無法啟用；請重試。',true);}
  finally{loading=false;setButtons();}
  return Boolean(session);
}
$('prep').onclick=async()=>{
 if(await prepareEngine()&&!fullSopOffline&&!regionBusy&&jobs.some(j=>j.doc&&(!finished(j)||awaitingImages(j))))await runBatch(jobs);
};
$('engine-copy').onclick=async()=>{if(!engineDiagnostic)return;try{await navigator.clipboard.writeText(JSON.stringify(engineDiagnostic));$('engine-error-detail').textContent='已複製不含文件內容的診斷資訊。';}catch{$('engine-error-detail').textContent=JSON.stringify(engineDiagnostic);}};
// The installed same-edition prior draft supplies readings, not placement
// receipts. Source/geometry are live from the current PDF reader, and the
// ordinary preview/Save paths still independently assess physical output.
// Remint an actual independently reviewed native group from the current
// original source. An exact installed draft supplies only source matching;
// its archived target is never physical authority. Higher current lexical
// or user overrides keep their existing precedence. No inference callback
// can provide a missing reviewed whole target.
async function prepareInstalledReviewedNativeGroups(j,s,{prior,terms,context,sourceProof,revision,readRevision,current,blocked,overrides,technical,seeds}){
 try{
  const doc=j.doc,index=s.p-1,profile=j.profile,scope=j.automaticScope;
  if(!sourceProof||scopeFor(j)!==profile||!doc.publicReconstructedBodyReadingAt?.(s.p)||!current())return {readings:[],associations:null};
  const termStamp=JSON.stringify([...terms]),userStamp=JSON.stringify([...terms.userKeys??[]]);
  let valid=true;const sourceCurrent=()=>{if(!valid)return false;try{const now=readRevision(),map=termsFor(j);return valid=current()&&j.doc===doc&&doc.sections[index]===s&&scopeFor(j)===profile&&j.profile===profile&&j.automaticScope===scope&&pageSourceContextCurrent(sourceProof,doc,s.p,now)&&Array.isArray(now)&&now.length===revision.length&&now.every((v,i)=>v===revision[i])&&JSON.stringify([...map])===termStamp&&JSON.stringify([...map.userKeys??[]])===userStamp;}catch{return valid=false;}};
  const sourceBlocked=source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),fileCorrectionScope(scopeFor(j),doc.fileDigest),source);
  const associations=prepareReviewedCompleteNativeAssociations(doc,index,{profile,scope,terms,current:sourceCurrent,blocked:sourceBlocked}),complete=associations?reviewedNativeCompleteGroupsForPage(doc,index,associations):[];
  const singleton=reviewedNativeSingletonGroupsForPage(doc,index,{profile,scope}),overlap=(a,b)=>a.members.some(m=>b.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal)),groups=[...complete,...singleton.filter(g=>!complete.some(q=>overlap(q,g)))],readings=[];
  for(const group of groups){
   const eligible=()=>sourceCurrent()&&!sourceBlocked(group.source)&&group.members.every(m=>{const u=s.units[m.ordinal];return m.page===s.p&&u&&u.orig===u.text&&!u.tr&&!readPublicPrimaryBodyReading(u)&&!overrides[m.ordinal]&&!sourceBlocked(u.text)&&retainedInstalledBodySource(prior,doc.fileDigest,s.p,m.ordinal,u.text);});
   if(!eligible()||groups.some(q=>q!==group&&overlap(q,group)))continue;
   const reading=await translateNativeContinuedParagraph(group,doc,{current:eligible,maintenance:context.maintenanceContext,reviewedTerms:terms,reviewedProfile:profile,reviewedScope:scope,reviewedContext:context,translate:()=>{throw Error('Installed reviewed native source cannot infer');},accept:text=>acceptsApprovedEtchText(group.source,text)&&acceptsApprovedBrandText(group.source,text)});
   if(!reading||!eligible()||projectRequiredTerminology(group.source,reading.text,terms)!==reading.text)continue;
   let independent=false;
   for(const m of group.members){const u=s.units[m.ordinal],special=publicTechnicalPhraseReading(technical,u),seed=seeds.get(u),feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext),relation=feed?.verifiedProcedure?feed.text:readApprovedDomainRelation(u.text,context.nativePageLines,context);
    const established=special?.text??(relation!==null?canonicalMiraWipeReading(u.text,relation):seed?.current()===true?seed.text:null);
    if(special?.primaryOnly||established!==null&&(group.members.length!==1||projectRequiredTerminology(u.text,established,terms)!==reading.text)){independent=true;break;}
    if(group.members.length>1&&await nativeParagraphMemberEstablished(u.text,terms,context)){independent=true;break;}
    if(!eligible()){independent=true;break;}
   }
   if(!independent&&eligible())readings.push(Object.freeze({group,reading,current:eligible,failure:null}));
  }
  return sourceCurrent()?{readings,associations}:null;
 }catch{return null;}
}
const ordinaryDeferredReviewedGroups=new WeakMap();
async function restoreBundledDraftReading(j,prior,{explicitNativeAll=false,workspace=null,ordinaryGroupRefresh=false,authenticatedArchiveReading=false}={}){
 const doc=j.doc;
 // Ordinary reads and current per-page archive/local supplemental groups
 // do not require strict native whole-document association evidence.
 // Never hydrate the entire PDF here. The explicit native/all source route
 // retains its own genuine extraction and can recheck the deferred groups.
 const installedGroupEdition=(publicReviewedNativeGroupPages.some(p=>p.edition===doc.fileDigest)||publicReconstructedBodyPages.some(p=>p.edition===doc.fileDigest))&&retainedInstalledBodySource(prior,doc.fileDigest,1,0,doc.sections[0]?.units[0]?.orig);
 const knownGroupPages=new Set(installedGroupEdition?[...publicReviewedNativeGroupPages,...publicReconstructedBodyPages].filter(p=>p.edition===doc.fileDigest).map(p=>p.page):[]);
 let deferred=ordinaryDeferredReviewedGroups.get(j);if(!deferred||deferred.doc!==doc){deferred={doc,pages:new Set()};ordinaryDeferredReviewedGroups.set(j,deferred);}
 const reviewedGroupPlan=planOrdinaryReviewedGroupSource({doc,knownPages:knownGroupPages,prepared:doc.lazyNativeGeometry?(j.lazyPreparedPages??new Set()):null,deferred:deferred.pages,explicitNativeAll:explicitNativeAll||ordinaryGroupRefresh});if(!reviewedGroupPlan)return false;
 const stamp=activeGlossary(j),catalog=j.docConsumables,correctionSet=corrections,termMap=termsFor(j,stamp),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest);
 const storedMemory=automaticMemory,memoryBytes=serializeAutomaticMemory(storedMemory);
 const revision=coverageRevision(j),valid=()=>j.doc===doc&&corrections===correctionSet&&activeGlossary(j)===stamp&&j.docConsumables===catalog&&scope===memoryScopeFor(j)&&automaticMemory===storedMemory&&JSON.stringify(coverageRevision(j))===JSON.stringify(revision);
 const overrides=retainedDraftOverridePlan({edition:doc.fileDigest,body:prior.body,images:prior.images,terms:termMap,corrections:correctionSet,scope,exactScope,memory:memoryOption.checkbox.checked?storedMemory:[]});
 const resolveChanged=async(source,change,context,owner,area)=>{
  if(!valid())return null;
  let draft;
  if(change.manual!==null){const text=canonicalMiraWipeReading(source,change.manual);draft={text,caution:preserveInstruction(source),review:false};}
  else try{
   draft=await renderText(source,termMap,(x,reason)=>{if(!valid())throw Error('譯文來源已變更');return translateOnDemand(x,null,requestMeta(area,context,owner,reason));},{...context,allowSentenceRetry:false,allowInstructionRetry:false});
  }catch(error){draft=localGenerationHeldDraft(source,error)??{text:source,untranslated:true,review:true,caution:true};}
  if(!valid())return null;
  const checked=guardDomainSenseDraft(source,draft);
  if(checked.issue||checked.untranslated||!printedNumericInvariant(source,checked.text).exact||!acceptsApprovedEtchText(source,checked.text)||!acceptsApprovedBrandText(source,checked.text))return {text:source,untranslated:true,caution:true};
  return checked;
 };
 const held=reason=>{j.bundledDraftCheck=reason;return false;};
 const blocked=source=>Boolean(sourceConflictFor(source,catalog,termMap))||findScopedCorrection(correctionSet,scope,source)!==null||findScopedCorrection(correctionSet,exactScope,source)!==null;
 if(!valid())return held('source-revision-changed');if(!overrides)return held('source-current');
 if(!fullSopOffline&&!explicitNativeAll){await doc.prepareOrdinaryCrossPageSuffixSource?.({current:valid});if(!valid())return held('source-revision-changed');}
 const archiveWorkspace=workspace?readCurrentSourceDerivedArchiveWorkspace({prior,documentSHA:doc.fileDigest,sections:doc.sections,storedBody:workspace.storedBody,storedImages:workspace.storedImages,overrides,blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),current:valid}):null;
 if(workspace&&!archiveWorkspace?.current())return false;
 const exactFigureReadiness=j.ordinaryExactFigureReadiness?.active(prior)?j.ordinaryExactFigureReadiness:null;
 const sopArchiveInput=authenticatedArchiveReading&&fullSopReceiver&&fullSopOffline&&!syntheticPublic&&!__LITE__&&!explicitNativeAll&&!ordinaryGroupRefresh&&!workspace&&!cancelled?{
  job:j,prior,authenticated:authenticatedFullSopDraftJobs.has(j)&&jobs.length===1&&jobs[0]===j&&current===j,
  ownerSession:contextualSopReceiver,defaults:$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!$('page-step').checked&&!corrections.length&&!exactPrivateSlotsFor(j),
  overrides,blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),current:valid}:null;
 const sopArchiveReading=sopArchiveInput&&!exactFigureReadiness?.blocked(j.imageSections)?prepareAuthenticatedFullSopArchiveReading(sopArchiveInput):null;
 const visualArchiveEligible=page=>(!fullSopOffline||!!sopArchiveReading||!!sopArchiveInput&&canPrepareAuthenticatedFullSopArchivePage({...sopArchiveInput,page}))&&!explicitNativeAll&&!exactFigureReadiness?.has(page);
 const specialPlan=captureRetainedDamagedSourceDraftPlan({doc,prior,overrides,blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),current:valid,
  archiveEligible:visualArchiveEligible});
 if(!specialPlan)return held('special-source');
 // Exact known reconstructed primary reading cannot use an older alternate
 // body as a Save-ready current result. Only these independently pinned
 // affected source pages trigger source-graph preparation; genuine current
 // archive pages and unrelated ordinary documents retain their fast route.
 if(!fullSopOffline&&!explicitNativeAll&&!ordinaryGroupRefresh&&!reviewedGroupPlan.wholeReady){
  j.ordinaryReconstructedReadingPending=new Set(pendingOrdinaryReconstructedPrimaryPages({doc,prior,archiveCurrent:p=>!!specialPlan.archive(p),blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)}));
 }

 const alignedBody=projectRetainedDraftAlignment({edition:doc.fileDigest,body:prior.body,blocked:(page,ordinal)=>specialPlan.has(page,ordinal)||!!overrides.body[page-1][ordinal]});
 const maint=documentMaintenanceFor(doc),sourceWhole=captureDocumentSourceContext(doc),missingRevision=JSON.stringify([revision,[...termMap],memoryBytes]);
 const priorPrepared=reviewedGroupPlan.prepared;
 const exactFigureWasPending=exactFigureReadiness?.blocked(j.imageSections)===true,exactFigureUpdated=new Set(),exactFigureSourceBound=new Set();
 const plans=await Promise.all(doc.sections.map(async(s,i)=>{
  if(priorPrepared?.has(s.p))return {row:j.sections[i],stage:[],primary:[],kept:j.keptOriginalByPage?.[i]??0,already:true};
  // A source-derived visual archive supplies a reading, not native paint
  // authority. Apply the same admission to both routes: SOP / explicit
  // native mode must bind the current source and stage its actual targets.
  const archive=visualArchiveEligible(s.p)?(specialPlan.archive(s.p)??readCurrentSourceDerivedArchiveRestorePage({prior,documentSHA:doc.fileDigest,section:s,bodyOverrides:overrides.body[i],imageOverrides:overrides.images[i],blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),current:valid})):null;
  if(archive?.current()&&!exactFigureReadiness?.has(s.p))return {row:archive.body,archive,stage:[],primary:[],kept:0,unhydrated:doc.lazyNativeGeometry&&!doc.nativePageHydrated(s.p)};
  if(doc.lazyNativeGeometry&&!doc.nativePageHydrated(s.p))return {row:{...alignedBody[i],review:true},stage:[],primary:[],kept:0,unhydrated:true};
  const context=maintenanceRenderingContext(doc,i,chamberScopeFor(j),maint,j.cassetteFeedContext,j.automaticScope);
  const technical=await publicTechnicalPageFor(j,s,termMap,correctionSet);
  const sourceProof=captureImageCoverageContext(doc,s.p,revision,sourceWhole);
  const seeds=sourceProof?await readReviewedPublicContextualSeedPage({doc,section:s,scope:exactScope,profile:j.profile,terms:termMap,context,sourceProof,revision,readRevision:()=>coverageRevision(j),current:valid,blocked:u=>blocked(u.text)||specialPlan.sourceBlocked(u.text)}):new Map();
  const nativeGroups=installedGroupEdition&&reviewedGroupPlan.canPrepareNativeGroup(s.p)?await prepareInstalledReviewedNativeGroups(j,s,{prior,terms:termMap,context,sourceProof,revision,readRevision:()=>coverageRevision(j),current:valid,blocked:source=>blocked(source)||specialPlan.sourceBlocked(source),overrides:overrides.body[i],technical,seeds}):{readings:[],associations:null,deferredWholeSource:reviewedGroupPlan.deferWholeSource(s.p)};
  if(!nativeGroups||!valid())return null;
  const grouped=new Set(nativeGroups.readings.flatMap(q=>q.group.members.map(m=>m.ordinal)));
  const row=projectRetainedDraftAlignmentPage({edition:doc.fileDigest,page:i+1,row:prior.body[i],blocked:(_page,k)=>{
   const u=s.units[k],feed=u&&readCassetteFeedLimit(u.text,j.cassetteFeedContext),seed=u&&seeds.get(u);
   return specialPlan.has(s.p,k)||grouped.has(k)||!!overrides.body[i][k]||!u||!!publicTechnicalPhraseReading(technical,u)||!!feed?.verifiedProcedure||readApprovedDomainRelation(u.text,context.nativePageLines,context)!==null||seed?.current()===true;
  }});
  const stage=[],primary=[];let kept=0,caution=row.caution;
  const result=[...row.result],unresolved=row.unresolved?[...row.unresolved]:row.lines.map(()=>false);
  const untouchedArchive=!fullSopOffline&&!explicitNativeAll?readCurrentSourceDerivedArchiveUnchangedRows({prior,documentSHA:doc.fileDigest,section:s,bodyOverrides:overrides.body[i],imageOverrides:overrides.images[i],blocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),current:valid}):null;
  const missingExcluded=retainedMissingReadingExclusions({edition:doc.fileDigest,page:s.p,row:prior.body[i]}),missingOrdinals=unresolved.flatMap((flag,k)=>flag&&!missingExcluded.has(k)?[k]:[]),missingOwners=missingOrdinals.length?captureNativeItemOwnershipRowsForDocument(doc,s.p,missingOrdinals):null;
  const deterministicExcluded=retainedDeterministicReadingExclusions({edition:doc.fileDigest,page:s.p,row:prior.body[i]});
  let deterministicOwners;
  const recoveryExcluded=(k,u)=>grouped.has(k)||!!overrides.body[i][k]||!!publicTechnicalPhraseReading(technical,u)||blocked(u.text)||specialPlan.has(s.p,k)||specialPlan.rotated(s.p,k)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,u.text);
  const getDeterministicOwner=(k)=>{
   const priorOwner=missingOwners?.get(k);if(priorOwner)return priorOwner;
   if(deterministicOwners===undefined){const indices=s.units.flatMap((u,n)=>!deterministicExcluded.has(n)&&(unresolved[n]||preserveInstruction(u.text)||guardDomainSenseDraft(u.text,{text:result[n]}).issue)?[n]:[]);deterministicOwners=indices.length?captureNativeItemOwnershipRowsForDocument(doc,s.p,indices):null;}
   return deterministicOwners?.get(k);
  };
  const knownRecovery=(k,u)=>resolveRetainedKnownBodyReading({job:j,doc,section:s,ordinal:k,unit:u,ordinary:!fullSopOffline&&!explicitNativeAll,crossPageBlocked:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source),owner:getDeterministicOwner(k),terms:termMap,context:{...context,sourceOrdinal:k},revisionKey:missingRevision,excluded:deterministicExcluded.has(k)||recoveryExcluded(k,u),installedSourceCurrent:()=>retainedInstalledBodySource(prior,doc.fileDigest,s.p,k,u.text),current:valid});

  const recoverThroughLocalPublicReference=async(k,u,owner)=>{
   if(!valid())return null;
   const source=u.text,ctx={...context,sourceOrdinal:k};
   // Retained document data remains strictly local. Existing public
   // references may be reused but this path cannot request network data.
   if(!__LITE__&&!fullSopOffline&&!explicitNativeAll&&$('public-auto').checked&&owner?.current()){
    let storage;try{storage=contextualSopReceiver?null:globalThis.localStorage;}catch{}
    const known=readLocalPublicTechnicalReference(storage,{job:j,section:s,unit:u,source,terms:termMap,failed:{untranslated:true},enabled:true,
     current:()=>valid()&&owner.current()&&$('public-auto').checked&&!recoveryExcluded(k,u)&&retainedInstalledBodySource(prior,doc.fileDigest,s.p,k,source),
     accept:(en,zh)=>printedNumericInvariant(en,zh).exact&&!regionIssues(en,zh,context.maintenanceContext).length&&admitsDomainSentence(en,zh,ctx)&&conditionScreen(en,zh)&&exactBrandOrder(en,zh)&&acceptsApprovedEtchText(en,zh)&&acceptsApprovedBrandText(en,zh)});
    if(known?.current())return {text:known.text,caution:false,review:true,untranslated:false,verifiedProcedure:false};
   }
   return resolveChanged(source,{manual:null},ctx,u,'body');
  };

  for(const [k,u] of s.units.entries()){
   if(specialPlan.has(s.p,k)){
    // Preserve the exact installed reading, never reinterpret malformed
    // glyphs as a new native source, learned pair, or placement candidate.
    const reading=specialPlan.read(s.p,k);if(!reading)return null;
    result[k]=reading.target;unresolved[k]=true;kept++;continue;
   }
   if(grouped.has(k)){result[k]=u.text;unresolved[k]=true;kept++;continue;}
   if(specialPlan.rotated(s.p,k)){unresolved[k]=true;kept++;continue;}
   // A disputed SKU mapping is not a reason to discard the entire
   // fingerprint-matched document. Translate only the actual printed row
   // without the disputed association; keep its review status and do not
   // seed an automatic product relation.
   const change=overrides.body[i][k];
   if(!change&&sourceConflictFor(u.text,catalog,termMap)){
    const fresh=await readPrintedConflict(u.text,catalog,termMap,(text,reason)=>translateOnDemand(text,null,requestMeta('body-conflict',context,u,reason)),{...context,sourceOrdinal:k});
    if(!valid()||!fresh)return null;
    result[k]=fresh.text;unresolved[k]=Boolean(fresh.untranslated);caution=caution||Boolean(fresh.caution);
    if(unresolved[k]||fresh.caution&&!fresh.verifiedProcedure)kept++;else if(fresh.text!==u.text)stage.push({u,text:fresh.text});
    continue;
   }
   if(change){
    const fresh=await resolveChanged(u.text,change,{...context,sourceOrdinal:k},u,'body');if(!fresh)return null;
    result[k]=fresh.text;unresolved[k]=Boolean(fresh.untranslated);caution=caution||Boolean(fresh.caution);
    if(unresolved[k])kept++;else if(fresh.text!==u.text)stage.push({u,text:fresh.text});
    continue;
   }
   const special=publicTechnicalPhraseReading(technical,u);
   const feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext),relation=feed?.verifiedProcedure?feed.text:readCurrentRitApprovedContextualMember(u.text,context.nativePageLines,{...context,sourceOrdinal:k})??readApprovedDomainRelation(u.text,context.nativePageLines,context);
   const directReviewed=special?.text??(relation!==null?projectRequiredTerminology(u.text,canonicalMiraWipeReading(u.text,relation),termMap):null),seed=directReviewed===null?seeds.get(u):null;
   const rawReviewed=directReviewed??(seed?.current()===true?seed.text:null);
   const currentReviewed=typeof rawReviewed==='string'?projectRequiredTerminology(u.text,rawReviewed,termMap,{retainHeldReading:true}):null;
   // A correction elsewhere invalidates the old full image, not these
   // independently approved current readings. Reuse the untouched source
   // owner directly; do not re-run the saved-procedure translator for it.
   const previous=!special?.primaryOnly&&untouchedArchive?.read(k,u.text,result[k]);
   if(previous&&currentRequiredReadingEquivalent(u.text,previous.target,currentReviewed??projectRequiredTerminology(u.text,previous.target,termMap,{nativePageLines:context.nativePageLines,retainHeldReading:true}),termMap)&&printedNumericInvariant(u.text,previous.target).exact&&conditionScreen(u.text,previous.target)&&!regionIssues(u.text,previous.target,context.maintenanceContext).length&&!guardDomainSenseDraft(u.text,{text:previous.target}).issue){
    result[k]=previous.target;unresolved[k]=false;if(previous.target!==u.text)stage.push({u,text:previous.target});continue;
   }
   // Preserve the reviewed source authority, while the current displayed
   // reading obeys the user's approved generic noun/company names. Do
   // not mutate historical review bytes or claim their old physical ink.
   const recoveredDraft=currentReviewed===null&&unresolved[k]?resolveSimpleOperationalDraft(u.text,termMap,{maintenanceContext:context.maintenanceContext}):null;
   const recorded=currentReviewed??recoveredDraft?.text??projectRequiredTerminology(u.text,result[k],termMap,{retainHeldReading:true});
   if(recorded!==result[k])result[k]=recorded;
   if(currentReviewed!==null||recoveredDraft&&!recoveredDraft.caution)unresolved[k]=false;
   // A current actual printed supply SKU is preserved, not untranslated.
   // Only the independently verified quantity/part/consumable table role
   // can clear an old source flag; no generic bare ID is promoted.
   if(unresolved[k]&&recorded===u.text){const literal=printedLiteralPolicy(u.text,{...context,sourceOrdinal:k});
    // An old stored footer marked unresolved is still the exact printed
    // filename. Reuse only its independently verified current source,
    // geometry and lexical/override guard, never a filename-shaped guess.
    if(literal.approved&&(literal.role==='verified-table-role'||literal.role==='verified-native-paired-equipment-model'&&!blocked(u.text)&&!reviewedMemoryOverridePresent(correctionSet,scope,exactScope,u.text)||literal.role==='verified-public-filename-footer'&&currentFilenameFooter(j,u,context,k,termMap,correctionSet)))unresolved[k]=false;
   }
   if(special?.primaryOnly){primary.push({u,reading:special});kept++;continue;}
   if(unresolved[k]){
    const known=await knownRecovery(k,u);
    if(!valid())return null;
    if(known){result[k]=known.text;unresolved[k]=false;caution=caution||known.caution;stage.push({u,text:known.text});continue;}
   }
   if(unresolved[k]){
    const fresh=await resolveRetainedMissingBodyDraft({job:j,doc,section:s,ordinal:k,unit:u,owner:missingOwners?.get(k),context:{...context,sourceOrdinal:k},revisionKey:missingRevision,unresolved:unresolved[k],excluded:missingExcluded.has(k)||grouped.has(k)||!!special||!!change||blocked(u.text)||specialPlan.has(s.p,k)||specialPlan.rotated(s.p,k)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,u.text),recorded,qualityRejected:true,installedSourceCurrent:()=>retainedInstalledBodySource(prior,doc.fileDigest,s.p,k,u.text),current:valid,resolve:()=>recoverThroughLocalPublicReference(k,u,missingOwners?.get(k))});
    if(!valid())return null;
    if(fresh){result[k]=fresh.text;unresolved[k]=false;caution=caution||fresh.caution;stage.push({u,text:fresh.text});continue;}
    kept++;continue;
   }
   if(currentFilenameFooter(j,u,context,k,termMap,correctionSet)||verifiedInstitutionHeaderLiteral(u.text,{...context,sourceOrdinal:k})||recorded===u.text)continue;
   const checked=guardDomainSenseDraft(u.text,{text:recorded});
   const procedureHeld=preserveInstruction(u.text)&&!special&&currentReviewed!==recorded&&!await verifySavedProcedure(u.text,recorded,termMap,context);
   if(checked.issue||checked.untranslated||procedureHeld){
    const known=await knownRecovery(k,u);
    if(!valid())return null;
    if(known){result[k]=known.text;unresolved[k]=false;caution=caution||known.caution;stage.push({u,text:known.text});continue;}
    // Only a concrete current quality failure can admit a previously Han
    // draft to the existing one-attempt provider; mere wording difference
    // alone is not a model reason. Source group exclusions remain intact.
    const fresh=await resolveRetainedMissingBodyDraft({job:j,doc,section:s,ordinal:k,unit:u,owner:getDeterministicOwner(k),context:{...context,sourceOrdinal:k},revisionKey:missingRevision,unresolved:true,excluded:missingExcluded.has(k)||recoveryExcluded(k,u),recorded,qualityRejected:true,installedSourceCurrent:()=>retainedInstalledBodySource(prior,doc.fileDigest,s.p,k,u.text),current:valid,resolve:()=>recoverThroughLocalPublicReference(k,u,getDeterministicOwner(k))});
    if(!valid())return null;
    if(fresh){result[k]=fresh.text;unresolved[k]=false;caution=caution||fresh.caution;stage.push({u,text:fresh.text});continue;}
    kept++;caution=caution||procedureHeld;unresolved[k]=true;continue;
   }
   stage.push({u,text:recorded});
  }
  const currentRow=carryCurrentRetainedDraftAlignmentPage({edition:doc.fileDigest,page:i+1,row:{...row,result,review:true,caution,unresolved},blocked:(_page,k)=>specialPlan.has(s.p,k)||grouped.has(k)});
  const inlineControls=!fullSopOffline&&!explicitNativeAll?readCurrentInlineControlBodyReadings({doc,section:s,body:currentRow,terms:termMap,bytes:j.file.size,current:valid,blocked:(source,u)=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)||!!u&&!!overrides.body[i][s.units.indexOf(u)]}):[];
  const inlinePrepared=[];
  for(const proof of inlineControls){if(!proof.current()||proof.changes.some(c=>stage.filter(q=>q.u===s.units[c.ordinal]).length!==1))continue;for(const c of proof.changes){result[c.ordinal]=c.target;stage.find(q=>q.u===s.units[c.ordinal]).text=c.target;}if(proof.current())inlinePrepared.push(proof);}
  return valid()?{row:currentRow,stage,primary,technical,kept,nativeGroups,inlineControls:inlinePrepared}:null;
 }));
 if(!valid())return held('source-revision-changed');if(!specialPlan.current()||plans.some(x=>!x))return held('plan-current');
 if(plans.some(x=>x.held))return held(plans.find(x=>x.held).held);
 // Saved graphic readings carry no placement token; keep existing exact
 // reviewed image checks and ordinary placement verification at preview.
 const images=await Promise.all(prior.images.map(async(x,i)=>{
  if(plans[i].already)return j.imageSections[i];
  const exactFigureNeedsWork=exactFigureReadiness?.needs(i+1)===true,exactFigureRetained=exactFigureReadiness?.retained(i+1,j.imageSections[i]);
  if(plans[i].archive)return plans[i].archive.current()?plans[i].archive.image:null;
  // Normal retained draft hydration does not pass through scanImageRange.
  // Its serialized UI reading has no original-owner WeakMap lease. Bind the
  // exact current original once here, before generic saved-image restoration,
  // without recognizing again or treating a source proof as physical paint.
  if(!plans[i].unhydrated&&!fullSopOffline&&!syntheticPublic&&!explicitNativeAll&&!workspace&&!exactPrivateSlotsFor(j)&&$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!overrides.images[i].some(Boolean)){
   const rebound=rebindRetainedReviewedUISource({doc,page:i+1,bytes:j.file.size,retained:x,revision,current:valid,overridden:source=>blocked(source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)});
   if(rebound&&valid()&&(!exactFigureNeedsWork||exactFigureReadiness.canRememberSourceReview(i+1,rebound,{doc,revision}))){
    if(exactFigureNeedsWork)exactFigureSourceBound.add(i+1);
    return rebound;
   }
  }
  if(exactFigureRetained&&!overrides.images[i].some(Boolean))return exactFigureRetained;
  if(plans[i].unhydrated&&!exactFigureNeedsWork)return {...x,review:true};
  // The exact original-image worker reads its own immutable upload bytes;
  // it does not need to hydrate this page's native body skeleton.
  if(exactFigureNeedsWork)exactFigureUpdated.add(i+1);
  const section=await revalidatePublicImageSaved(j,i+1,{...dedupeReviewedWordmarkPaint(x,j.reviewedWordmarks?.get(i+1),vendorWordmarkCaption),review:true},termMap,retainedInstalledImageReading(prior,doc.fileDigest,i+1));
  const result=[...section.result],unresolved=section.unresolved?[...section.unresolved]:section.lines.map(()=>false),changed=new Set();
  for(const [k,line] of section.lines.entries()){
   const change=overrides.images[i][k];
   if(!change&&sourceConflictFor(line,catalog,termMap)){
    const context=maintenanceRenderingContext(doc,i,chamberScopeFor(j),maint,j.cassetteFeedContext,j.automaticScope);
    const fresh=await readPrintedConflict(line,catalog,termMap,(text,reason)=>translateOnDemand(text,null,requestMeta('figure-conflict',context,null,reason)),context);
    if(!valid()||!fresh)return null;
    if(result[k]!==fresh.text||fresh.untranslated)changed.add(k);result[k]=fresh.text;unresolved[k]=Boolean(fresh.untranslated);continue;
   }
   if(!change)continue;
   // The exact archived image text already supplies the source. Only a
   // matching changed term or correction is retranslated; never rescan it.
   if(line!==prior.images[i].lines[k])return null;
   const context=maintenanceRenderingContext(doc,i,chamberScopeFor(j),maint,j.cassetteFeedContext,j.automaticScope);
   const fresh=await resolveChanged(line,change,{...context,sourceOrdinal:k},Object.freeze({text:line,orig:line}),'figure');if(!fresh)return null;
   if(result[k]!==fresh.text)changed.add(k);result[k]=fresh.text;unresolved[k]=Boolean(fresh.untranslated);
  }
  if(!valid())return null;
  const currentSection=changed.size?{...section,result,unresolved,review:true,labelBoxes:section.labelBoxes?.filter(q=>!changed.has(q.i)),imageReview:{...section.imageReview,unplaced:(section.imageReview?.unplaced??0)+changed.size,untranslated:unresolved.filter(Boolean).length}}:section;
  return projectCanonicalBundledImageSource({doc,page:i+1,bytes:j.file.size,section:currentSection,current:valid});
 }));
 if(!valid())return held('source-revision-changed');if(!specialPlan.current()||serializeAutomaticMemory(storedMemory)!==memoryBytes||images.length!==doc.sections.length||images.some(x=>!x))return held('image-current');
 for(const p of plans)if(p.primary.length&&!commitPublicPrimaryBodyReadings(p.technical,p.primary))return held('primary-source');
 for(const plan of plans){
  const nativeGroups=plan.nativeGroups;if(!nativeGroups?.readings.length)continue;
  const readings=nativeGroups.readings.map(q=>q.reading);
  if(!nativeGroups.readings.every(q=>q.current()&&q.group.members.every(m=>plan.row.lines[m.ordinal]===plan.row.result[m.ordinal]&&plan.row.unresolved[m.ordinal]===true)&&commitContinuedParagraphReading(q.reading,doc,q.current)))return held('reviewed-group-current');
  nativeParagraphReadings.set(plan.row,Object.freeze(readings));nativeParagraphAttempts.set(plan.row,Object.freeze(nativeGroups.readings.slice()));
  if(nativeGroups.associations)reviewedCompleteAssociationReadings.set(plan.row,nativeGroups.associations);
 }
 if(!valid())return held('source-revision-changed');if(!specialPlan.current()||plans.some(plan=>plan.archive&&!plan.archive.current()||plan.inlineControls?.some(p=>!p.current()))||workspace&&!archiveWorkspace.current()||sopArchiveReading&&!sopArchiveReading.current())return held('plan-current');
 for(const plan of plans)for(const {u,text} of plan.stage){
  if(proposeNativePaperSafetyLabel(u,text,{nativePdf:true}))j.paperSafetyProvisional=true;else u.put(text);
 }
 for(const plan of plans)if(plan.inlineControls?.length&&!bindCurrentInlineControlBodyReadings(plan.row,plan.inlineControls))return held('inline-control-current');
 publishLazyPreparedDraftRows(j,plans,images,priorPrepared);
 for(const page of exactFigureUpdated)exactFigureReadiness?.remember(page,j.imageSections[page-1]);
 for(const page of exactFigureSourceBound)exactFigureReadiness?.rememberSourceReview(page,j.imageSections[page-1],{doc,revision});
 // Only a genuinely prepared current group page may retire its deferred
 // marker. Unhydrated pages and exact visual archives carry no strict source
 // authority and are not rechecked merely because another page completed.
 for(const [i,plan] of plans.entries()){
  if(plan.nativeGroups?.deferredWholeSource)deferred.pages.add(i+1);
  else if(plan.nativeGroups&&reviewedGroupPlan.canPrepareNativeGroup(i+1))deferred.pages.delete(i+1);
 }
 for(const plan of plans)if(plan.nativeGroups?.readings.length)registerNativeParagraphPhysicalReadings(j,plan.row);
 j.keptOriginalByPage=plans.map(p=>p.kept);j.incomplete=j.sections.reduce((n,r)=>n+(r.unresolved?.filter(Boolean).length??0),0);j.protected=plans.reduce((n,p)=>n+p.kept,0);
 j.glossary=j.imageGlossary=stamp;j.bundledDraftRevision=prior.revision;j.bundledDraftPrior=prior;j.reviewedPackCheck='draft';
 for(const [i,plan] of plans.entries())if(!plan.unhydrated&&!plan.already&&!plan.archive){const section=images[i];bindBundledEmbeddedImagePreview({doc,page:i+1,bytes:j.file.size,section,maintenance:maintenanceRenderingContext(doc,i,chamberScopeFor(j),maint,j.cassetteFeedContext,j.automaticScope),current:()=>valid()&&j.imageSections[i]===section});}
 if(priorPrepared){j.lazyDraftPrior=prior;j.lazyPreparedPages=priorPrepared;plans.forEach((p,i)=>{if(!p.unhydrated)priorPrepared.add(i+1);});}
 if(archiveWorkspace)retireCurrentWorkspaceArchiveImagePending({job:j,prior,workspace:archiveWorkspace,current:valid});
 if(sopArchiveReading)retireCurrentWorkspaceArchiveImagePending({job:j,prior,workspace:sopArchiveReading,current:valid});
 if(exactFigureWasPending&&!exactFigureReadiness.blocked(j.imageSections)&&current===j&&!j.opening){showCurrent();setButtons();}
 return true;
}
async function prepareLazyDraftPage(j,page,{all=false,maxWidth,ordinaryGroupRefresh=false}={}){
 const doc=j.doc,prior=j.lazyDraftPrior;if(!prior||!doc?.lazyNativeGeometry)return true;
 const current=()=>j.doc===doc&&j.lazyDraftPrior===prior&&j.glossary===activeGlossary(j);
 if(!current())return false;
 if(all?!await doc.hydrateAllNativePages({maxWidth}):!await doc.hydrateNativePage(page))return false;
 if(!current())return false;
 const source=doc.publicManual,origin=readOrdinaryPublicLayoutOrigin(doc,j.file),proof=exactReviewedRawPhotoProof({source,origin});
 const reviewed=await reviewedFigurePlan({source,prove:()=>proof,rasterAt:doc.rasterAt});
 if(!current())return false;j.reviewedPhotoOnly=reviewed.photos;j.reviewedWordmarks=reviewed.wordmarks;
 j.verifiedFigurePreview=new Map([...reviewed.wordmarks].filter(([p,m])=>reviewedWordmarkPageMaySkipScan(m,doc.graphicInventoryAt?.(p))).map(([p,m])=>[p,{imageAnchor:m.anchor,verifiedWordmark:true}]));
 return await restoreBundledDraftReading(j,prior,{explicitNativeAll:all&&!ordinaryGroupRefresh,ordinaryGroupRefresh})&&current();
}
let earlyDraftPreviewJob=null;
const earlyMountedArchivePresentations=new WeakMap();
// Only transfer the actual already-painted pair, from the same selected
// ticket and immutable PNG receipts, once the current private reader has
// independently admitted the exact live source/target page. No repaint,
// source hydration, or native/complete Save authority is supplied here.
function transferCurrentEarlyArchivePresentation(j,q){
 try{
  const held=earlyMountedArchivePresentations.get(j),stage=$('pdf-compare-stage'),p=held?.page,f=q?.frames.get(p);
  if(!held||!f||current!==j||compareJob!==j||j.earlyDraft||compareTicket!==held.ticket||j.file!==held.file||!sameCurrentInstalledArchivePageOrigin(held.prior,j.bundledDraftPrior,j.doc?.fileDigest,j.file?.size,p)||stage!==held.stage||stage.dataset.page!==String(p)||Number($('pdf-compare-page').value)!==p||stage.dataset.ready!=='true'||stage.dataset.imagesReady!=='true'||stage.dataset.updating==='true'||stage.dataset.nativeProofDeferred!=='true'||stage.dataset.visualDraftSnapshot==='true'||stage.dataset.region==='true'||stage.dataset.renderPath||held.before!==$('pdf-compare-before')||held.after!==$('pdf-compare-after')||held.before.width!==f.canvasWidth||held.before.height!==f.canvasHeight||held.after.width!==f.canvasWidth||held.after.height!==f.canvasHeight||f.originalPNGSHA!==held.beforeSHA||f.pngSHA!==held.afterSHA||f.sourceSHA!==held.edition||f.archiveReceipt?.recipe!==held.prior.revision||q.doc!==j.doc||q.generation?.current()!==true||q.strictPreviewPages?.get(p)===true||!q.complete.has(p)||!eligibleCurrentInstalledVisualArchive({job:j,prior:j.bundledDraftPrior,page:p,ordinaryVerifiedAdjacent:true})||!currentOrdinaryArchiveReader.proof(f,{page:p,body:j.sections[p-1],image:j.imageSections[p-1]})?.current()||!f.current())return false;
  const pageGeneration=capturePdfPageRenderGeneration(j,p,undefined,{figureRevision:()=>coverageRevision(j)});
  const generation=combineMountedPageRenderGenerations(pageGeneration,Object.freeze({current:()=>current===j&&compareJob===j&&compareTicket===held.ticket&&ordinaryVisualCompletionStates.get(j)===q&&q.generation?.current()===true&&q.frames.get(p)===f&&f.current()}));
  if(!generation?.current())return false;
  bindCommittedRenderFramePair(held.before,held.after,generation);
  q.mountedVisualDraftFrames.set(p,f);stage.dataset.visualDraftSnapshot='true';stage.dataset.renderPath='visual-draft-snapshot';
  earlyMountedArchivePresentations.delete(j);return true;
 }catch{return false;}
}
async function openEarlyDraftPreview(j,page=1,{automatic=false}={}){
 const entry=j?.earlyDraft;if(!entry||!entry.current()||j.doc||current!==j||!jobs.includes(j))return false;
 if(!Number.isSafeInteger(page)||page<1||page>entry.prior.body.length)return false;
 const initial=page===retainedPreviewFirst(j)&&entry.initialPresentationCommitted!==true;
 if(initial&&entry.initialPresentationPending?.ticket===compareTicket)return entry.initialPresentationPending.promise;
 const ticket=++compareTicket;earlyDraftPreviewJob=j;const active=()=>ticket===compareTicket&&current===j&&j.earlyDraft===entry&&entry.current()&&!j.doc&&jobs.includes(j);
 const work=(async()=>{
 const completed=entry.prior.completedFramePages?.includes(page)?await (await import('./reviewed-results-pack.mjs')).readBundledCompletedVisualFrame(entry.prior,page,{current:active,body:j.sections[page-1],image:j.imageSections[page-1]}):null;
 if(!active())return false;
 const f=completed??(page===1?entry.prior.frame:null);if(!f){if(automatic){entry.initialArchiveUnavailable=true;scheduleUnselectedPartialArchives();return false;}return materializeEarlyDraft(j,page);}
 const decode=async(name)=>{
  const bytes=f[name] instanceof Uint8Array?f[name]:Uint8Array.from(atob(f[name]),c=>c.charCodeAt(0)),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
  if(hash!==f[name+'SHA'])throw Error('草稿預覽指紋不符');const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}));if(image.width!==f.width||image.height!==f.height){image.close();throw Error('草稿預覽尺寸不符');}return image;
 };
 let a,b;
 try{[a,b]=await Promise.all([decode('before'),decode('after')]);if(!active())return false;
  for(const [id,img] of [['pdf-compare-before',a],['pdf-compare-after',b]]){const c=document.createElement('canvas');c.id=id;c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(img,0,0);$(id).replaceWith(c);}
  const stage=$('pdf-compare-stage');for(const key of Object.keys(stage.dataset))delete stage.dataset[key];
  earlyMountedArchivePresentations.delete(j);
  if(completed?.current()&&readVerifiedInstalledVisualArchive(completed,{page,body:j.sections[page-1],image:j.imageSections[page-1]})?.current())earlyMountedArchivePresentations.set(j,Object.freeze({page,ticket,file:j.file,prior:entry.prior,stage,before:$('pdf-compare-before'),after:$('pdf-compare-after'),beforeSHA:completed.beforeSHA,afterSHA:completed.afterSHA,edition:completed.edition}));
  stage.dataset.region='false';stage.dataset.ready='true';stage.dataset.page=String(page);stage.dataset.imagesReady='true';stage.dataset.updating='false';stage.dataset.nativeProofDeferred='true';stage.dataset.earlyDraft='true';
  $('pdf-compare').hidden=false;$('pdf-compare-page').replaceChildren(...entry.prior.body.map((_,i)=>new Option('第 '+(i+1)+' 頁',String(i+1))));$('pdf-compare-page').value=String(page);$('pdf-compare-range').value='0';applySplit();
  $('pdf-compare-note').textContent='同一原檔的既有繁中草稿預覽；'+(f.placementIncomplete===true?'部分文字尚未原位，完整譯文已可閱讀。':'圖字未確認處保留原圖。')+(completed?'已完成的同版頁可直接讀取；框選時讀取原稿位置。':'切頁或匯出時讀取原稿位置。');
  if(initial&&active())entry.initialPresentationCommitted=true;
  if(active()&&completed){let node=$('ordinary-visual-progress');if(node){const total=entry.prior.body.length,ready=entry.prior.completedFramePages.length;node.hidden=false;node.textContent='既有原位完成頁 '+ready+' / '+total+' 頁。';}}
  if(active()&&initial)setTimeout(()=>{schedulePartialEarlyDraft(j);scheduleUnselectedPartialArchives();},0);
  return true;
 }catch{if(active()){if(automatic){entry.initialArchiveUnavailable=true;scheduleUnselectedPartialArchives();}else void materializeEarlyDraft(j,page);}return false;}finally{a?.close();b?.close();}
 })();
 if(!initial)return work;
 const pending={ticket,promise:work};entry.initialPresentationPending=pending;
 try{return await work;}finally{if(entry.initialPresentationPending===pending)delete entry.initialPresentationPending;}
}
// An exact public completed archive is already the original-position page
// image, not a new native Save receipt. Only an explicit ordinary download
// may compose all its current pages; strict-source/protected pages keep the
// existing live source route. Any held page falls back to ordinary handling.
async function downloadEarlyCompletedVisualDraft(j){
 const entry=j?.earlyDraft,prior=entry?.prior,count=prior?.body.length;
 const independent=Boolean(activeBatch?.multiDocument&&!documentWorkActive(j));
 if(fullSopOffline||syntheticPublic||__LITE__||loading||earlyVisualExportBusy||(!independent&&(running||activeBatch))||j!==current||j.doc||!entry?.current()||!Number.isSafeInteger(count)||count<1||count>24||prior.completedFramePages?.length!==count||prior.images.some((r,i)=>r.publicImageSourceReadings?.length&&!hasCurrentVerifiedAdjacentArchiveImageReadings(prior,i+1,j.imageSections[i]))||prior.body.some(r=>r.nativeLabelReadings?.length||r.nativeStepReadings?.length))return false;
 const epoch=nativeSelectionEpoch,live=()=>j===current&&j.earlyDraft===entry&&!j.doc&&entry.current()&&jobs.includes(j)&&nativeSelectionEpoch===epoch&&(independent?!documentWorkActive(j):!running&&!activeBatch)&&!cancelled;
 earlyVisualExportBusy=true;if(!independent)loading=true;setButtons();
 try{
  if(!live())return false;const {readBundledCompletedVisualFrame}=await import('./reviewed-results-pack.mjs'),frames=[];let sourceSHA;
  for(let page=1;page<=count;page++){
   const f=await readBundledCompletedVisualFrame(prior,page,{current:live,body:j.sections[page-1],image:j.imageSections[page-1]});
   const v=f?.geometry?.viewBox;
   if(!f?.current()||!Array.isArray(f.rows)||!Array.isArray(v)||v[0]!==0||v[1]!==0||f.geometry.userUnit!==1||prior.images[page-1].publicImageSourceReadings?.length&&(!hasCurrentVerifiedAdjacentArchiveImageReadings(prior,page,j.imageSections[page-1])||!readVerifiedInstalledVisualArchive(f,{page,body:j.sections[page-1],image:j.imageSections[page-1]})?.current()))return false;
   sourceSHA??=f.edition;if(f.edition!==sourceSHA)return false;
   frames.push({page,width:v[2]-v[0],height:v[3]-v[1],rotation:f.geometry.rotation,canvasWidth:f.width,canvasHeight:f.height,png:f.after,pngSHA:f.afterSHA,originalPNG:f.before,originalPNGSHA:f.beforeSHA,sourceSHA:f.edition,rows:f.rows,layout:f.layout,current:f.current});
  }
  const {composeCurrentVisualDraftPdf}=await import('./visual-draft-pdf.mjs'),file=j.file,originalSource={bytes:new Uint8Array(await file.arrayBuffer()),sha:sourceSHA,current:()=>live()&&j.file===file},draft=await composeCurrentVisualDraftPdf({frames,sourceSHA,current:live,originalSource,allowOriginalLinkFallback:true});
  if(draft?.visualDraft!==true||draft.saveVerified!==false||!live())return false;
  const held=draft.heldOriginalPages??[];save(new Blob([draft.bytes],{type:'application/pdf'}),translatedName(j.file,held.length?'_繁中_原頁待核對草稿.pdf':'_繁中_原位視覺草稿.pdf'));
  status(held.length?'已匯出部分原位草稿；第 '+held.join('、')+' 頁因原始連結位置未核對，保留原始 PDF 與全部原始連結，這些頁面尚未翻譯完成。':'已匯出同一原稿已完成的原位視覺草稿；有位置證據的文字可搜尋，頁面為影像、非原生可編輯 PDF。維修仍須核對核准原文。');return true;
 }catch{return false;}finally{earlyVisualExportBusy=false;if(!independent)loading=false;setButtons();}
}
// Only an incomplete archive needs live source hydration. The already
// displayed bitmap remains a draft (not a native Save proof) while remaining
// pages are prepared by the same ordinary completion scheduler.
function schedulePartialEarlyDraft(j){
 if(j?.earlyDraft)scheduleUnselectedPartialArchives();
}
const ordinaryArchivePreparationJobs=new Set();
let ordinaryArchivePreparationScheduled=false;
function ordinaryInitialAdmissionResources(){
 const count=ordinaryArchivePreparationJobs.size+ordinaryVisualActiveResources.count+ordinaryVisualPreparationActive.size+bodyWorkOwners.size+earlyImageWorkResources.count;
 return {count,bytes:ordinaryVisualActiveResources.bytes+earlyImageWorkResources.bytes+(count-ordinaryVisualActiveResources.count-earlyImageWorkResources.count)*64*1024*1024};
}
function scheduleUnselectedPartialArchives(){
 if(typeof ordinarySaveHandoffPending!=='undefined'&&ordinarySaveHandoffPending||ordinaryArchivePreparationScheduled||loading&&!ordinaryMultiFileAdmission||cancelled)return;
 const eligible=j=>!j.doc&&!j.opening&&!j.error&&j.earlyDraft?.current()&&!j.earlyDraft.pending&&!j.earlyDraft.backgroundHeld&&!ordinaryArchivePreparationJobs.has(j)&&(j!==current||j.earlyDraft.initialPresentationCommitted||j.earlyDraft.initialArchiveUnavailable)&& (j.retainedPreviewPlan||j.earlyDraft.readingBody&&j.earlyDraft.readingBody!==j.earlyDraft.prior.body||j.ordinaryExactFigureReadiness?.blocked(j.imageSections)||j.earlyDraft.prior.completedFramePages?.length!==j.earlyDraft.prior.body.length||j.earlyDraft.initialArchiveUnavailable);
 const slots=()=>{
  const ceiling=Math.min(documentWorkWidth(documentResourceOptions(jobs)),ordinarySharedVisualCeiling??Infinity);
  return ordinaryArchivePreparationSlots({ceiling,archiveActive:ordinaryArchivePreparationJobs.size,admissionActive:ordinaryInitialReadOwners.size,bodyActive:bodyWorkOwners.size+earlyImageWorkResources.count,visualActive:ordinaryVisualActiveResources.count,sourceActive:ordinaryVisualPreparationActive.size,readyVisual:jobs.some(j=>ordinaryVisualCompletionEligible(j)&&(ordinaryVisualCompletionStates.get(j)?.attempted.size??0)<retainedPreviewCount(j,j.doc))});
 };
 if(!jobs.some(eligible)||!slots())return;
 ordinaryArchivePreparationScheduled=true;setTimeout(()=>{
  ordinaryArchivePreparationScheduled=false;
  if(loading&&!ordinaryMultiFileAdmission||cancelled)return;
  for(const next of jobs.filter(eligible).sort((a,b)=>Number(b===current)-Number(a===current))){
   if(!slots()||!eligible(next))break;
   ordinaryArchivePreparationJobs.add(next);
   void materializeEarlyDraft(next,retainedPreviewFirst(next),{openPreview:false,preserveCurrentPreview:true,background:true}).catch(()=>false).finally(()=>{ordinaryArchivePreparationJobs.delete(next);scheduleOrdinaryVisualCompletion();scheduleUnselectedPartialArchives();});
  }
 },0);
}
async function materializeEarlyDraft(j,page=1,{openPreview=true,preserveCurrentPreview=false,background=false}={}){
 const entry=j?.earlyDraft;if(!entry||j.doc||!jobs.includes(j))return Boolean(j?.doc);
 if(entry.pending)return entry.pending;
 entry.materializing=true;
 entry.pending=(async()=>{if(!background){loading=true;setButtons();status('正在讀取原稿位置…');}try{
  await addOne(j.file,[],'',[],'',[],true,page,null,{job:j,rawUpload:entry.rawUpload,lazySource:entry.current()?entry.prior.lazySource:null,quiet:background,exactArchive:background?entry:null});
  if(!j.doc||j.error){if(background&&j.earlyDraft===entry){entry.backgroundHeld=true;entry.materializationHold=earlyArchiveSourceHoldReason(j.bundledDraftCheck);j.bundledDraftCheck=entry.materializationHold;entry.materializing=false;delete entry.pending;j.error=null;j.doc=null;j.sections=entry.readingBody??entry.prior.body;j.imageSections=entry.prior.images;}else status(j.error??'原稿位置無法讀取。',true);return false;}
  if(background&&entry.current())j.ordinaryAutomaticArchivePrior=j.bundledDraftPrior??j.lazyDraftPrior;
  const keep=preserveCurrentPreview&&current===j&&earlyDraftPreviewJob===j&&$('pdf-compare-stage').dataset.ready==='true'&&$('pdf-compare-stage').dataset.page===String(page);
  delete j.earlyDraft;if(earlyDraftPreviewJob===j){earlyDraftPreviewJob=null;delete $('pdf-compare-stage').dataset.earlyDraft;}
  if(keep){compareJob=j;j.previewWasOpened=true;$('pdf-compare-stage').dataset.nativeProofDeferred='true';if(earlyMountedArchivePresentations.has(j))transferCurrentEarlyArchivePresentation(j,ordinaryVisualCompletionStates.get(j));}else{earlyMountedArchivePresentations.delete(j);j.previewWasOpened=false;}j.fullSopPage=page;return true;
 }finally{if(!background)loading=false;if(!openPreview&&!preserveCurrentPreview&&j.doc&&current===j)closeComparison();redraw();if(openPreview&&j.doc&&current===j&&!j.error)await openPdfPreview(j,{automatic:false,background:false});else if(preserveCurrentPreview&&j.doc&&!j.error&&jobs.includes(j))scheduleOrdinaryVisualCompletion(j);}})();
 return entry.pending;
}
async function addOne(file,receipt=[],glossary='',imageSections=[],imageGlossary='',repairs=[],automatic=false,fullSopPage=0,nativeHostPreview=null,resume=null,workOptions={}){
  if(!fullSopOffline)await historyBootstrap;
  const j=resume?.job??{id:String(++seq),file,sections:[],glossary,fullSopPage:fullSopPage||null};j.ordinaryVisualStartedAt??=performance.now();j.opening=true;j.storedRecoveryTrace={route:automatic?'automatic-enter':'manual-enter',receiptPages:0,owners:[]};if(!resume){jobs.push(j);if(workOptions.previewPlan)j.retainedPreviewPlan=workOptions.previewPlan;}
  let rawUpload=resume?.rawUpload??null;
  let provePublicResult;
  if(!current){current=j;syncNativeSelection(current);}
  const report=(message,bad=false)=>{if(!resume?.quiet||current===j)status(message,bad);};
  report('讀取 '+file.name+'…');if(!resume&&loading&&!fullSopOffline)showQueue();
  try{
    const workspaceRestore=workOptions.workspaceRestore===true&&!automatic&&receipt.length>0&&imageSections.length>0&&!repairs.length;
    if(!resume&&!__LITE__&&!fullSopOffline&&!syntheticPublic&&(automatic||workspaceRestore)&&!nativeHostPreview&&file.name.toLowerCase().endsWith('.pdf')&&$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!corrections.length&&(!memoryOption.checkbox.checked||hasOnlyBundledVerifiedContextualMemory(automaticMemory))){
     const raw=await prepareDeferredPdfUpload(file);rawUpload=raw?.token??null;
     if(j.retainedPreviewPlan&&(raw?.sha!==j.retainedPreviewPlan.sha||raw.bytes!==j.retainedPreviewPlan.bytes))throw Error('原稿與指定續做頁的來源不符。');
     const recipe=document.querySelector('meta[name="paperflow-build"]')?.content;if(raw)await preloadCanonicalInstalledDraftFrames({sha:raw.sha,bytes:raw.bytes,recipe});const prior=raw&&readEarlyBundledDraft({sha:raw.sha,bytes:raw.bytes,recipe});
     if(prior){if(j.retainedPreviewPlan&&prior.body.length!==j.retainedPreviewPlan.documentPages)throw Error('原稿頁數不符。');const sourceFile=file,revision=prior.revision;const current=()=>j.file===sourceFile&&$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!corrections.length&&(!memoryOption.checkbox.checked||hasOnlyBundledVerifiedContextualMemory(automaticMemory))&&document.querySelector('meta[name="paperflow-build"]')?.content===revision;const readingBody=projectEarlyTrailingUrlBody(raw.sha,prior.body);
      // The exact SHA-bound source skeleton already provides the same
      // classification input as the later native parser. Preserve its
      // actual glossary stamp in a portable snapshot even when no native
      // hydration was needed to preview or save the installed archive.
      const profile=detectDocumentProfile(prior.body.map(row=>({units:row.lines.map(text=>({text}))})));
      const workspaceArchive=workspaceRestore&&readingBody===prior.body?await readCompleteCurrentArchiveWorkspaceEarly({prior,sha:raw.sha,bytes:raw.bytes,recipe,storedBody:receipt,storedImages:imageSections,current,prepareScope:sections=>{
       if(detectDocumentProfile(sections)!==profile)return null;
       const stamp=automaticGlossaryForProfile(profile,$('terms').value);
       if(glossary!==stamp||imageGlossary!==stamp)return null;
       const sourceConsumables=deriveConsumableTerms(sections),catalog=publicCatalog.apply(sourceConsumables,sections,raw.sha),reviewed=reviewedCorpusTerms(sections,raw.sha);
       const resolution=resolveScopedLexicalTerms({defaults:parseGlossary(defaultTerms(profile)),current:parseGlossary(stamp),catalogue:catalog,reviewed,reviewedAuthoritative:!!verifiedPublicSource(raw.sha)});
       const termMap=resolution.terms,scoped=detectCorrectionScope(sections,profile),exactScope=fileCorrectionScope(profile,raw.sha),scope=profile==='fab'&&scoped?.includes(':')?scoped:exactScope;
       const overrides=retainedDraftOverridePlan({edition:raw.sha,body:prior.body,images:prior.images,terms:termMap,corrections,scope,exactScope,memory:memoryOption.checkbox.checked?automaticMemory:[]});
       const blocked=source=>Boolean(catalogConflict(source,catalog)||scopedLexicalConflict(source,resolution));
       const catalogRevision=catalogStamp(catalog);
       return {overrides,blocked,current:()=>current()&&catalogStamp(publicCatalog.apply(sourceConsumables,sections,raw.sha))===catalogRevision};
      }}):null;
      if(automatic||workspaceArchive?.current()){
       const earlyCurrent=automatic?current:()=>current()&&workspaceArchive.current();
       const figureReadiness=createOrdinaryExactPublicFigureReadiness({edition:raw.sha,prior,current:earlyCurrent});
       if(automatic||!figureReadiness?.blocked(prior.images)){
        j.profile=profile;
        j.glossary=j.imageGlossary=activeGlossary(j);
        j.storedRecoveryTrace.route='early-installed';j.earlyDraft={prior,rawUpload,current:earlyCurrent,readingBody,workspaceCurrent:workspaceArchive?.current};j.ordinaryExactFigureReadiness=figureReadiness;j.sections=readingBody;j.imageSections=prior.images;j.repairs=[];j.reviewedPackCheck='draft-early';return j;
       }
      }
     }
    }
    if(!resume&&j.retainedPreviewPlan)throw Error('指定續做頁需有同版既有草稿；請使用一般翻譯流程。');
    if(historyStore)try{const h=await historyStore.snapshot();j.historyLegacyBlocked=h.legacyBlocked;j.historyGeneration=h.generation;}catch{}
    j.doc=await openLayout(file,(p,n)=>report(file.name+'：正在本機檢查 PDF '+p+'/'+n+' 頁'),{
      allowOcr:!__LITE__,identify:true,
      nativeReplacementProducer:nativePdfWorker?bindNativeWorkerPreparation(nativePdfWorkerReplacement,()=>current===j&&!cancelled):null,
      nativeHostPreview,rawUpload,lazyDraftToken:resume?.lazySource??null,initialPage:fullSopPage||1,maxPagePreparationWidth:workOptions.maxPagePreparationWidth,
    });
    if(!fullSopOffline&&!syntheticPublic&&j.doc.publicManual)await preloadCanonicalInstalledDraftFrames({sha:j.doc.fileDigest,bytes:file.size,recipe:document.querySelector('meta[name="paperflow-build"]')?.content});
    liveReader(j,{sync:true,force:true});
    for(const s of j.doc.sections)if(isPublicTechnicalImagePage(j,s.p)||reviewedNativeOcrPage(j,s.p)){j.publicTechnicalImagePending??=new Set();j.publicTechnicalImagePending.add(s.p);}
    // Starting manually changes only when whole translation begins, not
    // whether graphic text belongs to the requested translation.
    j.autoOcr=automaticImageReview(j);
    if(fullSopDocumentImageReview(j,fullSopPage))j.autoOcr=true;
    j.profile=detectDocumentProfile(j.doc.sections);
    j.reviewedTerms=reviewedCorpusTerms(j.doc.sections,j.doc.fileDigest);
    j.sourceConsumables=deriveConsumableTerms(j.doc.sections);
    j.docConsumables=publicCatalog.apply(j.sourceConsumables,j.doc.sections,j.doc.fileDigest);
    j.correctionScope=detectCorrectionScope(j.doc.sections,j.profile);
    j.automaticScope=detectAutomaticMemoryScopeForDocument(j.doc,j.profile);
    j.contextChamber=detectDocumentChamber(j.doc.sections,j.profile);
    j.cassetteFeedContext=cassetteFeedProcedureContext(j.doc.sections,j.doc.publicManual);
    await reactivateImportedNativeOwners(j);
    const originalReading=!receipt.length&&!imageSections.length&&!repairs.length&&originalNativeReading(j.doc);
    if(originalReading){j.storedRecoveryTrace.route='original-only';j.sections=originalReading;j.imageSections=[];j.repairs=[];j.glossary=j.imageGlossary=activeGlossary(j);j.originalOnlySource=j.doc;return j;}
    if(syntheticPublicParent){
     if(jobs.length!==1){j.error='Synthetic fixture only';return j;}
     j.syntheticBinding=await publicFixtureBinding(j);
     if(!j.syntheticBinding||!window.confirm('Invented public reviewer fixture: '+j.doc.fileDigest+' 2 rows; no owner approval or storage')){retirePublicSynthetic(j.syntheticBinding);j.syntheticBinding=null;j.error='Synthetic fixture held';return j;}
    }
    // Graphical source coverage is independent of the auto-start switch.
    // A current exact raw edition already proved equal to the full reviewed
    // drawing/resource graph can reuse that proof across devices.
    const standardDefaults=$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!hasScopedCorrections(corrections,memoryScopeFor(j))&&!exactPrivateSlotsFor(j);
    let visualProof;const prove=()=>visualProof??=exactReviewedRawPhotoProof({source:j.doc.publicManual,origin:readOrdinaryPublicLayoutOrigin(j.doc,file)})??reviewedPdfPageProof(file);
    const installReviewedFigures=async()=>{
     const reviewed=await reviewedFigurePlan({source:j.doc.publicManual,prove,rasterAt:j.doc.rasterAt});
     j.reviewedPhotoOnly=reviewed.photos;j.reviewedWordmarks=reviewed.wordmarks;
     // A wordmark on a page with additional unknown images cannot assert
     // that all the page's image text is ready. Keep the rest discoverable.
     j.verifiedFigurePreview=new Map([...reviewed.wordmarks].filter(([p,m])=>reviewedWordmarkPageMaySkipScan(m,j.doc.graphicInventoryAt?.(p))).map(([p,m])=>[p,{imageAnchor:m.anchor,verifiedWordmark:true}]));
    };
    if(standardDefaults&&j.autoOcr&&!j.doc.scannedPages?.length)await installReviewedFigures();
    // A portable workspace can independently identify the exact already
    // source-reviewed completed reading. Do not retranslate its genuine
    // current grouped target in the generic per-row restore route.
    let partialWorkspaceArchive=null,partialWorkspacePrior=null;const restoredWorkspaceArchivePages=new Map();
    if(!automatic&&!resume&&!fullSopOffline&&!syntheticPublic&&standardDefaults&&!j.doc.scannedPages?.length&&receipt.length&&imageSections.length&&!repairs.length&&glossary===activeGlossary(j)&&imageGlossary===activeGlossary(j)){
     const prior=readBundledDraftResult({source:j.doc.publicManual,origin:readOrdinaryPublicLayoutOrigin(j.doc,file),sections:j.doc.sections,recipe:document.querySelector('meta[name="paperflow-build"]')?.content});
     if(prior&&await restoreBundledDraftReading(j,prior,{workspace:{storedBody:receipt,storedImages:imageSections}}))return j;
     if(prior?.completedFramePages?.length){
      const doc=j.doc,stamp=activeGlossary(j),catalog=j.docConsumables,correctionSet=corrections,termMap=termsFor(j,stamp),scope=memoryScopeFor(j),exactScope=fileCorrectionScope(scopeFor(j),doc.fileDigest),memory=automaticMemory;
      const revision=JSON.stringify(coverageRevision(j)),current=()=>j.doc===doc&&corrections===correctionSet&&activeGlossary(j)===stamp&&j.docConsumables===catalog&&scope===memoryScopeFor(j)&&automaticMemory===memory&&JSON.stringify(coverageRevision(j))===revision;
      const overrides=retainedDraftOverridePlan({edition:doc.fileDigest,body:prior.body,images:prior.images,terms:termMap,corrections:correctionSet,scope,exactScope,memory:memoryOption.checkbox.checked?memory:[]});
      const blocked=source=>Boolean(sourceConflictFor(source,catalog,termMap))||findScopedCorrection(correctionSet,scope,source)!==null||findScopedCorrection(correctionSet,exactScope,source)!==null||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source);
      partialWorkspaceArchive=readCurrentPartialSourceDerivedArchiveWorkspace({prior,documentSHA:doc.fileDigest,sections:doc.sections,storedBody:receipt,storedImages:imageSections,overrides,blocked,current});
      if(partialWorkspaceArchive){partialWorkspacePrior=prior;receipt=receipt.slice();}
     }
    }
    if(automatic){
     // A saved correction for a different tool/file cannot affect this preview.
     // Relevant scopes still take the normal route: an exact text match can
     // occur in an embedded illustration that we have not yet recognized.
     const catalogConflictFor=u=>catalogConflict(u.text,j.docConsumables);
     const graphicScope=reviewedGraphicScope(j.doc,!__LITE__&&!!j.doc.scanIllustrations);
     const approved=standardDefaults&&!j.doc.scannedPages?.length?
       await applyReviewedResult({source:j.doc.publicManual,sections:j.doc.sections,...graphicScope,prove,catalogConflictFor}):null;
     if(!approved&&$('profile').value==='auto'&&!exactPrivateSlotsFor(j)&&!receipt.length&&!imageSections.length&&!j.doc.scannedPages?.length&&!syntheticPublic){
      if(j.autoOcr&&!j.reviewedPhotoOnly)await installReviewedFigures();
      const prior=readBundledDraftResult({source:j.doc.publicManual,origin:readOrdinaryPublicLayoutOrigin(j.doc,file),
       sections:j.doc.sections,recipe:document.querySelector('meta[name="paperflow-build"]')?.content});
      if(prior&&j.earlyDraft?.current())j.ordinaryExactFigureReadiness=createOrdinaryExactPublicFigureReadiness({edition:j.doc.fileDigest,prior,current:j.earlyDraft.current});
      if(prior&&await restoreEarlyArchiveOnCurrentParser({job:j,prior,entry:resume?.exactArchive,restore:restoreBundledDraftReading})){
       j.storedRecoveryTrace.route='installed-current-parser';
       const pending=j.ordinaryReconstructedReadingPending,selectedPending=selectedOrdinaryReconstructedPending(j);
       if(selectedPending.size){
        // Scope a targeted visual resume to its real requested pages. Keep
        // all unselected reconstructed pages pending for whole-document Save.
        // If a selected page actually requires the genuine native graph,
        // use the existing single parser hydration and exact target check.
        const ownedDoc=j.doc,prepared=await prepareLazyDraftPage(j,[...selectedPending][0],{all:true,ordinaryGroupRefresh:true,maxWidth:workOptions.maxPagePreparationWidth});
        if(j.doc!==ownedDoc||j.lazyDraftPrior!==prior||j.ordinaryReconstructedReadingPending!==pending){j.bundledDraftCheck='source-revision-changed';throw Error('原稿關聯閱讀來源已變更。');}
        const ready=prepared&&ordinaryReconstructedPrimaryPagesCurrent({doc:j.doc,prior,body:j.sections,pages:selectedPending,ordinaryTerms:termsFor(j)});
        if(!ready){
          j.bundledDraftCheck='primary-source';
          // The pending page is expressly held; keep other independently
          // source-current pages available in this genuine targeted job.
          if(!j.retainedPreviewPlan||j.bundledDraftPrior!==prior||j.glossary!==activeGlossary(j))throw Error('原稿關聯閱讀尚未核對。');
        }else{
          const stillPending=new Set([...pending].filter(p=>!selectedPending.has(p)));
          j.ordinaryReconstructedReadingPending=stillPending.size?stillPending:null;
        }
       }
       return j;
      }
      if(!prior)j.bundledDraftCheck='edition-or-recipe';
      if(resume?.exactArchive)throw Error('現役同版閱讀來源需重新核對。');
      j.ordinaryExactFigureReadiness=null;
     }
     if(resume?.exactArchive)throw Error('現役同版閱讀來源需重新核對。');
     if(approved){
      receipt=approved.body;
      repairs=approved.repairs;
      j.autoOcr=false;
      glossary=j.glossary=activeGlossary(j);
      j.publicResultRevision=approved.revision;
      provePublicResult=prove;
     }
     if(standardDefaults&&(j.autoOcr||approved)&&!j.doc.scannedPages?.length&&!j.reviewedPhotoOnly)await installReviewedFigures();
     const partial=!approved&&standardDefaults&&j.doc.renderComparison&&!j.doc.scannedPages?.length?
       await applyPartialReviewedResult({sections:j.doc.sections,...graphicScope,prove,catalogConflictFor,
        isIndependent:s=>s.units.length>0&&s.units.every(u=>!preserveInstruction(u.text))}):null;
     if(partial){
      j.pageReuse={body:partial.body,images:partial.body.map((entry,i)=>entry?{
       label:'PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（0 段）',lines:[noConfirmedImageText],
       result:['本頁圖文已核對，請看原位預覽。'],review:false,caution:false,
      }:null),repairs:partial.repairs,count:partial.reused.length,stamp:activeGlossary(j),catalog:catalogStamp(j.docConsumables)};
      j.verifiedFigurePreview??=new Map();
      for(const p of partial.reused)if(!j.verifiedFigurePreview.has(p))j.verifiedFigurePreview.set(p,j.pageReuse.images[p-1]);
     }
     j.reviewedPackCheck=approved?'text':partial?'partial':'miss';
     if(!approved&&!partial&&!exactPrivateSlotsFor(j)&&Number.isSafeInteger(j.historyGeneration))try{
      const identity=await historyIdentity(j);
      if(identity){
       const {record,generation}=await historyStore.get({...identity,allowLegacy:true});
       const hit=generation===j.historyGeneration&&inflateHistory(record,identity,j.doc.sections);
       if(hit&&(j.doc.hasEnglish===false||hit.body.length===j.doc.sections.length)&&(!j.autoOcr||hit.images.length===j.doc.sections.length)&&
         hit.images.every((x,i)=>j.doc.scanIllustrations&&x.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（'))){
        receipt=hit.body;imageSections=hit.images;repairs=hit.repairs??[];
        glossary=imageGlossary=j.glossary=activeGlossary(j);j.resumed=true;j.historyIdentity=identity;
        j.historyPage=record.exportMeta.lastPage??1;j.historyRestored=true;j.historyLegacy=record.state==='legacy';j.layout=record.layout??[];j.historyVisualPages=record.visualPages?.length??0;
       }
      }
     }catch{}
     const keys=approved||partial||j.historyRestored||j.historyLegacyBlocked||!await historyRepeatAllowed(j)?[]:await repeatLookupKeys(j,{legacy:true});
     let visualPackageStall=null;
     if(keys.length)try{
      const started=readRepeatStorage(localStorage),raw=started?.raw;
      const get=k=>{
       const entry=readRepeatCache(raw,k),hit=inflateRepeat(entry,j.doc.sections);
       return hit&&(j.doc.hasEnglish===false||hit.body.length===j.doc.sections.length)&&
         (!j.autoOcr||hit.images.length===j.doc.sections.length)&&
         hit.images.every((x,i)=>j.doc.scanIllustrations&&x.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（'))?{hit,entry,k}:null;
      };
      let found=keys.map(get).find(Boolean),near=null,nearCurrent=null;
      if(!found&&hasRepeatAliases(raw)&&j.doc.snapshotPageContent){
       nearCurrent=partialRepeatReuseFence(j,started);
       $('repeat-note').textContent='沒有同一檔案的紀錄，正在比對頁面內容。';
       let visualReady=true;
       if(!__LITE__&&document.readyState==='loading'){
        try{
         await waitForVisualReusePackage(phase=>{
          $('status').dataset.enginePhase=phase;$('status').dataset.repeatVisualGate='waiting';
          report('正在等本檔案內嵌的翻譯資源讀取完整…');
         });
         $('status').dataset.repeatVisualGate='ready';delete $('status').dataset.enginePhase;
        }catch(e){
         visualReady=false;$('status').dataset.repeatVisualGate='incomplete';
         // A normal truncated stream has already ended; the original model
         // gate will report the same incomplete-package error if work remains.
         // If the deadline expired while parsing, do not wait a second time.
         if(document.readyState==='loading')visualPackageStall=e;
        }
       }
       if(visualReady){
        const [visual]=await repeatLookupKeys(j,{visual:true});
        if(visual)found=get(visual);
        if(!found&&nearCurrent())near=findRepeatPages(raw,await sameContextPageProofs(j));
       }
      }
      if(found&&found.k!==keys[0]&&repeatOption.checkbox.checked&&isRepeatStorageCurrent(localStorage,started))try{
       const {entry,k}=found,pageProof=await sameContextPageProofs(j);
       if(await historyRepeatAllowed(j))await commitRepeatStorage(localStorage,started,keys[0],entry,{aliases:keys.includes(k)?[]:[k],pageProof,requireSameRaw:true});
      }catch{}
      if(repeatOption.checkbox.checked&&await historyRepeatAllowed(j)&&isRepeatStorageCurrent(localStorage,started)){
       if(near&&nearCurrent?.()){
         const matched=new Set(near.match);
         const body=near.value.body.map((r,i)=>matched.has(i)?readReceipt([{...r,lines:j.doc.sections[i].units.map(u=>u.text)}])[0]:null);
         const images=near.contextChanged?[]:near.value.images.map((r,i)=>matched.has(i)?readReceipt([r])[0]:null);
         const repairs=near.contextChanged?[]:repairNotes(near.value.repairs??[],j.doc.sections.length).filter(r=>matched.has(r.page-1));
         j.pageReuse={body,images,repairs,count:matched.size,stamp:activeGlossary(j),catalog:catalogStamp(j.docConsumables),current:nearCurrent,contextChanged:near.contextChanged};
       }
       if(found){
        const {hit}=found;
        receipt=hit.body;imageSections=hit.images;repairs=hit.repairs??[];
        glossary=imageGlossary=activeGlossary(j);j.glossary=glossary;j.resumed=true;
       }
      }
     }catch{}
     if(visualPackageStall)throw visualPackageStall;
    }
    j.storedRecoveryTrace.route=j.historyRestored?'history':j.resumed?'repeat':j.publicResultRevision?'reviewed':receipt.length?'explicit-receipt':'fresh';
    j.storedRecoveryTrace.receiptPages=receipt.length;
    for(let i=0;i<receipt.length;i++){
      const s=j.doc.sections[i],r=receipt[i];
      if(!s||r.label!==s.label||s.units.length!==r.lines.length||s.units.some((u,k)=>u.text!==r.lines[k]))throw Error('快照與重新匯入的原文無法逐段對上。');
    }
    const restoreTerms=receipt.length?termsFor(j,glossary||activeGlossary(j)):null;
    const restoredMaintenance=documentMaintenanceFor(j.doc),storedWhole=captureDocumentSourceContext(j.doc);
    j.keptOriginalByPage=[];const restoredIndependent=new WeakMap();
    for(let i=0;i<receipt.length;i++){
     // A pending source owner deliberately follows the normal restore lane.
     // Use an absent receipt, never Boolean false with an optional method call.
     const exactArchive=j.publicTechnicalImagePending?.has(i+1)?null:partialWorkspaceArchive?.read(i+1);
     if(exactArchive?.current()){restoredWorkspaceArchivePages.set(i,exactArchive);receipt[i]=exactArchive.body;j.keptOriginalByPage[i]=0;continue;}
     const keepOriginal=()=>{j.keptOriginalByPage[i]=(j.keptOriginalByPage[i]??0)+1;};
     const sourcePage=j.doc.sections[i];
     const restoredContext=maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),restoredMaintenance,j.cassetteFeedContext,j.automaticScope);
     const reviewedDoc=j.doc,reviewedCorrections=corrections,reviewedStamp=activeGlossary(j),reviewedCatalog=catalogStamp(j.docConsumables),reviewedTerms=catalogStamp(j.reviewedTerms);
     const originalReceipt=receipt[i],receiptStamp=JSON.stringify(originalReceipt),storedToken=captureImageCoverageContext(j.doc,sourcePage.p,coverageRevision(j),storedWhole);
     const receiptCurrent=()=>receipt[i]===originalReceipt&&JSON.stringify(originalReceipt)===receiptStamp;
     const restoreSplitUnits=new Set(!__LITE__?reviewedDoc.nativeSplitClipCandidatesAt?.(sourcePage.p)??[]:[]);
     const restoreSplitRevision=coverageRevision(j),restoreSplitSessionCurrent=captureSplitClipSessionCurrent(j),restoreSplitCurrent=()=>restoreSplitSessionCurrent()&&j.doc===reviewedDoc&&reviewedDoc.sections[i]===sourcePage&&storedToken&&ownPageSourceContextCurrent(storedToken,j.doc,sourcePage.p,coverageRevision(j));
     const restoreSplitTokens=restoreSplitUnits.size&&restoreSplitCurrent()?await reviewedDoc.prepareNativeSplitClipInputs(sourcePage.p,{revision:restoreSplitRevision,readRevision:()=>coverageRevision(j),current:restoreSplitCurrent}):[];
     const restoreSplitReadings=[],restoreSplitByUnit=new Map();
     for(const token of restoreSplitTokens??[])for(const u of restoreSplitUnits){
      if(readSplitClipNativeInput(token,reviewedDoc,sourcePage.p,u)){if(restoreSplitByUnit.has(u))throw Error('原始字形來源不唯一。');restoreSplitByUnit.set(u,token);}
     }
     const restoreExactScope=fileCorrectionScope(scopeFor(j),reviewedDoc.fileDigest);
     const restoreLogicalOwners=restoreSplitByUnit.size?await prepareLogicalOwnerPage(j,{doc:reviewedDoc,section:sourcePage,byUnit:restoreSplitByUnit,terms:restoreTerms,
      context:restoredContext,revision:restoreSplitRevision,readRevision:()=>coverageRevision(j),current:restoreSplitCurrent,scope:memoryScopeFor(j),exactScope:restoreExactScope}):new Map();
     for(const [u,token] of restoreSplitByUnit){
      const r=readSplitClipNativeInput(token,reviewedDoc,sourcePage.p,u),logicalOwner=restoreLogicalOwners.get(u);
      if(r&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(u.text,j.docConsumables,restoreTerms)&&!sourceConflictFor(r.source,j.docConsumables,restoreTerms)&&
       findScopedCorrection(corrections,memoryScopeFor(j),r.source)===null&&findScopedCorrection(corrections,restoreExactScope,r.source)===null)
       restoreSplitReadings.push({token,page:sourcePage.p,ordinal:r.ordinal,source:r.source,sourceSHA:r.sourceSHA,logicalOwner});
     }
     if(restoreSplitUnits.size&&!restoreSplitCurrent())throw Error('原始字形來源已變更。');
     const reviewedMemory=await revalidateReviewedPdfPage({edition:reviewedDoc.fileDigest,page:sourcePage.p,units:sourcePage.units,terms:restoreTerms,profile:j.profile,context:restoredContext,overridden:u=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,restoreTerms)),sourceCurrent:reviewedMemorySource(j,sourcePage,restoreTerms,receiptCurrent),
      current:()=>j.doc===reviewedDoc&&reviewedDoc.sections[i]===sourcePage&&corrections===reviewedCorrections&&reviewedStamp===activeGlossary(j)&&reviewedCatalog===catalogStamp(j.docConsumables)&&reviewedTerms===catalogStamp(j.reviewedTerms)});
     const builtin=reviewedMemory.readings;
     const publicTechnical=await publicTechnicalPageFor(j,sourcePage,restoreTerms);
     if(restoreSplitByUnit.size){
      const restoreScope=memoryScopeFor(j),restoreTermBytes=JSON.stringify([...restoreTerms]);
      const restoredSourceCurrent=()=>restoreSplitCurrent()&&corrections===reviewedCorrections&&activeGlossary(j)===reviewedStamp&&catalogStamp(j.docConsumables)===reviewedCatalog&&catalogStamp(j.reviewedTerms)===reviewedTerms&&JSON.stringify([...restoreTerms])===restoreTermBytes;
      const sourceBlocked=(u,source)=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,restoreTerms)||sourceConflictFor(source,j.docConsumables,restoreTerms))||
       reviewedMemoryOverridePresent(corrections,restoreScope,restoreExactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),restoreScope,restoreExactScope,source);
      const index=await bundledReviewedPairIndex();
      const restoreBatch=await prepareContextBatchPage(index,{doc:reviewedDoc,units:sourcePage.units,current:restoredSourceCurrent,terms:restoreTerms,context:restoredContext,overridden:u=>sourceBlocked(u,u.text)});
      const recovered=await restoreReconstructedReadingPage({doc:reviewedDoc,section:sourcePage,byUnit:restoreSplitByUnit,owners:restoreLogicalOwners,terms:restoreTerms,context:restoredContext,stored:originalReceipt,
       current:restoredSourceCurrent,storedCurrent:receiptCurrent,blocked:sourceBlocked,blockedIntact:async intact=>{
        const conflict=u=>sourceBlocked(u,u.orig)||builtin.has(u)||reviewedMemory.actions.has(u)||restoreBatch.has(u)||publicTechnicalPhraseReading(publicTechnical,u)||
         readApprovedDomainRelation(u.text,restoredContext.nativePageLines,restoredContext)!==null||verifiedRecoveryForPdfUnit(sourcePage,u,reviewedDoc.fileDigest)||
         currentFilenameFooter(j,u,restoredContext,sourcePage.units.indexOf(u),restoreTerms,reviewedCorrections)||verifiedInstitutionHeaderLiteral(u.text,{...restoredContext,sourceOrdinal:sourcePage.units.indexOf(u)});
        if(intact.some(conflict))return null;
        for(const u of intact)if(await nativeParagraphMemberEstablished(u.text,restoreTerms,restoredContext))return null;
        const relevant=memoryOption.checkbox.checked&&intact.length?await captureAutomaticMemberMemory(automaticMemory,j.automaticScope,intact.map(u=>u.text)):null;
        // An existing relevant automatic record (even blocked) is not ours
        // to replace. Unrelated memory changes need not revoke this group.
        if(memoryOption.checkbox.checked&&intact.length&&(!relevant||!relevant([])))return null;
        return ()=>intact.every(u=>!conflict(u))&&(!relevant||relevant(automaticMemory));
       }});
      if(!restoredSourceCurrent()||!receiptCurrent())throw Error('原始字形來源已變更。');
      if(recovered.records.length){
       for(let k=restoreSplitReadings.length-1;k>=0;k--)if(recovered.claimed.has(sourcePage.units[restoreSplitReadings[k].ordinal]))restoreSplitReadings.splice(k,1);
       for(const record of recovered.records){restoreSplitReadings.push(record);const u=sourcePage.units[record.ordinal];restoreSplitUnits.add(u);if(record.logicalOwner)restoreLogicalOwners.set(u,record.logicalOwner);}
      }
     }
     const publicPending=sourcePage.units.flatMap((u,k)=>{if(restoreSplitUnits.has(u))return [];const reading=publicTechnicalPhraseReading(publicTechnical,u);return reading?[{u,k,reading}]:[];});
     const publicPendingUnits=new Set(publicPending.map(x=>x.u)),restoreFooterDrafts=sourcePage.units.flatMap((u,k)=>!restoreSplitUnits.has(u)&&!publicPendingUnits.has(u)&&currentFilenameFooter(j,u,restoredContext,k,restoreTerms)?[{u,k,current:captureFilenameFooterCurrent(j,u,restoredContext,k,restoreTerms)}]:[]);
     const restoreFooterUnits=new Set(restoreFooterDrafts.map(x=>x.u));
     const storedScreened=Boolean(j.doc.renderComparison)&&sourcePage.units.some((u,k)=>ordinaryStoredQualityNeedsCheck(u.text,originalReceipt.result[k],{maintenance:restoredContext.maintenanceContext,scopedEquipmentTitleContext:{...restoredContext,sourceOrdinal:k},scopedEquipmentTitleTerms:restoreTerms}));
     const closedCaption=await restoreClosedCaptionPlan(j,reviewedDoc,sourcePage,originalReceipt,restoredContext,termsFor(j),()=>receiptCurrent()&&reviewedMemory.current()&&storedToken&&pageSourceContextCurrent(storedToken,reviewedDoc,sourcePage.p,coverageRevision(j)),u=>restoreSplitUnits.has(u)||publicPendingUnits.has(u)||restoreFooterUnits.has(u)||builtin.has(u)||reviewedMemory.actions.has(u));
     const stagedMemory=Boolean(originalReceipt.nativeLabelReadings?.length)||reviewedMemory.actions.size>0||restoreFooterDrafts.length>0||storedScreened||restoreSplitUnits.size>0||Boolean(originalReceipt.nativeStepReadings?.length)||!!closedCaption;
     let storedChecked=false;
     const restoredRow={...originalReceipt,result:[...originalReceipt.result],unresolved:originalReceipt.unresolved?[...originalReceipt.unresolved]:undefined};
     if(restoredRow.nativeStepReadings)restoredRow.nativeStepReadings=restoredRow.nativeStepReadings.filter(k=>!restoreSplitUnits.has(sourcePage.units[k])&&!publicPendingUnits.has(sourcePage.units[k])&&!restoreFooterUnits.has(sourcePage.units[k]));
     const stagedPuts=[],restoreLabelCurrent=[];if(closedCaption)restoreLabelCurrent.push(closedCaption.current);
     const put=(u,text)=>stagedMemory?stagedPuts.push(()=>u.put(text)):u.put(text);
     const safety=(u,text,opts)=>{
      if(!stagedMemory)return proposeNativePaperSafetyLabel(u,text,opts);
      if(!proposeNativePaperSafetyLabel({...u,put(){}},text,opts))return false;
      stagedPuts.push(()=>u.put(text));return true;
     };
     for(const [k,u] of sourcePage.units.entries()){
      const originalTarget=originalReceipt.result[k];
      const observedRecovery=originalReceipt.unresolved?.[k]===true||(/[.!?]$/u.test(u.text.trim())&&(originalTarget===u.text||typeof originalTarget==='string'&&!/\p{Script=Han}/u.test(originalTarget)));
      const trace=observedRecovery?{page:sourcePage.p,ordinal:k,initialUnresolved:originalReceipt.unresolved?.[k]===true,initialHasHan:typeof originalTarget==='string'&&/\p{Script=Han}/u.test(originalTarget),stages:['owner-observed']}:null;
      if(trace)j.storedRecoveryTrace.owners.push(trace);
      if(closedCaption?.proof.units.includes(u)){
       trace?.stages.push('closed-caption');
       if(!closedCaption.current())throw Error('完整圖說來源或用語已變更。');
       restoredRow.result[k]=u.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=true;restoredRow.review=true;restoredRow.caution=true;provePublicResult=null;j.publicResultRevision=undefined;put(u,null);j.incomplete=(j.incomplete??0)+1;keepOriginal();continue;
      }
      if(restoreSplitUnits.has(u)){
       trace?.stages.push('split-owner');
       restoredRow.result[k]=u.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=true;
       restoredRow.review=true;restoredRow.caution=true;provePublicResult=null;j.publicResultRevision=undefined;
       put(u,null);j.incomplete=(j.incomplete??0)+1;keepOriginal();continue;
      }
      if(originalReceipt.nativeLabelReadings?.includes(k)){
       trace?.stages.push('native-label');
       const same=()=>j.doc===reviewedDoc&&JSON.stringify(originalReceipt)===receiptStamp&&storedToken&&pageSourceContextCurrent(storedToken,reviewedDoc,sourcePage.p,coverageRevision(j));
       const group=await renderClosedNativeLabelGroup({doc:reviewedDoc,page:sourcePage.p,unit:u,terms:restoreTerms,profile:j.profile,context:restoredContext,current:same,blocked:source=>Boolean(sourceConflictFor(source,j.docConsumables,restoreTerms))||reviewedMemoryOverridePresent(corrections,memoryScopeFor(j),restoreExactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),restoreExactScope,source)});
       const accepted=group?.current()&&group.draft.text===originalReceipt.result[k];
       if(accepted)restoreLabelCurrent.push(group.current);
       provePublicResult=null;j.publicResultRevision=undefined;
       if(!same())throw Error('原始頁面或用語已變更，請重新翻譯。');
       if(!accepted){restoredRow.result[k]=u.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=true;restoredRow.review=true;j.incomplete=(j.incomplete??0)+1;}
       put(u,null);keepOriginal();continue;
      }
      if(publicPendingUnits.has(u)){trace?.stages.push('public-technical-current');continue;}
      if(restoreFooterUnits.has(u)){trace?.stages.push('filename-footer-current');continue;}
      if(originalReceipt.nativeStepReadings?.includes(k)){
       const stepTerms=termsFor(j),stepTermStamp=JSON.stringify([...stepTerms]),stepUserStamp=JSON.stringify([...stepTerms.userKeys??[]]);
       const same=()=>receiptCurrent()&&reviewedMemory.current()&&j.doc===reviewedDoc&&reviewedDoc.sections[i]===sourcePage&&storedToken&&pageSourceContextCurrent(storedToken,reviewedDoc,sourcePage.p,coverageRevision(j))&&(()=>{const now=termsFor(j);return JSON.stringify([...now])===stepTermStamp&&JSON.stringify([...now.userKeys??[]])===stepUserStamp;})();
       const group=await revalidateClosedNativeStepBody({doc:reviewedDoc,page:sourcePage.p,unit:u,terms:stepTerms,profile:j.profile,context:restoredContext,current:same,blocked:source=>Boolean(sourceConflictFor(source,j.docConsumables,stepTerms))||reviewedMemoryOverridePresent(corrections,memoryScopeFor(j),restoreExactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),restoreExactScope,source)||findScopedCorrection(corrections,memoryScopeFor(j),source)!==null||findScopedCorrection(corrections,restoreExactScope,source)!==null},originalReceipt.result[k]);
       if(!same())throw Error('原始頁面或用語已變更，請重新翻譯。');
       provePublicResult=null;j.publicResultRevision=undefined;
       if(!group?.current()||originalReceipt.unresolved?.[k]){
        restoredRow.result[k]=u.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=true;restoredRow.review=true;j.incomplete=(j.incomplete??0)+1;put(u,null);keepOriginal();continue;
       }
       restoreLabelCurrent.push(group.current);
       if(safety(u,group.draft.text,{nativePdf:Boolean(j.doc.renderComparison)})){restoredRow.caution=true;j.paperSafetyProvisional=true;}
       else if(group.draft.caution){restoredRow.caution=true;j.protected=(j.protected??0)+1;put(u,null);keepOriginal();}
       else put(u,group.draft.text);
       continue;
      }
      if(verifiedInstitutionHeaderLiteral(u.text,{...restoredContext,sourceOrdinal:k})){
       trace?.stages.push('institution-literal');
        if(restoredRow.result[k]!==u.text||restoredRow.unresolved?.[k]){
          restoredRow.result[k]=u.text;
          if(restoredRow.unresolved)restoredRow.unresolved[k]=false;
          provePublicResult=null;j.publicResultRevision=undefined;
        }
        put(u,null);continue;
      }
      const feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext);
      const relation=feed?.verifiedProcedure?feed.text:readApprovedDomainRelation(u.text,restoredContext.nativePageLines,restoredContext);
      const foreignHome=renderUnscopedRobotAxisHomeDraft(u.text,restoredContext);
      const refreshedMemory=reviewedMemory.actions.get(u);
      if(reviewedMemoryShouldRefresh(refreshedMemory,u.text,restoredRow.result[k])&&!sourceConflictFor(u.text,j.docConsumables,restoreTerms)){
        if(!reviewedMemory.current())throw Error('已核對譯文來源已變動，請重新匯入。');
        restoredRow.result[k]=refreshedMemory.draft.text;
        (restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=Boolean(refreshedMemory.draft.untranslated);
        restoredRow.review ||= refreshedMemory.draft.review;restoredRow.caution ||= refreshedMemory.draft.caution;
        provePublicResult=null;j.publicResultRevision=undefined;
      }
      const sense=guardDomainSenseDraft(u.text,{text:relation??foreignHome?.text??refreshApprovedDomainReading(u.text,restoredRow.result[k],restoredContext.nativePageLines,restoredContext)});
      const refreshed=sense.text;
      if(sense.issue){restoredRow.review=true;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=Boolean(sense.untranslated);provePublicResult=null;j.publicResultRevision=undefined;}
      if(foreignHome){restoredRow.caution=true;restoredRow.review=true;}
      if(feed?.verifiedProcedure){restoredRow.caution=true;restoredRow.review ||= feed.review;}
      if(typeof refreshed==='string'&&refreshed!==restoredRow.result[k]){
        restoredRow.result[k]=refreshed;provePublicResult=null;
        j.publicResultRevision=undefined;
      }
      if(!sense.issue&&(relation!==null||foreignHome)&&restoredRow.unresolved?.[k]){
        restoredRow.unresolved[k]=false;provePublicResult=null;
        j.publicResultRevision=undefined;
      }
      const contradicted=sourceConflictFor(u.text,j.docConsumables,restoreTerms);
      // Existing review drafts can correct a uniquely source-bound public
      // reading without another inference. Never overwrite saved approved
      // readings, local corrections, or a different Office source owner.
      if(!fullSopOffline&&!j.doc.renderComparison&&!contradicted&&restoredRow.review===true&&!restoredRow.unresolved?.[k]&&
         !hasScopedCorrections(corrections,memoryScopeFor(j))&&!exactPrivateSlotsFor(j)){
        const prior=restoredRow.result[k],hint=officePublicDraftSense(u.text,prior,restoreTerms);
        if(hint!==prior){restoredRow.result[k]=hint;j.officeDraftRefreshed=true;}
      }
      if(!fullSopOffline&&!j.doc.renderComparison&&!contradicted&&restoredRow.unresolved?.[k]===true&&
         !hasScopedCorrections(corrections,memoryScopeFor(j))&&!exactPrivateSlotsFor(j)&&staleOfficeAliasDraft(u.text,restoredRow.result[k],restoreTerms)){
        const original=u.text,prior=restoredRow.result[k];
        const stillCurrent=()=>jobs.includes(j)&&j.doc===reviewedDoc&&reviewedDoc.sections[i]===sourcePage&&sourcePage.units[k]===u&&
          u.text===original&&restoredRow.result[k]===prior&&corrections===reviewedCorrections&&reviewedStamp===activeGlossary(j)&&
          reviewedCatalog===catalogStamp(j.docConsumables)&&reviewedTerms===catalogStamp(j.reviewedTerms);
        let repaired;
        try{repaired=await renderText(original,restoreTerms,async q=>{
          const raw=await translateOnDemand(q,undefined,requestMeta('restore',restoredContext,u,'sentence-retry'));
          return q===original?normalizeApprovedOfficeDraft(original,raw,restoreTerms):raw;
        },restoredContext);}catch{}
        if(!stillCurrent())throw Error('本機詞庫或原文已變更，請重新匯入。');
        if(repaired&&!repaired.untranslated&&repaired.text!==original){
          restoredRow.result[k]=repaired.text;restoredRow.unresolved[k]=false;restoredRow.review=true;
          j.officeDraftRefreshed=true;provePublicResult=null;j.publicResultRevision=undefined;
        }
      }
      if(contradicted){
        const draft=await readPrintedConflict(u.text,j.docConsumables,restoreTerms,(x,reason)=>translateOnDemand(x,undefined,requestMeta('restore',restoredContext,u,reason)),restoredContext);
        restoredRow.result[k]=draft.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=Boolean(draft.untranslated);
        restoredRow.review=true;restoredRow.caution ||= draft.caution;delete restoredRow.retainedCatalogConflicts;provePublicResult=null;j.publicResultRevision=undefined;j.sourceConflictReconciled ||= !draft.untranslated;
        if(draft.untranslated){j.incomplete=(j.incomplete??0)+1;keepOriginal();}
        else if(draft.caution&&!draft.verifiedProcedure){j.protected=(j.protected??0)+1;keepOriginal();}
        else if(safety(u,draft.text,{nativePdf:Boolean(j.doc.renderComparison)}))j.paperSafetyProvisional=true;
        else put(u,draft.text);
      }
      else {
       if(!restoredRow.unresolved?.[k]&&!sense.issue&&!reviewedMemoryOverride(j,u)&&!isReviewedCorrection(corrections,memoryScopeFor(j),u.text,restoredRow.result[k])){
        const projected=projectRequiredTerminology(u.text,restoredRow.result[k],restoreTerms);
        if(projected!==restoredRow.result[k]){restoredRow.result[k]=projected;provePublicResult=null;j.publicResultRevision=undefined;}
       }
       const target=restoredRow.result[k];
       if(j.doc.renderComparison&&ordinaryStoredQualityNeedsCheck(u.text,target,{maintenance:restoredContext.maintenanceContext,scopedEquipmentTitleContext:{...restoredContext,sourceOrdinal:k},scopedEquipmentTitleTerms:restoreTerms})){
       const approved=Boolean(provePublicResult&&j.publicResultRevision)||relation===target||canonicalMiraWipeReading(u.text,builtin.get(u))===target||
        isReviewedCorrection(corrections,memoryScopeFor(j),u.text,target)||Boolean(refreshedMemory&&!refreshedMemory.draft.untranslated&&refreshedMemory.draft.text===target)||
        Boolean(preserveInstruction(u.text)&&await verifySavedProcedure(u.text,target,restoreTerms,restoredContext));
       const coldOwnerRecovery=automatic&&!fullSopOffline&&!syntheticPublic&&!cancelled&&(originalReceipt.unresolved?.[k]===true||target===u.text||!/\p{Script=Han}/u.test(target));
       const repaired=await recheckStoredOrdinary(j,sourcePage,u,k,target,restoreTerms,restoredContext,approved,storedToken,()=>!cancelled&&receiptCurrent()&&j.doc===reviewedDoc&&reviewedMemory.current(),undefined,{coldOwnerRecovery,onStage:trace?stage=>trace.stages.push(stage):undefined});
       if(trace)trace.coldEligible=coldOwnerRecovery;
       if(repaired){
        storedChecked=true;
        if(!receiptCurrent()||storedToken&&!pageSourceContextCurrent(storedToken,j.doc,sourcePage.p,coverageRevision(j)))throw Error('原始頁面或用語已變更，請重新翻譯。');
        restoredRow.result[k]=repaired.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=repaired.untranslated;restoredRow.review=true;
        restoredRow.caution ||= repaired.caution;provePublicResult=null;j.publicResultRevision=undefined;
        if(trace)trace.stages.push(repaired.untranslated?'stored-target-held':'stored-target-committed');
        if(repaired.untranslated)j.storedQualityHeld=true;else j.storedDraftRepaired=true;
       }
       }
      if(trace)trace.final={unresolved:restoredRow.unresolved?.[k]===true,hasHan:/\p{Script=Han}/u.test(restoredRow.result[k]),sameSource:restoredRow.result[k]===u.text};
      if(restoredRow.unresolved?.[k]){j.incomplete=(j.incomplete??0)+1;keepOriginal();}
      else if(safety(u,restoredRow.result[k],{nativePdf:Boolean(j.doc.renderComparison)})){
        restoredRow.caution=true;j.paperSafetyProvisional=true;
      }
      else if(preserveInstruction(u.text)){
        restoredRow.caution=true;
        if(j.doc.renderComparison&&(canonicalMiraWipeReading(u.text,builtin.get(u))===restoredRow.result[k]||isReviewedCorrection(corrections,memoryScopeFor(j),u.text,restoredRow.result[k])||await verifySavedProcedure(u.text,restoredRow.result[k],restoreTerms,restoredContext)))put(u,restoredRow.result[k]);
        else{j.protected=(j.protected??0)+1;keepOriginal();}
      }
      else put(u,restoredRow.result[k]);
      }
     }
     if(!reviewedMemory.current())throw Error('已核對譯文來源已變動，請重新匯入。');
     // Complete reviewed groups are applied together after all ordinary
     // async revalidation. A changed source/scope cannot split a group.
     if(restoreFooterDrafts.length&&(!receiptCurrent()||restoreFooterDrafts.some(({current})=>!current())))throw Error('原始文件頁尾來源已變更');
     for(const {u,k} of restoreFooterDrafts){
       if(restoredRow.result[k]!==u.text||restoredRow.unresolved?.[k]){
        restoredRow.result[k]=u.text;if(restoredRow.unresolved)restoredRow.unresolved[k]=false;provePublicResult=null;j.publicResultRevision=undefined;
       }
       put(u,null);
     }
     const publicCurrent=publicPending.every(({u,reading})=>publicTechnicalPhraseReading(publicTechnical,u)===reading&&!guardDomainSenseDraft(u.text,{text:reading.text}).issue)&&(!publicPending.some(x=>x.reading.primaryOnly)||commitPublicPrimaryBodyReadings(publicTechnical,publicPending.filter(x=>x.reading.primaryOnly)));
     for(const {u,k,reading} of publicPending){
       restoredRow.review=true;restoredRow.caution ||= preserveInstruction(u.text);provePublicResult=null;j.publicResultRevision=undefined;
       if(!publicCurrent){
        if(restoredRow.lines[k]!==u.text)throw Error('快照與重新匯入的原文無法逐段對上。');
        restoredRow.result[k]=u.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=true;put(u,null);j.incomplete=(j.incomplete??0)+1;keepOriginal();continue;
       }
       restoredRow.result[k]=reading.text;(restoredRow.unresolved??=restoredRow.lines.map(()=>false))[k]=false;
       if(reading.primaryOnly){if(reading.text!==u.text)keepOriginal();}
       else if(safety(u,reading.text,{nativePdf:true}))j.paperSafetyProvisional=true;
       else put(u,reading.text);
     }
     if(restoreSplitUnits.size&&(!receiptCurrent()||!restoreSplitCurrent()||restoreSplitReadings.some(r=>!(r.token?readSplitClipNativeInput(r.token,reviewedDoc,sourcePage.p,sourcePage.units[r.ordinal]):r.logicalOwner?.group&&readAdjacentLogicalIntactMember(r.logicalOwner.group,reviewedDoc,sourcePage.p,sourcePage.units[r.ordinal]))||r.logicalOwner&&!r.logicalOwner.current())||[...restoreLogicalOwners.values()].some(r=>!r.current())))throw Error('原始字形來源已變更。');
     // Re-bind only the exact stored source-only reading groups. The
     // workspace's input parser has intentionally discarded transient markers.
     if(!fullSopOffline&&j.doc.renderComparison&&receiptCurrent()&&j.doc===reviewedDoc&&reviewedDoc.sections[i]===sourcePage){
      const aligned=restoreRetainedDraftAlignmentPage({edition:reviewedDoc.fileDigest,page:i+1,stored:originalReceipt,row:restoredRow,blocked:(_page,k)=>{
       const u=sourcePage.units[k];return !u||restoreSplitUnits.has(u)||publicPendingUnits.has(u)||restoreFooterUnits.has(u)||builtin.has(u)||reviewedMemory.actions.has(u)||reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,restoreTerms))||findScopedCorrection(corrections,memoryScopeFor(j),u.text)!==null||findScopedCorrection(corrections,restoreExactScope,u.text)!==null;
      }});
      if(aligned!==restoredRow){restoredRow.result=aligned.result;restoredRow.review=true;restoredRow.retainedReadingAlignment=aligned.retainedReadingAlignment;}
     }
     if(stagedMemory){
      if(storedChecked&&(!receiptCurrent()||storedToken&&!pageSourceContextCurrent(storedToken,j.doc,sourcePage.p,coverageRevision(j))))throw Error('原始頁面或用語已變更，請重新翻譯。');
      if(receipt[i]!==originalReceipt||!reviewedMemory.current()||restoreLabelCurrent.some(check=>!check()))throw Error('已核對譯文來源已變動，請重新匯入。');
      if(restoreFooterDrafts.length&&(!receiptCurrent()||restoreFooterDrafts.some(({current})=>!current())))throw Error('原始文件頁尾來源已變更');
      receipt[i]=restoredRow;
      for(const commit of stagedPuts)commit();
     }else receipt[i]=restoredRow;
     if(restoreSplitReadings.length)nativeSplitClipReadings.set(restoredRow,Object.freeze(restoreSplitReadings.map(Object.freeze)));
     restoredIndependent.set(restoredRow,new Set(sourcePage.units.filter(u=>restoreSplitUnits.has(u)||builtin.has(u)||reviewedMemory.actions.has(u)||publicPendingUnits.has(u)||restoreFooterUnits.has(u))));
    }
    // An approved reading translation can be reused even when the original
    // warning must stay visible. An atlas cannot bypass that per-unit decision.
    if(!fullSopOffline&&provePublicResult&&!j.protected&&!j.incomplete&&!j.paperSafetyProvisional){
     const revision=j.publicResultRevision;
     const atlas=await prepareReviewedPreviewAtlas({id:j.doc.publicManual?.id,edition:j.doc.publicManual?.key,pages:j.doc.sections.length,expectedRevision:revision,prove:provePublicResult,read:readSiteAtlas});
     if(atlas?.revision===revision&&await validateAtlasImages(atlas)){
      j.reviewedAtlas=atlas;j.reviewedPackCheck='atlas';
     }
    }
    j.sections=receipt;
    for(const [i,body] of receipt.entries())if(!restoredWorkspaceArchivePages.has(i))await restoreMainBodyGroups(j,body,restoredIndependent.get(body));
    if(imageSections.length&&(!j.doc.scanIllustrations||imageSections.length>j.doc.sections.length||imageSections.some((x,i)=>!x.label.startsWith('PDF 第 '+(i+1)+' 頁 · 圖片辨識待校（'))))throw Error('圖片辨識快照頁碼和原檔不一致。');
    j.imageSections=[];
    for(const [i,x] of imageSections.entries()){
      const exactArchive=restoredWorkspaceArchivePages.get(i);
      if(exactArchive){if(!exactArchive.current())throw Error('已核對的同版頁面來源已變更。');j.imageSections.push(exactArchive.image);continue;}
      const terms=restoreTerms??termsFor(j,imageGlossary||activeGlossary(j));
      const prior={...await refreshConflictImageSection(x,j.doc.sections[i]?.units.map(u=>u.text),j.docConsumables,terms,(y,reason)=>translateOnDemand(y,undefined,requestMeta('restore',x,null,reason))),review:true};
      j.imageSections.push(await revalidatePublicImageSaved(j,i+1,prior,terms));
    }
    if(restoredWorkspaceArchivePages.size){
     if([...restoredWorkspaceArchivePages.values()].some(r=>!r.current()))throw Error('已核對的同版頁面來源已變更。');
     j.bundledDraftPrior=partialWorkspacePrior;
    }
    j.imageGlossary=imageGlossary;
    if(repairs.length&&!j.doc.regionCanvas)throw Error('框選補譯只支援 PDF。');
    j.repairs=repairNotes(repairs.length?repairs:j.pageReuse?.repairs??[],j.doc.sections.length);
  }catch(e){j.error=e.message;j.doc=null;}finally{j.opening=false;}
  return j;
}
async function addFiles(files,{fullSopPage=0,nativeHostPreview=null,previewPlans=null}={}){
  if(!fullSopOffline)await memoryBootstrap;
  if(loading||running||activeBatch||!files?.length)return;
  loading=true;setButtons();
  const added=[];
  const automatic=!fullSopOffline&&$('auto-start').checked&&!$('page-step').checked;
  try{const input=Array.from(files);if(input.length>1&&!fullSopOffline&&!syntheticPublic&&!nativeHostPreview){ordinaryMultiFileAdmission=automatic;const results=await runDocumentWork(input,{...documentResourceOptions(input),externalActive:ordinaryInitialAdmissionResources,work:async f=>{ordinaryInitialReadOwners.add(f);try{const job=await addOne(f,[], '',[], '',[],automatic,fullSopPage,nativeHostPreview,null,{maxPagePreparationWidth:1,previewPlan:previewPlans?.get(f)});showQueue();if(automatic&&job===current&&job.earlyDraft&&!job.earlyDraft.initialPresentationCommitted&&!job.earlyDraft.initialPresentationPending)void openEarlyDraftPreview(job,retainedPreviewFirst(job),{automatic:true});return job;}finally{ordinaryInitialReadOwners.delete(f);scheduleOrdinaryVisualCompletion();scheduleUnselectedPartialArchives();}}});added.push(...results);}else for(const f of input)added.push(await addOne(f,[], '',[], '',[],automatic,fullSopPage,nativeHostPreview,null,{previewPlan:previewPlans?.get(f)}));}
  finally{ordinaryMultiFileAdmission=false;loading=false;redraw();}
  if(added.some(j=>j.doc||j.earlyDraft)&&(!current||current.error||!added.includes(current)&&$('auto-start').checked&&!$('page-step').checked)){current=added.find(j=>j.doc||j.earlyDraft);redraw();}
  if(current?.earlyDraft&&!current.doc){status('已直接沿用內建同版正文與圖字草稿，未重新翻譯或辨識。');void openEarlyDraftPreview(current,retainedPreviewFirst(current),{automatic:true});if(!added.some(j=>j.doc))return;}
  // Loading a second automatic PDF may have completed while the old job
  // still owned preparation. After selection sync invalidates that job,
  // offer the newly selected source-bound, byte-free worker before body work.
  if(automatic&&$('auto-start').checked&&!$('page-step').checked&&added.includes(current))current?.doc?.prepareSelectedNativeSave?.();
  if(added.some(j=>j.error)){
    status(added.filter(j=>j.error).map(j=>j.file.name+'：'+j.error).join('；'),!added.some(j=>j.doc||j.earlyDraft));
  }else{const count=added.reduce((a,j)=>a+(j.doc?.sections.length??j.earlyDraft?.prior.body.length??0),0);status('讀到 '+added.length+' 份、'+count+' 個頁面／區塊。'+(session?'可以開始。':'先比對已驗詞句，有新內容才啟動本機翻譯引擎。'));}
  if(fullSopOffline)return added[0]??null;
  if(!$('auto-start').checked||$('page-step').checked||!added.some(j=>j.doc))return;
  const eligible=added.filter(j=>j.doc);
  if(eligible.every(readyDocument)){
    if(eligible.every(originalOnlyCurrent)){status('原文無需翻譯；直接預覽或儲存原格式，未進行辨識或翻譯。');return;}
    for(const job of eligible){startPublicFor(job);queuePublicMaintenance(job);if(job.historyLegacy||job.officeDraftRefreshed||job.storedDraftRepaired||job.resumed&&!job.historyRestored)await saveHistory(job);if(job.storedDraftRepaired)await saveRepeat(job);}
    status(eligible.some(j=>j.sourceConflictReconciled)?'已沿用核對過的頁面；品名依原文翻譯，料號與數值照錄，請查看需要核對的段落。':eligible.every(j=>j.bundledDraftRevision)?'已直接沿用內建同版正文與圖字草稿，未重新翻譯或辨識。未確認圖字仍保留原圖。':eligible.every(j=>j.publicResultRevision)?(eligible.some(j=>j.incomplete)?'已套用網站已校對內容；有些段落仍需完成中文核對，請查看提示。':'已直接顯示網站內建的已校對譯文，未重新翻譯或辨識。'):'已沿用這份原檔上次的本機翻譯結果，未重新翻譯或辨識。仍有未確認的內容時，請核對原文。');
    for(const job of eligible)if(/^[a-f0-9]{64}$/u.test(job.doc?.fileDigest??'')){
      job.associationBatchTerminalCurrent=captureAssociationBatchTerminalCurrent(job);
      job.associationBatchTerminal={edition:job.doc.fileDigest,historySaved:false,state:'reused-no-fresh-translation',batch:null};
      if(job===current)updateAssociationBatchTerminal(job);
    }
    if(eligible.includes(current)&&readyDocument(current))current?.doc?.prepareReadyNativeSave?.();
    openPdfPreview(current,{automatic:true});return;
  }
  $('repeat-note').textContent=current?.pageReuse?(current.pageReuse.contextChanged?'找到 '+current.pageReuse.count+' 頁原文相符，將重新核對語意；通過才沿用。':'依頁面內容找到 '+current.pageReuse.count+' 頁可沿用；只重做不同的頁面。'):repeatOption.checkbox.checked?'這次未找到相符的暫存，才會處理未有結果的文件。':'同檔暫存未開啟。需要跨次省下翻譯與圖字辨識時，可開啟上方同檔快速再開。';
  await runBatch(eligible);
}
// Local integration: resume explicitly selected missing pages from exact
// installed originals supplied by the caller, through normal upload/restore.
// No new source or arbitrary external URL is accepted; omitted pages never
// count as rendered/complete. Normal file selection remains unchanged.
if(!__LITE__&&!fullSopOffline&&!syntheticPublic)Object.defineProperty(window,'requestRetainedPreviewPages',{configurable:false,value:async (entries,{capturePage,checkpointPage}={})=>{
 if(!Array.isArray(entries)||!entries.length||loading||running||activeBatch||!$('auto-start').checked||$('page-step').checked||capturePage!==undefined&&typeof capturePage!=='function'||checkpointPage!==undefined&&typeof checkpointPage!=='function')return false;
 const plans=new Map();
 for(const e of entries){const file=e?.file;if(!(file instanceof File)||plans.has(file))return false;
  const plan=retainedPreviewPagePlan({sha:e.sha,bytes:file.size,documentPages:e.documentPages,pages:e.pages,verifyOrigin:verifiedCanonicalPublicSourceOrigin});
  if(!plan)return false;plans.set(file,plan);
 }
 if(capturePage)for(const plan of plans.values())if(!publisherPageCapture.register(plan,capturePage))return false;
 if(checkpointPage)for(const plan of plans.values())if(!publisherPageCapture.registerCheckpoint(plan,checkpointPage))return false;
 await addFiles([...plans.keys()],{previewPlans:plans});return true;
}});
function queuePublicMaintenance(job,section,drafts=[]){
 if(fullSopOffline||syntheticPublic||!section||!drafts.length||documentDisallowsEgress(job)||!$('public-auto').checked)return;
 const failed=drafts.filter(({a,remembered,builtinText,autoHit,reviewedPairReceipt,priorSeedReceipt})=>a?.untranslated===true&&remembered==null&&builtinText==null&&autoHit==null&&!reviewedPairReceipt&&!priorSeedReceipt&&!a.sourceConflict&&!a.pageBoundRecovery&&
  !a.historicalSourceOnly&&!a.privateReviewedSlot&&!a.publicTechnicalToken&&!a.sourceFilenameFooter&&!a.reviewedPair&&!a.nativeContinuedParagraph&&!a.nativeSplitClip&&!a.nativeRawReconstructedBody&&!a.nativeClosedLabelGroup&&!a.nativeClosedStepBody&&!a.nativeOldProcedureCell);
 if(!failed.length)return;
 startPublicFor(job,failed);
 const doc=job.doc,known=termsFor(job),modern=new Set();
 for(const {u,a} of failed){
  const dispatched=publicCatalog.researchCurrent({job,section,unit:u,failed:a,known,current:()=>jobs.includes(job)&&job.doc===doc&&!cancelled,
   originCurrent:()=>!!readOrdinaryPublicLayoutOrigin(doc,job.file)});
  if(dispatched)modern.add(u.text);
 }
 // Distinct independently verified technical term candidates keep their
 // exact specialized reference path. A legacy exact registered excerpt
 // whose newer generic origin/claim is unavailable still needs its own
 // authorized public bibliography; do not dispatch the same generic
 // query twice when the modern route already admitted it.
 if(verifiedPublicSource(doc.fileDigest))for(const candidate of choosePublicResearchExcerpts(doc.fileDigest,doc.sections,section.p,failed))if(candidate.discoverTerm||!modern.has(candidate.text))void publicCatalog.searchExcerpt(candidate);
}
// A translated page is already independently sealed before this call.
// Keep only private current proofs until the next existing inference batch
// boundary; commit to the existing CAS before dispatching another batch.
const contextualLearningQueues=new WeakMap();
// Immediate exact owner tokens are already semantically approved. Keep the
// recovery journal durable before any sibling settles; active inference
// keeps its immutable memory snapshot until the existing CAS boundary.
const immediateContextualTokens=new WeakMap();
async function collectImmediateContextualOwner(job,input,receipt,target){
 if(!contextualLearningEnabled(job)||!automaticMemoryBasis)return false;
 const {doc,page,unit}=input,ordinal=doc.sections[page-1].units.indexOf(unit),source=unit.orig;
 const live=()=>contextualLearningEnabled(job)&&input.current()&&!!readImmediateTranslationAssociationOwner(receipt,{doc,page,ordinal,unit,source,target});
 if(!live())return false;
 const token=await prepareVerifiedContextualLearning({...input,current:live},{target,immediateOwnerReceipt:receipt});
 if(!token||!live())return false;
 const durable=await retainPendingVerifiedAssociation(pendingAssociationStorage(),token);
 if(!durable||!live())return false;
 let records=immediateContextualTokens.get(job);if(!records){records=new Map();immediateContextualTokens.set(job,records);}
 records.set(unit,{token,receipt,target});
 // Keep the durable journal available immediately. Admit the token to
 // the active global CAS only at its own ordered page publication, so
 // speculative later page/group memory leases are not invalidated early.
 return true;
}

async function collectImmediateContextualWhole(job,input,reading){
 if(!contextualLearningEnabled(job)||!automaticMemoryBasis||!input.current())return false;
 const token=await prepareVerifiedContextualGroupLearning(input,{target:reading.text,immediateReading:reading});
 if(!token||!input.current()||!await retainPendingVerifiedAssociation(pendingAssociationStorage(),token)||!input.current())return false;
 let records=immediateContextualTokens.get(job);if(!records){records=new Map();immediateContextualTokens.set(job,records);}
 records.set('group:'+input.page+':'+input.ordinals.join(','),{token,target:reading.text});
 // Keep the durable journal available immediately. Admit the token to
 // the active global CAS only at its own ordered page publication, so
 // speculative later page/group memory leases are not invalidated early.
 return true;
}
function pendingAssociationStorage(){try{return globalThis.localStorage;}catch{return null;}}
function contextualLearningEnabled(job){return !fullSopOffline&&!syntheticPublic&&!job.syntheticBinding&&memoryOption.checkbox.checked&&!cancelled&&jobs.includes(job)&&job.doc?.renderComparison&&!job.publicResultRevision&&!job.error;}
async function collectCommittedContextualPage(job,entry,page,sourceProof,revision){
 if(!contextualLearningEnabled(job)||!automaticMemoryBasis||job.sections[page-1]!==entry)return;
 const doc=job.doc,section=doc.sections[page-1],epoch=memoryEpoch,profile=job.profile,scope=memoryScopeFor(job),exactScope=fileCorrectionScope(scopeFor(job),doc.fileDigest),catalog=job.docConsumables,refs=corrections,bytes=serializeCorrections(refs),terms=termsFor(job),termBytes=JSON.stringify([...terms]),glossary=activeGlossary(job),session=job.sessionContextualEntries,sessionStamp=JSON.stringify(session??null);
 let valid=true;const current=()=>{if(!valid)return false;try{const rev=coverageRevision(job);return valid=contextualLearningEnabled(job)&&memoryEpoch===epoch&&job.doc===doc&&doc.sections[page-1]===section&&job.sections[page-1]===entry&&job.profile===profile&&scope===memoryScopeFor(job)&&exactScope===fileCorrectionScope(scopeFor(job),doc.fileDigest)&&job.docConsumables===catalog&&corrections===refs&&serializeCorrections(corrections)===bytes&&activeGlossary(job)===glossary&&JSON.stringify([...termsFor(job)])===termBytes&&job.sessionContextualEntries===session&&JSON.stringify(session??null)===sessionStamp&&Array.isArray(rev)&&Array.isArray(revision)&&rev.length===revision.length&&rev.every((v,i)=>v===revision[i]);}catch{return valid=false;}};
 const blocked=u=>reviewedMemoryOverride(job,u)||!!sourceConflictFor(u.text,catalog,terms)||reviewedMemoryOverridePresent(activePrivateEntriesFor(job),scope,exactScope,u.text)||findScopedCorrection(refs,scope,u.text)!==null||findScopedCorrection(refs,exactScope,u.text)!==null;
 const rows=currentContextualLearningRows(doc,entry,page),groups=[...readCommittedExactSupplementalGroups({doc,body:entry}),...currentNativeWholeContextualLearningRows(doc,entry,page)];if((!rows.length&&!groups.length)||!current())return;
 const queue=contextualLearningQueues.get(job)??[];contextualLearningQueues.set(job,queue);
 const context=maintenanceRenderingContext(doc,page-1,chamberScopeFor(job),undefined,job.cassetteFeedContext,job.automaticScope);
 for(const row of rows){if(!current())return;const u=section.units[row.unit];
  const immediate=immediateContextualTokens.get(job)?.get(u);if(immediate?.target===row.translation&&readVerifiedContextualLearning(immediate.token)){if(!queue.includes(immediate.token))queue.push(immediate.token);continue;}
  const existingGenericMemory=()=>{const existingRows=automaticMemory,existingBytes=serializeAutomaticMemory(existingRows),existingBasis=automaticMemoryBasis;
   let memoryLive=true;return {rows:existingRows,current:()=>memoryLive=memoryLive&&automaticMemory===existingRows&&automaticMemoryBasis===existingBasis&&serializeAutomaticMemory(existingRows)===existingBytes};};
  const token=await prepareVerifiedContextualLearning({doc,page,unit:u,profile,terms,context,sourceProof,readRevision:()=>coverageRevision(job),current,blocked:()=>blocked(u),existingGenericMemory},{entry,target:row.translation});
  if(token&&current())queue.push(token);
 }
 for(const group of groups){
  if(!current()||!group.current())return;
  const immediate=immediateContextualTokens.get(job)?.get('group:'+page+':'+group.ordinals.join(','));if(immediate?.target===group.target&&readVerifiedContextualLearning(immediate.token)){if(!queue.includes(immediate.token))queue.push(immediate.token);continue;}
  const groupBlocked=(u,source)=>blocked(u)||!!sourceConflictFor(source,catalog,terms)||reviewedMemoryOverridePresent(refs,scope,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(job),scope,exactScope,source)||findScopedCorrection(refs,scope,source)!==null||findScopedCorrection(refs,exactScope,source)!==null;
  const token=await prepareVerifiedContextualGroupLearning({doc,page,ordinals:group.ordinals,source:group.source,profile,terms,context,sourceProof,readRevision:()=>coverageRevision(job),current,blocked:groupBlocked},{body:entry,target:group.target,...(group.sourceOnly===true?{committedSupplemental:group}:{})});
  if(token&&current()&&group.current())queue.push(token);
 }
}
const contextualFlushes=new WeakMap(),contextualRetryTimers=new WeakMap();
// Only actual fresh generic keys inserted by this job's early durable CAS.
const incrementalGenericReceipts=new WeakMap();
function scheduleContextualRetry(job){
 if(contextualRetryTimers.has(job)||!contextualLearningEnabled(job))return;
 const queue=contextualLearningQueues.get(job),id=setTimeout(()=>{contextualRetryTimers.delete(job);if(contextualLearningQueues.get(job)===queue&&contextualLearningEnabled(job))void flushCommittedContextualPages(job,false);},1000);
 contextualRetryTimers.set(job,id);
}
async function flushCommittedContextualPages(job,allowDelayedRetry=true){
 if(contextualFlushes.has(job))return contextualFlushes.get(job);
 const work=flushCurrentContextualQueue(job,allowDelayedRetry);contextualFlushes.set(job,work);
 try{return await work;}finally{if(contextualFlushes.get(job)===work)contextualFlushes.delete(job);}
}
// Pending recovery storage is keyed by exact scope-derived association
// key and target SHA. Multiple independently current occurrences of that
// same pair need only one retain/clear operation. Keep every occurrence
// private and recheck every token; different targets for one key remain
// distinct so the existing conflict mechanism is unchanged.
async function settleExactPendingAssociationBatch(tokens,action){
 const results=tokens.map(()=>false),groups=new Map();
 for(const [i,token] of tokens.entries()){
  const row=readVerifiedContextualLearning(token);if(!row)continue;
  // Already durable generic actions are metadata-only CAS updates. Never
  // persist a recovery proposal that could recreate a removed/blocked key.
  if(row.existingGenericOnly){results[i]=true;continue;}
  let targets=groups.get(row.key);if(!targets){targets=new Map();groups.set(row.key,targets);}
  let group=targets.get(row.text);if(!group){group=[];targets.set(row.text,group);}
  group.push({i,token,row});
 }
 const distinct=[...groups.values()].flatMap(m=>[...m.values()]);
 await Promise.all(distinct.map(async group=>{
  const first=group.find(x=>readVerifiedContextualLearning(x.token)===x.row);
  if(!first||await action(first.token)!==true)return;
  for(const x of group)results[x.i]=readVerifiedContextualLearning(x.token)===x.row;
 }));
 return results;
}
async function flushCurrentContextualQueue(job,allowDelayedRetry){
 const queue=contextualLearningQueues.get(job);if(!queue?.length||!contextualLearningEnabled(job)||!automaticMemoryBasis)return;
 const epoch=memoryEpoch,tokens=queue.filter(t=>readVerifiedContextualLearning(t)!==null);
 if(!tokens.length){contextualLearningQueues.delete(job);return;}
 const lease=()=>contextualLearningEnabled(job)&&memoryEpoch===epoch&&contextualLearningQueues.get(job)===queue&&tokens.every(t=>readVerifiedContextualLearning(t)!==null);
 if(!lease())return;
 const retained=await settleExactPendingAssociationBatch(tokens,t=>retainPendingVerifiedAssociation(pendingAssociationStorage(),t));
 if(!lease())return;job.contextualPendingNotDurable=retained.some(x=>!x);
 let capacity=false;
 try{
 for(let attempt=0;attempt<2;attempt++){
  const base=automaticMemory,bytes=automaticMemoryStoredBytes,basis=automaticMemoryBasis;
  if(!basis)return;const allowed=()=>lease()&&automaticMemory===base&&automaticMemoryStoredBytes===bytes&&automaticMemoryBasis===basis;
  if(!allowed())return;let report;
  const qaWrite=typeof authorizedFreshQaCapture==='function'&&authorizedFreshQaCapture(job)?freshQaAutomaticProvenance.stage(base,true,bytes):null;
  const next=learnVerifiedContextualTranslations(base,tokens,{allowed,onReport:r=>{report=r;},onVerifiedRow:qaWrite?.observe});
  if(!allowed())return;capacity=!!report?.capacityHeld;
  const exact=serializeAutomaticMemory(next);
  const publish=async (changed,observedBytes,ownWriteConfirmed=false)=>{
   if(!allowed())return;
   const resolved=tokens.filter(t=>verifiedContextualAssociationResolved(next,t));
   const fresh=changed&&ownWriteConfirmed?captureFreshGenericAssociationReceipts({base,next,tokens:resolved,read:readVerifiedContextualLearning,active:allowed,serialize:serializeAutomaticMemory,beforeBytes:bytes,observedBytes,ownWriteConfirmed}):[];
   if(!allowed())return;
   const stored=changed?exact:bytes;automaticMemory=next;automaticMemoryStoredBytes=stored;
   const confirmed=await settleExactPendingAssociationBatch(resolved,t=>clearResolvedPendingVerifiedAssociation(pendingAssociationStorage(),next,t));
   if(!lease()||automaticMemory!==next||automaticMemoryStoredBytes!==stored)return;
   for(let i=queue.length-1;i>=0;i--)if(resolved.includes(queue[i]))queue.splice(i,1);
   if(!queue.length){contextualLearningQueues.delete(job);job.contextualPendingNotDurable=false;}
   if(report){
    const prior=job.contextualBatchSummary,previous=incrementalGenericReceipts.get(job);
    job.contextualBatchSummary={...Object.fromEntries(Object.keys(report).map(k=>[k,(prior?.[k]??0)+report[k]])),durableReadback:true,changed};
    const records=new Map((previous&&previous.summary===prior?previous.records:[]).map(r=>[r.key,r]));
    for(const r of fresh)if(!records.has(r.key))records.set(r.key,r);
    if(records.size)incrementalGenericReceipts.set(job,Object.freeze({summary:job.contextualBatchSummary,records:Object.freeze([...records.values()])}));
    else incrementalGenericReceipts.delete(job);
   }
   if(confirmed.some(x=>!x))job.contextualPendingNotDurable=true;queueFolderBackup();refreshMemory();
  };
  // An unchanged in-memory ledger is not a fresh durable readback. Check
  // it against the actual existing local record before clearing intent.
  if(next===base){try{const durable=await vettedMemory.start(),data=durable?.data;if(!allowed()||durable.cleared||data?.corrections!==basis.corrections||data?.glossary!==basis.glossary)return;
   if(data.automatic===bytes){await publish(false,data.automatic);return;}
   const fresh=readAutomaticMemory(data.automatic);if(typeof data.automatic!=='string'||data.automatic!==''&&serializeAutomaticMemory(readAutomaticMemory(data.automatic,{auditHistoricalShape:true}))!==data.automatic)return;
   automaticMemory=fresh;automaticMemoryStoredBytes=data.automatic;continue;
   }catch{return;}}
  try{
   const readback=await vettedMemory.save({automatic:exact},{allowed,expected:{automatic:bytes,corrections:basis.corrections,glossary:basis.glossary},onOwnAutomaticReadback:qaWrite?receipt=>qaWrite.commitOwnReadback({next,receipt}):null,onOwnAutomaticReadbackRefusal:qaWrite?.noteWriterRefusal});
   if(readback?.data?.automatic===exact&&allowed()){await publish(true,readback.data.automatic,true);return;}
  }catch{}
  if(!allowed())return;
  try{
   const durable=await vettedMemory.start(),data=durable?.data;
   if(!allowed()||durable.cleared||data?.corrections!==basis.corrections||data?.glossary!==basis.glossary)return;
   if(data.automatic===exact){await publish(true,data.automatic);return;}
   const fresh=readAutomaticMemory(data.automatic);if(typeof data.automatic!=='string'||data.automatic!==''&&serializeAutomaticMemory(readAutomaticMemory(data.automatic,{auditHistoricalShape:true}))!==data.automatic)return;
   automaticMemory=fresh;automaticMemoryStoredBytes=data.automatic;
  }catch{return;}
 }
 }finally{
  if(contextualLearningQueues.get(job)?.length&&contextualLearningEnabled(job)){refreshMemory();if(allowDelayedRetry&&!capacity)scheduleContextualRetry(job);}
 }
}
// The ordinary final learner may find the key already present because the
// earlier page CAS inserted it. Re-attest only those exact fresh generic
// receipts against the real current durable ledger; a hit, retry or restored
// existing row cannot acquire new-pair credit.
async function finalizeIncrementalGenericCompletion(job){
 try{
  const state=incrementalGenericReceipts.get(job),basis=automaticMemoryBasis,epoch=memoryEpoch;
  if(!state?.records?.length||job.contextualBatchSummary!==state.summary||!basis||$('page-step').checked)return;
  let valid=true;
  const active=()=>{try{return contextualLearningEnabled(job)&&memoryEpoch===epoch&&automaticMemoryBasis===basis&&job.contextualBatchSummary===state.summary;}catch{return false;}};
  const current=()=>{if(!valid)return false;const memory=automaticMemory;return valid=active()&&freshGenericAssociationReceiptsCurrent(state.records,memory,readVerifiedContextualLearning,()=>active()&&automaticMemory===memory)&&active()&&automaticMemory===memory;};
  if(!current())return;
  const memory=automaticMemory,bytes=automaticMemoryStoredBytes,prior=job.automaticBatchSummary,priorState=job.associationBatchState;
  const durable=await vettedMemory.start(),data=durable?.data;
  if(!current()||automaticMemory!==memory||automaticMemoryStoredBytes!==bytes||durable?.cleared||data?.automatic!==bytes||data?.corrections!==basis.corrections||data?.glossary!==basis.glossary||serializeAutomaticMemory(memory)!==bytes||job.automaticBatchSummary!==prior||job.associationBatchState!==priorState)return;
  const completionCount=prior?.incrementalNewPairs>0?prior.completionNewPairs:prior?.newPairs;
  const completion=priorState==='readback-confirmed'&&prior?.durableReadback===true&&Number.isSafeInteger(completionCount)&&completionCount>=0?completionCount:0;
  const incremental=state.records.length;
  if(!current())return;
  job.automaticIncrementalCurrent=current;
  job.automaticBatchSummary={...(prior??{}),newPairs:incremental+completion,incrementalNewPairs:incremental,completionNewPairs:completion,durableReadback:true,changed:true};
  job.associationBatchState='readback-confirmed';
 }catch{/* Earlier durable rows remain intact; no terminal credit without proof. */}
}
async function learnFinishedJob(job){
 await flushCommittedContextualPages(job);
 try{
 job.associationBatchState='not-eligible';
 // Native pages carry their own sealed source/target observation. An
 // unrelated unfinished page or image must not withhold an already
 // verified complete sentence. Legacy inputs still require whole readiness.
 const committedReadingAvailable=()=>readyDocument(job)||Boolean(job.doc?.renderComparison&&!job.error&&Array.isArray(job.sections)&&job.sections.length>0&&job.sections.length<=job.doc.sections.length);
 // A restored snapshot is not learning authority. Fresh native pages in a
 // resumed job do have private current receipts; only those rows can enter
 // the exact admission check below. Legacy non-native resumes stay held.
 const resumedWithoutNativeProof=()=>job.resumed&&!job.doc?.renderComparison;
 if(fullSopOffline||!memoryOption.checkbox.checked||!committedReadingAvailable()||cancelled||$('page-step').checked||
    resumedWithoutNativeProof()||job.publicResultRevision)return;
 // Unrelated unbound rows cannot certify a generic scope, but a closed
 // exact original occurrence may have its own independent source proof.
 const typedCandidates=job.doc.renderComparison?job.sections.flatMap((entry,page)=>entry.lines.flatMap((source,unit)=>{
  if(entry.unresolved?.[unit])return [];
  const role=readNativeTypedRole(source);if(!role||automaticReuseSourceEligible(job.automaticScope,source))return [];
  const u=job.doc.sections[page]?.units[unit];
  return role&&u?.text===source&&entry.result[unit]===role.target?[{page,unit,source,translation:role.target}]:[];
 })):[];
 if((!job.autoProposals?.rows.length||!job.automaticScope)&&!typedCandidates.length)return;
 job.associationBatchState='held';
 // A committed reading is ready. If the initial IndexedDB open timed out, reopen
 // once now, without delaying extraction or translation. Do not treat a
 // missing ledger as empty or merge in a different glossary generation.
 if(memoryNeedsRetry){
  memoryNeedsRetry=false;
  if(!await loadVettedMemory({recoverTimeout:true})||!jobs.includes(job)||cancelled||
     !memoryOption.checkbox.checked||!committedReadingAvailable()||activeGlossary(job)!==job.glossary)return;
 }
 const scope=job.automaticScope,manualScope=memoryScopeFor(job),epoch=memoryEpoch;
 const savedState=automaticMemory,savedBytes=automaticMemoryStoredBytes,savedBasis=automaticMemoryBasis;if(!savedBasis)return;
 const terms=termsFor(job),version=activeGlossary(job);
 const candidates=(job.autoProposals?.rows??[]).filter(x=>x.scope===scope&&!job.sections[x.page]?.unresolved?.[x.unit]&&
  job.sections[x.page]?.result[x.unit]===x.translation&&!sourceConflictFor(x.source,job.docConsumables,terms)&&
  !findScopedCorrection(corrections,manualScope,x.source));
 const admission=job.doc.renderComparison?translationAssociationProposalsCurrent(job.doc,job.sections,candidates):null;
 const proposals=admission?candidates.filter((_x,i)=>admission[i]===true):candidates;
 const typedAdmission=typedCandidates.length<=512?translationAssociationProposalsCurrent(job.doc,job.sections,typedCandidates):[];
 const typedRows=typedCandidates.filter((_x,i)=>typedAdmission[i]===true);
 if(!proposals.length&&!typedRows.length){job.associationBatchState='no-current-proposals';return;}
 const doc=job.doc,sections=doc.sections,output=job.sections,correctionSnapshot=corrections,correctionBytes=serializeCorrections(corrections);
 const catalog=job.docConsumables,termSnapshot=JSON.stringify([...terms]),profile=job.profile,edition=doc.fileDigest;
 const chamberScope=chamberScopeFor(job),cassetteFeedContext=job.cassetteFeedContext;
 const currentSource=proposals.length?captureAutomaticSourceGraph(doc,scope):null;if(proposals.length&&!currentSource)return;
 const baseAllowed=()=>{try{return memoryEpoch===epoch&&automaticMemory===savedState&&automaticMemoryStoredBytes===savedBytes&&automaticMemoryBasis===savedBasis&&jobs.includes(job)&&memoryOption.checkbox.checked&&!cancelled&&
   committedReadingAvailable()&&!$('page-step').checked&&!resumedWithoutNativeProof()&&!job.publicResultRevision&&job.doc===doc&&doc.fileDigest===edition&&doc.sections===sections&&job.sections===output&&(!proposals.length||currentSource())&&
   job.automaticScope===scope&&chamberScopeFor(job)===chamberScope&&job.cassetteFeedContext===cassetteFeedContext&&memoryScopeFor(job)===manualScope&&job.profile===profile&&activeGlossary(job)===version&&
   corrections===correctionSnapshot&&serializeCorrections(corrections)===correctionBytes&&job.docConsumables===catalog&&JSON.stringify([...termsFor(job)])===termSnapshot&&
   proposals.every(x=>sections[x.page]?.units[x.unit]?.text===x.source&&output[x.page]?.lines[x.unit]===x.source&&output[x.page]?.result[x.unit]===x.translation&&!output[x.page]?.unresolved?.[x.unit]&&!sourceConflictFor(x.source,catalog,terms)&&!findScopedCorrection(corrections,manualScope,x.source))&&(!doc.renderComparison||(()=>{const checks=translationAssociationProposalsCurrent(doc,output,proposals);return checks.length===proposals.length&&checks.every(Boolean);})());}catch{return false;}};
 if(!baseAllowed())return;
 const typedTokens=[],typedProofRows=[],typedSource=typedRows.length?captureDocumentSourceContext(doc):null,typedRevision=typedRows.length?coverageRevision(job):null;
 const typedBlocked=u=>reviewedMemoryOverride(job,u)||Boolean(sourceConflictFor(u.text,catalog,terms))||findScopedCorrection(corrections,manualScope,u.text)!==null||findScopedCorrection(corrections,fileCorrectionScope(scopeFor(job),edition),u.text)!==null;
 for(const row of typedRows){
  if(!baseAllowed())return;
  const u=sections[row.page]?.units[row.unit],entry=output[row.page],sourceContext=typedSource&&captureImageCoverageContext(doc,row.page+1,typedRevision,typedSource);
  const context=maintenanceRenderingContext(doc,row.page,chamberScope,undefined,cassetteFeedContext,scope);
  const typed=sourceContext&&await prepareNativeTypedOccurrence({doc,page:row.page+1,unit:u,profile,terms,context,sourceContext,readRevision:()=>coverageRevision(job),
   current:()=>baseAllowed()&&output[row.page]===entry&&entry.result[row.unit]===row.translation&&!entry.unresolved?.[row.unit]&&translationAssociationProposalsCurrent(doc,output,[row])[0]===true,blocked:()=>typedBlocked(u)});
  if(typed){typedTokens.push(typed);typedProofRows.push(row);}
 }
 // All typed capabilities and the original generic source gate are checked
 // before the one existing compare-and-swap write. No separate ledger.
 const allowed=()=>baseAllowed()&&typedTokens.every(t=>readNativeTypedOccurrence(t)!==null)&&(!typedProofRows.length||(()=>{const checks=translationAssociationProposalsCurrent(doc,output,typedProofRows);return checks.length===typedProofRows.length&&checks.every(Boolean);})());
 if(!allowed()||!proposals.length&&!typedTokens.length){job.associationBatchState='no-current-proposals';return;}
 let batchReport=null,typedReport=null;
 const qaWrite=typeof authorizedFreshQaCapture==='function'&&authorizedFreshQaCapture(job)?freshQaAutomaticProvenance.stage(savedState,true,savedBytes):null;
 const ordinary=proposals.length?await learnFinishedTranslations(savedState,proposals,{completed:true,allowed,completeBatch:true,sourceGuard:currentSource,onReport:r=>{batchReport=r;},onVerifiedRow:qaWrite?.observe,verify:(source,translation,row)=>
    verifyAutomaticRelation(source,translation,terms,maintenanceRenderingContext(doc,row.page,chamberScope,undefined,cassetteFeedContext,scope))}):savedState;
 const memory=typedTokens.length?learnNativeTypedOccurrenceTranslations(ordinary,typedTokens,{allowed,onReport:r=>{typedReport=r;},onVerifiedRow:qaWrite?.observe}):ordinary;
 if(typedReport)batchReport=Object.fromEntries(Object.keys(typedReport).map(k=>[k,(batchReport?.[k]??0)+typedReport[k]]));
 if(!allowed())return;
 if(memory===savedState){if(batchReport){job.automaticBatchSummary={...batchReport,durableReadback:false,changed:false};job.associationBatchState='unchanged';}return;}
 try{
  // Existing CAS save performs independent readback. No changes to manual
  // corrections, source-bound bundled entries, storage cap or permission.
  const exact=serializeAutomaticMemory(memory),readback=await vettedMemory.save({automatic:exact},{allowed,expected:{automatic:savedBytes,corrections:savedBasis.corrections,glossary:savedBasis.glossary},onOwnAutomaticReadback:qaWrite?receipt=>qaWrite.commitOwnReadback({next:memory,receipt}):null,onOwnAutomaticReadbackRefusal:qaWrite?.noteWriterRefusal});if(readback?.data?.automatic!==exact)return;queueFolderBackup();if(allowed()&&automaticMemory===savedState){automaticMemory=memory;automaticMemoryStoredBytes=exact;refreshMemory();if(batchReport){job.automaticBatchSummary={...batchReport,durableReadback:true,changed:true};job.associationBatchState='readback-confirmed';}}}
 catch{/* Manual corrections and the current translation are untouched. */}
 }finally{if(job.contextualBatchSummary?.durableReadback===true)await finalizeIncrementalGenericCompletion(job);}
}
// A private lease exists only while the body scheduler is at an actual
// committed-page boundary. It shares the active batch/abort controller and
// exact queue; it cannot start a second translation or recognition worker.
const bodyFigureInterleaves=new WeakMap(),bodyFigureStageBuffers=new WeakMap();
function ordinaryReadyFigureForAhead(j,page,data){
 return Array.isArray(data?.labels)&&!data.savedSection&&!data.labelConfirmation&&
  !data.sourceCoverage?.ownerContinuation?.completed&&!data.sourceCoverage?.maskedOwnerGap&&!data.reviewedPhotoOnly&&!data.wordmark&&
  !reviewedNativeOcrPage(j,page)&&!isPublicTechnicalImagePage(j,page)&&!bulkClaimAt(j,page).length&&!graphicSourceUnknownAt(j.doc.fileDigest,page);
}
// Legacy name retained for the active body scheduler. Every body-committed
// ordinary source page may now consume ready OCR, not just the selected UI
// page. Actual model transport is idle at the call sites. An ahead reading
// remains private until all preceding exact source pages commit.
async function consumeReadySelectedFigureDuringBody(j,signal,prefetch,batch){
 try{
  if(!prefetch||prefetch.ownedBy(j)!==true||pendingImagePrefetch!==prefetch||activeBatch!==batch||!batch||running!==j||halt?.signal!==signal||signal.aborted||cancelled||!j.doc?.scanIllustrations||j.doc.hasEnglish===false||$('page-step').checked)return false;
  const doc=j.doc,stamp=activeGlossary(j),first=j.imageGlossary===stamp?j.imageSections.length+1:1,last=j.sections.length;
  if(last<first)return false;
  let consumed=false;
  // Iterate only actual completed body pages; no wait for a missing source,
  // no second model/recognition session and no fixed content-count ceiling.
  const attempted=new Set();
  for(;;){
   if(signal.aborted||cancelled||activeBatch!==batch||pendingImagePrefetch!==prefetch||running!==j||j.doc!==doc||activeGlossary(j)!==stamp||prefetch.ownedBy(j)!==true)return consumed;
   const cursor=j.imageGlossary===stamp?j.imageSections.length+1:1;
   const page=prefetch.readyPages().find(p=>p>=cursor&&p<=last&&!attempted.has(p));
   if(page===undefined)break;attempted.add(page);
   const staged=bodyFigureStageBuffers.get(prefetch);
   if(page<cursor||staged?.job===j&&staged.doc===doc&&staged.stamp===stamp&&staged.sections===j.imageSections&&staged.batch===batch&&staged.buffer.has(page)||!prefetch.hasReady(page))continue;
   const entry=j.sections[page-1],native=doc.sections[page-1];
   if(!entry||native?.p!==page)continue;
   const selected=j===current&&compareJob===j&&Number($('pdf-compare-page').value)===page&&previewPageWaitingForImages(j,page);
   const ordinaryOnly=page!==cursor||!selected;
   const bodyLines=entry.lines,bodyTargets=entry.result,bodyState=JSON.stringify([bodyLines,bodyTargets,entry.unresolved]),sourceState=JSON.stringify(nativeSourceGraph(native));
   let durable=true,valid=true,token=null;
   const durableCurrent=()=>{try{return durable=durable&&activeBatch===batch&&pendingImagePrefetch===prefetch&&!signal.aborted&&!cancelled&&j.doc===doc&&activeGlossary(j)===stamp&&j.sections[page-1]===entry&&doc.sections[page-1]===native&&entry.lines===bodyLines&&entry.result===bodyTargets&&JSON.stringify([bodyLines,bodyTargets,entry.unresolved])===bodyState&&JSON.stringify(nativeSourceGraph(native))===sourceState;}catch{return durable=false;}};
   const live=()=>{try{return valid=valid&&durableCurrent()&&(!token||bodyFigureInterleaves.get(token)?.live===live)&&prefetch.current()===true&&prefetch.ownedBy(j)===true&&running===j&&halt?.signal===signal&&!signal.aborted&&!cancelled&&durableCurrent();}catch{return valid=false;}};
   if(!live())continue;token=Object.freeze({});bodyFigureInterleaves.set(token,{job:j,doc,page,prefetch,signal,live,durableCurrent,ordinaryOnly});
   try{if(await translateImages(j,prefetch,{bodyInterleave:token})===true)consumed=true;}finally{bodyFigureInterleaves.delete(token);}
  }
  return consumed;
 }catch{return false;}
}
// Multi-document batch: ready committed body pages acquire independent
// figure work immediately. A shared adaptive OCR resource lane opens only
// for a document that has a real next body page. Reuse the same native OCR
// session for every contiguous page ready while this worker is active.
function createMultiReadyFigureCoordinator(batch,eligible,signal){
 const sourceJobs=eligible.filter(job=>job.doc?.scanIllustrations&&Array.isArray(job.doc.sections)&&job.doc.sections.length);if(!sourceJobs.length)return null;
 const ready=job=>{
  if(!sourceJobs.includes(job)||!jobs.includes(job)||!job.doc?.scanIllustrations||job.doc.hasEnglish===false||job.translationError||job.glossary!==activeGlossary(job))return null;
  const cursor=job.imageGlossary===activeGlossary(job)?job.imageSections.length+1:1;
  return cursor<=job.sections.length&&cursor<=job.doc.sections.length?cursor:null;
 };
 const options=documentResourceOptions(sourceJobs),recognition=sourceJobs.map(job=>sourceImageRecognitionWorkload(job.doc,1,job.doc.sections.length)),pages=sourceJobs.reduce((n,j)=>n+j.doc.sections.length,0);
 const controller=createImageWorkController({...options,bytes:Math.max(1,options.bytes),pages,recognitionWorkload:recognition.every(Boolean)?recognition.flat():null,signal});
 const batchCurrent=()=>activeBatch===batch&&halt?.signal===signal&&!signal.aborted&&!cancelled;
 const run=async(job,first)=>{
  const doc=job.doc;earlyImageWorkOwners.add(job);
  try{return await withDocumentOCR(job,signal,async ocr=>{
   let completed=false;
   for(let page=first;Number.isSafeInteger(page)&&page>0&&batchCurrent()&&job.doc===doc&&ready(job)===page;page=ready(job)){
    const body=job.sections[page-1],native=doc.sections[page-1],stamp=activeGlossary(job),bodyStamp=JSON.stringify([body.lines,body.result,body.unresolved]),sourceStamp=JSON.stringify(nativeSourceGraph(native));
    let valid=true,token;
    const durableCurrent=()=>{try{return valid=valid&&batchCurrent()&&job.doc===doc&&jobs.includes(job)&&activeGlossary(job)===stamp&&job.sections[page-1]===body&&doc.sections[page-1]===native&&JSON.stringify([body.lines,body.result,body.unresolved])===bodyStamp&&JSON.stringify(nativeSourceGraph(native))===sourceStamp;}catch{return valid=false;}};
    const live=()=>!ocr.signal.aborted&&durableCurrent()&&earlyImageWorkOwners.has(job)&&bodyFigureInterleaves.get(token)?.live===live;
    token=Object.freeze({});bodyFigureInterleaves.set(token,{job,doc,page,prefetch:null,signal,live,durableCurrent,ocr});
    let ok=false;try{ok=await translateImages(job,null,{bodyInterleave:token})===true;}finally{bodyFigureInterleaves.delete(token);}
    if(!ok||job.imageSections.length<page)return {completed,heldPage:page};completed=true;
   }
   return {completed};
  });}finally{earlyImageWorkOwners.delete(job);showQueue();setButtons();scheduleOrdinaryVisualCompletion();}
 };
 return createReadyDocumentImageWork({controller,ready,costAt:(job,page)=>imagePageWorkCost(job.doc,page,job.reviewedPhotoOnly?.has(page)),work:run,current:batchCurrent,externalBytes:()=>ordinaryVisualActiveResources.bytes+bodyWorkOwners.size*64*1024*1024,onActive:resources=>{earlyImageWorkResources=resources;scheduleOrdinaryVisualCompletion();}});
}
const pendingOnlineImageDrafts=new WeakMap(),pendingLocalImageDrafts=new WeakMap();
// A committed local model reading is retained as a separate review-only
// relation. Nothing here sets verified memory, paint permission or a target
// on a different source. The per-document history remains independently saved.
async function noteLocalObservedDraftCandidates(j,{doc,section,ordinal,unit,imageOwner,sourceProof,current:sourceCurrent,terms,maintenance=false}){
 const source=unit?.text,scope=j.automaticScope,area=imageOwner?'figure':'body',profile=j.profile;
 if(fullSopOffline||syntheticPublic||!memoryOption.checkbox.checked||!scope||!sourceProof||!onlineDraftMemory.some(r=>r.kind==='local-observed-v1'&&r.status==='draft'&&r.source===source&&r.scope===scope&&r.profile===profile&&r.area===area))return;
 const snapshot=onlineDraftMemory,live=()=>sourceCurrent()&&onlineDraftMemory===snapshot&&memoryOption.checkbox.checked;
 const token=await captureLocalObservedDraftContext({doc,section,ordinal,unit,imageOwner,scope,profile,sourceProof,readRevision:()=>coverageRevision(j),current:live});
 const candidates=token&&await localObservedDraftCandidates(snapshot,token,terms,{current:live,maintenance,accept:target=>printedNumericInvariant(source,target).exact&&!regionIssues(source,target,maintenance).length&&acceptsApprovedEtchText(source,target)&&acceptsApprovedBrandText(source,target),blocked:source=>Boolean(findScopedCorrection(corrections,memoryScopeFor(j),source)||sourceConflictFor(source,j.docConsumables,terms))});
 if(candidates?.some(r=>r.exactContext)&&live()){j.localObservedDraftHits=(j.localObservedDraftHits??0)+1;if(j===current)$('progress').dataset.localObservedDraftHits=String(j.localObservedDraftHits);}
}
async function collectLocalObservedBodyDrafts(j,doc,section,entry,drafts,proof){
 if(fullSopOffline||syntheticPublic||!memoryOption.checkbox.checked||!proof||!j.automaticScope)return;
 const epoch=memoryEpoch,page=section.p-1,scope=j.automaticScope,profile=j.profile,stamp=activeGlossary(j),terms=termsFor(j);
 let valid=true;const current=()=>valid=valid&&jobs.includes(j)&&j.doc===doc&&doc.sections[page]===section&&j.sections[page]===entry&&memoryEpoch===epoch&&memoryOption.checkbox.checked&&j.automaticScope===scope&&j.profile===profile&&activeGlossary(j)===stamp&&pageSourceContextCurrent(proof,doc,page+1,coverageRevision(j));
 for(const [ordinal,d] of drafts.entries()){
  if(!current())break;
  const unit=section.units[ordinal],target=entry.result[ordinal];
  if(d.localObservedFresh!==true||d.u!==unit||entry.lines[ordinal]!==unit?.text||entry.unresolved?.[ordinal]||typeof target!=='string'||target===unit.text)continue;
  const token=await captureLocalObservedDraftContext({doc,section:page,ordinal,unit,scope,profile,sourceProof:proof,readRevision:()=>coverageRevision(j),current});
  const proposal=token&&await makeLocalObservedDraft(token,target,terms,{current,outputSection:entry,outputOrdinal:ordinal,maintenance:documentMaintenanceFor(doc)});
  if(proposal&&current())(j.localObservedDraftProposals??=[]).push(proposal);
 }
}
async function saveOnlineDraftProposals(j){
 if(fullSopOffline||!memoryOption.checkbox.checked)return;
 const local=(j.localObservedDraftProposals??[]).filter(localObservedDraftProposalCurrent),online=readyDocument(j)?j.onlineDraftProposals??[]:[];
 if(!local.length&&!online.length)return;
 const prior=onlineDraftMemory,epoch=memoryEpoch,combined=mergeOnlineDrafts(prior,[...online,...local]),bytes=serializeOnlineDraftMemory(combined);
 const allowed=()=>memoryOption.checkbox.checked&&memoryEpoch===epoch&&onlineDraftMemory===prior&&jobs.includes(j)&&(!online.length||readyDocument(j))&&local.every(localObservedDraftProposalCurrent);
 if(!allowed())return;
 j.localDraftRetentionHeld=local.some(p=>!combined.some(r=>r.key===p.key&&r.target===p.target));
 if(bytes===serializeOnlineDraftMemory(prior)){refreshMemory();return;}
 try{const readback=await vettedMemory.save({drafts:bytes},{allowed});if(allowed()&&readback?.data?.drafts===bytes){if(authorizedFreshQaCapture(j))for(const row of local)if(row.edition===j.doc.fileDigest&&!prior.includes(row)&&combined.includes(row)&&localObservedDraftProposalCurrent(row))freshQaIssuedDraftRecords.add(row);onlineDraftMemory=combined;j.localObservedDraftProposals=(j.localObservedDraftProposals??[]).filter(p=>!local.includes(p));queueFolderBackup();refreshMemory();}}catch{}
}
async function runBatch(eligible){
  await memoryBootstrap;
  if(loading||running||activeBatch)return;
  for(const job of eligible){if(job.doc?.lazyNativeGeometry&&(!finished(job)||awaitingImages(job))&&!await job.doc.hydrateAllNativePages())return;if(job.doc?.renderComparison)await flushCommittedContextualPages(job);}
  if(loading||running||activeBatch)return;
  let releaseBatch;const batchToken={multiDocument:(eligible.length>1||jobs.some(j=>j.earlyDraft&&!eligible.includes(j)))&&!fullSopOffline&&!syntheticPublic&&!$('page-step').checked,completed:false,success:false,done:new Promise(resolve=>{releaseBatch=resolve;})};activeBatch=batchToken;
  try{
  setButtons();
  for(const job of eligible)if(job.doc&&(!finished(job)||awaitingImages(job)))refreshDocumentCatalog(job);
  if(eligible.includes(current))startPublicFor(current);
  cancelled=false;
  const selectedAtStart=current;
  for(const job of eligible){clearOrdinaryFigureFailure(job);job.localObservedDraftHits=0;job.localDraftRetentionHeld=false;job.associationBatchTerminal=null;job.automaticBatchSummary=null;job.contextualBatchSummary=null;job.postBodyAftercare=null;if(job===current)delete $('progress').dataset.associationBatchTerminal;job.ocrWork=createImageRecognitionCounter();startImagePipelineTiming(job);if(job===current)$('progress').dataset.ocrWork=JSON.stringify(job.ocrWork.snapshot());}
  const j=chooseBatchImagePrefetchOwner(eligible,selectedAtStart,{enabled:!__LITE__&&!batchToken.multiDocument,onePage:$('page-step').checked,finished,awaitingImages});
  const stamp=j&&activeGlossary(j);
  const usePrefetch=!!j;
  const first=usePrefetch&&j.imageGlossary===stamp?j.imageSections.length+1:1;
  if(usePrefetch)j.imageScanned=first-1;
  const prefetch=usePrefetch?prefetchImagePages((emit,signal)=>withDocumentOCR(j,signal,async(ocr)=>{
    if(!prefetch.ownedBy(j))return;
    const last=j.doc.sections.length;
    const readyPhotoPages=[...(j.reviewedPhotoOnly?.keys()??[])].filter(p=>!reviewedNativeOcrPage(j,p)&&!isPublicTechnicalImagePage(j,p)&&!bulkClaimAt(j,p).length),photo=new Set(readyPhotoPages),recognition=sourceImageRecognitionWorkload(j.doc,first,last);
    const scheduler=createImageWorkController({pages:last-first+1,bytes:j.file.size,workload:sourceImageWorkload(j.doc,first,last),recognitionWorkload:recognition?.map((v,i)=>v&&!photo.has(first+i)),memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,signal:ocr.signal}),lanes=scheduler.snapshot().ceiling;
    const costAt=page=>imagePageWorkCost(j.doc,page,photo.has(page)),onLanes=n=>{if(current===j&&n>0)$('progress').dataset.ocrLanes=String(n);};
    if(current===j){$('progress').dataset.ocrLanes=String(scheduler.snapshot().width);
     for(const key of Object.keys($('progress').dataset))if(/^ocrPhase\d+$/u.test(key))delete $('progress').dataset[key];}
    await scanImageGroups((from,to,deliver,stopped,lane)=>scanImageRange(j,from,to,deliver,stopped,ocr,lane),{
      first,last,lanes,controller:lanes>1?scheduler:null,costAt,resources:ocr.resources,releaseResources:ocr.releaseRaster,onLanes,shouldStop:()=>ocr.signal.aborted||!prefetch.ownedBy(j),emitReady:true,
      readyPhotoPages,buffer:emit,
      emit(index,data){
        if(!prefetch.ownedBy(j)||emit(index,data)!==true||!prefetch.ownedBy(j))return;
        j.imageScanned++;
        if(current===j){$('progress').dataset.prefetchedImage=String(index);showImageProgress(j);}
      }
    });
  }),{owner:j}):null;
  pendingImagePrefetch=prefetch;
  const attemptedLearning=new Set(),learnedBodyCurrent=new Map();
  let postBodyLearning=null;
  const aftercarePhase=async (job,name,work)=>{
   const timing=job.postBodyAftercare??=(Object.create(null)),start=performance.now();
   const report=()=>{try{const tab=Array.from(document.querySelectorAll('#queue .doc-tab')).find(x=>x.dataset.job===job.id);if(tab)tab.dataset.postBodyAftercare=JSON.stringify(timing);}catch{/* passive timing must not alter the reading */}};
   timing[name+'StartMs']=Math.max(0,Math.min(600000,Math.round(start)));report();
   try{return await work();}
   finally{timing[name+'Ms']=Math.max(0,Math.min(600000,Math.round(performance.now()-start)));report();}
  };
  const learnCommittedOnce=async job=>{
    if(attemptedLearning.has(job))return;
    attemptedLearning.add(job);
    // The early durable receipt may be displayed only with the exact body
    // generation that was observed at the time of learning. Figures can
    // update their own output without granting changed body source/target.
    const doc=job.doc,body=job.sections;
    const stamp=()=>JSON.stringify(body.map(e=>[e.lines,e.result,e.unresolved]));
    const originalStamp=stamp(),revision=coverageRevision(job);
    const evidence=()=>JSON.stringify(readTranslationAssociationEvidence(doc,body));
    const originalEvidence=doc?.renderComparison?evidence():null;
    const current=()=>{try{const rev=coverageRevision(job);return activeBatch===batchToken&&jobs.includes(job)&&job.doc===doc&&job.sections===body&&stamp()===originalStamp&&Array.isArray(rev)&&Array.isArray(revision)&&rev.length===revision.length&&rev.every((v,i)=>v===revision[i])&&(!doc?.renderComparison||evidence()===originalEvidence);}catch{return false;}};
    await learnFinishedJob(job);
    let valid=current();const summary=job.automaticBatchSummary,state=job.associationBatchState;
    learnedBodyCurrent.set(job,()=>valid=valid&&current()&&job.automaticBatchSummary===summary&&job.associationBatchState===state);
  };
  try{
    await translateJobs(eligible,{bodyFigurePrefetch:prefetch,bodyFigureBatch:batchToken,prepareMultiFigures:batchToken.multiDocument?signal=>createMultiReadyFigureCoordinator(batchToken,eligible,signal):null});
    if(!cancelled)for(const job of eligible)if(job.doc?.lazyNativeGeometry&&(!finished(job)||awaitingImages(job))&&!await job.doc.hydrateAllNativePages())return;
    // The body and ready graphic owners already have independent current
    // source/target seals. A durable association write is not a prerequisite
    // for consuming a genuine prefetched figure. Keep one ordered ledger
    // writer; its source/lexical checks and compare-and-swap stay untouched.
    // All completed work joins before history/terminal Save authorization.
    if(!cancelled)postBodyLearning=(async()=>{
      for(const job of eligible){if(cancelled)break;if(job.doc?.renderComparison)await aftercarePhase(job,'contextualFlush',()=>flushCommittedContextualPages(job));}
      if(!cancelled&&!$('page-step').checked)
       for(const job of eligible){if(cancelled)break;if(job.doc?.renderComparison)await aftercarePhase(job,'bodyLearning',()=>learnCommittedOnce(job));}
    })().then(()=>({ok:true}),error=>({ok:false,error}));
    if($('status').dataset.bad!=='true'&&!cancelled&&!$('page-step').checked)for(const job of eligible.filter(job=>!job.translationError&&awaitingImages(job))){
      if(!batchToken.multiDocument&&job===selectedAtStart&&current!==job)continue;
      await aftercarePhase(job,'figureConsume',()=>translateImages(job,job===j?prefetch:null));
      if(cancelled||$('status').dataset.bad==='true'&&!ordinaryFigureFailureReceipt(job))break;
    }
  }finally{
    await prefetch?.close();
    if(prefetch){bodyFigureStageBuffers.get(prefetch)?.buffer.clear();bodyFigureStageBuffers.delete(prefetch);if(j)clearStagedFigurePreviews(j);}
    if(pendingImagePrefetch===prefetch)pendingImagePrefetch=null;
    const learningSettlement=await postBodyLearning;
    if(learningSettlement&&!learningSettlement.ok)throw learningSettlement.error;
    // Preserve verified completed native-page associations even if a later
    // body or figure fails. A cancelled or intentionally single-page run
    // still stays excluded; no unsealed rows enter the existing CAS gate.
    if(!cancelled&&$('status').dataset.bad==='true'&&!$('page-step').checked)
      for(const job of eligible)await learnCommittedOnce(job);
    // Retain independently committed draft rows even when later work stopped.
    if(cancelled||$('status').dataset.bad==='true'||$('page-step').checked)for(const job of eligible)await saveOnlineDraftProposals(job);
    if(!cancelled&&$('status').dataset.bad!=='true'){
      const whole=!$('page-step').checked;
      if(whole&&eligible.includes(current)){
        if(current===selectedAtStart&&readyDocument(current))current.doc?.prepareReadyNativeSave?.();
        offerProgressivePreview(current);
      }
      for(const job of eligible){
       const edition=job.doc?.fileDigest,doc=job.doc,output=job.sections,revision=activeGlossary(job),outputStamp=JSON.stringify(output.map(e=>[e.lines,e.result,e.unresolved]));
       if(whole){await learnCommittedOnce(job);await saveOnlineDraftProposals(job);}
       const historySaved=await saveHistory(job);
       if(whole)await saveRepeat(job);
       if(whole&&job.doc===doc&&job.sections===output&&JSON.stringify(output.map(e=>[e.lines,e.result,e.unresolved]))===outputStamp&&activeGlossary(job)===revision&&!cancelled&&readyDocument(job)&&/^[a-f0-9]{64}$/u.test(edition??'')){
        job.associationBatchTerminalCurrent=captureAssociationBatchTerminalCurrent(job);
        const learningCurrent=learnedBodyCurrent.get(job)?.()===true;
        job.associationBatchTerminal={edition,historySaved:historySaved===true,state:learningCurrent?job.associationBatchState??'held':'held',batch:learningCurrent?job.automaticBatchSummary??null:null};
        if(job===current)updateAssociationBatchTerminal(job);
       }
      }
    }
  }
  batchToken.success=!cancelled&&$('status').dataset.bad!=='true';
  }finally{
   batchToken.completed=true;
   try{if(activeBatch===batchToken&&queuedExport?.batch!==batchToken){activeBatch=null;redraw();if(batchToken.multiDocument&&current?.earlyDraft&&!current.doc)schedulePartialEarlyDraft(current);void retrySettledEvidence();}}
   finally{releaseBatch();}
  }
}
$('file').addEventListener('click',requestStorageProtection);
$('file').addEventListener('change',e=>{if(syntheticPublicChild)return;const files=Array.from(e.currentTarget.files??[]);e.currentTarget.value='';if(files.length)requestStorageProtection(e);addFiles(files);});
function contextualNativeSummary(j,page,pdf){
 if(!j?.sessionContextualEntries)return null;
 const rows=j.sessionContextualEntries.filter(e=>e.association.page===page);
 const verified=rows.filter(e=>pdf?.layout?.some(r=>r.page===page&&r.state==='adjusted'&&['native-searchable-display-review','native-searchable-scoped-review','native-searchable-review'].includes(r.kind)&&r.source===e.source&&r.translation===e.translation)).length;
 return {expected:rows.length,verified};
}
function showFullSopPage(j){
 const p=j?.fullSopPage,select=$('pdf-compare-page');
 if(!fullSopOffline||compareJob!==j||!p||p>previewReadyCount(j))return false;
 j.fullSopPage=null;
 if(Number(select.value)===p)return false;
 select.value=String(p);promotePdfPreview(j,p);void renderComparisonPage({explicitSelection:true});return true;
}
// Test-only invented source parent and actual child. The neutral public
// production config is null, so none of these controls or routes exist there.
if(syntheticPublicParent){
 const panel=document.createElement('section');panel.id='public-synthetic-sop';const state=document.createElement('output');state.id='public-synthetic-status';panel.append(state);document.body.append(panel);
 let epoch=0,frame,close,blobURL;
 const reset=()=>{epoch++;close?.();close=null;frame?.remove();frame=null;if(blobURL)URL.revokeObjectURL(blobURL);blobURL=null;panel.querySelector('img')?.remove();state.textContent='held';};
 for(const mode of ['page-focus','full']){
  const button=document.createElement('button');button.id='public-synthetic-'+mode;button.type='button';button.textContent=mode;panel.append(button);
  button.onclick=()=>{
   reset();const j=current,generation=epoch;if(!finished(j)||jobs.length!==1||!syntheticFixtureCurrent(j))return;
   const ownFrame=document.createElement('iframe');frame=ownFrame;ownFrame.id='public-synthetic-frame';ownFrame.hidden=true;ownFrame.style.cssText='width:100%;height:800px';panel.append(ownFrame);
   const live=()=>epoch===generation&&frame===ownFrame&&current===j;
   close=openPublicSyntheticParent({token:j.syntheticBinding,job:j,frame:ownFrame,mode,selectedCurrent:()=>live()?j:null,
    confirm:q=>window.confirm('Invented SOP '+q.stage+' '+q.mode+' '+q.batchSHA),
    emit:(blob,proof)=>{if(!live())throw Error('stale');blobURL=URL.createObjectURL(blob);const image=document.createElement('img');image.id='public-synthetic-bitmap';image.src=blobURL;panel.append(image);state.textContent=JSON.stringify(proof);ownFrame.hidden=false;},
    failed:()=>{if(live())reset();}});
   if(!close){reset();return;}ownFrame.src='/offline-manual-translator/sop-full.html?syntheticSemantic=1&mode='+mode;
  };
 }
 for(const element of [$('terms')])element.addEventListener('change',()=>{reset();if(current?.syntheticBinding){retirePublicSynthetic(current.syntheticBinding);current.syntheticBinding=null;closeComparison();$('results').replaceChildren();redraw();}});
 window.addEventListener('pagehide',reset,{once:true});
}
if(syntheticPublicChild){
 const mode=new URLSearchParams(location.search).get('mode');
 openPublicSyntheticChild({mode,load:file=>addFiles([file]),bind:publicFixtureBinding,
  render:async(j,token,mode,live)=>{
   if(!live())return null;j.syntheticBinding=token;
   const focused=mode==='page-focus',entry=focused?await translateJobs([j],{focusPage:1}):(await translateJobs([j]),j.sections[0]);
   if(!entry||!live()||entry.semanticOnly?.filter(Boolean).length!==2)return null;
   const cs=[document.createElement('canvas'),document.createElement('canvas')];try{
    if(!await j.doc.renderComparison(1,cs,j.file)||!live()||cs[0].width!==cs[1].width||cs[0].height!==cs[1].height)return null;
    const before=cs[0].getContext('2d').getImageData(0,0,cs[0].width,cs[0].height).data,after=cs[1].getContext('2d').getImageData(0,0,cs[1].width,cs[1].height).data;if(before.some((v,i)=>v!==after[i]))return null;
    const blob=await new Promise(resolve=>cs[1].toBlob(resolve,'image/png'));return live()&&blob?.size?{blob,incomplete:true}:null;
   }finally{for(const c of cs)c.width=c.height=0;}
  },activate:(j,live,authorize)=>{j.syntheticOutputLive=live;j.syntheticAuthorize=authorize;redraw();},
  retire:j=>{j.syntheticBinding=null;cancelled=true;halt?.abort();j.doc?.cancelNativeWorkerReview?.();closeComparison();$('results').replaceChildren();redraw();}});
}
const authenticatedFullSopDraftJobs=new WeakSet();
if(fullSopReceiver&&!syntheticPublicChild&&window.parent!==window&&fullSopParent(window.parent,location.origin)){
 const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
 const regionOnly=!__LITE__&&document.documentElement.dataset.sopRegionBridge==='verified-v1'&&new URLSearchParams(location.search).get('sopRegion')==='1';
 const pageFocus=document.documentElement.dataset.sopRegionBridge==='verified-v1'&&new URLSearchParams(location.search).get('sopPageFocus')==='1';
 // Only the existing same-origin authenticated host can explicitly attach a
 // locally selected approval file in this opt-in focus session. Ordinary SOP
 // loads neither read translator memory nor request this capability.
 const ownerReviewedRaster=pageFocus&&new URLSearchParams(location.search).get('sopOwnerReviewedRaster')==='1';
 const ownerContextual=!regionOnly&&new URLSearchParams(location.search).get('sopOwnerContextual')==='1';
 const opening=createFullSopOpenGate();
 async function admitContextFor(j,d){
  if(!d.ownerContextualFile)return !ownerContextual;
  const raw=await readSopContextualFile(d.ownerContextualFile,{current:()=>!ended});if(ended||!j?.doc?.fileDigest)return false;
  const request={edition:j.doc.fileDigest,nonce:d.nonce,id:d.id,page:d.page,mode:d.mode==='page-focus'?'page-focus':'full'};
  const entries=await admitSopContextualSession({raw,consent:d.contextualConsent,request});
  if(!entries?.length||ended||!jobs.includes(j)||entries.some(e=>e.scope!==fileCorrectionScope(scopeFor(j),j.doc.fileDigest)))return false;
  j.sessionContextualEntries=Object.freeze(entries);if(j===current)refreshReviewedCrossPageCards();return true;
 }
 let port,job,regionDoc,ended=false;
 window.addEventListener('message',async event=>{
  if(jobs.length||loading||running||event.source!==window.parent||event.origin!==location.origin||!opening.begin())return;
  try{
   if(!acceptedFullSopEnvelope(event,{parent:window.parent,origin:location.origin,nonce,localOnly:fullSopOffline,regionOnly,pageFocus,ownerReviewedRaster,ownerContextual}))return;
   const focusRequest=event.data.mode==='page-focus';
   const header=await acceptedFullSopFile(event.data.file,{recoverHeader:focusRequest,current:()=>!ended});
   if(!header){
    if(focusRequest&&!ended)event.ports[0].postMessage({type:'sop:page-focus:v1',id:event.data.id,page:event.data.page,phase:'unavailable'});
    return;
   }
   if(ended||jobs.length||loading||running)return;
   opening.consume();port=event.ports[0];
   const {id,file,page}=event.data;
   if(event.data.mode==='page-focus'){
    const send=openSopPageFocusReply(port,{id,page,ended:()=>ended});
    if(!send)return;
    send('reading');
    const hostNativeReproof=authenticatedPageFocusHost();
    job=await addFiles([file],{nativeHostPreview:hostNativeReproof});
    if(ended)return;
    if(!job?.doc?.renderComparison||!sopFocusPageSpan(page,job.doc.sections.length)||!await admitContextFor(job,event.data)){send('unavailable');return;}
    const approvalFile=event.data.ownerReviewedFile;
    let scoped,scopeInput;
    if(approvalFile){
      scopeInput=capturePdfPageRenderGeneration(job,page);requireCurrentRenderGeneration(scopeInput);
      const raw=await readSopOwnerReviewedFile(approvalFile,{current:()=>!ended&&scopeInput.current()});
      const sessionSlots=raw===null?[]:readCorrections(raw).filter(q=>q.association?.role==='rotated-raster'&&
        q.association.edition===job.doc.fileDigest&&q.association.page===page);
      scoped=await resolveReviewedRasterPage(sessionSlots,job.doc,page);
      if(!scoped||!scopeInput.current()){send('unavailable');return;}
    }
    if(ended)return;
    if(scoped){
      send('render');
      const notes=[];notes[page-1]=scoped;
      const sourceJob=job,scopeGeneration=capturePageRenderGeneration(job,page,()=>scoped);
      requireCurrentRenderGeneration(scopeGeneration);
      const pdf=await job.doc.export(notes,job.repairs,page);
      if(ended)return;
      if(!pdf?.layout?.some(x=>x.page===page&&x.kind==='verified-rotated-raster')){send('unavailable');return;}
      const cs=[document.createElement('canvas'),document.createElement('canvas')];
      try{
        if(!await job.doc.renderComparison(page,cs,pdf.blob)||ended){send('unavailable');return;}
        const blob=await new Promise(resolve=>cs[1].toBlob(resolve,'image/png'));
        if(!blob?.size||ended||job!==sourceJob||!scopeGeneration.current()||!scopeInput.current()){send('unavailable');return;}
        // Only the reviewed figure is ready; the rest of this page is untouched.
        send('preview',{blob,incomplete:true});return;
      }finally{for(const canvas of cs)canvas.width=canvas.height=0;}
    }
    send('text');
    const entry=await translateJobs([job],{focusPage:page});
    if(ended)return;
    if(!entry){send('unavailable');return;}
    send('figures');
    if(job.doc.scanIllustrations)await waitForPackedOCR();
    const figures=await translateImages(job,null,{focusPage:page,focusBody:entry});
    if(ended)return;
    const focusOwner=job,focusGeneration=capturePageRenderGeneration(job,page,()=>figures);
    requireCurrentRenderGeneration(focusGeneration);
    const paintJob={...job,sections:[],imageSections:[]};
    paintJob.sections[page-1]=entry;
    if(figures)paintJob.imageSections[page-1]=figures;
    send('render');
    const allocateTarget=()=>document.createElement('canvas');
    const frame=await getPdfDirectPreview(paintJob,page,()=>[allocateTarget(),hostNativeReproof?null:allocateTarget()],
     {shouldStop:()=>ended,allocateTarget:hostNativeReproof?allocateTarget:null,nativeScopedPreview:!__LITE__,nativeReviewedDamagedCover:prepareReviewedDamagedExportCover(paintJob,page),nativeOrdinaryAdaptiveCover:prepareOrdinaryAdaptivePreviewCover(paintJob,page,"sop")});
    if(ended)return;
    performance.mark('sop-page-focus:paint-settled');
    if(!frame?.pdf?.nativeRegion?.placements?.length){send('unavailable');return;}
    performance.mark('sop-page-focus:encoder-invoked');
    const surface=frame.canvases[1];
    const blob=hostNativeReproof&&typeof surface.convertToBlob==='function'?await surface.convertToBlob({type:'image/png'}):
     await new Promise(resolve=>surface.toBlob(resolve,'image/png'));
    performance.mark('sop-page-focus:encoder-settled');
    if(!blob?.size||ended||!frame.generation?.current()||!focusGeneration.current()||job!==focusOwner||job.doc!==paintJob.doc){send('unavailable');return;}
    const incomplete=Boolean(entry.review||entry.unresolved?.some(Boolean)||job.keptOriginalByPage?.[page-1]||frame.pdf.overflow?.length||
      (job.doc.scanIllustrations&&!figures)||figures?.imageReview?.uncertain||figures?.imageReview?.untranslated||figures?.imageReview?.unplaced||figures?.imageReview?.deferred);
    const contextualProof=contextualNativeSummary(job,page,frame.pdf);
    send('preview',{blob,incomplete:incomplete||!!contextualProof&&contextualProof.verified<contextualProof.expected,...(contextualProof?{contextualProof}:{})});return;
   }
   if(event.data.mode==='region-only'){
    regionDoc=await openSopVerifiedRegion(file);
    if(ended){await regionDoc.close();return;}
    const handler=createRegionReceiver({id,pageCount:()=>regionDoc.count,jobIsCurrent:()=>!ended,
     verifiedCrop:regionDoc.crop,openOCR:async()=>{
      await waitForPackedOCR();
      return openOCR();
     },
     translate:async source=>{
      if(!await prepareEngine())return null;
      return renderPatch(source,{profile:'auto'});
     },
     issues:(source,target)=>regionIssues(source,target,true)});
    port.onmessage=async({data})=>{const a=await handler(data);if(a&&!ended)port.postMessage(a);};
    port.postMessage({type:'sop:full-accepted:v1',id,regions:'verified-region-render:v1'});return;
   }

   const processing=addFiles([file],{fullSopPage:page});
   job=jobs[0];
   port.onmessage=({data})=>{
    const p=fullSopNavigation(data,id,job?.doc?.sections.length??0);
    if(p){
     job.fullSopPage=p;
     showFullSopPage(job);
    }
   };
   const actualJob=await processing;
   job=actualJob??job;
   if(!job?.doc||!await admitContextFor(job,event.data)){port.postMessage({type:'sop:full-error:v1',id});return;}
   authenticatedFullSopDraftJobs.add(job);
   if(job.fullSopPage>job.doc.sections.length)job.fullSopPage=1;
   if(current===job)openPdfPreview(job,{background:true});
   else showFullSopPage(job);
   port.postMessage({type:'sop:full-accepted:v1',id});
  }catch{if(port&&!ended)port.postMessage(event.data?.mode==='page-focus'?{type:'sop:page-focus:v1',id:event.data.id,page:event.data.page,phase:'unavailable'}:{type:'sop:full-error:v1',id:event.data?.id});}
  finally{opening.end();}
 });
 window.addEventListener('pagehide',()=>{ended=true;if(pageFocus){cancelled=true;halt?.abort();}if(job)job.sessionContextualEntries=null;invalidateReviewedCrossPageCards();job?.doc?.cancelNativeWorkerReview?.();port?.close();void regionDoc?.close();},{once:true});
 const announce=()=>{
  if(!ended)window.parent.postMessage({type:'sop:full-ready:v1',nonce,...(pageFocus?{pageFocus:sopPageFocus}:{}),...(ownerReviewedRaster?{ownerReviewedRaster:'session-file-v1'}:{}),...(ownerContextual?{ownerContextual:'session-document-pack-v1'}:{}),...(regionOnly?{regions:'verified-region-render:v1'}:{})},location.origin);
 };
 if(pageFocus){
  // The bundle runs the app before its large embedded model/OCR tail.
  // Do not invite the parent to transfer a File during that streaming task.
  const afterLoad=()=>setTimeout(announce,0);
  if(document.readyState==='complete')afterLoad();
  else window.addEventListener('load',afterLoad,{once:true});
 }else announce();
}
// This receiver is enabled only in the separately staged, no-network bundle.
if(document.documentElement.dataset.sopPdfBridge==='v1'&&!syntheticPublicChild&&window.parent!==window){
 let port, pendingOpen=false, wanted=1, lastSent=null, polling,batchSettled=false;
 const contextualNonce=inlineContextualReceiver?Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join(''):null;
 const warmOffered=new URLSearchParams(location.search).get('sopWarm')==='1';
 const warmRevision='reviewed-native-direct:v1',warmPages=new Map();
 let warmAccept,warmNonce,warmAnchor;
 async function recordWarm(page,canvas,generation){
  const f=sopWarmComparison,j=compareJob,source=j?.doc?.sections[page-1],entry=j?.sections[page-1],digest=j?.doc?.fileDigest;
  if(!committedRenderFrameCurrent(canvas,generation)||!warmOffered||!digest||f?.job!==j||f.page!==page||f.after!==canvas||!source||!entry||f.ticket!==compareTicket)return false;
  const warmTerms=termsFor(j),entryStamp=JSON.stringify([entry.lines,entry.result,entry.unresolved]);
  const warmCurrent=()=>compareJob===j&&j.sections[page-1]===entry&&entryStamp===JSON.stringify([entry.lines,entry.result,entry.unresolved]);
  const reviewedMemory=await revalidateReviewedPdfPage({edition:digest,page,units:source.units,terms:warmTerms,profile:j.profile,overridden:u=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,warmTerms)),sourceCurrent:reviewedMemorySource(j,source,warmTerms,warmCurrent),
   context:maintenanceRenderingContext(j.doc,page-1,chamberScopeFor(j),documentMaintenanceFor(j.doc),j.cassetteFeedContext,j.automaticScope),
   current:()=>f===sopWarmComparison&&f.ticket===compareTicket&&compareJob===j&&j.doc.sections[page-1]===source});
  const builtin=reviewedMemory.readings;
  if(!builtin.size||!reviewedMemory.current()||f!==sopWarmComparison||f.ticket!==compareTicket||compareJob!==j)return false;
  const native=f.native;
  // A preview-only foreground is not an independently exportable/native
  // physical receipt; the entire shared warm plate must remain unoffered.
  if(native?.placements?.some(p=>p.previewOnly===true))return false;
  const approved=new Map();
  for(const row of native.rows){
   const unit=source.units[row.rowId],text=builtin.get(unit);
   if(typeof text==='string'&&unit?.text===row.source&&entry.lines[row.rowId]===row.source&&entry.result[row.rowId]===text&&!entry.unresolved?.[row.rowId]&&
      native.placements.some(p=>p.rowId===row.rowId&&p.source===row.source&&p.translation===text))approved.set(row.rowId,row.source);
  }
  if(!approved.size)return false;
  for(const c of [f.before,f.after])if(c.width!==native.width||c.height!==native.height)return false;
  const copy=canvas=>{const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;c.getContext('2d').drawImage(canvas,0,0);return c;};
  const after=copy(f.after),before=copy(f.before);
  if(!reviewedMemory.current()||!committedRenderFrameCurrent(canvas,generation))return false;
  const proof={job:j,entry,digest,sourceCurrent:()=>reviewedMemory.current()&&committedRenderFrameCurrent(canvas,generation),revision:warmRevision,native,after,readSourcePixels:(...args)=>before.getContext('2d').getImageData(...args),approves:u=>approved.get(u.rowId)===u.source};
  warmPages.delete(page);warmPages.set(page,proof);
  while(warmPages.size>2)warmPages.delete([...warmPages.keys()].find(p=>p!==warmAnchor));
  warmAccept??=createSopWarmRegion({digest,revision:warmRevision,id:warmNonce,current:page=>{const saved=warmPages.get(page);return saved?.job===compareJob&&saved.entry===compareJob.sections[page-1]&&saved.sourceCurrent()?saved:null;},clip:clipSopWarmRegion});
  return true;
 }

 const statusNode=$('status'),stage=$('pdf-compare-stage'),select=$('pdf-compare-page');
 const send=(type,fields={})=>port?.postMessage({type,...fields});
 const render=()=>{
  if(!port||!compareJob)return;
  if(select.value!==String(wanted)){
   if(![...select.options].some(o=>Number(o.value)===wanted&&!o.disabled))return;
   select.value=String(wanted);promotePdfPreview(compareJob,wanted);void renderComparisonPage({explicitSelection:true});return;
  }
  const finalEnough=()=>stage.dataset.ready==='true'&&stage.dataset.page===String(wanted)&&
    stage.dataset.updating!=='true'&&(stage.dataset.imagesReady==='true'||batchSettled);
  // The SOP parent keeps the first bitmap per page. Do not publish an
  // intermediate text-only frame which that reader cannot upgrade.
  if(!finalEnough())return;
  const canvas=$('pdf-compare-after'),page=wanted,ticket=compareTicket,generation=committedRenderFrameGeneration(canvas);
  const sameFrame=()=>page===wanted&&canvas===lastSent&&canvas===$('pdf-compare-after')&&ticket===compareTicket&&finalEnough()&&committedRenderFrameCurrent(canvas,generation);
  if(canvas===lastSent||!canvas.width||!canvas.height)return;
  if(!committedRenderFrameCurrent(canvas,generation)){void renderComparisonPage({preserveVisible:true,background:true});return;}
  lastSent=canvas;
  canvas.toBlob(async blob=>{
   if(!blob||!sameFrame()){if(lastSent===canvas)lastSent=null;return;}
   let warm=false;try{warm=await recordWarm(page,canvas,generation);}catch{}
   if(!sameFrame()){if(lastSent===canvas)lastSent=null;return;}
   const contextualProof=contextualNonce&&stage.dataset.contextualExpected!==undefined?{expected:Number(stage.dataset.contextualExpected),verified:Number(stage.dataset.contextualVerified)}:null;
   const note=$('pdf-compare-note').textContent+(stage.dataset.imagesReady==='true'?'':' 本頁圖中文字處理未完成，圖片保留原樣。')+(contextualProof&&contextualProof.verified<contextualProof.expected?' 原位可搜尋中文仍有待核對。':'');
   send('sop:preview:v1',{page,blob,note,...(contextualProof?{contextualProof}:{}),...(warm?{canonical:{revision:warmRevision,digest:compareJob.doc.fileDigest}}:{})});
  },'image/png');
 };
 new MutationObserver(render).observe(stage,{attributes:true,childList:true});
 window.addEventListener('message',async event=>{
  if(port||pendingOpen||event.source!==window.parent)return;
  pendingOpen=true;
  try{
   if(!await acceptedSopOpen(event,window.parent,location.origin,{contextualNonce}))return;
   const {nonce,file,page}=event.data;
   port=event.ports[0];wanted=page;warmNonce=nonce;warmAnchor=page;
   port.onmessage=async({data})=>{
    if(warmOffered&&data?.type==='sop:canonical-region:v1'){const r=await warmAccept?.(data);if(r)port?.postMessage(r);return;}
    if(data?.type!=='sop:page:v1'||!Number.isSafeInteger(data.page)||data.page<1||wanted===data.page)return;
    wanted=data.page;lastSent=null;render();
   };
   send('sop:ready:v1',{nonce,...(warmOffered?{canonical:warmRevision}:{})});
   // Port payload contains a browser-only Blob, never a LAN URL or credentials.
   // The dedicated artifact's CSP prevents external fetches even when settings are present.
   polling=setInterval(render,250);
   const loaded=await addFiles([new File([file],'SOP.pdf',{type:'application/pdf'})]);
   if(contextualNonce){
    if(!loaded?.doc?.fileDigest||!jobs.includes(loaded))throw Error('Source not available');
    const d=event.data,raw=await readSopContextualFile(d.ownerContextualFile,{current:()=>jobs.includes(loaded)&&!cancelled}),request={edition:loaded.doc.fileDigest,nonce:contextualNonce,id:nonce,mode:'full',page};
    const entries=await admitSopContextualSession({raw,consent:d.contextualConsent,request});
    if(!entries?.length||!jobs.includes(loaded)||entries.some(e=>e.scope!==fileCorrectionScope(scopeFor(loaded),loaded.doc.fileDigest)))throw Error('Context not authorized');
    loaded.sessionContextualEntries=Object.freeze(entries);if(loaded===current)refreshReviewedCrossPageCards();await runBatch([loaded]);
   }
   batchSettled=true;
   if(!current?.doc||!compareJob)throw Error('無法產生翻譯預覽。');
   render();
  }catch{send('sop:error:v1',{message:statusNode.dataset.bad==='true'?statusNode.textContent:'無法產生翻譯預覽。'});if(polling)clearInterval(polling);}
  finally{pendingOpen=false;}
 });
 if(contextualNonce){const announce=()=>window.parent.postMessage({type:'sop:pdf-contextual-ready:v1',nonce:contextualNonce,ownerContextual:'session-document-pack-v1'},location.origin);if(document.readyState==='complete')setTimeout(announce,0);else window.addEventListener('load',()=>setTimeout(announce,0),{once:true});}
 window.addEventListener('pagehide',()=>{if(contextualNonce){for(const j of jobs)j.sessionContextualEntries=null;invalidateReviewedCrossPageCards();cancelled=true;halt?.abort();}clearInterval(polling);port?.close();},{once:true});
}

$('drop').addEventListener('dragover',e=>{e.preventDefault();if(!syntheticPublicChild&&!loading)$('drop').dataset.over='true';});
$('drop').addEventListener('dragleave',()=>{$('drop').dataset.over='false';});
$('drop').addEventListener('drop',e=>{e.preventDefault();$('drop').dataset.over='false';if(!syntheticPublicChild){if(e.dataTransfer.files?.length)requestStorageProtection(e);addFiles(e.dataTransfer.files);}});
// Scheduling only, one current lookup per actual page, no provider or
// rendering authority. A failed source/current fence is never recaptured.
function createSelectedPageRelationBarrier({start,stop,early,current,prepare,retain,width=1,controller=null,costAt}){
 let valid=true,first=null,allWork=null,complete=false;
 const live=()=>{try{return valid=valid&&current()===true;}catch{return valid=false;}};
 const require=()=>{if(!live())throw new DOMException('已暫停','AbortError');};
 async function row(index){
  require();const started=controller?.now(),plan=await prepare(index);require();
  if(controller){await controller.observe({elapsedMs:controller.now()-started,costs:[costAt?.(index)]});require();}
  if(!plan?.batchCurrent()){valid=false;throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
  retain(index,plan);require();return plan;
 }
 async function range(from){
  try{
   if(width===1&&!controller){for(let index=from;index<stop;index++)await row(index);}
   else {
    if(!Number.isSafeInteger(width)||width<1)throw Error('invalid relation preparation window');
    for(let first=from;first<stop;){
     require();const count=controller?controller.available({first,last:stop-1,costAt}):Math.min(width,stop-first);if(count<1)throw new DOMException('已暫停','AbortError');
     const entered=controller?.now(),indices=Array.from({length:count},(_,i)=>first+i);
     const results=await Promise.allSettled(indices.map(async index=>{require();const plan=await prepare(index);require();if(!plan?.batchCurrent())throw Error('原始頁面或詞庫已變更，請重新翻譯。');return plan;}));
     require();const failed=results.find(x=>x.status==='rejected');if(failed)throw failed.reason;
     if(controller){await controller.observe({elapsedMs:controller.now()-entered,costs:indices.map(i=>costAt?.(i))});require();}
     if(results.some(x=>!x.value.batchCurrent()))throw Error('原始頁面或詞庫已變更，請重新翻譯。');
     for(const [i,index] of indices.entries()){require();retain(index,results[i].value);}require();first+=count;
    }
   }
   require();complete=true;
  }catch(error){valid=false;throw error;}
 }
 const initial=()=>early?(first??=(async()=>{try{return await row(start);}catch(error){valid=false;throw error;}})()):all();
 const all=async()=>{
  require();
  await (allWork??=(async()=>{
   try{
    if(early){const plan=await initial();require();if(!plan.batchCurrent())throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
    await range(early?start+1:start);
   }catch(error){valid=false;throw error;}
  })());
  require();
 };
 return {initial,all,complete:()=>complete&&live()};
}
async function translateJobs(selection=jobs,{focusPage=0,bodyFigurePrefetch=null,bodyFigureBatch=null,prepareMultiFigures=null}={}){
  if(loading||running)return;

  const one=$('page-step').checked;
  const unresolved=selection.filter(j=>j.doc&&j.doc.hasEnglish!==false&&!finished(j));
  const pending=one?(unresolved.includes(current)?[current]:unresolved.slice(0,1)):unresolved;
  if(!pending.length)return;
  cancelled=false;halt=new AbortController();
  const signal=halt.signal;
  const multi=Boolean(bodyFigureBatch?.multiDocument&&pending.length>1&&!focusPage&&!one);
  const readyFigures=prepareMultiFigures?.(signal)??null;
  const vectorEngine=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__;
  let packedModelBytes=0;
  const inferenceResources=()=>({cores:navigator.hardwareConcurrency,memoryGiB:navigator.deviceMemory,
   packedModelBytes:packedModelBytes||(packedModelBytes=usesPrivatePortableModel()?privatePortableModelBytes():embeddedModelBytes(document.querySelectorAll('script[data-resource]'))),pressure:readBrowserPagePressure()});
  if(!__LITE__&&!vectorEngine&&!syntheticPublic&&!one&&!focusPage){
   sharedBodyPool=createAdaptiveModelPool({resources:inferenceResources,
    openAuxiliary:async()=>{const owner=createAuxiliaryEngine();try{return {client:await openPackagedEngine(owner.open,undefined,signal),close:()=>owner.close()};}catch(error){owner.close();throw error;}},
    recoverable:error=>['transport','runtime-state','timeout'].includes(engineErrorKind(error))});
   multiBodyTransport=sharedBodyPool.primary;
  }else if(multi||readyFigures)multiBodyTransport=createSharedModelDispatch();
  if(readyFigures)for(const job of selection)readyFigures.notify(job);
  const processDocument=async j=>{
  delete j.translationError;clearOrdinaryBodyFailure(j);
  const bodyAttemptDoc=j.doc;let bodyStage='body-start',bodyStagePage=j.sections.length+1;
  // Passive current-document stage only; no source, target, or error text.
  // Retain across queue redraws, but never across a changed parser/document.
  const updateBodyProgress=(phase,page=bodyStagePage,ordinal)=>{
   if(j.doc!==bodyAttemptDoc)return;
   const receipt={phase,page,...(Number.isSafeInteger(ordinal)?{ordinal}:{})};
   j.bodyProgress={doc:bodyAttemptDoc,receipt};
   const tab=[...$('queue').querySelectorAll('.doc-tab')].find(x=>x.dataset.job===j.id);
   if(tab)tab.dataset.bodyProgress=JSON.stringify(receipt);
  };
  updateBodyProgress('body-start');
  // Passive browser-monotonic observation of existing commit boundaries.
  // Unlike MutationObserver, this records synchronous work before a later
  // DOM notification coalesces stages; it grants no source/Save authority.
  const bodyCommitObservationPhases=new Set(['owner-commit-start','owner-commit-end','association-seal-start','association-seal-end','page-completion-start','page-completion-end','figures-notified','body-dom-published','contextual-learning-start','contextual-learning-end']);
  const observeBodyCommitPhase=(phase,page)=>{
   try{if(j.doc===bodyAttemptDoc&&j===current&&bodyCommitObservationPhases.has(phase)&&Number.isSafeInteger(page)&&page>0)$('progress').dispatchEvent(new CustomEvent('paperflow-body-commit-observation',{detail:{phase,page,at:Math.round(performance.now())}}));}catch{/* Diagnostic only; no effect on real commit. */}
  };
  let ownerModelBatch=null,beforeFreshBodyProvider=null;
  async function translateDraft(text,lane,provenance){
   if(beforeFreshBodyProvider)await beforeFreshBodyProvider();
   if(ownerModelBatch&&['body','body-conflict'].includes(provenance?.area)&&provenance.source&&typeof provenance.source==='object'&&provenance.context&&typeof provenance.context==='object')return ownerModelBatch.request(text,provenance);
   return translateOnDemand(text,signal,provenance);
  }
  bodyWorkOwners.add(j);running??=j;
  try{
      beforeFreshBodyProvider=null;
      if(syntheticPublic&&!publicSyntheticCurrent(j.syntheticBinding))throw Error('Synthetic reviewer fixture held');
      const stamp=activeGlossary(j);
      if(j.sections.length&&j.glossary!==stamp){j.sections=[];j.reviewedAtlas=null;j.memoryHits=0;j.autoMemoryHits=0;j.batchMemoryHits=0;j.autoProposals=newAutomaticBatchProposals();j.automaticBatchSummary=null;j.procedureHits=0;j.keptOriginalByPage=[];j.overflow=[];j.layout=[];j.protected=0;j.incomplete=0;j.paperSafetyProvisional=false;j.compareExport=null;if(current===j)closeComparison();}
      j.glossary=stamp;readyFigures?.notify(j);
      if(current===j){$('progress').dataset.avoidedAnchorRetries=String(j.avoidedAnchorRetries??0);
      $('progress').dataset.autoMemoryHits=String(j.autoMemoryHits??0);
      $('progress').dataset.reusedBody='0';$('progress').dataset.reusedImages='0';}redraw();
      startPublicFor(j);
      queuePublicMaintenance(j);
      const focus=focusPage?sopFocusPageSpan(focusPage,j.doc.sections.length):null;
      if(focusPage&&(!focus||!fullSopOffline||selection.length!==1))throw Error('不適用指定頁處理');
      const stopAt=focus?.stop??(one?Math.min(j.sections.length+1,j.doc.sections.length):j.doc.sections.length);
      const documentSlots=multi?Math.max(1,Math.min(pending.length,documentWorkWidth(documentResourceOptions(pending)))):1;
      const availableCores=Math.max(1,Math.floor((navigator.hardwareConcurrency??1)/documentSlots)),availableMemory=Number.isFinite(navigator.deviceMemory)?navigator.deviceMemory/documentSlots:undefined;
      const resourceOptions={pages:stopAt-(focus?.start??j.sections.length),bytes:j.file.size,cores:availableCores,memory:availableMemory,capacityKind:'document',signal};
      const relationScheduler=createAdaptivePageWorkController(resourceOptions),bodyScheduler=createAdaptivePageWorkController(resourceOptions),costCache=new Map();
      // Scheduling reservation from actual native page/figure metadata only.
      // Device type never selects the page width; local model-worker custody
      // retains its separately verified auxiliary engine admission below.
      const costAt=index=>{if(!costCache.has(index))costCache.set(index,nativePageWorkCost(j.doc,index));return costCache.get(index);};
      const draftWidthAt=index=>bodyScheduler.available({first:index,last:stopAt-1,costAt});
      const ownerWindow=chooseMozillaOwnerWindow(resourceOptions),ownerScheduler=createAdaptiveMozillaOwnerController({...resourceOptions,owners:j.doc.sections.reduce((n,s)=>n+(s.units?.length??0),0)});
      const canPair=i=>!focus&&!__LITE__&&!one&&i>0&&!!j.doc.renderComparison&&draftWidthAt(i)>1;
      // Owner inference has its own shared device budget. It must not wait
      // for another page to fit, or reserve cores for already finished sibling
      // documents. These lanes compare each source owner immediately; page
      // commits/figure ownership retain their existing separate page scheduler.
      const independentOwnerWidth=()=>sharedBodyPool?modelPoolCapacity(inferenceResources()):1;
      const pageRevision=()=>[activeGlossary(j),catalogStamp(j.docConsumables),catalogStamp(j.reviewedTerms),corrections,memoryScopeFor(j),chamberScopeFor(j)];
      const reusesAhead=new Map();
      updateBodyProgress('relation-index');
      const batchIndex=syntheticPublic?null:await bundledReviewedPairIndex();
      const documentMaintenance=documentMaintenanceFor(j.doc),alternateDocumentContext=captureDocumentSourceContext(j.doc);
      const preparedDocumentRelations=new Map();
      async function preparePageRelations(index){
        const s=j.doc.sections[index],revision=pageRevision(),coverageDoc=j.doc,automaticRevision=coverageRevision(j);
        const alternatePageContext=captureImageCoverageContext(coverageDoc,s.p,automaticRevision,alternateDocumentContext),officeContext=officeSourceContext(coverageDoc);
        let officeValid=true;const officeCurrent=u=>officeValid=officeValid&&officeContext?.current(u,s)===true&&j.doc===coverageDoc&&coverageDoc.sections[index]===s&&Array.isArray(automaticRevision)&&(()=>{const now=coverageRevision(j);return Array.isArray(now)&&now.length===automaticRevision.length&&automaticRevision.every((v,k)=>now[k]===v);})();
        const [glossary,catalogKey,reviewedKey,correctionSnapshot,scope,chamber]=revision;
        const catalog=j.docConsumables,terms=termsFor(j,glossary);
        const cacheStamp=JSON.stringify([scopedLexicalRevision,glossary,catalogKey,reviewedKey]);
        const cache=sourceBoundDraftMemo(localCache,cacheStamp,alternateDocumentContext);
        const draftRevisionKey=JSON.stringify(automaticRevision);
        const pageSources=s.units.map(u=>u.text),renderContext=maintenanceRenderingContext(j.doc,index,chamber,documentMaintenance,j.cassetteFeedContext,j.automaticScope);
        renderContext.nativeActiveTerms=terms; // same resolved current lexical owner; not serialized to the worker
        const maintenance=renderContext.maintenanceContext;
        const reviewedMemory=await revalidateReviewedPdfPage({edition:coverageDoc.fileDigest,page:s.p,units:s.units,terms,profile:j.profile,context:renderContext,overridden:u=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,terms)),sourceCurrent:reviewedMemorySource(j,s,terms,()=>!signal.aborted),
         current:()=>j.doc===coverageDoc&&coverageDoc.sections[index]===s&&!signal.aborted&&revision.every((x,i)=>x===pageRevision()[i])});
        const builtIn=reviewedMemory.readings;
        const publicTechnical=await publicTechnicalPageFor(j,s,terms,correctionSnapshot);
        const exactScope=fileCorrectionScope(scopeFor(j),j.doc.fileDigest);
        const batchTerms=JSON.stringify([...terms]),batchSession=j.sessionContextualEntries,batchSessionState=JSON.stringify(batchSession??null);
        const batchSelectionEpoch=nativeSelectionEpoch,bodyDocument=coverageDoc;
        const selectionCurrent=()=>multi?jobs.includes(j)&&j.doc===bodyDocument:nativeSelectionEpoch===batchSelectionEpoch;
        const batchContextCurrent=()=>{
         const now=coverageRevision(j);
         return j.doc===coverageDoc&&coverageDoc.sections[index]===s&&j.sessionContextualEntries===batchSession&&JSON.stringify(j.sessionContextualEntries??null)===batchSessionState&&
          JSON.stringify([...terms])===batchTerms&&Array.isArray(now)&&Array.isArray(automaticRevision)&&now.length===automaticRevision.length&&now.every((v,k)=>v===automaticRevision[k]);
        };
        const batchCurrent=()=>!signal.aborted&&!cancelled&&bodyWorkOwners.has(j)&&batchContextCurrent(); // shared index independently checks complete native geometry/source graph
        // Same exact owner-slot presence rule as corrected logical readings:
        // a rejected raw active contextual slot is known, not absent. Never
        // use its refused text or let a stale bundled pair/model replace it.
        const knownPrivateSlot=u=>activePrivateEntriesFor(j).some(e=>e.scope===exactScope&&e.source===u.text&&e.association?.version===2&&e.association.edition===coverageDoc.fileDigest&&e.association.page===s.p);
        const knownPrivateHold=u=>{
         if(!coverageDoc.renderComparison||!knownPrivateSlot(u))return null;
         const active=activePrivateEntriesFor(j),refs=active.slice(),stamp=JSON.stringify(active),ordinal=s.units.indexOf(u),source=u.text;
         let valid=true;const live=()=>{if(!valid)return false;try{
          const now=activePrivateEntriesFor(j);
          return valid=batchCurrent()&&selectionCurrent()&&s.units[ordinal]===u&&u.orig===source&&u.text===source&&
           now===active&&now.length===refs.length&&refs.every((e,i)=>now[i]===e)&&JSON.stringify(now)===stamp&&knownPrivateSlot(u)&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j));
         }catch{return valid=false;}};
         if(!live())throw Error('已核對句庫來源或詞庫已變動，請重新處理此頁。');
         return {u,a:{text:source,caution:true,review:true,untranslated:true,issue:'active-owner-known-held',pageBoundRecovery:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:live,knownPrivateHeld:true};
        };
        const batchOwnerOverridden=u=>reviewedMemoryOverride(j,u)||knownPrivateSlot(u)||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,u.text)||
         findScopedCorrection(correctionSnapshot,scope,u.text)!==null||findScopedCorrection(correctionSnapshot,exactScope,u.text)!==null;
        const batchOverridden=u=>batchOwnerOverridden(u)||Boolean(sourceConflictFor(u.text,catalog,terms));
        // Only the committed exact pair evidence survives normal batch end.
        // The existing pre-provider lookup still requires the active job.
        const pairCommitCurrent=u=>jobs.includes(j)&&selectionCurrent()&&batchContextCurrent()&&!batchOverridden(u);
        const batchReadings=await prepareContextBatchPage(batchIndex,{doc:coverageDoc,units:s.units,current:batchCurrent,terms,context:renderContext,overridden:batchOverridden,observeEligibility:true});
        const recoveredTargets=!syntheticPublic&&alternatePageContext&&memoryOption.checkbox.checked?await prepareReviewedRecoveredNativeTargetPage({doc:coverageDoc,section:s,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:batchCurrent,blocked:u=>batchOverridden(u)||batchReadings.has(u)}):new Map();
        // Bundled reviewed translations are immutable application data, never
        // browser-local memory. Bind them once on a fresh device, even with
        // local memory disabled; exact owner overrides remain authoritative.
        const publicSeedReadings=!syntheticPublic&&alternatePageContext?await readReviewedPublicContextualSeedPage({doc:coverageDoc,section:s,scope:exactScope,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,revision:automaticRevision,readRevision:()=>coverageRevision(j),current:batchCurrent,blocked:u=>batchOverridden(u)||batchReadings.has(u),committedCurrent:pairCommitCurrent}):new Map();
        const freshPublicSeed=async u=>{
         if(syntheticPublic||!alternatePageContext||batchOverridden(u)||batchReadings.has(u))return null;
         const receipt=publicSeedReadings.get(u);
         return receipt?.current()?receipt:null;
        };
        // Earlier reviewed backfill was also bundled, but its normal consumer
        // depended on installing a browser-local ledger. Use the same exact
        // contextual proof directly from read-only package data instead.
        const bundledBackfillReadings=new Map();
        if(!syntheticPublic&&alternatePageContext){
         const rowsByOwner=new Map(),localConflict=row=>memoryOption.checkbox.checked&&automaticMemory.some(v=>v.key===row.key&&(v.blocked===true||v.translation!==row.translation));
         for(const {ordinal,row} of readBundledVerifiedContextualBackfillPage(coverageDoc.fileDigest,s.p)){
          const rows=rowsByOwner.get(ordinal)??[];rows.push(row);rowsByOwner.set(ordinal,rows);
         }
         for(const [ordinal,ownerRows] of rowsByOwner){
          const u=s.units[ordinal-1],rows=ownerRows.filter(row=>!localConflict(row));
          const blocked=()=>!u||!rows.length||batchOverridden(u)||batchReadings.has(u)||publicSeedReadings.has(u)||rows.some(localConflict);
          if(blocked())continue;
          // Multiple historical lexical keys for one owner are normal. Let
          // the existing current-context lookup admit its unique exact key,
          // rather than trying each historical key or choosing the last one.
          const receipt=await lookupVerifiedContextualMemory(rows,{doc:coverageDoc,page:s.p,unit:u,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:batchCurrent,blocked});
          if(receipt?.current())bundledBackfillReadings.set(u,receipt);
         }
        }
        const batchDraft=(u,canonical=null)=>{const receipt=batchReadings.get(u);if(!receipt)return null;if(!receipt.current()||batchOverridden(u))throw Error('已核對句庫來源或詞庫已變動，請重新處理此頁。');return contextBatchDraft(receipt,u,canonical);};
        const syntheticRows=syntheticPublic?publicSyntheticRows(j.syntheticBinding,s):null;
        if(syntheticPublic&&!syntheticRows)throw Error('Synthetic reviewer source held');
        const syntheticTargets=new Map((syntheticRows??[]).map(r=>[s.units[r.index],r.target]));
        const privateRows=exactPrivateSlotsFor(j)&&j.doc.renderComparison?
          await resolveReviewedSourcePage({entries:privateEntriesFor(j),doc:j.doc,section:s,scope:exactScope,terms,options:renderContext,
           overridden:u=>Boolean(catalogConflict(u.text,catalog)??scopedLexicalConflict(u.text,terms[lexicalResolutionKey]))||
            findScopedCorrection(correctionSnapshot,scope,u.text)!==null||findScopedCorrection(correctionSnapshot,exactScope,u.text)!==null}):null;
        return {s,revision,coverageDoc,automaticRevision,alternatePageContext,officeContext,officeCurrent,glossary,catalogKey,reviewedKey,correctionSnapshot,scope,chamber,catalog,terms,cacheStamp,cache,draftRevisionKey,pageSources,renderContext,maintenance,reviewedMemory,builtIn,publicTechnical,exactScope,batchTerms,batchSession,batchSessionState,batchSelectionEpoch,selectionCurrent,batchContextCurrent,batchCurrent,knownPrivateSlot,knownPrivateHold,batchOwnerOverridden,batchOverridden,pairCommitCurrent,batchReadings,recoveredTargets,publicSeedReadings,bundledBackfillReadings,freshPublicSeed,batchDraft,syntheticTargets,privateRows};
      }
      async function preparePageDraft(index){
        let preflight=preparedDocumentRelations.get(index);preparedDocumentRelations.delete(index);
        if(!preflight?.batchCurrent())preflight=await preparePageRelations(index);
        const {s,revision,coverageDoc,automaticRevision,alternatePageContext,officeContext,officeCurrent,glossary,catalogKey,reviewedKey,correctionSnapshot,scope,chamber,catalog,terms,cacheStamp,cache,draftRevisionKey,pageSources,renderContext,maintenance,reviewedMemory,builtIn,publicTechnical,exactScope,batchTerms,batchSession,batchSessionState,batchSelectionEpoch,selectionCurrent,batchContextCurrent,batchCurrent,knownPrivateSlot,knownPrivateHold,batchOwnerOverridden,batchOverridden,pairCommitCurrent,batchReadings,recoveredTargets,publicSeedReadings,bundledBackfillReadings,freshPublicSeed,batchDraft,syntheticTargets,privateRows}=preflight;
        // Approved current whole-owner text wins over a source-only
        // historical alignment, including a one-member recovered group.
        // Do not discard a physically stronger current split/native owner.
        const acceptedBodyReadings=!syntheticPublic&&alternatePageContext?prepareAcceptedNativeBodyPage({doc:coverageDoc,section:s,terms,context:renderContext,
         current:batchCurrent,blocked:(u,accepted)=>batchOverridden(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||((reading=>reading&&!reading.currentNativeApprovedSource)(publicTechnicalPhraseReading(publicTechnical,u)))||privateRows?.get(u)!=null||
           (!exactCurrentApprovedNativeBodyAuthority(accepted,{edition:coverageDoc.fileDigest,page:s.p,source:u.text})&&(batchReadings.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||(()=>{const canonical=readApprovedDomainRelation(u.text,renderContext.nativePageLines,renderContext);return canonical!==null&&canonical!==accepted?.translation;})()))}):new Map();
        // Existing exact native roster reading may survive a held glyph-item
        // producer. Keep physical source/placement admission independent.
        const exactRosterReadings=!syntheticPublic&&alternatePageContext?prepareApprovedNativeRosterBodyReadings({doc:coverageDoc,section:s,bytes:j.file.size,terms,context:renderContext,current:batchCurrent,
         blocked:(u,approved)=>batchOverridden(u)||sourceConflictFor(u.text,catalog,terms)||reviewedMemory.actions.has(u)||privateRows?.get(u)!=null||Boolean(publicTechnicalPhraseReading(publicTechnical,u))&&!sameCurrentPublicTechnicalApprovedOwner(publicTechnical,u,approved)}):new Map();
        for(const [unit,reading] of exactRosterReadings)if(!acceptedBodyReadings.has(unit))acceptedBodyReadings.set(unit,reading);
        // A reviewed whole correction supersedes stale individual legacy
        // fragments before they reach a provider, without granting fragment
        // learning authority or overriding genuine user/current source roles.
        const approvedWholeCorrectionMembers=!syntheticPublic&&alternatePageContext?prepareApprovedWholeNativeCorrectionMembers({doc:coverageDoc,section:s,terms,current:batchCurrent,
         blocked:(u,whole)=>batchOwnerOverridden(u)||sourceConflictFor(u.text,catalog,terms)||sourceConflictFor(whole,catalog,terms)||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,whole)||findScopedCorrection(correctionSnapshot,scope,whole)!==null||findScopedCorrection(correctionSnapshot,exactScope,whole)!==null,
         archiveBlocked:(u,whole,target)=>batchOwnerOverridden(u)||sourceConflictFor(u.text,catalog,terms)||sourceConflictFor(whole,catalog,terms)||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,whole)||findScopedCorrection(correctionSnapshot,scope,whole)!==null||findScopedCorrection(correctionSnapshot,exactScope,whole)!==null||batchReadings.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||publicTechnicalPhraseReading(publicTechnical,u)||privateRows?.get(u)!=null||acceptedBodyReadings.has(u)&&acceptedBodyReadings.get(u)?.text!==target,
         compactBlocked:(u,whole,target)=>batchOwnerOverridden(u)||sourceConflictFor(u.text,catalog,terms)||sourceConflictFor(whole,catalog,terms)||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,whole)||findScopedCorrection(correctionSnapshot,scope,whole)!==null||findScopedCorrection(correctionSnapshot,exactScope,whole)!==null||reviewedMemory.actions.has(u)||publicTechnicalPhraseReading(publicTechnical,u)||privateRows?.get(u)!=null||acceptedBodyReadings.has(u)&&acceptedBodyReadings.get(u)?.text!==target}):new Map();
        for(const [unit,reading] of approvedWholeCorrectionMembers)acceptedBodyReadings.set(unit,reading);
        // Current rotated complete source groups are authenticated by the
        // same raw operator transcript, not by concatenating extractor noise.
        const freshRotatedGroups=!syntheticPublic&&alternatePageContext?readFreshRotatedRetainedSource(coverageDoc,s):[];
        const freshRotatedOwners=new Map();
        // A current exact approved whole with a sealed rotated source graph
        // owns its raw constituents before generic single-fragment seeds.
        // Local/private edits, conflicts and current required terms still
        // take precedence; the older historical-only route keeps its prior
        // per-member guards.
        const freshRotatedBlocked=g=>g.indices.some(k=>{const u=s.units[k];return !u||batchOverridden(u)||privateRows?.get(u)!=null||!g.approvedSourceCandidate?.current()&&(batchReadings.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||publicTechnicalPhraseReading(publicTechnical,u));})||
         Boolean(sourceConflictFor(g.source,catalog,terms))||reviewedMemoryOverridePresent(correctionSnapshot,scope,exactScope,g.source)||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,g.source)||findScopedCorrection(correctionSnapshot,scope,g.source)!==null||findScopedCorrection(correctionSnapshot,exactScope,g.source)!==null||
         [...(terms.userKeys??[]),...(terms.conflicts??[])].some(k=>typeof k!=='string'||!k.trim()||g.source.toLowerCase().includes(k.toLowerCase()))||projectRequiredTerminology(g.source,g.target,terms)!==g.target;
        for(const g of freshRotatedGroups)if(g.current()&&!freshRotatedBlocked(g))for(const n of g.indices)freshRotatedOwners.set(s.units[n],g);
        const closedOwnerReading=u=>!!freshRotatedOwners.get(u)?.current()||!!acceptedBodyReadings.get(u)?.current()||readApprovedDomainRelation(u.text,renderContext.nativePageLines,renderContext)!==null||printedSafeLabelRole(u.text)==='known-equipment-model';
        const historicalDraftPage=!syntheticPublic&&!__LITE__&&alternatePageContext?prepareBundledHistoricalDraftPage({doc:coverageDoc,section:s,terms,current:()=>batchCurrent()&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j)),blocked:batchOverridden,maintenance}):null;
        const historicalDraftReadings=new Map(s.units.flatMap(u=>{const r=historicalDraftPage?.readUnit(u);return r?.current()?[[u,r]]:[];}));
        const recoveredHistoricalOwners=new Map();
        for(const group of historicalDraftPage?.readRecoveredGroups?.()??[]){
         if(!group.current()||group.indices.some(i=>{const u=s.units[i];return !u||batchOverridden(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||batchReadings.has(u)||publicTechnicalPhraseReading(publicTechnical,u)||closedOwnerReading(u);}))continue;
         for(const i of group.indices)recoveredHistoricalOwners.set(s.units[i],group);
        }

        async function currentAutomaticHit(u,canonical=null,relevantMemoryCurrent=null){
          if(!memoryOption.checkbox.checked||!automaticMemory.length||
             findScopedCorrection(correctionSnapshot,scope,u.text)!==null||findScopedCorrection(correctionSnapshot,exactScope,u.text)!==null)return null;
          if(!syntheticPublic&&coverageDoc.renderComparison&&alternatePageContext&&!batchOverridden(u)){
           const stored=automaticMemory,current=()=>batchCurrent()&&selectionCurrent()&&memoryOption.checkbox.checked&&(!relevantMemoryCurrent||relevantMemoryCurrent());
           const exact=await lookupVerifiedContextualMemory(stored,{doc:coverageDoc,page:s.p,unit:u,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current,readMemory:()=>automaticMemory,blocked:()=>batchOverridden(u)},canonical);
           if(exact)return exact;
          }
          if(!automaticReuseSourceEligible(j.automaticScope,u.text)){
           if(syntheticPublic||!readNativeTypedRole(u.text)||batchOverridden(u))return null;
           const stored=automaticMemory,current=()=>batchCurrent()&&selectionCurrent()&&memoryOption.checkbox.checked&&(!relevantMemoryCurrent||relevantMemoryCurrent());
           const typed=await prepareNativeTypedOccurrence({doc:coverageDoc,page:s.p,unit:u,profile:j.profile,terms,context:renderContext,sourceContext:alternatePageContext,readRevision:()=>coverageRevision(j),current,blocked:()=>batchOverridden(u)});
           const hit=typed&&lookupNativeTypedOccurrence(stored,typed,()=>automaticMemory);return hit&&(canonical===null||hit.text===canonical)?hit:null;
          }
          const document=j.doc,source=u.text,namedScope=j.automaticScope,stored=automaticMemory;
          const currentSource=captureAutomaticSourceGraph(document,namedScope),unitIndex=s.units.indexOf(u);
          if(!currentSource||document.sections[index]!==s||unitIndex<0||(renderContext.automaticMemoryScope??renderContext.documentScope)!==namedScope||
             document.renderComparison&&(renderContext.nativePageLines?.length!==s.units.length||s.units.some((unit,i)=>unit.text!==renderContext.nativePageLines[i])))
            throw Error('查證資料在翻譯中更新，請繼續以套用最新詞庫');
          const termBytes=JSON.stringify([...terms]);
          const authorityCurrent=()=>{
            const now=pageRevision(),currentCoverage=coverageRevision(j);
            return j.doc===document&&currentSource()&&document.sections[index]===s&&s.units[unitIndex]===u&&u.text===source&&
              j.automaticScope===namedScope&&revision.every((value,k)=>value===now[k])&&
              Array.isArray(automaticRevision)&&Array.isArray(currentCoverage)&&automaticRevision.length===currentCoverage.length&&
              automaticRevision.every((value,k)=>value===currentCoverage[k])&&
              JSON.stringify([...terms])===termBytes&&
              findScopedCorrection(correctionSnapshot,scope,source)===null&&findScopedCorrection(correctionSnapshot,exactScope,source)===null;
          };
          const candidate=await lookupCurrentAutomaticTranslation(stored,namedScope,source,(original,translation)=>
            (canonical===null||translation===canonical)&&verifyAutomaticRelation(original,translation,terms,renderContext),currentSource,()=>automaticMemory);
          if(!authorityCurrent())throw Error('查證資料在翻譯中更新，請繼續以套用最新詞庫');
          const current=()=>authorityCurrent()&&memoryOption.checkbox.checked&&(!relevantMemoryCurrent||relevantMemoryCurrent())&&candidate?.current()===true&&authorityCurrent();
          return candidate&&current()?{text:candidate.text,current}:null;
        }
        // Select only exact current native paragraph runs which cannot use
        // an existing reviewed/typed/manual relation. One shared promise per
        // physical group, before any individual fragment inference.
        const splitClipUnits=new Set(!syntheticPublic&&!__LITE__?coverageDoc.nativeSplitClipCandidatesAt?.(s.p)??[]:[]);
        const splitClipSessionCurrent=captureSplitClipSessionCurrent(j,batchSession,batchSessionState);
        const splitClipCurrent=()=>splitClipSessionCurrent()&&j.doc===coverageDoc&&coverageDoc.sections[index]===s&&!signal.aborted&&!cancelled&&
          alternatePageContext&&ownPageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j))&&JSON.stringify([...terms])===batchTerms;
        const splitClipTokens=splitClipUnits.size&&splitClipCurrent()?await coverageDoc.prepareNativeSplitClipInputs(s.p,{revision:automaticRevision,readRevision:()=>coverageRevision(j),current:splitClipCurrent,signal}):[];
        if(splitClipUnits.size&&!splitClipCurrent())throw Error('原始字形來源或用語已變更，請重新處理此頁。');
        const splitClipByUnit=new Map();
        for(const token of splitClipTokens??[])for(const u of splitClipUnits){
          const r=readSplitClipNativeInput(token,coverageDoc,s.p,u);
          if(r){if(splitClipByUnit.has(u))throw Error('原始字形來源不唯一。');splitClipByUnit.set(u,token);}
        }
        const ordinaryRetainedSingles=!fullSopOffline&&!syntheticPublic&&!__LITE__?new Map():null;
        const splitClipOwners=splitClipByUnit.size?await prepareLogicalOwnerPage(j,{doc:coverageDoc,section:s,byUnit:splitClipByUnit,terms,
         context:renderContext,revision:automaticRevision,readRevision:()=>coverageRevision(j),current:splitClipCurrent,scope,exactScope,signal,ordinaryRetainedSingles}):new Map();
        // Pair only exact damaged members with no active owner/correction or
        // source conflict. One whole group target; old physical rows unchanged.
        const logicalGroupSourceBlocked=source=>Boolean(sourceConflictFor(source,catalog,terms))||
         reviewedMemoryOverridePresent(correctionSnapshot,scope,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source);
        // Exact current full source authority precedes generic historical
        // partial drafts. Reserve both the intact prefix and damaged tail
        // only when no already independent current source/user owner exists.
        if(ordinaryRetainedSingles instanceof Map&&splitClipByUnit.size){
         const independent=new Set(s.units.filter(u=>splitClipOwners.has(u)||ordinaryRetainedSingles.has(u)||acceptedBodyReadings.has(u)||freshRotatedOwners.has(u)||syntheticTargets.has(u)||recoveredTargets.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||recoveredHistoricalOwners.has(u)||builtIn.has(u)||reviewedMemory.actions.has(u)||batchReadings.has(u)||privateRows?.get(u)!=null||publicTechnicalPhraseReading(publicTechnical,u)||verifiedRecoveryForPdfUnit(s,u,coverageDoc.fileDigest)||currentFilenameFooter(j,u,renderContext,s.units.indexOf(u),terms,correctionSnapshot)||verifiedInstitutionHeaderLiteral(u.text,{...renderContext,sourceOrdinal:s.units.indexOf(u)})));
         const blocked=(u,source)=>batchOverridden(u)||logicalGroupSourceBlocked(source)||findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null||reviewedMemoryOverridePresent(privateEntriesFor(j),scope,exactScope,source);
         const exactGroups=prepareExactApprovedRecoveredWholeReservations({doc:coverageDoc,section:s,byUnit:splitClipByUnit,terms,current:splitClipCurrent,blocked,independent:u=>independent.has(u)});
         for(const r of exactGroups){
          if(!r.current())continue;const members=r.ordinals.map(i=>s.units[i]);let retained=false;
          for(const u of members)if(!splitClipByUnit.has(u)&&memoryOption.checkbox.checked&&await currentAutomaticHit(u)){retained=true;break;}
          if(retained||!r.current()||members.some(u=>splitClipOwners.has(u)))continue;
          const owner=Object.freeze({group:r.token,reviewed:null,current:()=>r.current()&&readAdjacentLogicalReading(r.token,coverageDoc)===r.token});
          for(const u of members)splitClipOwners.set(u,owner);
         }
        }
        const splitClipTechnicalBlocked=(u,source)=>ordinaryRetainedSingles?.has(u)||splitClipOwners.has(u)||batchOverridden(u)||logicalGroupSourceBlocked(source)||
         findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null||
         !compatibleReviewedParagraphTerms(terms,j.profile,source)||[...(terms.userKeys??[])].some(k=>typeof k!=='string'||!k.length||source.toLowerCase().includes(k.toLowerCase()));
        bindPublicSplitClipPrimaryReadings(publicTechnical,{doc:coverageDoc,section:s,byUnit:splitClipByUnit,blocked:splitClipTechnicalBlocked,current:splitClipCurrent});
        const logicalGroupBlocked=u=>exactRosterReadings.get(u)?.current()===true||ordinaryRetainedSingles?.has(u)||splitClipOwners.has(u)||publicTechnicalPhraseReading(publicTechnical,u)?.splitClipPrimary===true||batchOverridden(u)||(()=>{const t=splitClipByUnit.get(u),r=t&&readSplitClipNativeInput(t,coverageDoc,s.p,u);return !r||r.kind!=='damaged-ligature'||logicalGroupSourceBlocked(r.source);})();
        const logicalGroupClaims=[...splitClipByUnit.values()];
        // The intact neighbor of a damaged group is not automatically a
        // candidate. Preserve every earlier source/owner/batch/correction
        // authority, then independently preflight its complete ordinary
        // reading and automatic memory before assigning any group owner.
        const intactLogicalSourceBlocked=u=>exactRosterReadings.get(u)?.current()===true||syntheticTargets.has(u)||recoveredTargets.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||historicalDraftReadings.has(u)||recoveredHistoricalOwners.has(u)||batchOverridden(u)||logicalGroupSourceBlocked(u.orig)||builtIn.has(u)||reviewedMemory.actions.has(u)||batchReadings.has(u)||privateRows?.get(u)!=null||
          publicTechnicalPhraseReading(publicTechnical,u)||readApprovedDomainRelation(u.text,renderContext.nativePageLines,renderContext)!==null||verifiedRecoveryForPdfUnit(s,u,coverageDoc.fileDigest)||
          currentFilenameFooter(j,u,renderContext,s.units.indexOf(u),terms,correctionSnapshot)||verifiedInstitutionHeaderLiteral(u.text,{...renderContext,sourceOrdinal:s.units.indexOf(u)});
        const groupMemory=automaticMemory,groupMemoryStamp=logicalGroupClaims.length?serializeAutomaticMemory(groupMemory):null;
        for(let first=0;first+1<s.units.length;first++){
         // Prefer the longer complete exact grammar, if any. Ordinary
         // damaged-only pairs retain their original admission contract.
         for(const count of [3,2]){
          if(first+count>s.units.length)continue;
          const members=s.units.slice(first,first+count),damaged=members.filter(u=>splitClipByUnit.has(u)),intact=members.filter(u=>!splitClipByUnit.has(u));
          if(!damaged.length||members.some(u=>splitClipOwners.has(u))||damaged.some(logicalGroupBlocked)||intact.some(u=>u.orig!==u.text||u.orig.includes('\ufffd')||intactLogicalSourceBlocked(u)))continue;
          let groupSource=null,groupLive=true;
          const groupCurrent=()=>{if(!groupLive)return false;try{groupLive=splitClipCurrent()&&(!groupSource||!logicalGroupSourceBlocked(groupSource))&&damaged.every(u=>!batchOverridden(u)&&(()=>{const r=readSplitClipNativeInput(splitClipByUnit.get(u),coverageDoc,s.p,u);return !!r&&!logicalGroupSourceBlocked(r.source);})())&&
            intact.every(u=>!intactLogicalSourceBlocked(u))&&(!intact.length||automaticMemory===groupMemory&&serializeAutomaticMemory(groupMemory)===groupMemoryStamp);}catch{groupLive=false;}return groupLive;};
          const group=prepareAdjacentLogicalReading({doc:coverageDoc,page:s.p,first,count,claims:logicalGroupClaims,current:groupCurrent});
          if(!group||((intact.length||count===3)&&!recoveredMaintenanceReading(group.source)))continue;
          groupSource=group.source;if(!groupCurrent())continue;
          let protectedNeighbor=false;
          for(const u of intact){
           if(!readAdjacentLogicalIntactMember(group,coverageDoc,s.p,u)||await nativeParagraphMemberEstablished(u.text,terms,renderContext)||
              memoryOption.checkbox.checked&&await currentAutomaticHit(u)){protectedNeighbor=true;break;}
          }
          if(protectedNeighbor||!groupCurrent())continue;
          const owner=Object.freeze({group,reviewed:null,current:()=>groupCurrent()&&!!readAdjacentLogicalReading(group,coverageDoc)});
          for(const u of members)splitClipOwners.set(u,owner);
          break;
         }
        }
        const paragraphBlocked=(u,caption=null)=>splitClipUnits.has(u)||acceptedBodyReadings.has(u)||recoveredTargets.has(u)||publicSeedReadings.has(u)||bundledBackfillReadings.has(u)||historicalDraftReadings.has(u)||recoveredHistoricalOwners.has(u)||batchOverridden(u)||sourceConflictFor(u.text,catalog,terms)||renderUnscopedRobotAxisHomeDraft(u.text,renderContext)||publicTechnicalPhraseReading(publicTechnical,u)||builtIn.has(u)||reviewedMemory.actions.has(u)||batchReadings.has(u)||privateRows?.get(u)!=null||
          readApprovedDomainRelation(u.text,renderContext.nativePageLines,renderContext)!==null&&(!caption||!closedPublisherCaptionMember(caption,u))||verifiedRecoveryForPdfUnit(s,u,coverageDoc.fileDigest)||readCassetteFeedLimit(u.text,j.cassetteFeedContext)?.verifiedProcedure||
          exactVerifiedEquipmentLabel(u.text,terms,renderContext.nativePageLines)||resolveVerifiedWipeDraft(u.text,renderContext)||verifiedNativeMaintenanceObjective(u.text,renderContext.nativePageLines,null)||
          resolveVerifiedAbrasiveBathDraft(u.text,renderContext)||resolveChamberComponentDraft(u.text,renderContext.nativePageLines,null)||resolveChamberMethodDraft(u.text,renderContext.nativePageLines,null)||
          resolveChamberEvaluationDraft(u.text,renderContext.nativePageLines,null)||resolveDiamondScrubTipSupply(u.text,null)||resolveNativeUltraSolvBom(u.text,null)||
          p15CursorReading(coverageDoc.fileDigest,s.p,u.text)||opticalPanelLabel(pageSources,u.text)||currentFilenameFooter(j,u,renderContext,s.units.indexOf(u),terms,correctionSnapshot)||
          verifiedInstitutionHeaderLiteral(u.text,{...renderContext,sourceOrdinal:s.units.indexOf(u)});
        const reviewedCompleteAssociations=!syntheticPublic&&!__LITE__&&alternatePageContext&&scopeFor(j)===j.profile?
         prepareReviewedCompleteNativeAssociations(coverageDoc,index,{profile:j.profile,scope:j.automaticScope,terms,current:()=>batchContextCurrent()&&selectionCurrent(),blocked:logicalGroupSourceBlocked}):null;
        const paragraphGroups=!syntheticPublic&&!__LITE__&&alternatePageContext?nativeSemanticGroupsForPage(coverageDoc,index,{includeReviewedShortSteps:true}).filter(g=>(g.role==='native-continued-paragraph'&&completeParagraphParts(g.source)||g.role==='native-reviewed-short-step'&&reviewedShortStepTarget(g,coverageDoc,{profile:j.profile,scope:j.automaticScope}))):[],paragraphByUnit=new Map(),paragraphPromises=new Map();
        if(!syntheticPublic&&!__LITE__&&alternatePageContext&&scopeFor(j)===j.profile)for(const g of reviewedNativeSingletonGroupsForPage(coverageDoc,index,{profile:j.profile,scope:j.automaticScope}))if(!paragraphGroups.some(other=>other.members.some(m=>m.page===g.members[0].page&&m.ordinal===g.members[0].ordinal)))paragraphGroups.push(g);
        if(reviewedCompleteAssociations)for(const g of reviewedNativeCompleteGroupsForPage(coverageDoc,index,reviewedCompleteAssociations))if(!paragraphGroups.some(other=>other.members.some(m=>g.members.some(n=>n.page===m.page&&n.ordinal===m.ordinal))))paragraphGroups.push(g);
        if(reviewedCompleteAssociations)await preferReviewedNativeCompleteOverlap(coverageDoc,index,paragraphGroups,reviewedCompleteAssociations,async g=>{
         const members=g.members.map(m=>s.units[m.ordinal]),memory=automaticMemory,stamp=serializeAutomaticMemory(memory);
         const caption=prepareClosedPublisherCaptionGroup({doc:coverageDoc,group:g,context:renderContext,current:()=>batchContextCurrent()&&selectionCurrent()})??await prepareReviewedClosedFragmentGroup({doc:coverageDoc,group:g,context:renderContext,terms,current:()=>batchContextCurrent()&&selectionCurrent()});
         const current=()=>batchCurrent()&&selectionCurrent()&&automaticMemory===memory&&serializeAutomaticMemory(memory)===stamp&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j))&&!logicalGroupSourceBlocked(g.source)&&!sourceConflictFor(g.source,catalog,terms)&&findScopedCorrection(correctionSnapshot,scope,g.source)===null&&findScopedCorrection(correctionSnapshot,exactScope,g.source)===null&&members.every(u=>u&&!paragraphBlocked(u,caption))&&(!caption||caption.current());
         if(!current())return false;
         for(const unit of members){
          const source=unit.text,parts=completeParagraphSentences(source)??[source];
          if((!caption||!closedPublisherCaptionMember(caption,unit))&&await nativeParagraphMemberEstablished(source,terms,renderContext)||!current())return false;
          if(parts.length>1){let allEstablished=true;for(const part of parts){if(!await nativeParagraphMemberEstablished(part,terms,renderContext)){allEstablished=false;break;}if(!current())return false;}if(allEstablished||!current())return false;}
          if(await currentAutomaticHit(unit)||!current())return false;
         }
         return current();
        });
        for(const g of paragraphGroups){
         const members=g.members.map(m=>s.units[m.ordinal]),caption=prepareClosedPublisherCaptionGroup({doc:coverageDoc,group:g,context:renderContext,current:()=>batchContextCurrent()&&selectionCurrent()})??await prepareReviewedClosedFragmentGroup({doc:coverageDoc,group:g,context:renderContext,terms,current:()=>batchContextCurrent()&&selectionCurrent()});
         if(g.members.some(m=>m.page!==s.p)||members.some(u=>!u||paragraphBlocked(u,caption))||sourceConflictFor(g.source,catalog,terms))continue;
         const shortCurrent=['native-reviewed-short-step','native-reviewed-singleton'].includes(g.role)||g.role==='native-reviewed-complete-reading'?()=>!logicalGroupSourceBlocked(g.source)&&members.every(u=>!logicalGroupSourceBlocked(u.text))&&findScopedCorrection(correctionSnapshot,scope,g.source)===null&&findScopedCorrection(correctionSnapshot,exactScope,g.source)===null:null;
         if(shortCurrent&&!shortCurrent())continue;
         for(const u of members)paragraphByUnit.set(u,{group:g,members,shortCurrent,caption});
        }
        const rawEnabled=!syntheticPublic&&!__LITE__&&alternatePageContext&&scopeFor(j)===j.profile&&coverageDoc.publicReconstructedBodyReadingAt?.(s.p)?.hasRawNativeOwnerGroups===true;
        const rawMemory=rawEnabled?automaticMemory:null,rawMemoryStamp=rawEnabled?serializeAutomaticMemory(rawMemory):null;
        const rawReconstructedDrafts=rawEnabled?
         await prepareReconstructedBodyOwnerDrafts({doc:coverageDoc,section:s,terms,profile:j.profile,
          current:()=>batchCurrent()&&selectionCurrent()&&automaticMemory===rawMemory&&serializeAutomaticMemory(rawMemory)===rawMemoryStamp&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j)),
          blocked:(u,source)=>!!(paragraphByUnit.has(u)||splitClipOwners.has(u)||paragraphBlocked(u)||batchOwnerOverridden(u)||logicalGroupSourceBlocked(source)||findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null),
          established:async u=>{const source=u.text,parts=completeParagraphSentences(source)??[source];if(await nativeParagraphMemberEstablished(source,terms,renderContext))return true;if(parts.length<2)return false;for(const part of parts)if(!await nativeParagraphMemberEstablished(part,terms,renderContext))return false;return true;},
          automatic:async u=>Boolean(await currentAutomaticHit(u))}):new Map();
        const rawFullEnabled=!syntheticPublic&&!__LITE__&&alternatePageContext&&scopeFor(j)===j.profile&&(coverageDoc.publicReconstructedBodyReadingAt?.(s.p)?.hasFullRawOwnerGroups===true||hasCurrentClosedNativeWholeRecipe(s,coverageDoc.fileDigest)||hasCurrentApprovedNativeWholeRecipe(coverageDoc,s.p));
        const rawFullMemory=rawFullEnabled?automaticMemory:null,rawFullStamp=rawFullEnabled?serializeAutomaticMemory(rawFullMemory):null,rawFullOwnerScope=memoryScopeFor(j),rawFullOwnerProfile=j.profile;
        const rawFullContextCurrent=()=>batchContextCurrent()&&selectionCurrent()&&automaticMemory===rawFullMemory&&serializeAutomaticMemory(rawFullMemory)===rawFullStamp&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j));
        const fullRawDrafts=rawFullEnabled?await prepareReconstructedFullRawDrafts({doc:coverageDoc,section:s,terms,profile:j.profile,
         current:()=>batchCurrent()&&rawFullContextCurrent(),committedCurrent:rawFullContextCurrent,committedWholeCurrent:()=>batchContextCurrent()&&selectionCurrent()&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j)),
         // A currently approved native owner is independent of unrelated
         // automatic memory entries and global serialized memory revisions.
         // Its actual native ownership and exact positive target are checked
         // by the source group itself. Read current relevant policy at each
         // boundary, not a captured whole-store snapshot.
         currentApprovedGroup:g=>{
          if(signal.aborted||cancelled||!selectionCurrent()||!jobs.includes(j)||j.doc!==coverageDoc||coverageDoc.sections[index]!==s||scopeFor(j)!==rawFullOwnerProfile||j.profile!==rawFullOwnerProfile||memoryScopeFor(j)!==rawFullOwnerScope||fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest)!==exactScope)return false;
          const activeTerms=termsFor(j),sources=[g.source,...g.ordinals.map(n=>s.units[n]?.orig)],relevant=k=>typeof k!=='string'||!k.trim()||sources.some(source=>source.toLowerCase().includes(k.toLowerCase()));
          if(sources.some(source=>typeof source!=='string')||[...(activeTerms.userKeys??[]),...(activeTerms.conflicts??[])].some(relevant)||projectRequiredTerminology(g.source,g.expectedTarget,activeTerms)!==g.expectedTarget)return false;
          return sources.every(source=>!sourceConflictFor(source,j.docConsumables,activeTerms)&&!reviewedMemoryOverridePresent(corrections,scope,exactScope,source)&&!reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)&&findScopedCorrection(corrections,scope,source)===null&&findScopedCorrection(corrections,exactScope,source)===null);
         },
         onCanonicalReady:receipt=>mountPendingRawCanonicalCard(j,s,receipt),
         blocked:(u,source)=>!!(rawReconstructedDrafts.has(u)||paragraphByUnit.has(u)||splitClipOwners.has(u)||paragraphBlocked(u)||batchOwnerOverridden(u)||logicalGroupSourceBlocked(source)||findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null),
         // Exact exclusive current native group authority precedes generic older
         // fragment/catalogue drafts. Independent current native roles, physical
         // source custody, explicit overrides and genuine conflicts remain protected.
         blockedApprovedGroup:(u,source)=>!!(splitClipUnits.has(u)||splitClipOwners.has(u)||acceptedBodyReadings.has(u)||recoveredTargets.has(u)||
          freshRotatedOwners.has(u)||syntheticTargets.has(u)||batchOverridden(u)||logicalGroupSourceBlocked(source)||privateRows?.get(u)!=null||
          reviewedMemory.actions.has(u)||publicTechnicalPhraseReading(publicTechnical,u)?.primaryOnly===true||
          findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null||
          verifiedRecoveryForPdfUnit(s,u,coverageDoc.fileDigest)||readCassetteFeedLimit(u.text,j.cassetteFeedContext)?.verifiedProcedure||
          currentFilenameFooter(j,u,renderContext,s.units.indexOf(u),terms,correctionSnapshot)||
          verifiedInstitutionHeaderLiteral(u.text,{...renderContext,sourceOrdinal:s.units.indexOf(u)})),
         established:async u=>{const unavailable=Error('Whole raw source member requires inference');try{const a=await renderText(u.text,terms,()=>{throw unavailable;},{...renderContext,allowSentenceRetry:false,allowInstructionRetry:false});return !!a&&!a.untranslated&&!a.review&&!a.issue&&typeof a.text==='string'&&['reading-screen-clear','exact-printed-literal'].includes(screenReading(u.text,a.text,{maintenance:true,nativePageLines:renderContext.nativePageLines,documentDigest:coverageDoc.fileDigest,sourcePage:s.p,sourceOrdinal:s.units.indexOf(u),nativePageUnits:s.units,nativeDocumentRef:coverageDoc,nativeSectionRef:s}).state);}catch(e){return e!==unavailable;}},
         automatic:async u=>Boolean(await currentAutomaticHit(u)),
         lookupWhole:async(group,live)=>{if(!memoryOption.checkbox.checked)return null;const input={doc:coverageDoc,page:s.p,ordinals:group.ordinals,source:group.source,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:live,blocked:(u,source)=>batchOverridden(u)||logicalGroupSourceBlocked(source)};const hit=await lookupVerifiedContextualGroupMemory(automaticMemory,input);if(hit)return hit;
          return !fullSopOffline&&!syntheticPublic&&pendingVerifiedAssociationCount(pendingAssociationStorage())?reprovePendingVerifiedContextualGroupProposal(pendingAssociationStorage(),automaticMemory,input):null;},
         translate:async(source,live,group)=>{let calls=0,exhausted=false;const draft=await renderText(source,terms,(x,reason)=>{if(!live()||calls||group?.currentClosedSemantic===true){exhausted=true;throw Error('Whole raw source inference budget held');}calls++;if(group?.exactSupplementalWhole&&group.requestOwner)recordReviewedPairEligibility(renderContext,group.requestOwner,'review-held',group.source);return translateDraft(x,0,requestMeta('body',renderContext,group?.exactSupplementalWhole?group.requestOwner:null,reason));},{...renderContext,...(group?.exactSupplementalWhole?{sourceOrdinal:group.ordinals[0]}:{}),allowSentenceRetry:false,allowInstructionRetry:false});return exhausted?null:draft;}}):new Map();
        async function paragraphDraft(u,lane){
         const selected=paragraphByUnit.get(u);if(!selected)return undefined;
         const {group,members,shortCurrent,caption}=selected;
         if(shortCurrent&&!shortCurrent())return undefined;
         let pending=paragraphPromises.get(group);
         if(!pending){
          const paragraphProfile=j.profile,paragraphScope=j.automaticScope;
          const paragraphSourceCurrent=()=>{try{const now=coverageRevision(j);return j.doc===coverageDoc&&coverageDoc.sections[index]===s&&j.profile===paragraphProfile&&j.automaticScope===paragraphScope&&(!shortCurrent||shortCurrent())&&Array.isArray(now)&&now.length===automaticRevision.length&&now.every((v,k)=>v===automaticRevision[k])&&JSON.stringify([...terms])===batchTerms&&j.sessionContextualEntries===batchSession&&JSON.stringify(j.sessionContextualEntries??null)===batchSessionState&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,now)&&members.every(unit=>!paragraphBlocked(unit,caption))&&(!caption||caption.current());}catch{return false;}};
          const paragraphMemory=automaticMemory;
          pending=(async()=>{
           if(members.some(unit=>paragraphBlocked(unit,caption)))return undefined;
           const contextualParagraph={doc:coverageDoc,page:s.p,ordinals:group.members.map(m=>m.ordinal),source:group.source,profile:paragraphProfile,terms,context:renderContext};
           const relevantMemory=await captureAutomaticMemberMemory(paragraphMemory,paragraphScope,[...members.map(unit=>unit.text),group.source],{contextualParagraph});
           let memoryCurrent=true;
           const paragraphReadCurrent=()=>memoryCurrent=memoryCurrent&&paragraphSourceCurrent()&&!!relevantMemory&&relevantMemory(automaticMemory);
           const paragraphCurrent=()=>!signal.aborted&&paragraphReadCurrent();
           if(!paragraphCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
           // Use the actual ordinary core renderer with a closed inference
           // boundary for every original member, including its exact
           // sentence chunks. No alternate, provider or learning occurs here.
           for(const unit of members){
            const source=unit.text,parts=completeParagraphSentences(source)??[source];
            if(group.role!=='native-reviewed-singleton'&&(!caption||!closedPublisherCaptionMember(caption,unit))&&await nativeParagraphMemberEstablished(source,terms,renderContext))return undefined;
            if(group.role!=='native-reviewed-singleton'&&(!caption||!closedPublisherCaptionMember(caption,unit))&&parts.length>1){
             let allEstablished=true;
             for(const part of parts)if(!await nativeParagraphMemberEstablished(part,terms,renderContext)){allEstablished=false;break;}
             if(allEstablished)return undefined;
            }
            if(await currentAutomaticHit(unit,null,paragraphCurrent))return undefined;
            if(!paragraphCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
           }
           if(!paragraphCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
           let failure=null;
           const groupMemoryInput={doc:coverageDoc,page:s.p,ordinals:group.members.map(m=>m.ordinal),source:group.source,nativeGroup:group,profile:paragraphProfile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:paragraphCurrent,blocked:(unit,source)=>paragraphBlocked(unit,caption)||logicalGroupSourceBlocked(source)};
           const contextualWhole=paragraphMemory.length&&group.members.every(m=>m.page===s.p)&&memoryOption.checkbox.checked?await lookupVerifiedContextualGroupMemory(paragraphMemory,groupMemoryInput):null;
           if(!paragraphCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
           let capacityOrdinal=0;const reading=await translateNativeContinuedParagraph(group,coverageDoc,{current:paragraphCurrent,maintenance,reviewedTerms:terms,reviewedProfile:paragraphProfile,reviewedScope:paragraphScope,reviewedContext:renderContext,
            wholeReading:contextualWhole??historicalDraftPage?.readGroup(group,paragraphCurrent),translate:part=>renderText(part,terms,(x,reason)=>translateDraft(x,lane,requestMeta('body',renderContext,members[0],reason)),renderContext),
            accept:text=>acceptsApprovedEtchText(group.source,text)&&acceptsApprovedBrandText(group.source,text),observeFailure:value=>{failure=value;},observeCapacityPart:part=>noteImmediateSemanticComparison(j,{kind:'body-group-capacity-clause-'+capacityOrdinal++,page:s.p,ordinal:group.members[0].ordinal,source:part.source,target:part.target,state:part.translated?'whole-reading-screened':'unresolved-source-retained',unresolved:!part.translated,ownerBound:false})});
           if(!paragraphCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
           return {reading,paragraphCurrent,paragraphReadCurrent,failure};
          })();
          paragraphPromises.set(group,pending);
          pending.catch(()=>{if(paragraphPromises.get(group)===pending)paragraphPromises.delete(group);});
         }
         const outcome=await pending;if(outcome===undefined||['native-reviewed-short-step','native-reviewed-singleton','native-reviewed-complete-reading'].includes(group.role)&&!outcome.reading)return undefined;
         return {u,a:{text:u.text,caution:true,review:true,untranslated:true,issue:'native-continued-paragraph-reading-only',sourceOnlyCandidate:true,nativeContinuedParagraph:true},remembered:null,builtinText:null,autoHit:null,nativeParagraph:outcome.reading,nativeParagraphGroup:group,paragraphFailure:outcome.failure,paragraphCurrent:outcome.paragraphCurrent,paragraphReadCurrent:outcome.paragraphReadCurrent};
        }
        async function resolveDraft(u,lane){
          const conflict=sourceConflictFor(u.text,catalog,terms);
          if(syntheticTargets.has(u)){
           const target=syntheticTargets.get(u);if(conflict||findScopedCorrection(correctionSnapshot,scope,u.text)!==null)throw Error('Synthetic reviewer conflict');
           let canonical=null;try{canonical=await renderText(u.text,terms,()=>{throw Error('Synthetic source check cannot invoke model');},renderContext);}catch{}
           if(canonical?.verifiedProcedure===true&&!canonical.review&&!canonical.untranslated&&canonical.text!==target||!publicSyntheticCurrent(j.syntheticBinding))throw Error('Synthetic reviewer target held');
           return {u,a:{text:target,caution:preserveInstruction(u.text),review:false,syntheticSemantic:true},remembered:null,builtinText:null,autoHit:null};
          }
          const freshRotatedGroup=freshRotatedOwners.get(u);
          if(freshRotatedGroup){
           const current=()=>batchCurrent()&&freshRotatedGroup.current()&&!freshRotatedBlocked(freshRotatedGroup);
           if(!current())throw Error('完整旋轉頁原始文字或用語已變更。');
           return {u,a:{text:u.text,caution:true,review:true,untranslated:true,sourceOnlyCandidate:true,historicalSourceOnly:!freshRotatedGroup.approvedSourceCandidate},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:current,freshRotatedGroup};
          }
          if(currentFilenameFooter(j,u,renderContext,s.units.indexOf(u),terms,correctionSnapshot)){
            const ordinal=s.units.indexOf(u),sourceFooterCurrent=captureFilenameFooterCurrent(j,u,renderContext,ordinal,terms,correctionSnapshot);
            return {u,a:{text:u.text,caution:false,review:false,sourceFilenameFooter:true,sourceFooterCurrent},remembered:null,builtinText:null,autoHit:null};
          }
          const groupOwner=splitClipOwners.get(u)?.group?splitClipOwners.get(u):null;
          const rosterReading=exactRosterReadings.get(u);
          if(rosterReading?.current()&&!groupOwner&&!conflict)return {u,a:{text:rosterReading.text,caution:preserveInstruction(u.text),review:false,verifiedProcedure:false,sourceOnlyCandidate:true},remembered:null,builtinText:null,autoHit:null,acceptedCurrentBodyReceipt:rosterReading,fallbackCurrent:rosterReading.current};
          const splitClipTechnical=publicTechnicalPhraseReading(publicTechnical,u);
          if(splitClipTechnical?.splitClipPrimary===true&&!splitClipOwners.has(u)){
           if(!splitClipCurrent()||conflict)throw Error('原始字形來源或用語已變更。');
           return {u,a:{text:splitClipTechnical.text,caution:preserveInstruction(u.text),review:true,verifiedProcedure:false,publicTechnicalToken:publicTechnical,pageBoundRecovery:true,primaryOnly:true},remembered:null,builtinText:null,autoHit:null};
          }
          if(splitClipUnits.has(u)||groupOwner){
            if(!splitClipCurrent())throw Error('原始字形來源已變更。');
            const token=splitClipByUnit.get(u)??null,held=splitClipHeldPhysicalDraft(u,token,coverageDoc,s.p);
            if(!held)throw Error('原始字形證據已失效。');
            const reading=token&&readSplitClipNativeInput(token,coverageDoc,s.p,u);
            // A complete exact approved raw occurrence can supply reading
            // text when native glyph reconstruction is independently held.
            // Native placement stays unresolved and no logical token is
            // invented. Genuine existing group/proof retains precedence.
            if(!reading&&!groupOwner&&u.orig.includes('\ufffd')&&!conflict){
             const approvedRaw=acceptedBodyReadings.get(u);
             if(approvedRaw?.current()&&approvedRaw.kind==='body')return {...held,a:Object.freeze({...held.a,text:approvedRaw.text,issue:'native-approved-damaged-reading-physical-held'}),splitClipInput:null,splitClipCurrent,fallbackCurrent:approvedRaw.current};
            }
            // The logical input is a review-only reading candidate. Current
            // user/source conflicts suppress even that separate draft input.
            const intactMember=!reading&&groupOwner?.current()?readAdjacentLogicalIntactMember(groupOwner.group,coverageDoc,s.p,u):null;
            const permitted=!!intactMember||(reading&&!batchOverridden(u)&&!sourceConflictFor(reading.source,catalog,terms)&&findScopedCorrection(correctionSnapshot,scope,reading.source)===null&&findScopedCorrection(correctionSnapshot,exactScope,reading.source)===null);
            const logicalOwner=permitted?splitClipOwners.get(u):null;
            if(groupOwner&&!logicalOwner)throw Error('原始群組資料已變更，請重新處理。');
            if(logicalOwner&&!logicalOwner.current())throw Error('原始字形來源或用語已變更。');
            if(permitted&&logicalOwner?.group){
             await translateAdjacentLogicalReading(logicalOwner.group,coverageDoc,{terms,context:renderContext,current:logicalOwner.current,ordinaryRetainedReading:!fullSopOffline&&!syntheticPublic&&!__LITE__,
              translate:(text,reason,logicalContext)=>translateDraft(text,lane,requestMeta('body',logicalContext,logicalOwner.group,reason))});
             if(!logicalOwner.current())throw Error('原始字形來源或用語已變更。');
            }
            if(permitted&&!logicalOwner){
             const retainedSingle=ordinaryRetainedSingles?.get(u);
             if(retainedSingle&&!retainedSingle.current())throw Error('原始字形來源或用語已變更。');
             await translateSplitClipLogicalInput(token,coverageDoc,s.p,u,{terms,context:renderContext,ordinaryRetainedReading:!fullSopOffline&&!syntheticPublic&&!__LITE__,requiredRetainedReading:retainedSingle??null,current:()=>splitClipCurrent()&&(!retainedSingle||retainedSingle.current())&&!batchOverridden(u)&&!sourceConflictFor(reading.source,catalog,terms)&&findScopedCorrection(correctionSnapshot,scope,reading.source)===null&&findScopedCorrection(correctionSnapshot,exactScope,reading.source)===null,
               companionCurrent:mate=>splitClipCurrent()&&s.units.includes(mate)&&!batchOverridden(mate)&&findScopedCorrection(correctionSnapshot,scope,mate.orig)===null&&findScopedCorrection(correctionSnapshot,exactScope,mate.orig)===null,
               translate:(text,reason,logicalContext)=>{if(retainedSingle)throw Error('已核對原始字形來源，不需重新翻譯。');return translateDraft(text,lane,requestMeta('body',logicalContext,token,reason));}});
             if(!splitClipCurrent()||retainedSingle&&!retainedSingle.current())throw Error('原始字形來源或用語已變更。');
            }
            const attemptCurrent=()=>splitClipCurrent()&&(!logicalOwner||logicalOwner.current());
            const observeAttempt=()=>{if(!attemptCurrent())return null;
             if(permitted&&!logicalOwner)return readSplitClipLogicalOutcome(token,coverageDoc,s.p,u);
             const state=!permitted?'active-override-or-source-conflict-held':logicalOwner?.group?(readAdjacentLogicalDraft(logicalOwner.group,coverageDoc)?'whole-group-screened':'whole-group-held'):(logicalOwner.reviewed?(logicalOwner.reviewed.bundledReviewedReading?'bundled-role-reviewed':'owner-reviewed'):'active-owner-known-held');
             const identity=readSplitClipLogicalIdentity(token,coverageDoc,s.p,u);return identity?Object.freeze({...identity,state}):null;
            };
            const attemptIdentity=reading?.kind==='damaged-ligature'?readSplitClipLogicalIdentity(token,coverageDoc,s.p,u):null;
            const logicalAttempt=attemptIdentity?Object.freeze({token,...attemptIdentity,current:attemptCurrent,observe:observeAttempt}):null;
            return {...held,splitClipInput:permitted?token:null,splitClipCurrent,logicalOwner,logicalAttempt};
          }
          const acceptedBody=acceptedBodyReadings.get(u);
          if(acceptedBody?.current()&&!conflict)return {u,a:{text:acceptedBody.text,caution:preserveInstruction(u.text),review:false,verifiedProcedure:false,sourceOnlyCandidate:true},remembered:null,builtinText:null,autoHit:null,acceptedCurrentBodyReceipt:acceptedBody,fallbackCurrent:acceptedBody.current};
          const currentWhole=fullRawDrafts.get(u);
          if(currentWhole?.approvedCurrentGroup===true){if(!currentWhole.current())return holdStaleFallbackOwner({u});return {u,a:{text:u.text,caution:true,review:true,untranslated:true,issue:'native-full-raw-group-draft',sourceOnlyCandidate:true,nativeRawReconstructedBody:true},remembered:null,builtinText:null,autoHit:null,fullRawDraft:currentWhole,fallbackCurrent:currentWhole.current};}
          const recoveredHistorical=recoveredHistoricalOwners.get(u);
          if(recoveredHistorical?.current()&&!conflict)return {u,a:{text:u.text,caution:true,review:true,verifiedProcedure:false,pageBoundRecovery:true,sourceOnlyCandidate:true,historicalSourceOnly:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:recoveredHistorical.current};
          const grouped=await paragraphDraft(u,lane);if(grouped!==undefined)return grouped;
          const rawReconstructed=rawReconstructedDrafts.get(u);
          if(rawReconstructed){if(!rawReconstructed.current())throw Error('原始重組文字來源或用語已變更。');return {u,a:{text:u.text,caution:true,review:true,untranslated:true,issue:'native-raw-reconstructed-body-source-only',sourceOnlyCandidate:true,nativeRawReconstructedBody:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:rawReconstructed.current};}

          const fullRaw=fullRawDrafts.get(u);
          if(fullRaw){if(!fullRaw.current())throw Error('原始整組文字或用語已變更。');return {u,a:{text:u.text,caution:true,review:true,untranslated:true,issue:'native-full-raw-group-draft',sourceOnlyCandidate:true,nativeRawReconstructedBody:true},remembered:null,builtinText:null,autoHit:null,fullRawDraft:fullRaw,fallbackCurrent:fullRaw.current};}

          if(verifiedInstitutionHeaderLiteral(u.text,{...renderContext,sourceOrdinal:s.units.indexOf(u)}))
            return {u,a:{text:u.text,caution:false,review:false,sourceInstitutionHeader:true},remembered:null,builtinText:null,autoHit:null};
          const feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext);
          if(!conflict&&feed?.verifiedProcedure)return {u,a:feed,remembered:null,builtinText:null,autoHit:null};
          if(conflict){
            const held=knownPrivateHold(u);if(held)return held;
            let a=await readPrintedConflict(u.text,catalog,terms,(x,reason)=>translateDraft(x,lane,requestMeta('body-conflict',renderContext,u,reason)),{...renderContext,partNumberOverride:batchOwnerOverridden(u)});
            let fallbackCurrent=null;
            if(a.untranslated&&a.issue!=='source-conflict-part-number-held'&&!fullSopOffline){
              const source=u.text,ordinal=s.units.indexOf(u);
              const same=()=>!signal.aborted&&j.doc===coverageDoc&&s.units[ordinal]===u&&u.text===source&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j));
              if(same()){
                if(beforeFreshBodyProvider){await beforeFreshBodyProvider();if(!same())throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
                const alternate=await nativeFallback.translate(source,a,signal,requestMeta('body-conflict',renderContext,u,'native-alternate'));
                const safe=same()&&alternate&&admitSourceConflictCandidate(source,{text:canonicalMiraWipeReading(source,alternate),caution:preserveInstruction(source)},renderContext);
                if(safe){a=safe;fallbackCurrent=same;}
              }
            }
            const reviewedConflictAssociation=!syntheticPublic&&alternatePageContext&&scopeFor(j)===j.profile&&!batchOwnerOverridden(u)?
              await prepareReviewedConflictAssociation(batchIndex,{doc:coverageDoc,unit:u,draft:a,terms,context:renderContext,
               current:()=>batchCurrent()&&selectionCurrent(),
               committedCurrent:()=>jobs.includes(j)&&selectionCurrent()&&batchContextCurrent(),
               blocked:()=>batchOwnerOverridden(u),conflict:()=>sourceConflictFor(u.text,catalog,terms)}):null;
            return {u,a,remembered:null,builtinText:null,autoHit:null,fallbackCurrent,reviewedConflictAssociation};
          }
          const technical=publicTechnicalPhraseReading(publicTechnical,u);
          // If the exact current native source has no pre-admitted physical
          // owner, its verified current source group still authorizes the
          // same whole native language action. Do not strip the caption or
          // substitute an older technical phrase. Physical placement remains
          // independently held until the actual owner can be proved.
          if(technical?.currentNativeApprovedSource===true&&typeof __TRAINED_MOZILLA_NATIVE__!=='undefined'&&__TRAINED_MOZILLA_NATIVE__&&!batchOverridden(u)){
            const selected=await dispatchCurrentPublicTechnicalNativeAction(publicTechnical,u,{terms,context:renderContext,current:()=>batchCurrent()&&selectionCurrent()&&!batchOverridden(u),translate:(source,reason)=>translateDraft(source,lane,requestMeta('body',renderContext,u,reason))});
            if(selected)return {u,a:{text:selected.text,caution:preserveInstruction(u.text),review:false,verifiedProcedure:false,sourceOnlyCandidate:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:selected.current};
          }
          if(technical)return {u,a:{text:technical.text,caution:preserveInstruction(u.text),review:true,verifiedProcedure:false,publicTechnicalToken:publicTechnical,pageBoundRecovery:true,primaryOnly:technical.primaryOnly===true},remembered:null,builtinText:null,autoHit:null};
          const domainReading=readApprovedDomainRelation(u.text,renderContext.nativePageLines,{...renderContext,sourceOrdinal:s.units.indexOf(u),activeSourceUserOverride:batchOverridden(u)});
          if(domainReading!==null){
            const batch=batchDraft(u,domainReading);if(batch)return batch;
            // A current source-bound rule remains authoritative. Reuse a
            // durable relation only when it independently reproduces that
            // exact canonical reading in the same verified equipment scope.
            // No foreign, page-only, manually overridden or draft relation
            // can turn an existing row into a reusable hit.
            const automaticReading=await currentAutomaticHit(u,domainReading),autoHit=automaticReading?.text??null;
            return {u,a:{text:autoHit??domainReading,caution:preserveInstruction(u.text),review:false,verifiedProcedure:true},remembered:null,builtinText:null,autoHit,automaticCurrent:automaticReading?.current};
          }
          if(printedSafeLabelRole(u.text)==='known-equipment-model'&&!batchOverridden(u))return {u,a:{text:u.text,caution:false,review:false},remembered:null,builtinText:null,autoHit:null};
          const foreignHome=renderUnscopedRobotAxisHomeDraft(u.text,renderContext);
          if(foreignHome)return {u,a:foreignHome,remembered:null,builtinText:null,autoHit:null};
          const source=u.text,ordinal=s.units.indexOf(u);
          const same=()=>!signal.aborted&&!cancelled&&bodyWorkOwners.has(j)&&j.doc===coverageDoc&&s.units[ordinal]===u&&u.text===source&&(officeContext?officeCurrent(u):coverageDoc.renderComparison?pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j)):coverageDoc.sections[index]===s&&revision.every((value,k)=>value===pageRevision()[k]));
          const memoContext={token:alternatePageContext,doc:coverageDoc,page:s.p,ordinal,revision:()=>coverageRevision(j)};
          const cacheKey=JSON.stringify([s.p,ordinal,scope,chamber,maintenance,draftRevisionKey,source]);
          const memoArgs={proof:memoContext,source,maintenance,current:()=>same()&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(u.text,j.docConsumables,terms),accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)};
          const learned=conflict?null:canonicalMiraWipeReading(u.text,findScopedCorrection(correctionSnapshot,scope,u.text));
          const abrasiveBath=conflict?null:resolveVerifiedAbrasiveBathDraft(u.text,renderContext);
          const remembered=acceptsApprovedEtchText(u.text,learned)&&acceptsApprovedBrandText(u.text,learned)?learned:null;
          const pageBoundRecovery=conflict||remembered!==null?null:verifiedRecoveryForPdfUnit(s,u,j.doc.fileDigest);
          if(pageBoundRecovery)return {u,a:pageBoundRecovery,remembered:null,builtinText:null,autoHit:null};
          const nativeObjective=conflict?null:verifiedNativeMaintenanceObjective(u.text,renderContext.nativePageLines,remembered);
          const typedField=conflict||abrasiveBath||nativeObjective?null:
           resolveChamberComponentDraft(u.text,renderContext.nativePageLines,remembered)??
           resolveChamberMethodDraft(u.text,renderContext.nativePageLines,remembered)??
           resolveChamberEvaluationDraft(u.text,renderContext.nativePageLines,remembered)??
           resolveDiamondScrubTipSupply(u.text,remembered)??
           resolveNativeUltraSolvBom(u.text,remembered);
          // Neither an unrelated page's cached draft nor this page's own typed
          // draft may cross the source-only text cache or automatic memory.
          if(typedField)return {u,a:typedField.draft,remembered:typedField.manual?remembered:null,builtinText:null,autoHit:null};
          const lexicalLabel=conflict?null:exactVerifiedEquipmentLabel(u.text,terms,renderContext.nativePageLines);
          const privateReading=conflict||abrasiveBath||nativeObjective||remembered!==null?null:privateRows?.get(u);
          if(privateReading!==null&&privateReading!==undefined)return {u,a:{text:privateReading,caution:preserveInstruction(u.text),
           review:false,verifiedProcedure:true,privateReviewedSlot:true,pageBoundRecovery:true},remembered:null,builtinText:null,autoHit:null};
          if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel){const held=knownPrivateHold(u);if(held)return held;}
          const refreshedReviewed=conflict||abrasiveBath||nativeObjective||remembered!==null||lexicalLabel?null:reviewedMemory.actions.get(u);
          if(refreshedReviewed&&(reviewedMemoryOverride(j,u)||!refreshedReviewed.draft.untranslated||
             acceptsApprovedEtchText(u.text,refreshedReviewed.prior)&&acceptsApprovedBrandText(u.text,refreshedReviewed.prior))){
           if(!reviewedMemory.current())throw Error('已核對譯文來源已變動，請重新處理此頁。');
           return {u,a:refreshedReviewed.draft,remembered:null,builtinText:refreshedReviewed.draft.untranslated?null:refreshedReviewed.draft.text,autoHit:null,reviewedMemoryCurrent:reviewedMemory.current};
          }
          const builtInDraft=conflict||lexicalLabel?null:canonicalMiraWipeReading(u.text,builtIn.get(u)??null);
          const builtinText=acceptsApprovedEtchText(u.text,builtInDraft)&&acceptsApprovedBrandText(u.text,builtInDraft)?builtInDraft:null;
          const automaticReading=conflict||abrasiveBath||nativeObjective||remembered!==null||lexicalLabel||builtinText!==null||!memoryOption.checkbox.checked?null:
           await currentAutomaticHit(u);
          const autoHit=automaticReading?.text??null;
          if(!syntheticPublic&&!fullSopOffline&&coverageDoc.renderComparison&&alternatePageContext&&memoryOption.checkbox.checked&&!conflict&&!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!batchOverridden(u)&&pendingVerifiedAssociationCount(pendingAssociationStorage())){
           const stored=automaticMemory,ledger=serializeAutomaticMemory(stored),pendingCurrent=()=>same()&&memoryOption.checkbox.checked&&automaticMemory===stored&&serializeAutomaticMemory(stored)===ledger;
           const recoveredPending=await reprovePendingVerifiedContextualProposal(pendingAssociationStorage(),stored,{doc:coverageDoc,page:s.p,unit:u,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:pendingCurrent,blocked:()=>batchOverridden(u)});
           if(recoveredPending?.current())return {u,a:{text:recoveredPending.text,caution:preserveInstruction(source),review:false,verifiedProcedure:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:recoveredPending.current};
          }

          // Context-sensitive verified rules bypass the text cache in both
          // directions: another page may contain identical text but lack these roles.
          const controlledDraft=conflict||abrasiveBath||nativeObjective||remembered!==null||lexicalLabel||builtinText!==null||autoHit!==null?null:
           resolveVerifiedWipeDraft(u.text,renderContext);
          const panelLabel=Number.isInteger(s.p)?(p15CursorReading(j.doc.fileDigest,s.p,u.text)??opticalPanelLabel(pageSources,u.text)):null;
          if(!abrasiveBath&&!nativeObjective&&remembered===null&&!lexicalLabel&&builtinText===null&&autoHit===null&&!controlledDraft&&!panelLabel){
           const batch=batchDraft(u);if(batch)return batch;
           const recovered=recoveredTargets.get(u);if(recovered?.current())return {u,a:{text:recovered.text,caution:preserveInstruction(u.text),review:false,verifiedProcedure:true,pageBoundRecovery:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:recovered.current};
          }
          let cachedDraft=null;
          let a=abrasiveBath??nativeObjective??(remembered!==null?{text:remembered,review:false,caution:preserveInstruction(u.text)}:lexicalLabel?{text:lexicalLabel,review:false,caution:false}:builtinText!==null?{text:builtinText,review:false,caution:true,verifiedProcedure:true}:autoHit!==null?{text:autoHit,review:false,caution:true,verifiedProcedure:true}:controlledDraft??(panelLabel?{text:panelLabel,review:false,caution:false}:null));
          if(!a&&!conflict){const seed=await freshPublicSeed(u);if(seed)return {u,a:{text:seed.text,caution:preserveInstruction(u.text),review:false},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:seed.current,priorSeedReceipt:seed};}
          if(!a&&!conflict){const backfill=bundledBackfillReadings.get(u);if(backfill?.current())return {u,a:{text:backfill.text,caution:preserveInstruction(u.text),review:false,verifiedProcedure:true},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:backfill.current};}
          if(!a&&!conflict){const historical=historicalDraftPage?.readUnit(u);if(historical?.current())return {u,a:{text:historical.text,caution:historical.sourceOnly||preserveInstruction(u.text),review:true,verifiedProcedure:false,pageBoundRecovery:true,sourceOnlyCandidate:historical.sourceOnly,historicalSourceOnly:historical.sourceOnly},remembered:null,builtinText:null,autoHit:null,fallbackCurrent:historical.current};}
          if(!a)a=cachedDraft=readSourceBoundDraft(cache,cacheKey,memoArgs);
          if(!a&&coverageDoc.renderComparison&&u.boxes?.length>1){
           const group=await renderClosedNativeLabelGroup({doc:coverageDoc,page:s.p,unit:u,terms,profile:j.profile,context:renderContext,current:same,
            blocked:source=>Boolean(sourceConflictFor(source,catalog,terms))||reviewedMemoryOverridePresent(correctionSnapshot,scope,exactScope,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),scope,exactScope,source)||findScopedCorrection(correctionSnapshot,scope,source)!==null||findScopedCorrection(correctionSnapshot,exactScope,source)!==null});
           if(group)return {u,a:group.draft,remembered:null,builtinText:null,autoHit:null,fallbackCurrent:group.current};
          }
          let onlineDraftCandidate=null,onlineReuseCurrent=null;
          const draftContext=()=>captureOnlineDraftContext({doc:coverageDoc,section:index,ordinal,unit:u,scope:j.automaticScope??scopeFor(j),profile:j.profile});
          if((!a||a.untranslated)&&!fullSopOffline&&!syntheticPublic&&memoryOption.checkbox.checked&&onlineDraftMemory.length&&remembered===null&&builtinText===null&&autoHit===null&&!lexicalLabel&&!panelLabel&&!documentDisallowsEgress(j)){
            const snapshot=onlineDraftMemory,context=await draftContext(),candidate=reusableOnlineDraft(snapshot,context,terms);
            const live=()=>same()&&context?.current()&&onlineDraftMemory===snapshot;
            if(candidate&&live()){a={text:candidate,review:true,verifiedProcedure:false,untranslated:false,issue:'online-draft-memory'};cachedDraft=null;onlineReuseCurrent=live;}
          }
          if((!a||a.untranslated)&&alternatePageContext&&remembered===null&&builtinText===null&&autoHit===null&&!conflict)await noteLocalObservedDraftCandidates(j,{doc:coverageDoc,section:index,ordinal,unit:u,sourceProof:alternatePageContext,current:same,terms,maintenance});
          const freshDraft=!a;let cacheableFresh=false,chunkCurrent=null,modelFailureProbe=null,localModelObserved=false,localPrimaryReading=null;
          if(freshDraft){modelFailureProbe=localBodyFailureProbe(coverageDoc,s,u,ordinal,automaticRevision);const pieces=[],authored=readNativeAuthoredProseUnit(s,u);
            const wholeEngine=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__;
            let parts=modelInputForOwnedSource(source,()=>[source],true);
            const renderPart=async (part,partCount=parts.length)=>{
              if(cancelled)throw new DOMException('已暫停','AbortError');
              if(authored&&(!authored.current()||!same()||!authored.current()))throw Error('原始段落來源或用語已變更，請重新翻譯。');
              let normalizedOfficeDraft=false;
              const partDraft=await renderText(part,terms,async(x,reason)=>{const raw=await translateDraft(x,lane,requestMeta('body',renderContext,u,reason));if(x===source&&reason==='primary'&&typeof raw==='string')localPrimaryReading=raw;localModelObserved=true;if(j.doc.renderComparison||x!==part)return raw;const normalized=normalizeApprovedOfficeDraft(part,raw,terms);normalizedOfficeDraft ||= normalized!==raw;return normalized;},{...renderContext,sourceOrdinal:partCount===1&&part===source?ordinal:null,bodyPrintedRole:partCount===1,authoredWholeSource:!!authored,modelFailureProbe,
               verifiedFailedAnchorRetry:__LITE__||!j.doc.fileDigest?null:async query=>{
                const skip=await knownFailedAnchorRetry({documentDigest:j.doc.fileDigest,engine:__ANCHOR_ENGINE__,query});
                if(skip){j.avoidedAnchorRetries=(j.avoidedAnchorRetries??0)+1;$('progress').dataset.avoidedAnchorRetries=String(j.avoidedAnchorRetries);}
                return skip;
               }});
              return normalizedOfficeDraft&&!partDraft.untranslated?{...partDraft,review:true,verifiedProcedure:false}:partDraft;
            };
            for(const part of parts)pieces.push(await renderPart(part));
            let capacityDraft=null;
            if(!wholeEngine&&pieces.length===1&&actualMarianCapacityHold(pieces[0])){
              const live=()=>same()&&(!authored||authored.current());
              const accept=(en,zh)=>printedNumericInvariant(en,zh).exact&&!regionIssues(en,zh,maintenance).length&&admitsDomainSentence(en,zh)&&conditionScreen(en,zh)&&exactBrandOrder(en,zh)&&acceptsApprovedEtchText(en,zh)&&acceptsApprovedBrandText(en,zh);
              let clause=0;
              capacityDraft=await recoverActualModelCapacity(source,pieces[0],{current:live,translate:renderPart,accept,onPart:part=>noteImmediateSemanticComparison(j,{kind:'body-capacity-clause-'+clause++,page:s.p,ordinal,source:part.source,target:part.target,state:part.translated?'whole-reading-screened':'unresolved-source-retained',unresolved:!part.translated,ownerBound:false})});
              if(!live())throw Error('原始段落來源或用語已變更，請重新翻譯。');
              if(capacityDraft)chunkCurrent=live;
            }
            if(wholeEngine&&authored&&parts.length===1&&isMozillaEmptyTarget(pieces[0])){
              const live=bindNativeAuthoredChunkCurrent(authored,same);
              const recovered=await recoverDistinctEmptyCompleteSource(source,pieces[0],{current:live,translate:renderPart});
              if(!live())throw Error('原始段落來源或用語已變更，請重新翻譯。');
              if(recovered){parts=recovered.parts;pieces.splice(0,pieces.length,...recovered.drafts);}
            }
            if(capacityDraft){a=capacityDraft;}else if(parts.length===1){
              a={text:pieces[0].text,review:pieces[0].review,caution:pieces[0].caution,verifiedProcedure:pieces[0].verifiedProcedure===true};
              if(pieces[0].untranslated){a.untranslated=true;a.issue=pieces[0].issue;}
              if(pieces[0].nativeOldProcedureCell===true){a.nativeOldProcedureCell=true;a.pageBoundRecovery=true;a.sourceOnlyCandidate=true;}
            }else {
              chunkCurrent=bindNativeAuthoredChunkCurrent(authored,()=>j.doc.renderComparison||officeContext?same():!signal.aborted&&!cancelled&&bodyWorkOwners.has(j)&&j.doc===coverageDoc&&coverageDoc.sections[index]===s&&s.units[ordinal]===u&&u.text===source&&revision.every((x,k)=>x===pageRevision()[k]));
              a=pieces.some(isMozillaEmptyTarget)?{...pieces.find(isMozillaEmptyTarget),text:source}:pieces.some(isMozillaVectorItemHeld)?{...pieces.find(isMozillaVectorItemHeld),text:source}:pieces.some(isMarianBudgetHold)?{...pieces.find(isMarianBudgetHold),text:source}:composeSemanticChunkDraft(source,parts,pieces,{maintenance,current:chunkCurrent});
              if(!wholeEngine&&a.untranslated&&!pieces.some(isMarianBudgetHold))a=await repairSemanticChunkDraft(source,parts,pieces,{maintenance,current:chunkCurrent,
                translate:part=>renderText(part,terms,(x,reason)=>translateDraft(x,lane,requestMeta('body',renderContext,u,reason==='primary'?'sentence-retry':reason)),renderContext)});
            }
            // Multi-piece composition needs its own whole-source receipt;
            // never borrow it as an ordinary single-row memo.
            cacheableFresh=!capacityDraft&&pieces.length===1&&!pieces.some(x=>isMozillaEmptyTarget(x)||isMozillaVectorItemHeld(x)||x.relations?.length||x.nativeOldProcedureCell===true);
            if(authored&&!chunkCurrent)chunkCurrent=bindNativeAuthoredChunkCurrent(authored,same);
          }
          let fallbackCurrent=cachedDraft?same:chunkCurrent&&!a.untranslated?chunkCurrent:null;
          if(onlineReuseCurrent)fallbackCurrent=onlineReuseCurrent;
          if(a.nativeOldProcedureCell===true){const target=a.text;let valid=true;fallbackCurrent=()=>valid=valid&&same()&&readNativeOldProcedureCell(source,terms,renderContext)===target;}
          // Existing local readings, including the independently enabled native
          // browser translator, are exhausted before any public research.
          if(!__LITE__&&!fullSopOffline&&!syntheticPublic&&!conflict&&a.untranslated&&!a.partialSourceReading&&remembered===null&&builtinText===null&&autoHit===null&&!lexicalLabel&&!panelLabel){
           const prior=a,local=typeof localPrimaryReading==='string'?screenPublicReferenceReading(source,localPrimaryReading,terms,{fromPage:maintenance}):null;
           if(local!==null)a=await tryTargetRepair({source,draft:a,maintenance,eligible:true,current:same,alternate:()=>({text:local,issue:'local-best-effort-reading-draft'}),accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
           if(a.untranslated)a=await tryTargetRepair({source,draft:a,maintenance,eligible:true,current:same,alternate:async failed=>{
            if(beforeFreshBodyProvider){await beforeFreshBodyProvider();if(!same())throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
            const native=await nativeFallback.translate(source,failed,signal,requestMeta('body',renderContext,u,'native-alternate'));
            return native?{text:canonicalMiraWipeReading(source,native),issue:'native-sentence-draft'}:null;
           },accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
           if(a!==prior){fallbackCurrent=same;cacheableFresh=false;}
          }
          // Public generic isolated terms only, after actual exact local
          // corpus/role/memory and model failure. No sentence, ID or adjacent
          // private content leaves this source job.
          if(!__LITE__&&!fullSopOffline&&!syntheticPublic&&!conflict&&coverageDoc.renderComparison&&a.untranslated&&!a.partialSourceReading&&a.issue!=='mozilla-native-source-held'&&$('public-auto').checked){
           if(beforeFreshBodyProvider){await beforeFreshBodyProvider();if(!same())throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
           const online=await publicTechnicalReference({job:j,section:s,unit:u,source,terms,failed:a,signal,enabled:true,
            current:()=>same()&&$('public-auto').checked&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(source,j.docConsumables,terms),
            accept:(en,zh)=>printedNumericInvariant(en,zh).exact&&!regionIssues(en,zh,maintenance).length&&admitsDomainSentence(en,zh)&&acceptsApprovedEtchText(en,zh)&&acceptsApprovedBrandText(en,zh)});
           if(online?.current()){a={text:online.text,caution:false,review:true,untranslated:false,verifiedProcedure:false,issue:'public-technical-reference-draft'};fallbackCurrent=online.current;cacheableFresh=false;publicCatalog.noteTechnicalReference(online);}
          }
          if(!__LITE__&&!fullSopOffline&&!syntheticPublic&&!conflict&&freshDraft&&!eligibleAutomaticExcerptSource(source)&&!documentDisallowsEgress(j)&&!a.partialSourceReading&&isExplicitPublicSentenceFailure(a)&&$('public-auto').checked&&$('public-sentence-enable').checked&&readOrdinaryPublicLayoutOrigin(j.doc,j.file)){
           if(beforeFreshBodyProvider){await beforeFreshBodyProvider();if(!same())throw Error('原始頁面或詞庫已變更，請重新翻譯。');}
           const online=await explicitPublicSentence({job:j,section:s,unit:u,source,failed:a,signal,enabled:true,current:()=>same()&&$('public-auto').checked&&$('public-sentence-enable').checked&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(source,j.docConsumables,terms)});
           const aligned=online?.current()?screenPublicReferenceReading(source,online.text,terms,{fromPage:maintenance}):null;
           if(aligned!==null&&online.current()&&printedNumericInvariant(source,aligned).exact&&!regionIssues(source,aligned,maintenance).length&&admitsDomainSentence(source,aligned)&&acceptsApprovedEtchText(source,aligned)&&acceptsApprovedBrandText(source,aligned)&&conditionScreen(source,aligned)&&exactBrandOrder(source,aligned)&&online.current()){
            a={text:aligned,caution:false,review:true,untranslated:false,verifiedProcedure:false,issue:'public-sentence-draft'};fallbackCurrent=online.current;cacheableFresh=false;
           }
          }
          if(!__LITE__&&!conflict&&Number.isInteger(s.p)&&!fullSopOffline&&a.untranslated&&!a.partialSourceReading&&a.issue!=='whole-source-group-unproved'){
            const document=coverageDoc,prior=a;
            a=await tryTargetRepair({source,draft:a,maintenance,eligible:remembered===null&&builtinText===null&&autoHit===null&&!lexicalLabel&&!panelLabel,current:same,
             alternate:async failed=>{
              if(beforeFreshBodyProvider){await beforeFreshBodyProvider();if(!same())return null;}
              const live=()=>same()&&!reviewedMemoryOverride(j,u)&&!sourceConflictFor(source,j.docConsumables,terms);
              const directKind='public-sentence-draft';
              const assisted=await publicCatalog.researchReading({job:j,section:s,unit:u,failed,raw:localPrimaryReading,known:terms,current:live,
               originCurrent:()=>!!readOrdinaryPublicLayoutOrigin(document,j.file),
               screen:(raw,kind)=>{if(kind==='direct-alternate')return raw;const fixed=screenPublicReferenceReading(source,raw,terms,{fromPage:maintenance});return fixed!==null&&printedNumericInvariant(source,fixed).exact&&!regionIssues(source,fixed,maintenance).length&&admitsDomainSentence(source,fixed)&&acceptsApprovedEtchText(source,fixed)&&acceptsApprovedBrandText(source,fixed)&&conditionScreen(source,fixed)&&exactBrandOrder(source,fixed)?fixed:null;},
               direct:async()=>{
                const candidate=$('public-auto').checked&&$('public-sentence-enable').checked?(!eligibleAutomaticExcerptSource(source)&&verifiedPublicSource(document.fileDigest)?
                 await publicFallback({documentDigest:document.fileDigest,sections:document.sections,page:s.p,text:source,failed,signal,onUnavailable:reason=>{j.networkBackupNotice=reason;}}):
                 await automaticExcerptFallback({job:j,section:index,ordinal,unit:u,failed,current:same,terms,signal,onUnavailable:reason=>{j.networkBackupNotice=reason;}})):null;
                if(!candidate)return null;const checked=await tryTargetRepair({source,draft:failed,maintenance,eligible:true,current:live,alternate:()=>({text:canonicalMiraWipeReading(source,candidate),issue:directKind}),accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});return checked!==failed?checked.text:null;
               }});
              if(!assisted?.current())return null;
              return {text:assisted.text,issue:assisted.kind==='direct-alternate'?directKind:assisted.kind==='public-bilingual-reference'?'public-research-reading-draft':'local-best-effort-reading-draft'};

             },accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
            if(a!==prior){fallbackCurrent=same;cacheableFresh=false;}
          }
          if(!__LITE__&&!conflict&&!j.doc.renderComparison&&!fullSopOffline&&a.untranslated&&!a.partialSourceReading&&$('public-auto').checked&&$('public-sentence-enable').checked){
            const source=u.text,document=coverageDoc,ordinal=s.units.indexOf(u),prior=a;
            const same=()=>!signal.aborted&&j.doc===document&&document.sections[index]===s&&s.units[ordinal]===u&&u.text===source&&revision.every((value,k)=>value===pageRevision()[k]);
            a=await tryTargetRepair({source,draft:a,maintenance,eligible:remembered===null&&builtinText===null&&autoHit===null&&!lexicalLabel,current:same,
              alternate:async failed=>{
               const candidate=await automaticExcerptFallback({job:j,section:index,ordinal,unit:u,failed,current:same,terms,signal,onUnavailable:reason=>{j.networkBackupNotice=reason;}});
               return candidate?{text:candidate,issue:'public-sentence-draft'}:null;
              },accept:text=>acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
            if(a!==prior){fallbackCurrent=same;cacheableFresh=false;}
          }
          if(!fullSopOffline&&memoryOption.checkbox.checked&&!a.untranslated&&a.issue==='public-sentence-draft'&&fallbackCurrent?.()){
            const context=await draftContext();if(fallbackCurrent())onlineDraftCandidate=makeOnlineDraft(context,a.text,terms);
          }
          const memoCommit=freshDraft&&cacheableFresh?{cache,cacheKey,memoArgs}:null;
          return {u,a,onlineDraftCandidate,remembered,builtinText,autoHit,fallbackCurrent,memoCommit,automaticCurrent:automaticReading?.current,modelFailureProbe,localObservedFresh:freshDraft&&localModelObserved&&!a.untranslated&&!a.verifiedProcedure&&!a.sourceOnlyCandidate&&!String(a.issue??'').startsWith('public-')&&a.issue!=='online-draft-memory'&&a.issue!=='local-best-effort-reading-draft'&&remembered===null&&builtinText===null&&autoHit===null};
        }
        const prepareOfficeStyle=officeContext?async(d,lane)=>{
         if(d.a.untranslated||d.a.issue||d.a.caution||d.a.sourceConflict||d.a.privateReviewedSlot||!officeCurrent(d.u))return d;
         const localFresh=Boolean(d.memoCommit)&&!d.a.review&&!d.a.verifiedProcedure&&d.remembered===null&&d.builtinText===null&&d.autoHit===null;
         await prepareOfficeStyledTarget(d.u,{target:d.a.text,terms,maintenance,current:()=>!signal.aborted&&!cancelled&&bodyWorkOwners.has(j)&&officeCurrent(d.u)&&!batchOverridden(d.u),
          translate:localFresh?wire=>translateDraft(wire,lane,requestMeta('body',renderContext,d.u,'anchor-retry')):null});
         return d;
        }:null;
        async function completeIndependentOwner(d){
         // Complete reading comparison is separate from learning and paint.
         // A coupled source fragment cannot be called a translated whole.
         const {u,a}=d??{},ordinal=s.units.indexOf(u);
         // Exact known source-only rows still complete an independent
         // semantic comparison. They are not new learned associations.
         if(!focus&&!syntheticPublic&&ordinal>=0&&batchCurrent()&&selectionCurrent()){
          const accepted=d?.acceptedCurrentBodyReceipt&&(readAcceptedNativeBodyOccurrence(d.acceptedCurrentBodyReceipt,{doc:coverageDoc,section:s})??readApprovedNativeRosterBodyReading(d.acceptedCurrentBodyReceipt,{doc:coverageDoc,section:s}));
          if(accepted?.unit===u&&accepted.ordinal===ordinal&&accepted.source===u.text&&accepted.target===a?.text&&!a.untranslated&&accepted.current()){
           liveReader(j,{row:[index,ordinal,u,accepted.target,false]});
           noteImmediateSemanticComparison(j,{kind:'body',page:s.p,ordinal,source:accepted.source,target:accepted.target,state:'verified-current-relation',unresolved:false,ownerBound:true,journaled:false});
           return {...d,immediateCompared:{source:accepted.source,target:accepted.target,unresolved:false}};
          }
          const approved=d?.fullRawDraft&&readPendingExactApprovedWholeComparison(d.fullRawDraft,{doc:coverageDoc,section:s,unit:u});
          if(approved?.current()){noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal,source:approved.source,target:approved.target,state:'verified-current-relation',unresolved:false,ownerBound:true,members:approved.ordinals.map(n=>({page:s.p,ordinal:n})),journaled:false});d={...d,immediateWholeCompared:d.fullRawDraft};}
          const rotated=d?.freshRotatedGroup;
          if(rotated?.indices[0]===ordinal&&rotated.current()&&readFreshRotatedRetainedSource(coverageDoc,s).includes(rotated)&&d.fallbackCurrent?.()){noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal,source:rotated.source,target:rotated.target,state:'verified-current-relation',unresolved:false,ownerBound:true,members:rotated.indices.map(n=>({page:s.p,ordinal:n})),journaled:false});d={...d,immediateWholeCompared:rotated};}
         }
         const whole=d?.nativeParagraph,head=whole?.members[0];
         if(!focus&&!syntheticPublic&&whole&&head?.page===s.p&&head.ordinal===ordinal&&continuedParagraphReadingCurrent(whole,coverageDoc)&&d.paragraphReadCurrent?.()){
          noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal,source:whole.source,target:whole.text,state:'whole-reading-screened',unresolved:false,ownerBound:whole.group.sourceProvenance==='native-item-bound',members:whole.members.map(m=>({page:m.page,ordinal:m.ordinal}))});d={...d,immediateWholeCompared:whole};
          if(whole.members.every(m=>m.page===s.p)){
           const current=()=>!signal.aborted&&!cancelled&&d.paragraphReadCurrent()&&continuedParagraphReadingCurrent(whole,coverageDoc);
           const journaled=await collectImmediateContextualWhole(j,{doc:coverageDoc,page:s.p,ordinals:whole.members.map(m=>m.ordinal),source:whole.source,nativeGroup:whole.group,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current,blocked:(unit,source)=>batchOverridden(unit)||logicalGroupSourceBlocked(source)},whole);
           if(journaled)noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal,source:whole.source,target:whole.text,state:'verified-current-relation',unresolved:false,ownerBound:whole.group.sourceProvenance==='native-item-bound',members:whole.members.map(m=>({page:m.page,ordinal:m.ordinal})),journaled});
          }
         }
         if(focus||syntheticPublic||!coverageDoc.renderComparison||!alternatePageContext||ordinal<0||!batchCurrent()||!selectionCurrent()||!a||
           a.sourceOnlyCandidate||a.primaryOnly||a.nativeSplitClip||a.nativeContinuedParagraph||a.nativeRawReconstructedBody||a.nativeClosedLabelGroup||a.nativeClosedStepBody||d.logicalOwner||d.nativeParagraph||d.fallbackCurrent&&!d.fallbackCurrent())return d;
         const source=u.text,original=a.untranslated?a.text:canonicalMiraWipeReading(source,a.text),
           target=!a.untranslated&&!a.review&&!a.issue&&d.remembered===null&&!a.privateReviewedSlot&&!a.publicTechnicalToken&&!batchOverridden(u)?projectRequiredTerminology(source,original,terms):original,
           screened=guardDomainSenseDraft(source,target===a.text?a:{...a,text:target}),unresolved=Boolean(screened.untranslated);
         if(typeof screened.text!=='string'||!batchCurrent()||s.units[ordinal]!==u||u.text!==source)return d;
         const compared={source,target:screened.text,unresolved};
         liveReader(j,{row:[index,ordinal,u,compared.target,unresolved],immediate:true});
         // Only exact independently re-proved deterministic complete sources
         // enter verified learning. Source and memory revisions stay live.
         if(batchOverridden(u)||d.remembered!==null||d.builtinText!==null||d.autoHit!==null||a.verifiedProcedure!==true||unresolved||screened.review||screened.issue||a.sourceConflict||a.pageBoundRecovery||a.privateReviewedSlot||a.publicTechnicalToken||a.nativeOldProcedureCell||d.reviewedPairReceipt||d.priorSeedReceipt||d.fallbackCurrent)return {...d,immediateCompared:compared};
         const durableCurrent=()=>!signal.aborted&&!cancelled&&pairCommitCurrent(u);
         const receipt=await sealImmediateTranslationAssociationOwner({doc:coverageDoc,section:s,unit:u,ordinal,source,target:compared.target,token:alternatePageContext,readRevision:()=>coverageRevision(j),current:durableCurrent,verify:(en,zh,k)=>verifySavedProcedure(en,zh,terms,{...renderContext,sourceOrdinal:k})});
         if(!readImmediateTranslationAssociationOwner(receipt,{doc:coverageDoc,page:s.p,ordinal,unit:u,source,target:compared.target}))return {...d,immediateCompared:compared};
         const journaled=await collectImmediateContextualOwner(j,{doc:coverageDoc,page:s.p,unit:u,profile:j.profile,terms,context:renderContext,sourceProof:alternatePageContext,readRevision:()=>coverageRevision(j),current:durableCurrent,blocked:()=>batchOverridden(u)},receipt,compared.target);
         if(readImmediateTranslationAssociationOwner(receipt,{doc:coverageDoc,page:s.p,ordinal,unit:u,source,target:compared.target}))noteImmediateSemanticComparison(j,{kind:'body',page:s.p,ordinal,source,target:compared.target,state:'verified-current-relation',unresolved:false,ownerBound:true,journaled});
         return {...d,immediateCompared:compared,immediateOwnerReceipt:receipt};
        }
        return {units:s.units,revision,resolveDraft,completeIndependentOwner,prepareOfficeStyle,officeCurrent:officeContext?officeCurrent:null,modelBatchCurrent:()=>batchCurrent()&&selectionCurrent()&&!!alternatePageContext&&pageSourceContextCurrent(alternatePageContext,coverageDoc,s.p,coverageRevision(j)),association:{doc:coverageDoc,section:s,revision:automaticRevision,token:coverageDoc.renderComparison?alternatePageContext:null,pairCommitCurrent},reviewedCompleteAssociations};
      }
      async function computePageDrafts(first,count){
        if(!bodyScheduler.current())throw new DOMException('已暫停','AbortError');const entered=bodyScheduler.now();
        updateBodyProgress('draft-plans',first+1);
        const plans=await Promise.all(Array.from({length:count},(_,offset)=>preparePageDraft(first+offset)));
        updateBodyProgress('draft-plans-ready',first+1);
        const input=plans.flatMap((p,index)=>p.units.map(u=>({index,u})));
        const work=async({index,u},lane)=>{const plan=plans[index],page=first+index+1,ordinal=plan.units.indexOf(u);let stage='owner-resolve';try{updateBodyProgress(stage,page,ordinal);const draft=await plan.resolveDraft(u,lane);stage='owner-style';const styled=plan.prepareOfficeStyle?await plan.prepareOfficeStyle(draft,lane):draft;stage='owner-compare';updateBodyProgress(stage,page,ordinal);return await plan.completeIndependentOwner(styled);}catch(error){if(!signal.aborted&&!cancelled)recordOrdinaryBodyFailure(j,{stage,page,ordinal,error,expectedDoc:bodyAttemptDoc});throw error;}};
        const vector=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__&&!syntheticPublic&&!!j.doc.renderComparison&&plans.every(p=>p.modelBatchCurrent());let result;
        if(vector){const doc=j.doc,owner=ownerModelBatch=createMozillaPageBatch(async rows=>{updateBodyProgress('model-engine',first+1);const engine=await ensureEngine();if(signal.aborted||ownerModelBatch!==owner||j.doc!==doc)throw new DOMException('已暫停','AbortError');updateBodyProgress('model-queued',first+1);const result=await dispatchDocumentModel(()=>{updateBodyProgress('model-dispatched',first+1);return engine.translateBatch(rows,{signal});},signal);updateBodyProgress('model-returned',first+1);
          // The same model's vector transport has returned. Service already
          // recognized, committed-body figure owners before the next queued
          // transport; source readiness never waits for the full document.
          if(!focus&&!one&&bodyFigurePrefetch?.ownedBy(j)===true&&bodyFigureBatch)await consumeReadySelectedFigureDuringBody(j,signal,bodyFigurePrefetch,bodyFigureBatch);
          return result;},{signal,width:ownerWindow,current:()=>ownerModelBatch===owner&&j.doc===doc&&plans.every(p=>p.modelBatchCurrent())});
         const activePageReservation=plans.reduce((n,_,i)=>n+costAt(first+i).bytes,0);
         try{result=await runOrderedMozillaOwners(input,work,{signal,width:ownerWindow,controller:ownerScheduler,costOf:({u})=>mozillaOwnerWorkCost(u.text),activeBytes:activePageReservation});}finally{await owner.close();if(ownerModelBatch===owner)ownerModelBatch=null;}
        }else result=await runOrderedInference(input,work,{width:independentOwnerWidth(),signal});
        await bodyScheduler.observe({elapsedMs:bodyScheduler.now()-entered,costs:Array.from({length:count},(_,i)=>costAt(first+i))});
        if(!bodyScheduler.current())throw new DOMException('已暫停','AbortError');
        let offset=0;
        for(const [i,plan] of plans.entries()){
          reusesAhead.set(first+i,{drafts:result.slice(offset,offset+plan.units.length),revision:plan.revision,officeCurrent:plan.officeCurrent,association:plan.association,reviewedCompleteAssociations:plan.reviewedCompleteAssociations,guarded:count>1});
          offset+=plan.units.length;
        }
      }
      // Keep whole-document relation preparation ahead of EVERY fresh
      // provider. The currently selected untouched first native page may
      // settle from already-authoritative current readings before later-page
      // lookup. No pending figure, saved partial, or source-only draft earns
      // this scheduling advantage, and no early Save authority is created.
      const nativeRelationPreflight=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__&&!syntheticPublic&&!focus&&!one&&!!j.doc.renderComparison;
      const relationDoc=j.doc,relationStart=j.sections.length,selectedRelationEpoch=nativeSelectionEpoch;
      const earlySelectedRelation=nativeRelationPreflight&&relationStart===0&&stopAt>1&&j===current&&!j.previewWasOpened&&!j.pageReuse&&!j.doc.scannedPages?.includes(1)&&!previewPageWaitingForImages(j,1);
      const relationCurrent=()=>bodyWorkOwners.has(j)&&j.doc===relationDoc&&!signal.aborted&&!cancelled;
      const relationBarrier=createSelectedPageRelationBarrier({start:relationStart,stop:stopAt,early:earlySelectedRelation,current:relationCurrent,
       prepare:preparePageRelations,retain:(index,plan)=>preparedDocumentRelations.set(index,plan),controller:nativeRelationPreflight?relationScheduler:null,costAt});
      if(nativeRelationPreflight){
       bodyStage='relation-preflight';bodyStagePage=relationStart+1;updateBodyProgress(bodyStage);
       await relationBarrier.initial();
       if(earlySelectedRelation)beforeFreshBodyProvider=relationBarrier.all;
      }
      for(let i=focus?.start??j.sections.length;i<stopAt;i++){
        bodyStage='page-prepare';bodyStagePage=i+1;updateBodyProgress(bodyStage);
        if(earlySelectedRelation&&(i>relationStart||j.pageReuse))await relationBarrier.all();
        // Prior page and all paired drafts have safely settled here; never
        // wait for an unready image or interrupt an in-flight body request.
        if((!earlySelectedRelation||relationBarrier.complete())&&!focus&&!one&&bodyFigurePrefetch?.ownedBy(j)===true&&bodyFigureBatch)await consumeReadySelectedFigureDuringBody(j,signal,bodyFigurePrefetch,bodyFigureBatch);
        if(cancelled)throw new DOMException('已暫停','AbortError');
        const warmDoc=j.doc,warmEpoch=nativeSelectionEpoch;
        const stopNativeBodyWarm=!focus&&!one&&i===0?scheduleNativeWorkerBodyWarm({
         renew:warmDoc.prepareActiveBodyNativeSave,
         isActive:()=>bodyWorkOwners.has(j)&&current===j&&j.doc===warmDoc&&nativeSelectionEpoch===warmEpoch&&
          document.visibilityState==='visible'&&!cancelled&&!j.previewWasOpened,
         signal,
        }):()=>{};
        try{
        refreshCatalogAtDraftBoundary(reusesAhead,()=>refreshDocumentCatalog(j));
        const terms=termsFor(j,stamp);
        const s=j.doc.sections[i],lines=[],texts=[],unresolved=[],associationRows=[];let keptOriginal=0;
        const partial=j.pageReuse?.stamp===stamp&&j.pageReuse.catalog===catalogStamp(j.docConsumables)&&(!j.pageReuse.current||j.pageReuse.current())?j.pageReuse:null;
        let cached=partial?.body[i];
        if(cached&&j.doc.nativeSplitClipCandidatesAt?.(s.p)?.length)cached=null; // original malformed source is not a reusable old reading.
        if(cached?.nativeLabelReadings?.length||cached?.nativeStepReadings?.length)cached=null;
        if(cached&&partial.contextChanged){
         const context=maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope);
         cached=await revalidateChangedRepeatBody({section:s,cached,terms,context,current:()=>!signal.aborted&&partial.current?.(),hasConflict:u=>!!sourceConflictFor(u.text,j.docConsumables,terms)});
        }
        if(cached&&cached.label===s.label&&cached.result?.length===s.units.length&&(!partial.current||partial.current())){
         const partialLines=s.units.map(u=>u.text),partialContext=maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope);
         const revisedResults=[...cached.result],revisedUnresolved=[...(cached.unresolved??s.units.map(()=>false))];let foreignHomeReview=false;
         const reviewedDoc=j.doc,reviewedRevision=pageRevision(),cachedStamp=JSON.stringify(cached),storedToken=captureImageCoverageContext(j.doc,s.p,coverageRevision(j),alternateDocumentContext);
         const reviewedMemory=await revalidateReviewedPdfPage({edition:reviewedDoc.fileDigest,page:s.p,units:s.units,terms,profile:j.profile,context:partialContext,overridden:u=>reviewedMemoryOverride(j,u)||Boolean(sourceConflictFor(u.text,j.docConsumables,terms)),sourceCurrent:reviewedMemorySource(j,s,terms,()=>!signal.aborted&&(!partial.current||partial.current())&&JSON.stringify(cached)===cachedStamp),
          current:()=>j.doc===reviewedDoc&&reviewedDoc.sections[i]===s&&!signal.aborted&&(!partial.current||partial.current())&&reviewedRevision.every((x,i)=>x===pageRevision()[i])});
         const publicTechnical=await publicTechnicalPageFor(j,s,terms);
         const publicPending=s.units.flatMap((u,k)=>{const reading=publicTechnicalPhraseReading(publicTechnical,u);return reading?[{u,k,reading}]:[];});
         const publicPendingUnits=new Set(publicPending.map(x=>x.u));
         const stagedPuts=[],footerCurrent=[];let addedIncomplete=0,addedProtected=0,provisional=false,storedChecked=false;
         // Stage native output/counters separately until the whole current
         // page and its live document context survive every awaited check.
         const stageSafety=(u,text)=>{
          if(!proposeNativePaperSafetyLabel({...u,put(){}},text,{nativePdf:Boolean(j.doc.renderComparison)}))return false;
          stagedPuts.push(()=>u.put(text));provisional=true;return true;
         };
         for(const [k,u] of s.units.entries()){
          if(publicPendingUnits.has(u))continue;
          if(currentFilenameFooter(j,u,partialContext,k,terms)){
           footerCurrent.push(captureFilenameFooterCurrent(j,u,partialContext,k,terms));
           revisedResults[k]=u.text;revisedUnresolved[k]=false;stagedPuts.push(()=>u.put(null));continue;
          }
          if(verifiedInstitutionHeaderLiteral(u.text,{...partialContext,sourceOrdinal:k})){
           revisedResults[k]=u.text;revisedUnresolved[k]=false;stagedPuts.push(()=>u.put(null));continue;
          }
          const feed=readCassetteFeedLimit(u.text,j.cassetteFeedContext);
          const relation=feed?.verifiedProcedure?feed.text:readApprovedDomainRelation(u.text,partialLines,{...partialContext,sourceOrdinal:k,activeSourceUserOverride:reviewedMemoryOverride(j,u)});
          const foreignHome=renderUnscopedRobotAxisHomeDraft(u.text,partialContext);
          if(foreignHome)foreignHomeReview=true;
          const refreshedMemory=reviewedMemory.actions.get(u);
          if(reviewedMemoryShouldRefresh(refreshedMemory,u.text,cached.result[k])&&!sourceConflictFor(u.text,j.docConsumables,terms)){
           if(!reviewedMemory.current())throw Error('已核對譯文來源已變動，請重新處理此頁。');
           revisedResults[k]=refreshedMemory.draft.text;revisedUnresolved[k]=Boolean(refreshedMemory.draft.untranslated);
           foreignHomeReview ||= refreshedMemory.draft.review;
          }
          const sense=guardDomainSenseDraft(u.text,{text:relation??foreignHome?.text??refreshApprovedDomainReading(u.text,revisedResults[k],partialLines,partialContext)});
          let result=sense.text;
          if(sense.issue){foreignHomeReview=true;revisedUnresolved[k]=Boolean(sense.untranslated);}
          const conflict=sourceConflictFor(u.text,j.docConsumables,terms);
          if(conflict){
           const context=maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope);
           const draft=await readPrintedConflict(u.text,j.docConsumables,terms,(x,reason)=>translateOnDemand(x,signal,requestMeta('restore',context,u,reason)),context);
           revisedResults[k]=draft.text;revisedUnresolved[k]=Boolean(draft.untranslated);
           if(draft.untranslated){addedIncomplete++;keptOriginal++;}
           else if(draft.caution&&!draft.verifiedProcedure){addedProtected++;keptOriginal++;}
           else if(!stageSafety(u,draft.text))stagedPuts.push(()=>u.put(draft.text));
           continue;
          }
          if(!sense.issue&&!revisedUnresolved[k]&&!reviewedMemoryOverride(j,u)&&!isReviewedCorrection(corrections,memoryScopeFor(j),u.text,result))
           result=projectRequiredTerminology(u.text,result,terms);
          revisedResults[k]=result;
          if(!sense.issue&&(relation!==null||foreignHome))revisedUnresolved[k]=false;
          if(j.doc.renderComparison&&ordinaryStoredQualityNeedsCheck(u.text,result,{maintenance:partialContext.maintenanceContext,scopedEquipmentTitleContext:{...partialContext,sourceOrdinal:k},scopedEquipmentTitleTerms:terms})){
          const approved=Boolean(j.reviewedPackCheck==='partial'&&partial===j.pageReuse)||relation===result||canonicalMiraWipeReading(u.text,reviewedMemory.readings.get(u))===result||
           isReviewedCorrection(corrections,memoryScopeFor(j),u.text,result)||Boolean(refreshedMemory&&!refreshedMemory.draft.untranslated&&refreshedMemory.draft.text===result)||
           Boolean(preserveInstruction(u.text)&&await verifySavedProcedure(u.text,result,terms,partialContext));
          const repaired=await recheckStoredOrdinary(j,s,u,k,result,terms,partialContext,approved,storedToken,()=>!signal.aborted&&(!partial.current||partial.current())&&reviewedMemory.current()&&JSON.stringify(cached)===cachedStamp,signal);
          if(repaired){
           storedChecked=true;
           if(storedToken&&!pageSourceContextCurrent(storedToken,j.doc,s.p,coverageRevision(j)))throw Error('原始頁面或用語已變更，請重新翻譯。');
           result=revisedResults[k]=repaired.text;revisedUnresolved[k]=repaired.untranslated;foreignHomeReview=true;
           if(repaired.untranslated)j.storedQualityHeld=true;
          }
          }

          if(typeof result!=='string'||revisedUnresolved[k]){
           addedIncomplete++;keptOriginal++;
          }else if(stageSafety(u,result)){
           /* exact provisional placement is staged, never accepted here */
          }else if(!preserveInstruction(u.text)||await verifySavedProcedure(u.text,result,terms,maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope))||
               isReviewedCorrection(corrections,memoryScopeFor(j),u.text,result)){
           stagedPuts.push(()=>u.put(result));
          }else{addedProtected++;keptOriginal++;}
         }
         const publicCurrent=publicPending.every(({u,reading})=>publicTechnicalPhraseReading(publicTechnical,u)===reading&&!guardDomainSenseDraft(u.text,{text:reading.text}).issue);
         for(const {u,k,reading} of publicPending){
          foreignHomeReview=true;
          if(!publicCurrent){revisedResults[k]=u.text;revisedUnresolved[k]=true;addedIncomplete++;keptOriginal++;stagedPuts.push(()=>u.put(null));continue;}
          revisedResults[k]=reading.text;revisedUnresolved[k]=false;
          if(reading.primaryOnly){if(reading.text!==u.text)keptOriginal++;}
          else if(!stageSafety(u,reading.text))stagedPuts.push(()=>u.put(reading.text));
         }
         if(signal.aborted||partial.current&&!partial.current()||!reviewedMemory.current()||footerCurrent.some(check=>!check())||storedChecked&&(JSON.stringify(cached)!==cachedStamp||storedToken&&!pageSourceContextCurrent(storedToken,j.doc,s.p,coverageRevision(j))))throw Error('原始頁面或用語已變更，請重新翻譯。');
         if(publicCurrent&&publicPending.some(x=>x.reading.primaryOnly)&&!commitPublicPrimaryBodyReadings(publicTechnical,publicPending.filter(x=>x.reading.primaryOnly)))throw Error('核對來源群組已變更，請重新翻譯。');
         for(const put of stagedPuts)put();
         if(addedIncomplete)j.incomplete=(j.incomplete??0)+addedIncomplete;
         if(addedProtected)j.protected=(j.protected??0)+addedProtected;
         if(provisional)j.paperSafetyProvisional=true;
         $('progress').dataset.reusedBody=String(Number($('progress').dataset.reusedBody??0)+1);
         (j.keptOriginalByPage??=[])[i]=keptOriginal;
         const {retainedCatalogConflicts:oldConflictFlags,...retained}=cached;
         const saved={...retained,lines:partialLines,result:revisedResults,unresolved:revisedUnresolved,caution:cached.caution||foreignHomeReview,review:cached.review||foreignHomeReview||s.units.some(u=>sourceConflictFor(u.text,j.docConsumables,terms))};
         if(focus)return saved;
         j.sections.push(saved);prepareCommittedImagePreview(j,i);readyFigures?.notify(j);
        liveReader(j,{page:i,force:true});
         if(current===j){$('results').append(card(saved,j));refreshReviewedCrossPageCards();$('progress').value=j.sections.length;$('count').textContent='正文 '+j.sections.length+' / '+j.doc.sections.length;}
         offerProgressivePreview(j);
         continue;
        }
        let caution=false,review=false;
        if(!multi||current===j)status(j.file.name+'：翻譯第 '+(i+1)+' / '+j.doc.sections.length+' 頁或區塊。');
        const retryDoc=j.doc,retrySelection=nativeSelectionEpoch;
        const readRevocation=()=>({epoch:memoryEpoch,corrections,bootstrap:memoryBootstrap});
        // Revalidate the original uninterrupted native document snapshot only
        // on a real revoked vector. The current lexical revision is bound
        // to the previously captured original native graph; no extra scan
        // runs for the normal successful page path.
        const revocationCurrent=()=>{
          if(typeof __MOZILLA_ENGINE__==='undefined'||!__MOZILLA_ENGINE__||syntheticPublic||signal.aborted||cancelled||j.doc!==retryDoc||j.sections.length!==i||!bodyWorkOwners.has(j)||!(multi?jobs.includes(j):nativeSelectionEpoch===retrySelection)||!alternateDocumentContext)return false;
          const revision=coverageRevision(j);
          return pageSourceContextCurrent(captureImageCoverageContext(retryDoc,s.p,revision,alternateDocumentContext),retryDoc,s.p,revision);
        };
        const awaitRevocation=async next=>{await next.bootstrap;return !memoryPending&&memoryBootstrap===next.bootstrap;};
        if(!reusesAhead.has(i)){
          const allowAhead=(!earlySelectedRelation||relationBarrier.complete())&&canPair(i)&&!j.pageReuse&&i+1<stopAt;
          bodyStage='page-draft';updateBodyProgress(bodyStage);
          await runCurrentRevokedNativeDraft({firstAttempt:()=>computePageDrafts(i,allowAhead?Math.max(1,draftWidthAt(i)):1),retry:()=>{clearOrdinaryBodyFailure(j);return computePageDrafts(i,1);},readRevocation,revocationCurrent,awaitRevocation,signal});
        }
        let evidence=reusesAhead.get(i);reusesAhead.delete(i);
        const speculative=evidence.guarded;
        if(speculative){
          const liveRevision=()=>pageRevision();let changedFields=[];
          evidence=await verifiedPageDraft(evidence,liveRevision,async()=>{
            await computePageDrafts(i,1);
            const currentDraft=reusesAhead.get(i);reusesAhead.delete(i);
            return currentDraft;
          },fields=>{changedFields=fields;});
          const currentRevision=liveRevision();
          if(!evidence||evidence.revision.some((value,k)=>value!==currentRevision[k])){const error=Error('查證資料在翻譯中更新，請繼續以套用最新詞庫');error.revisionFields=changedFields;throw error;}
          if(signal.aborted)throw new DOMException('已暫停','AbortError');
        }
        // Use the association receipt from the actual selected/recomputed
        // draft plan, never the older token from before speculative work.
        // A correction revocation can legitimately refresh the page draft;
        // unrelated source edits or changes after its own capture stay held.
        const associationDoc=evidence.association?.doc,associationRevision=evidence.association?.revision,associationToken=evidence.association?.token;
        const currentAssociation=()=>j.doc===associationDoc&&associationDoc.sections[i]===s&&evidence.association.section===s&&!signal.aborted&&!cancelled&&pageSourceContextCurrent(associationToken,associationDoc,s.p,coverageRevision(j));
        if((j.doc.renderComparison&&alternateDocumentContext&&!associationToken)||(associationToken&&!currentAssociation()))throw Error('譯文關聯來源或詞庫已變動，請重新處理此頁。');
        bodyStage='page-commit';updateBodyProgress(bodyStage);let drafts=revokeStaleFallbackOwnerDrafts(evidence.drafts,(ordinal,kind)=>updateBodyProgress(kind+'-held',s.p,ordinal));
        if(earlySelectedRelation&&i===relationStart&&!relationBarrier.complete()){
          const selectedCurrent=()=>relationCurrent()&&j===current&&nativeSelectionEpoch===selectedRelationEpoch&&!j.previewWasOpened&&!j.pageReuse&&!previewPageWaitingForImages(j,1)&&!!associationToken&&currentAssociation();
          const context=maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope);
          const clear=selectedCurrent()&&drafts.length===s.units.length&&drafts.some(d=>typeof d.a?.text==='string'&&d.a.text!==d.u?.text&&/[\u3400-\u9fff]/u.test(d.a.text))&&drafts.every((d,k)=>{
           const a=d.a,u=d.u;if(u!==s.units[k]||!a||a.untranslated||a.review||a.issue||a.sourceOnlyCandidate||a.primaryOnly||a.nativeSplitClip||a.nativeContinuedParagraph||a.nativeRawReconstructedBody||a.nativeClosedLabelGroup||a.nativeClosedStepBody||a.sourceConflict||d.memoCommit)return false;
           const verified=a.verifiedProcedure===true||d.reviewedPairReceipt?.current()===true||d.priorSeedReceipt?.current()===true||typeof d.remembered==='string'||typeof d.builtinText==='string'||typeof d.autoHit==='string'&&d.automaticCurrent?.()===true;
           const checked=screenReading(u.text,a.text,{maintenance:context.maintenanceContext,nativePageLines:context.nativePageLines,documentDigest:j.doc.fileDigest,sourcePage:s.p,sourceOrdinal:k,nativePageUnits:s.units,nativePageRotation:s.view?.rotation,nativePageView:s.view,nativeDocumentRef:j.doc,nativeSectionRef:s});
           return verified&&['reading-screen-clear','exact-printed-literal'].includes(checked.state)&&!guardDomainSenseDraft(u.text,a).issue;
          })&&selectedCurrent();
          if(!clear)await relationBarrier.all();
          if(!relationCurrent()||associationToken&&!currentAssociation())throw Error('原始頁面或詞庫已變更，請重新翻譯。');
        }
        drafts=revokeStaleFallbackOwnerDrafts(drafts,(ordinal,kind)=>updateBodyProgress(kind+'-held',s.p,ordinal));
        if(isOfficeSourceDocument(j.doc)&&(!evidence.officeCurrent||!drafts.every(({u})=>evidence.officeCurrent(u))))throw Error('Office 原始文字或用語已變更，請重新翻譯。');
        const automaticPage=drafts.some(({autoHit})=>autoHit!==null);
        const contextBatchPage=drafts.some(d=>d.reviewedPairReceipt);
        const knownPrivateHeldDrafts=drafts.filter(d=>d.knownPrivateHeld);
        const splitClipDrafts=drafts.filter(d=>d.a.nativeSplitClip);
        const splitClipPageCurrent=()=>splitClipDrafts.every(d=>d.splitClipCurrent()&&(!d.splitClipInput||readSplitClipNativeInput(d.splitClipInput,j.doc,s.p,d.u))&&(!d.logicalOwner||d.logicalOwner.current()));
        if(!splitClipPageCurrent())throw Error('原始字形來源已變更。');
        const paragraphDrafts=drafts.filter(d=>d.paragraphCurrent),paragraphPage=paragraphDrafts.length>0;
        const paragraphPageCurrent=()=>paragraphDrafts.every(d=>d.paragraphCurrent()&&(!d.nativeParagraph||continuedParagraphReadingCurrent(d.nativeParagraph,j.doc)));
        if(paragraphPage&&!paragraphPageCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
        if(contextBatchPage&&drafts.some(d=>d.reviewedPairReceipt&&(!d.reviewedPairReceipt.current()||canonicalMiraWipeReading(d.u.text,d.a.text)!==d.a.text||guardDomainSenseDraft(d.u.text,d.a).issue)))throw Error('已核對句庫來源或譯文已變動，請重新處理此頁。');
        const reviewedMemoryPage=drafts.some(d=>typeof d.reviewedMemoryCurrent==='function');
        if(reviewedMemoryPage&&drafts.some(d=>d.reviewedMemoryCurrent&&!d.reviewedMemoryCurrent()))throw Error('已核對譯文來源已變動，請重新處理此頁。');
        if(syntheticPublic){const selected=publicSyntheticRows(j.syntheticBinding,s);if(!selected||selected.length!==2||drafts.filter(d=>d.a?.syntheticSemantic).length!==2||selected.some(r=>!drafts.some(d=>d.u===s.units[r.index]&&d.a.syntheticSemantic&&d.a.text===r.target)))throw Error('Synthetic complete source held');}
        const semanticOnly=[],nativeLabelReadings=[],nativeStepReadings=[],labelGroupDrafts=drafts.filter(d=>d.a.nativeClosedLabelGroup||d.a.nativeClosedStepBody);
        if(labelGroupDrafts.some(d=>!d.fallbackCurrent?.()&&!drafts.some(r=>r.u===d.u&&r.a?.issue==='current-source-owner-held')))throw Error("原始標籤來源或用語已變更。");
        queuePublicMaintenance(j,s,drafts);

        const publicPageDrafts=drafts.filter(({a})=>a.publicTechnicalToken);
        let publicPageCurrent=publicPageDrafts.every(({u,a})=>publicTechnicalPhraseReading(a.publicTechnicalToken,u)?.text===a.text&&!guardDomainSenseDraft(u.text,a).issue);
        drafts=revokeStaleFallbackOwnerDrafts(drafts,(ordinal,kind)=>updateBodyProgress(kind+'-held',s.p,ordinal));
        if(automaticPage&&drafts.some(({autoHit,automaticCurrent})=>autoHit!==null&&(!automaticCurrent||!automaticCurrent())))throw Object.assign(Error('查證資料在翻譯中更新，請繼續以套用最新詞庫'),{revisionFields:['automatic-hit-current']});
        const footerPageDrafts=drafts.map((draft,index)=>({draft,index})).filter(({draft})=>draft.a.sourceFilenameFooter);
        const footerPageCurrent=()=>!signal.aborted&&footerPageDrafts.every(({draft:{u,a},index})=>s.units[index]===u&&a.text===u.text&&a.sourceFooterCurrent?.());
        // A footer-bearing page commits as one synchronous block. Validate
        // all captured source/viewport/terms/correction proofs before any
        // native put (including primary groups), then again before publication.
        if(footerPageDrafts.length&&!footerPageCurrent())throw Error('原始文件頁尾來源已變更');
        const primaryDrafts=publicPageDrafts.filter(({a})=>a.primaryOnly);
        if(publicPageCurrent&&primaryDrafts.length){const token=primaryDrafts[0].a.publicTechnicalToken;publicPageCurrent=primaryDrafts.every(({a})=>a.publicTechnicalToken===token)&&commitPublicPrimaryBodyReadings(token,primaryDrafts.map(({u})=>({u,reading:publicTechnicalPhraseReading(token,u)})));}
        // No asynchronous yields until an affected phrase page's complete
        // set of source-bound groups has been applied. Ordinary pages retain
        // the existing per-three-row progressive pacing.
        observeBodyCommitPhase('owner-commit-start',s.p);
        const immediateWholeOwners=new Set(drafts.map(d=>d.immediateWholeCompared).filter(Boolean));
        // If a current group resolved before its selected owner could be
        // observed, close that exact reading here before committing raw rows;
        // still no source/model recreation or historical page replay.
        if(!focus&&!syntheticPublic)for(const d of drafts){
         const token=d.fullRawDraft;if(!token||immediateWholeOwners.has(token))continue;
         const g=readPendingExactApprovedWholeComparison(token,{doc:j.doc,section:s,unit:d.u});
         if(g?.current()){noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal:g.ordinals[0],source:g.source,target:g.target,state:'verified-current-relation',unresolved:false,ownerBound:true,members:g.ordinals.map(n=>({page:s.p,ordinal:n})),journaled:false});immediateWholeOwners.add(token);}
        }
        for(let ordinal=0;ordinal<drafts.length;ordinal++){
          if(staleFallbackOwnerDraft(drafts[ordinal])){const kind=drafts[ordinal].fullRawDraft?.approvedCurrentGroup===true?'approved-native-whole':'fallback-owner';drafts[ordinal]=holdStaleFallbackOwner(drafts[ordinal]);updateBodyProgress(kind+'-held',s.p,ordinal);}
          const {u,a:draft,remembered,builtinText,autoHit,fallbackCurrent,onlineDraftCandidate,reviewedPairReceipt,reviewedConflictAssociation,memoCommit,priorSeedReceipt,immediateOwnerReceipt,immediateCompared,freshRotatedGroup}=drafts[ordinal];
          if(evidence.officeCurrent&&!evidence.officeCurrent(u))throw Error('Office 原始文字或用語已變更，請重新翻譯。');
          if(reviewedPairReceipt&&!reviewedPairReceipt.current())throw Error('已核對句庫來源已變動，請重新處理此頁。');
          clearReviewedContextualNative(u);
          const originalTarget=draft.untranslated?draft.text:canonicalMiraWipeReading(u.text,draft.text);
          const text=!syntheticPublic&&!draft.untranslated&&!draft.review&&!draft.issue&&remembered===null&&!draft.privateReviewedSlot&&!draft.publicTechnicalToken&&!draft.nativeSplitClip&&!draft.nativeContinuedParagraph&&!draft.nativeRawReconstructedBody&&!reviewedMemoryOverride(j,u)?
           projectRequiredTerminology(u.text,originalTarget,terms):originalTarget;
          const lexicalProjected=text!==originalTarget;
          let a=draft.nativeSplitClip?draft:guardDomainSenseDraft(u.text,text===draft.text?draft:{...draft,text});
          const publicTechnicalValid=Boolean(a.publicTechnicalToken&&publicPageCurrent&&publicTechnicalPhraseReading(a.publicTechnicalToken,u)?.text===a.text);
          if(draft.publicTechnicalToken&&!publicTechnicalValid){if(draft.primaryOnly)u.put(null);a={...a,publicTechnicalToken:draft.publicTechnicalToken,text:u.text,untranslated:true,issue:'public-source-reading-changed'};}
          if(autoHit!==null){j.autoMemoryHits=(j.autoMemoryHits??0)+1;$('progress').dataset.autoMemoryHits=String(j.autoMemoryHits);}
          if(remembered!==null||builtinText!==null)j.memoryHits=(j.memoryHits??0)+1;
          if(remembered===null&&builtinText===null&&a.verifiedProcedure)j.procedureHits=(j.procedureHits??0)+1;
          const pairCommit=associationToken&&!syntheticPublic&&reviewedPairReceipt&&reviewedPairReceipt.text===a.text&&!a.untranslated&&!a.issue&&!a.review?
           beginReviewedPairCommit(reviewedPairReceipt,{doc:associationDoc,unit:u,target:a.text,current:()=>evidence.association.pairCommitCurrent(u)}):null;
          const seedCommit=associationToken&&!syntheticPublic&&priorSeedReceipt?.text===a.text&&!a.untranslated&&!a.issue&&!a.review?
           beginReviewedPublicSeedCommit(priorSeedReceipt,{doc:associationDoc,unit:u,target:a.text}):null;
          const conflictPairCommit=associationToken&&!syntheticPublic&&a.sourceConflict===true&&a.review===true&&a.verifiedProcedure===true&&a.issue==='source-role-disagreement'&&!a.untranslated&&reviewedConflictAssociation?.receipt.text===a.text?
           beginReviewedConflictAssociationCommit(reviewedConflictAssociation,{doc:associationDoc,unit:u,target:a.text}):null;
          let pairPlaced=false;
          if(draft.sourceFilenameFooter){
           if(a.text!==u.text||!draft.sourceFooterCurrent?.())throw Error('原始文件頁尾來源已變更');
           u.put(null);
          }else if(draft.sourceInstitutionHeader){
           if(a.text!==u.text||!verifiedInstitutionHeaderLiteral(u.text,{...maintenanceRenderingContext(j.doc,i,chamberScopeFor(j),documentMaintenance,j.cassetteFeedContext,j.automaticScope),sourceOrdinal:lines.length}))throw Error('原始機構標記來源已變更');
           u.put(null);
          }
          else if(draft.primaryOnly&&publicTechnicalValid){if(a.text!==u.text)keptOriginal++;}
          else if(syntheticPublic&&a.syntheticSemantic||a.nativeClosedLabelGroup&&!a.untranslated&&!a.issue){keepSemanticReadingOnly(u);keptOriginal++;}
          else if(a.untranslated){if(a.nativeContinuedParagraph||a.nativeSplitClip||a.nativeRawReconstructedBody)u.put(null);j.incomplete=(j.incomplete??0)+1;keptOriginal++;}
          else if(a.historicalSourceOnly){keepSemanticReadingOnly(u);keptOriginal++;}
          else if(proposeNativePaperSafetyLabel(u,a.text,{nativePdf:Boolean(j.doc.renderComparison)})){
           j.paperSafetyProvisional=true; // Physical proof is separate; no automatic proposal.
          }
          else if(a.caution&&!(j.doc.renderComparison&&(a.verifiedProcedure||publicTechnicalValid||isReviewedCorrection(corrections,memoryScopeFor(j),u.text,a.text)))){j.protected=(j.protected??0)+1;keptOriginal++;}
          else {
           u.put(a.text);pairPlaced=!isOfficeSourceDocument(j.doc)||readOfficeSourceUnit(u)?.placement==='native-draft-set';
           if(isOfficeSourceDocument(j.doc)&&!pairPlaced&&a.text!==u.text)keptOriginal++;
           // A memo represents only the exact committed, ordinary reading;
           // provisional or protected placement routes never reach this branch.
           if(memoCommit&&a===draft&&u.tr===a.text&&memoCommit.memoArgs.current())
            rememberSourceBoundDraft(memoCommit.cache,memoCommit.cacheKey,a,memoCommit.memoArgs);
           if(priorSeedReceipt&&pairPlaced&&u.tr===a.text&&!a.untranslated&&!a.review&&!a.issue)priorSeedReceipt.observeCommittedDraft(a.text);
           if(onlineDraftCandidate&&onlineDraftCandidate.target===a.text&&!a.untranslated&&a.issue==='public-sentence-draft'&&fallbackCurrent?.())(j.onlineDraftProposals??=[]).push(onlineDraftCandidate);
           if(a.privateReviewedSlot)markReviewedContextualNative(u,a.text);
           if(!isOfficeSourceDocument(j.doc)&&a.verifiedProcedure===true&&!a.pageBoundRecovery&&!a.review&&!a.issue&&remembered===null&&builtinText===null&&autoHit===null&&
             j.automaticScope&&memoryOption.checkbox.checked)
            offerAutomaticProposal(j.autoProposals??=newAutomaticBatchProposals(),{scope:j.automaticScope,page:i,unit:lines.length,source:u.text,translation:a.text});
          }
          if(associationToken&&!syntheticPublic){
           const disposition=a.untranslated?'untranslated':conflictPairCommit?'existing-reviewed-conflict-context':a.issue||a.review?'review-required':a.publicTechnicalToken||a.sourceOnlyCandidate?'source-only':
            reviewedPairReceipt&&reviewedPairReceipt.text===a.text?'existing-reviewed-context':
            seedCommit?'existing-reviewed-seed-context':
            a.verifiedProcedure===true&&(!a.pageBoundRecovery||lexicalProjected&&reviewedPairReceipt?.text===originalTarget)&&remembered===null&&builtinText===null&&autoHit===null?'verified-current-relation':'not-verified';
           const committedPair=disposition==='existing-reviewed-context'?pairCommit?.({placed:pairPlaced}):disposition==='existing-reviewed-seed-context'?seedCommit?.({placed:pairPlaced}):disposition==='existing-reviewed-conflict-context'?conflictPairCommit({placed:pairPlaced}):null;
           associationRows.push(Object.freeze({unit:u,source:u.text,target:a.text,disposition,...(immediateOwnerReceipt?{immediateOwnerReceipt}:{}),...(['existing-reviewed-context','existing-reviewed-seed-context','existing-reviewed-conflict-context'].includes(disposition)?{proofCurrent:committedPair?.current??(()=>false)}:{})}));
          }
          lines.push(u.text);texts.push(a.text);review||=a.review;caution||=a.caution;
          unresolved.push(Boolean(a.untranslated));if(a.nativeClosedLabelGroup&&!a.untranslated&&!a.issue)nativeLabelReadings.push(lines.length-1);if(a.nativeClosedStepBody&&!a.untranslated&&!a.issue)nativeStepReadings.push(lines.length-1);if(syntheticPublic)semanticOnly.push(Boolean(a.syntheticSemantic));
          if(!focus&&!freshRotatedGroup&&!(immediateCompared?.source===u.text&&immediateCompared.target===a.text&&immediateCompared.unresolved===Boolean(a.untranslated))){
           const wholeAlreadyCompared=immediateWholeOwners.has(drafts[ordinal].fullRawDraft)&&drafts[ordinal].fullRawDraft.current()||immediateWholeOwners.has(drafts[ordinal].nativeParagraph)&&drafts[ordinal].paragraphReadCurrent?.();
           liveReader(j,{row:[i,lines.length-1,u,a.text,Boolean(a.untranslated)],immediate:!wholeAlreadyCompared});
          }
          if(!syntheticPublic&&!speculative&&!publicPageDrafts.length&&!automaticPage&&!reviewedMemoryPage&&!contextBatchPage&&!paragraphPage&&!splitClipDrafts.length&&!footerPageDrafts.length&&!labelGroupDrafts.length&&!knownPrivateHeldDrafts.length&&lines.length%3===0)await new Promise(r=>setTimeout(r,0));
        }
        observeBodyCommitPhase('owner-commit-end',s.p);
        if(!focus&&exactPrivateSlotsFor(j)){
          const stamp=j.privateSlotMatches;
          if(!stamp||stamp.corrections!==corrections||stamp.glossary!==activeGlossary(j)||stamp.catalogue!==j.docConsumables)
            j.privateSlotMatches={corrections,glossary:activeGlossary(j),catalogue:j.docConsumables,pages:new Map()};
          j.privateSlotMatches.pages.set(i,drafts.filter(({a})=>a.privateReviewedSlot).length);
        }
        if(evidence.officeCurrent&&!drafts.every(({u})=>evidence.officeCurrent(u)))throw Error('Office 原始文字或用語已變更，請重新翻譯。');
        const isScan=j.doc.scannedPages?.includes(s.p);
        (j.keptOriginalByPage??=[])[i]=keptOriginal;
        const entry={label:s.label,lines,result:texts,caution,review:review||!!isScan,...(unresolved.some(Boolean)?{unresolved}:{}),...(syntheticPublic?{semanticOnly}:{}),...(nativeLabelReadings.length?{nativeLabelReadings}:{}),...(nativeStepReadings.length?{nativeStepReadings}:{})};
        const freshRotatedCommitted=[...new Set(drafts.map(d=>d.freshRotatedGroup).filter(Boolean))];
        if(freshRotatedCommitted.length){
         const ownerDrafts=drafts.filter(d=>d.freshRotatedGroup),current=()=>ownerDrafts.every(d=>d.fallbackCurrent?.());
         const projected=projectFreshRotatedRetainedBody({doc:j.doc,section:s,row:entry,groups:freshRotatedCommitted,current});
         if(projected===entry||projected.retainedReadingAlignment?.groups.length!==freshRotatedCommitted.length||!current())throw Error('完整旋轉頁來源閱讀已變更。');
         if(!focus&&!syntheticPublic)for(const g of freshRotatedCommitted)if(!immediateWholeOwners.has(g)&&g.current()&&readFreshRotatedRetainedSource(j.doc,s).includes(g))noteImmediateSemanticComparison(j,{kind:'body-group',page:s.p,ordinal:g.indices[0],source:g.source,target:g.target,state:'verified-current-relation',unresolved:false,ownerBound:true,members:g.indices.map(n=>({page:s.p,ordinal:n})),journaled:false});
         Object.assign(entry,projected);j.incomplete=Math.max(0,(j.incomplete??0)-ownerDrafts.length);
         if(associationRows.length===s.units.length)for(const g of freshRotatedCommitted)for(const n of g.indices)associationRows[n]=Object.freeze({unit:s.units[n],source:entry.lines[n],target:entry.result[n],disposition:'source-only'});
        }
        const fullRawTokens=[...new Set(drafts.map(d=>d.fullRawDraft).filter(Boolean))].filter(token=>token.current());
        if(fullRawTokens.length&&!commitReconstructedFullRawDrafts({doc:j.doc,body:entry,tokens:fullRawTokens}))throw Error('原始整組文字或用語已變更。');
        if(labelGroupDrafts.some(d=>!d.fallbackCurrent?.()&&!drafts.some(r=>r.u===d.u&&r.a?.issue==='current-source-owner-held')))throw Error("原始標籤來源或用語已變更。");
        if(footerPageDrafts.length&&!footerPageCurrent())throw Error('原始文件頁尾來源已變更');
        if(reviewedMemoryPage&&drafts.some(d=>d.reviewedMemoryCurrent&&!d.reviewedMemoryCurrent()))throw Error('已核對譯文來源已變動，請重新處理此頁。');
        if(syntheticPublic&&!publicSyntheticCurrent(j.syntheticBinding))throw Error('Synthetic current source changed');
        const committedPairHits=drafts.filter((d,index)=>d.reviewedPairReceipt&&entry.result[index]===d.reviewedPairReceipt.text&&!entry.unresolved?.[index]).length;
        if(committedPairHits){j.batchMemoryHits=(j.batchMemoryHits??0)+committedPairHits;$('progress').dataset.batchMemoryHits=String(j.batchMemoryHits);}
        if(paragraphPage){
         if(!paragraphPageCurrent())throw Error('原始段落來源或用語已變更，請重新翻譯。');
         const readings=[...new Set(paragraphDrafts.map(d=>d.nativeParagraph).filter(Boolean))];
         if(readings.some(r=>!r.members.every(m=>drafts[m.ordinal]?.nativeParagraph===r&&entry.lines[m.ordinal]===entry.result[m.ordinal]&&entry.unresolved?.[m.ordinal])))throw Error('完整段落成員已變更，請重新翻譯。');
         if(readings.some(r=>!commitContinuedParagraphReading(r,j.doc,paragraphDrafts.find(d=>d.nativeParagraph===r).paragraphReadCurrent)))throw Error('完整段落成員已變更，請重新翻譯。');
         if(readings.length)nativeParagraphReadings.set(entry,Object.freeze(readings));
         const attempts=[...new Set(paragraphDrafts.map(d=>d.nativeParagraphGroup))].map(group=>{
          const d=paragraphDrafts.find(x=>x.nativeParagraphGroup===group);
          return Object.freeze({group,reading:d.nativeParagraph,current:d.paragraphReadCurrent,failure:d.paragraphFailure});
         });
         nativeParagraphAttempts.set(entry,Object.freeze(attempts));
        }
        if(splitClipDrafts.length){
         if(!splitClipPageCurrent())throw Error('原始字形來源已變更。');
         const readings=splitClipDrafts.flatMap(d=>{
          if(!d.splitClipInput&&!d.logicalOwner?.group)return [];
          const r=d.splitClipInput?readSplitClipNativeInput(d.splitClipInput,j.doc,s.p,d.u):readAdjacentLogicalIntactMember(d.logicalOwner.group,j.doc,s.p,d.u);
          if(!r||entry.lines[r.ordinal]!==d.u.text||entry.result[r.ordinal]!==d.u.text||entry.unresolved?.[r.ordinal]!==true)throw Error('原始字形實體列已變更。');
          return [{token:d.splitClipInput,page:s.p,ordinal:r.ordinal,source:r.source,sourceSHA:r.sourceSHA,logicalOwner:d.logicalOwner}];
         });
         if(readings.length)nativeSplitClipReadings.set(entry,Object.freeze(readings.map(Object.freeze)));
         const attempts=splitClipDrafts.flatMap(d=>{
          const a=d.logicalAttempt;if(!a)return [];
          if(!a.current())throw Error('原始字形實體列已變更。');
          const r=readSplitClipLogicalIdentity(a.token,j.doc,a.page,d.u);
          if(!r||r.ordinal!==a.ordinal||r.edition!==a.edition||r.ownerSHA!==a.ownerSHA||r.originalSourceSHA!==a.originalSourceSHA||r.logicalSourceSHA!==a.logicalSourceSHA||entry.lines[a.ordinal]!==d.u.orig||entry.result[a.ordinal]!==d.u.orig||entry.unresolved?.[a.ordinal]!==true)throw Error('原始字形實體列已變更。');
          return [a];
         });
         if(attempts.length)nativeSplitClipAttempts.set(entry,Object.freeze(attempts));
        }
        if(focus&&evidence.reviewedCompleteAssociations)reviewedCompleteAssociationReadings.set(entry,evidence.reviewedCompleteAssociations);
        if(focus)return entry;
        if(associationToken&&associationRows.length===s.units.length){
         const associationTerms=termsFor(j),associationContext=maintenanceRenderingContext(associationDoc,i,chamberScopeFor(j),documentMaintenanceFor(associationDoc),j.cassetteFeedContext,j.automaticScope);
         // Seal a reviewed reconstructed logical reading only from this
         // exact current committed-body source proof, never from a raw
         // damaged fragment, model draft or saved target string.
         let splitProjection=null;
         const splitRecords=nativeSplitClipReadings.get(entry);
         if(splitRecords?.length){
          const termStamp=JSON.stringify([...associationTerms]),userStamp=JSON.stringify([...associationTerms.userKeys??[]]),splitScope=memoryScopeFor(j),splitExact=fileCorrectionScope(scopeFor(j),associationDoc.fileDigest);
          const active=activePrivateEntriesFor(j),activeRefs=active.slice(),activeStamp=JSON.stringify(active),correctionRefs=corrections,correctionStamp=JSON.stringify(corrections),session=j.sessionContextualEntries,sessionStamp=JSON.stringify(session??null);
          let valid=true;
          const currentSplitAssociation=()=>{if(!valid)return false;try{const t=termsFor(j),now=activePrivateEntriesFor(j);return valid=currentAssociation()&&splitClipPageCurrent()&&nativeSplitClipReadings.get(entry)===splitRecords&&memoryScopeFor(j)===splitScope&&fileCorrectionScope(scopeFor(j),associationDoc.fileDigest)===splitExact&&JSON.stringify([...t])===termStamp&&JSON.stringify([...t.userKeys??[]])===userStamp&&corrections===correctionRefs&&JSON.stringify(corrections)===correctionStamp&&j.sessionContextualEntries===session&&JSON.stringify(session??null)===sessionStamp&&now.length===activeRefs.length&&activeRefs.every((r,i)=>now[i]===r)&&JSON.stringify(now)===activeStamp;}catch{return valid=false;}};
          const splitBlocked=(u,source)=>reviewedMemoryOverride(j,u)||!!sourceConflictFor(source,j.docConsumables,associationTerms)||reviewedMemoryOverridePresent(corrections,splitScope,splitExact,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),splitScope,splitExact,source)||findScopedCorrection(corrections,splitScope,source)!==null||findScopedCorrection(corrections,splitExact,source)!==null;
          splitProjection=prepareNativeReviewedSplitAssociationProjection({doc:associationDoc,body:entry,records:splitRecords,terms:associationTerms,current:currentSplitAssociation,blocked:splitBlocked});
         }
         observeBodyCommitPhase('association-seal-start',s.p);
         await sealTranslationAssociationPage({doc:associationDoc,section:s,entry,rows:associationRows,token:associationToken,revision:associationRevision,readRevision:()=>coverageRevision(j),current:currentAssociation,approvedAssociations:evidence.reviewedCompleteAssociations,committedReadings:nativeParagraphReadings.get(entry)??[],splitProjection,
          verify:(source,target,ordinal)=>verifySavedProcedure(source,target,associationTerms,{...associationContext,sourceOrdinal:ordinal})});
         observeBodyCommitPhase('association-seal-end',s.p);
         if(!currentAssociation())throw Error('譯文關聯來源或詞庫已變動，請重新處理此頁。');
        }
        if(!splitClipPageCurrent())throw Error('原始字形來源或用語已變更。');
        clearPendingRawCanonicalCards(j);
        observeBodyCommitPhase('page-completion-start',s.p);
        j.sections.push(entry);prepareCommittedImagePreview(j,i);
        registerNativeParagraphPhysicalReadings(j,entry);
        if(evidence.reviewedCompleteAssociations)reviewedCompleteAssociationReadings.set(entry,evidence.reviewedCompleteAssociations);
        publishCurrentNativePageCompletion(j,s.p);
        observeBodyCommitPhase('page-completion-end',s.p);
        scheduleOrdinaryVisualCompletion(j);readyFigures?.notify(j);
        observeBodyCommitPhase('figures-notified',s.p);
        if(associationToken&&drafts.some(d=>d.localObservedFresh===true))await collectLocalObservedBodyDrafts(j,associationDoc,s,entry,drafts,associationToken);
        recordCommittedLocalBodyFailures(j,s,entry,drafts,associationRevision,()=>coverageRevision(j));
        liveReader(j,{page:i,force:true});
        if(current===j){
          $('results').append(card(entry,j));refreshReviewedCrossPageCards();$('progress').dataset.memoryHits=String(j.memoryHits??0);$('progress').dataset.procedureHits=String(j.procedureHits??0);$('progress').value=j.sections.length;$('count').textContent='正文 '+j.sections.length+' / '+j.doc.sections.length;
        }
        showQueue();setButtons();offerProgressivePreview(j);
        observeBodyCommitPhase('body-dom-published',s.p);
        if(associationToken){observeBodyCommitPhase('contextual-learning-start',s.p);await collectCommittedContextualPage(j,entry,s.p,associationToken,associationRevision);await flushCommittedContextualPages(j);observeBodyCommitPhase('contextual-learning-end',s.p);}
        // The final committed body page has no next iteration/transport
        // boundary. Offer its already-ready exact figure before the body
        // teardown/redraw and final image session. The existing guarded
        // consumer never waits for unready data, opens a new OCR worker,
        // or grants authority to a different owner or incomplete relation.
        if(i+1===stopAt&&(!earlySelectedRelation||relationBarrier.complete())&&!focus&&!one&&bodyFigurePrefetch?.ownedBy(j)===true&&bodyFigureBatch)await consumeReadySelectedFigureDuringBody(j,signal,bodyFigurePrefetch,bodyFigureBatch);
        await new Promise(r=>setTimeout(r,0));
        }finally{stopNativeBodyWarm();}
      }
  }catch(error){if(!signal.aborted&&!cancelled&&j.doc===bodyAttemptDoc){recordOrdinaryBodyFailure(j,{stage:bodyStage,page:bodyStagePage,error,expectedDoc:bodyAttemptDoc});j.translationError=typeof error?.message==='string'&&error.message?error.message:'正文處理未完成';}throw error;}finally{bodyWorkOwners.delete(j);readyFigures?.notify(j);if(running===j)running=bodyWorkOwners.values().next().value??null;clearPendingRawCanonicalCards(j);showQueue();setButtons();scheduleOrdinaryVisualCompletion(j);}
  };
  try{
    if(multi)await runDocumentWork(pending,{...documentResourceOptions(pending),signal,externalActive:()=>({count:ordinaryVisualActiveResources.count+earlyImageWorkResources.count,bytes:ordinaryVisualActiveResources.bytes+earlyImageWorkResources.bytes}),work:async job=>{try{await processDocument(job);}catch(e){if(signal.aborted||cancelled)throw e;showQueue();}}});
    else if(focusPage)return await processDocument(pending[0]);
    else for(const j of pending)await processDocument(j);
    if(one&&pending.some(j=>!finished(j))){status('已完成一頁／區塊。可以存工作快照，或按開始繼續翻下一頁。');return;}
    const completion=liveReader(current,{sync:true,force:true});
    if(multi&&pending.some(j=>j.translationError)){status('本批有 '+pending.filter(j=>j.translationError).length+' 份尚未完成，可選個別文件查看或繼續翻譯。');return;}
    if(completion?.processState==='processed-incomplete')status('文字處理已完成，但仍有待補譯、圖字或原位核對項目。可查看來源清冊並匯出草稿。');
    else status((jobs.some(x=>x.doc?.scannedPages?.length)?'已處理文字層；掃描頁另列圖片對照。':jobs.some(x=>x.incomplete)?'文字層已處理，有些片段保留原文待確認。':jobs.length===1?'已處理文字層。':'本批已處理文字層。')+'可切換文件查看，並匯出原格式。');
  }catch(e){status(cancelled||e.name==='AbortError'?'已暫停。保留已完成頁面，可以繼續。':'翻譯未完成：'+e.message+'。已完成部分仍保留。',!cancelled);}
  finally{await readyFigures?.finish();await sharedBodyPool?.close();sharedBodyPool=null;multiBodyTransport=null;running=null;halt=null;clearPendingRawCanonicalCards();persistLearning();redraw();}
}
// Full SOP is deliberately manual-start. Only the authenticated whole-document
// handoff may reuse an exact installed reading on the user's explicit Go.
// The same ordinary source/recipe/body/figure restore and live paint gates
// remain authoritative; focus, region, contextual approval and partial work
// retain their original local processing routes.
async function startExplicitFullSopReading(event){
 const j=current;
 if(fullSopOffline&&!__LITE__&&!syntheticPublic&&event?.isTrusted===true&&j?.doc&&
  authenticatedFullSopDraftJobs.has(j)&&jobs.length===1&&jobs[0]===j&&!loading&&!running&&!activeBatch&&
  !$('page-step').checked&&$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&
  !corrections.length&&!exactPrivateSlotsFor(j)&&!j.sessionContextualEntries?.length&&!j.sections.length&&!j.imageSections?.length&&
  !j.repairs?.length&&!j.error&&!j.doc.scannedPages?.length){
  const doc=j.doc,file=j.file;loading=true;cancelled=false;setButtons();let reused=false;
  try{
   await preloadCanonicalInstalledDraftFrames({sha:doc.fileDigest,bytes:file.size,recipe:document.querySelector('meta[name="paperflow-build"]')?.content});
   if(j!==current||j.doc!==doc||j.file!==file||!jobs.includes(j)||cancelled)return;
   const prior=readBundledDraftResult({source:doc.publicManual,origin:readOrdinaryPublicLayoutOrigin(doc,file),
    sections:doc.sections,recipe:document.querySelector('meta[name="paperflow-build"]')?.content});
   if(!prior)j.bundledDraftCheck='edition-or-recipe';
   else reused=await restoreBundledDraftReading(j,prior,{authenticatedArchiveReading:true});
  }finally{loading=false;redraw();}
  if(j!==current||j.doc!==doc||j.file!==file||!jobs.includes(j)||cancelled)return;
  if(reused&&readyDocument(j)){
   status('已直接沿用內建同版正文與圖字草稿，未重新翻譯或辨識。未確認圖字仍保留原圖。');
   offerProgressivePreview(j);return;
  }
 }
 return runBatch(jobs);
}
$('go').onclick=startExplicitFullSopReading;
$('stop').onclick=()=>{cancelled=true;clearPendingRawCanonicalCards();nativePdfWorker?.discardPrepared?.();publicCatalog.stopPending();halt?.abort();pendingImagePrefetch?.cancel();};
function stopDocumentOCR(job){
 if(job)for(const scope of activeDocumentOCR.get(job)??[])scope.close();
}
async function withDocumentOCR(job,signal,fn){
 const doc=job.doc;
 const worker=createDocumentOCRSession(async()=>{
  // The authenticated full handoff may precede the end of the packed HTML
  // stream. No new worker may start on an incomplete or cancelled package.
  if(fullSopOffline)await waitForPackedOCR();
  if(worker.signal.aborted||job.doc!==doc)throw new DOMException('已停止本次圖片辨識','AbortError');
  return openOCR();
 },signal,{currentPage:()=>job.doc===doc?currentPdfPreviewRecognitionPage(job):null,subscribe:subscribePdfPreviewRecognitionPriority,onDeferred:()=>{if(job.doc===doc)notePdfPreviewRecognitionDeferred(job);}});
 const illustrations=doc.openIllustrationSession?.(worker.signal,()=>job.doc===doc);
 const scope={...worker,illustrations,close(){
  worker.close();return illustrations?.close();
 }};
 const owned=activeDocumentOCR.get(job)??new Set();
 activeDocumentOCR.set(job,owned);owned.add(scope);
 try{const value=await fn(scope),failure=worker.failure();if(failure)throw failure;return value;}
 catch(error){const failure=worker.failure()??error;if(!signal?.aborted&&!cancelled&&job.doc===doc&&!fullSopOffline&&!syntheticPublic)recordOrdinaryFigureFailure(job,failure,doc);throw failure;}
 finally{await scope.close();owned.delete(scope);if(!owned.size)activeDocumentOCR.delete(job);}
}
function isPublicTechnicalImagePage(job,page){return hasPublicTechnicalImagePage(job.doc?.fileDigest,page,job.doc?.sections[page-1]?.view?.rotation??0);}
function publicTechnicalImageClaimAt(job,page){return exactPublicTechnicalImageClaim(job.doc?.fileDigest,page,job.doc?.sections[page-1]?.view?.rotation??0);}
function publicTechnicalImageOverridden(job,page,terms){
 const source=publicTechnicalImageClaimAt(job,page)?.source,scope=memoryScopeFor(job),exact=fileCorrectionScope(scopeFor(job),job.doc.fileDigest);
 return Boolean(sourceConflictFor(source,job.docConsumables,terms))||findScopedCorrection(corrections,scope,source)!==null||findScopedCorrection(corrections,exact,source)!==null;
}
function reviewedNativeOcrPage(job,page){return hasReviewedNativeOcrPage(job.doc?.fileDigest,page,job.doc?.sections[page-1]?.view?.rotation??0);}
function bulkClaimAt(job,page){return bulkImageClaimsAt(job.doc?.fileDigest,page,job.doc?.sections[page-1]?.view?.rotation??0);}
function bulkClaimOverride(job,c,terms){
 const scope=memoryScopeFor(job),exact=fileCorrectionScope(scopeFor(job),job.doc.fileDigest);
 return Boolean(sourceConflictFor(c.source,job.docConsumables,terms))||findScopedCorrection(corrections,scope,c.source)!==null||findScopedCorrection(corrections,exact,c.source)!==null;
}
function bulkSourceFence(job,page,terms,stopped=()=>false){
 const document=job.doc,section=document.sections[page-1],units=section?.units,stamp=activeGlossary(job),correctionSet=corrections,correctionBytes=serializeCorrections(correctionSet),catalog=job.docConsumables,termRows=JSON.stringify([...terms]),scope=memoryScopeFor(job),fileScope=fileCorrectionScope(scopeFor(job),document.fileDigest);
 const edition=document.fileDigest,rotation=section?.view?.rotation??0,rows=units?.map(u=>({u,text:u.text,orig:u.orig}))??[];
 const current=()=>{try{return !stopped()&&job.doc===document&&document.fileDigest===edition&&document.sections[page-1]===section&&section.units===units&&section.p===page&&section.view.rotation===rotation&&rows.length===units.length&&rows.every(({u,text,orig},i)=>units[i]===u&&u.text===text&&u.orig===orig&&text===orig)&&
   activeGlossary(job)===stamp&&correctionSet===corrections&&serializeCorrections(corrections)===correctionBytes&&job.docConsumables===catalog&&JSON.stringify([...termsFor(job)])===termRows&&memoryScopeFor(job)===scope&&fileCorrectionScope(scopeFor(job),edition)===fileScope;}catch{return false;}};
 return {current,document,edition,rotation,overridden:c=>!current()||bulkClaimOverride(job,c,terms)};
}
async function revalidatePublicImageSaved(job,page,section,terms,retainedReading=null){
 const decoration=clearNativeDecorationOnlyImageReview(section,job.doc?.graphicInventoryAt?.(page));
 if(decoration)return decoration;
 // The zero-raster proof is bound to the actual current native source
 // section and private path fingerprint; it cannot clear readable image rows.
 const vector=typeof readReviewedZeroRasterVectorDisposition==='function'?readReviewedZeroRasterVectorDisposition(job.doc,page,{bytes:job.file.size}):null;
 const vectorClear=vector&&clearReviewedZeroRasterVectorImageReview(section,vector);
 if(vectorClear)return vectorClear;
 const photo=readRetrospectiveReviewedPhotoDisposition(job.doc,page,{bytes:job.file.size}),review=section?.imageReview;
 const exactCamera=typeof correctReviewedCameraLiteralReading==='function'?correctReviewedCameraLiteralReading(section,photo):null;
 if(exactCamera)return exactCamera;
 const nativeContamination=typeof reconcileReviewedNativeContamination==='function'?reconcileReviewedNativeContamination(section,photo):null;
 if(nativeContamination)return nativeContamination;
 if(photo&&!photo.printedLiteralRows?.length&&review&&review.labels===0&&review.untranslated===0&&(review.unplaced??0)===0&&(review.uncertain??0)===0&&section.lines?.length===1&&section.lines[0]===noConfirmedImageText&&!section.unresolved?.some(Boolean)&&!section.labelBoxes?.length&&!section.publicImageOcrObservations?.length&&!section.publicImageSourceReadings?.length&&!section.imageAnchor){
  return {...section,imageReview:{...review,graphicSourceUnknown:0},result:['已核對原照片可辨內容，保留原圖。']};
 }
 // The actual source photo may carry a numeric camera clock/date.
 // It is already a printed literal, never translate/reconstruct the digits.
 // Only independently reviewed exact rows and unchanged targets may clear
 // the historical unknown scope; a missing/changed/uncertain row remains.
 if(photo?.currentPhotoSourceOnly&&photo.printedLiteralRows&&review&&review.labels===photo.printedLiteralRows.length&&review.untranslated===0&&(review.unplaced??0)===0&&(review.uncertain??0)===0&&section.lines?.length===photo.printedLiteralRows.length&&section.result?.length===section.lines.length&&section.lines.every((line,i)=>line===photo.printedLiteralRows[i]&&section.result[i]===line)&&!section.unresolved?.some(Boolean)&&!section.labelBoxes?.length&&!section.publicImageOcrObservations?.length&&!section.publicImageSourceReadings?.length&&!section.imageAnchor){
  return {...section,imageReview:{...review,graphicSourceUnknown:0}};
 }
 const scope=bulkClaimAt(job,page),single=isPublicTechnicalImagePage(job,page),graphicSourceUnknown=graphicSourceUnknownAt(job.doc?.fileDigest,page);
 if(!scope.length&&!single&&!graphicSourceUnknown)return section;
 const live=bulkSourceFence(job,page,terms);
 let token=null;
 if(scope.length||single&&!publicTechnicalImageOverridden(job,page,terms)){
  try{token=live.current()?await live.document.preparePublicTechnicalImageSource?.(page):null;}catch{/* Exact source proof unavailable. */}
 }
 const classifiedReading=!scope.length&&!single&&typeof retainedReading==='function'&&live.current()&&typeof readBundledFigureReadingDisposition==='function'&&readBundledFigureReadingDisposition(job.doc,page,{bytes:job.file.size});
 if(scope.length||graphicSourceUnknown&&!classifiedReading)section=revalidateBulkImageSection(live.current()?token:null,section,live.edition,page,live.rotation,live.overridden,retainedReading)??section;
 if(!single)return section;
 job.publicTechnicalImagePending??=new Set();
 if(publicTechnicalImageOverridden(job,page,terms)){job.publicTechnicalImagePending.delete(page);return holdPublicTechnicalImageSection(section,publicTechnicalImageClaimAt(job,page));}
 if(live.current()){
  const result=revalidatePublicTechnicalImageSection(token,section,publicTechnicalImageClaimAt(job,page),retainedReading);
  if(result){job.publicTechnicalImagePending.delete(page);return result;}
 }
 // The two exact source lanes can share a page; successful bulk proof
 // cannot substitute for the separately verified single label.
 job.publicTechnicalImagePending.add(page);return holdPublicTechnicalImageSection(section,publicTechnicalImageClaimAt(job,page));
}
async function scanImageRange(job,first,last,consume,shouldStop,ocr,lane=0,forceFresh=false){
 const stopped=()=>ocr.signal.aborted||shouldStop();
 const reusable=job.pageReuse?.stamp===activeGlossary(job)&&job.pageReuse.catalog===catalogStamp(job.docConsumables)&&(!job.pageReuse.current||job.pageReuse.current())?job.pageReuse.images:null;
 const work=job.ocrWork,timing=job.ocrPipelineTiming;let stageForRecognition=null,recognitionPage=null,pageOpenFinish=null,renderFinish=null,cropFinish=null,ownerFinish=null;
 const reportWork=()=>{try{if(work&&job.ocrWork===work&&current===job)$('progress').dataset.ocrWork=JSON.stringify(work.snapshot());}catch{/* Observation only. */}};
 const recognize=async(c,mode,ordinaryExactCrop=false)=>{
  const stage=stageForRecognition,page=recognitionPage;stageForRecognition=null;recognitionPage=null;
  const counted=work&&job.ocrWork===work&&!stopped();
  let timed=null,completed=false,started=false;
  const onStart=()=>{if(started)return;started=true;if(counted){work.start(stage,mode);reportWork();}timed=timing?.begin(page,'recognize');};
  try{const rows=await ocr.recognize(lane,c,mode,ordinaryExactCrop,page,onStart);completed=true;
   if(current===job&&timing&&job.ocrPipelineTiming===timing&&job.ocrCropReuseScopes instanceof WeakMap&&typeof ocr.cropReuseHits==='function'){
    const n=ocr.cropReuseHits(),last=job.ocrCropReuseScopes.get(ocr)??0;if(Number.isSafeInteger(n)&&n>=last&&Number.isSafeInteger(job.ocrCropReuse)&&job.ocrCropReuse+n-last<=1000000){job.ocrCropReuseScopes.set(ocr,n);job.ocrCropReuse+=n-last;$('progress').dataset.ocrCropReuse=String(job.ocrCropReuse);}
   }
   if(started&&counted&&job.ocrWork===work&&!stopped()){work.complete();reportWork();}return rows;
  }finally{timed?.(completed);}
 };
 const deliver=(page,record)=>{
  if(stopped())return;
  ownerFinish?.();ownerFinish=null;try{timing?.countLabels(page,record.labels);}catch{/* Passive counts must not affect the real reading. */}timing?.mark(page,'sourceReady');if(timing)reportImagePipelineTiming(job,timing);
  if(current===job&&record.labelConfirmation){const q=record.labelConfirmation;$('progress').dataset.ocrLabelConfirmation=JSON.stringify({page,attempted:q.attempted,state:q.state,priorConfidence:q.priorConfidence,confirmedConfidence:q.confirmedConfidence});}
  return consume(page,record);
 };
 const observe=(stage,page,crop=0,total=0,pixels=0)=>{
  if(!stopped()){
   ocr.noteRaster?.(lane,stage,page,pixels);
   stageForRecognition=stage;recognitionPage=page;
   if(stage==='source-open')timing?.mark(page,'sourceOpen');
   if(stage==='page-open'){timing?.mark(page,'scan');pageOpenFinish?.(false);pageOpenFinish=timing?.begin(page,'pageOpen');}
   if(stage==='render'){pageOpenFinish?.();pageOpenFinish=null;}
   if(stage==='render'){renderFinish?.(false);renderFinish=timing?.begin(page,'render');ocr.prepare?.(lane,()=>timing?.begin(page,'workerBoot'));}
   if(stage==='whole-image'){renderFinish?.();renderFinish=null;}
   if(stage==='direct-embedded-image'){pageOpenFinish?.();pageOpenFinish=null;ocr.prepare?.(lane,()=>timing?.begin(page,'workerBoot'));}
   if(stage==='crop-render'){cropFinish?.(false);cropFinish=timing?.begin(page,'cropRender');}
   if(stage==='suspect-crop'||stage==='image-crop'){cropFinish?.();cropFinish=null;}
   if(stage==='wordmark'){ownerFinish?.(false);ownerFinish=timing?.begin(page,'ownerCheck');}
  }
  if(!stopped()&&current===job)$('progress').dataset['ocrPhase'+lane]=JSON.stringify([stage,page,crop,total,pixels,Math.floor(performance.now())]);
 };
 const confirmLabel=async(page,source)=>{
  try{
   if(reviewedNativeOcrPage(job,page)||isPublicTechnicalImagePage(job,page)||bulkClaimAt(job,page).length||graphicSourceUnknownAt(job.doc.fileDigest,page))return null;
   const terms=termsFor(job),fence=bulkSourceFence(job,page,terms);
   // A normally closed upstream OCR worker is not a revoked source. Keep
   // the sticky source/lexical fence independent of that worker lifecycle.
   const revision=ocrConfirmationRevision,selection=nativeSelectionEpoch,epoch=memoryEpoch,lexical=scopedLexicalRevision;
   const live=stickyHeldConfirmationCurrent(()=>ocrConfirmationRevision===revision&&nativeSelectionEpoch===selection&&memoryEpoch===epoch&&scopedLexicalRevision===lexical&&fence.current()&&!fence.overridden({source}));
   if(stopped()||!live())return null;
   const nativePageLines=job.doc.sections[page-1].units.map(u=>u.text);
   const trusted=readApprovedDomainRelation(source,nativePageLines)||approvedBrandTerm(source)||approvedEtchEquipmentTerm(source)||readSupplyLabel(source)||safeLabels(source)||terms.get(source.toLowerCase())||exactVerifiedEquipmentLabel(source,terms,nativePageLines);
   if(typeof trusted!=='string'||!trusted)return null;
   let attemptedProvider=false;
   const draft=guardDomainSenseDraft(source,await renderText(source,terms,()=>{attemptedProvider=true;throw Error('independent source confirmation: no provider');},{nativePageLines}));
   if(attemptedProvider||draft.review!==false||draft.untranslated||draft.caution||draft.sourceConflict||draft.text===source||!/\p{Script=Han}/u.test(draft.text)||![trusted,trusted+'（'+source+'）'].includes(draft.text)||stopped()||!live())return null;
   return {current:live};
  }catch{return null;}
 };
 const run=(lo,hi)=>{
  observe('source-open',lo);
  // The necessary original graphic page is already known. Start its
  // existing bounded worker while the PDF reader opens the source.
  const required=job.doc.illustratedPages?.find(p=>p>=lo&&p<=hi);
  if(required!==undefined)ocr.prepare?.(lane,()=>timing?.begin(required,'workerBoot'));
  const graphicReadingRevision=coverageRevision(job);
  const task=ocr.illustrations?ocr.illustrations.scan(lane,lo,hi,deliver,stopped,recognize,observe,confirmLabel,graphicReadingRevision)
   :job.doc.scanIllustrations(recognize,lo,hi,deliver,stopped,{signal:ocr.signal,observe,confirmLabel,graphicReadingRevision});
  return Promise.resolve(task).finally(()=>{pageOpenFinish?.(false);renderFinish?.(false);cropFinish?.(false);ownerFinish?.(false);pageOpenFinish=renderFinish=cropFinish=ownerFinish=null;if(timing)reportImagePipelineTiming(job,timing);});
 };
 const reviewed=job.reviewedPhotoOnly;
 const wordmarks=job.reviewedWordmarks;
 // An archived exact source reading is independent of the temporary OCR
 // worker. A normal producer EOF closes that worker before the downstream
 // ordered consumption; this is not a source or correction change.
 const knownReadingDocument=job.doc,knownReadingFile=job.file,knownReadingScope=memoryScopeFor(job),knownReadingRevision=coverageRevision(job);
 const knownReadingCurrent=()=>{try{const revision=coverageRevision(job);return !cancelled&&job.doc===knownReadingDocument&&job.file===knownReadingFile&&memoryScopeFor(job)===knownReadingScope&&Array.isArray(knownReadingRevision)&&Array.isArray(revision)&&knownReadingRevision.length===revision.length&&knownReadingRevision.every((v,i)=>Object.is(v,revision[i]))&&!syntheticPublic&&$('profile').value==='auto'&&$('terms').value===defaultTerms('auto')&&!hasScopedCorrections(corrections,memoryScopeFor(job))&&!exactPrivateSlotsFor(job);}catch{return false;}};
 const freshReadMemo=new Map();
 const freshReadAt=i=>{
  if(stopped()||forceFresh||reviewedNativeOcrPage(job,i)||isPublicTechnicalImagePage(job,i)||bulkClaimAt(job,i).length&&!hasFreshReviewedUISourcePage(job.doc.fileDigest,i)&&!hasFreshReviewedAdjacentBulkSourcePage(job.doc.fileDigest,i)||!knownReadingCurrent()||!job.doc.graphicInventoryAt?.(i)||!hasFreshReviewedGraphicSourcePage(job.doc.fileDigest,i))return null;
  if(!freshReadMemo.has(i)){
   const terms=termsFor(job),fence=bulkSourceFence(job,i,terms);
   freshReadMemo.set(i,readFreshReviewedGraphicSource({doc:job.doc,page:i,bytes:job.file.size,revision:knownReadingRevision,current:()=>knownReadingCurrent()&&fence.current(),overridden:source=>fence.overridden({source})||reviewedMemoryOverridePresent(activePrivateEntriesFor(job),memoryScopeFor(job),fileCorrectionScope(scopeFor(job),job.doc.fileDigest),source)}));
  }
  const proof=freshReadMemo.get(i);return proof?.current()?proof:null;
 };
 const bundledReadAt=i=>!fullSopOffline&&!stopped()&&!forceFresh&&!reviewedNativeOcrPage(job,i)&&!isPublicTechnicalImagePage(job,i)&&!bulkClaimAt(job,i).length&&knownReadingCurrent()?readBundledEmbeddedImageDraftPage({doc:job.doc,page:i,bytes:job.file.size,current:knownReadingCurrent}):null;
 if(forceFresh||!reusable&&!reviewed?.size&&!wordmarks?.size&&!Array.from({length:last-first+1},(_,i)=>first+i).some(i=>freshReadAt(i)||bundledReadAt(i)))return await run(first,last);
 const savedAt=i=>job.pageReuse?.current&&!job.pageReuse.current()?null:reviewedNativeOcrPage(job,i)||isPublicTechnicalImagePage(job,i)&&job.publicTechnicalImagePending?.has(i)?null:reusable?.[i-1];
 const photoOnlyAt=i=>reviewedNativeOcrPage(job,i)||isPublicTechnicalImagePage(job,i)||bulkClaimAt(job,i).length?null:reviewed?.get(i);
 const markAt=i=>{
  if(reviewedNativeOcrPage(job,i)||isPublicTechnicalImagePage(job,i)||bulkClaimAt(job,i).length||graphicSourceUnknownAt(job.doc.fileDigest,i))return null;
  const mark=wordmarks?.get(i);return reviewedWordmarkPageMaySkipScan(mark,job.doc.graphicInventoryAt?.(i))?mark:null;
 };
 for(let page=first;page<=last&&!stopped();){
  const fresh=freshReadAt(page);if(fresh?.current()){
   // The exact full original roster is known; do not OCR the protected
   // photos. Preserve the normal later native bulk crop worker and its
   // source marker/held state (no prepared target or paint authority here).
   const data=fresh.nativeBulkSourceOnly===true?{freshBulkSourceRoster:fresh,labels:[],rejected:{},imageCount:fresh.section.imageReview.images}:{freshSourceReading:fresh};
   await consume(page++,data);continue;
  }
  const section=savedAt(page);
  if(section){await consume(page++,{savedSection:section});continue;}
  const mark=markAt(page);
  if(mark){await consume(page++,{labels:[],rejected:{},imageCount:mark.imageCount,wordmark:{...vendorWordmarkCaption,anchor:mark.anchor,verifiedPlacement:true}});continue;}
  const count=photoOnlyAt(page);
  if(count){await consume(page++,{labels:[],rejected:{},imageCount:count,reviewedPhotoOnly:true});continue;}
  const bundled=bundledReadAt(page);
  if(bundled?.current()){await consume(page++,{savedSection:bundled.section,bundledSourceReading:bundled});continue;}
  const lo=page++;
  while(page<=last&&!savedAt(page)&&!photoOnlyAt(page)&&!markAt(page)&&!freshReadAt(page)&&!bundledReadAt(page))page++;
  await run(lo,page-1);
 }
}
function appendImageSection(j,section,scan=null){
 // A fresh scan and its exact appended page have one synchronous ledger
 // commit. Do not publish a snapshot against the preceding image state,
 // then immediately repeat the whole-document source/coverage evaluation.
 const page=j.imageSections.length,sameScan=scan?.[0]===page&&scan[1]===section;
 if(scan&&!sameScan)liveReader(j,{scan}); // Preserve the previous out-of-order hold path.
 j.imageSections.push(section);
 if(j.sections[page]){publishCurrentNativePageCompletion(j,page+1);scheduleOrdinaryVisualCompletion(j);}
 liveReader(j,{page,force:true,...(sameScan?{scan}:{})});
 if(current===j){
   $('ocr-results').append(card(section));
   showImageProgress(j);
 }
 offerProgressivePreview(j);
}
async function translateImages(j,prefetch=null,{focusPage=0,focusBody=null,bodyInterleave=null}={}){
  const early=bodyInterleave&&bodyFigureInterleaves.get(bodyInterleave);
  const imageWorkCurrent=()=>early?early.live():running===j;
  if(prefetch&&prefetch.ownedBy(j)!==true)return false;
  if(__LITE__||loading||!j?.doc?.scanIllustrations||bodyInterleave&&(!early||early.job!==j||early.doc!==j.doc||early.prefetch!==prefetch||early.signal!==halt?.signal||focusPage||focusBody||!early.live())||running&&!early)return;
  const failed=ordinaryFigureFailureError(j);if(failed&&!prefetch){if(!early&&current===j)status('圖片辨識未完成：'+ordinaryFigureFailureReceipt(j).stage+'。仍保留已辨識頁。',true);return false;}
  const stamp=activeGlossary(j);
  if(!activeBatch||!j.ocrPipelineTiming)startImagePipelineTiming(j);
  const pipelineTiming=j.ocrPipelineTiming;
  let terms;try{terms=termsFor(j,stamp);}catch(e){if(!early)status(e.message,true);return;}
  j.compareExport=null;
  if(j.imageGlossary!==stamp){j.imageSections=[];j.publicBulkImageDiagnostics=[];if(current===j)delete $('progress').dataset.publicBulkImageDiagnostics;j.imageGlossary=stamp;if(!prefetch)j.imageScanned=0;refreshPdfPreviewProgress(j);}
  if(j.imageSections.length===j.doc.sections.length&&!j.publicTechnicalImagePending?.size){status('已逐頁辨識，可下載對照。自動辨識仍可能漏字。');return;}
  const imageJobRevision=coverageRevision(j),imageJobDocument=j.doc,imageDocumentContext=captureDocumentSourceContext(imageJobDocument);
  if(!early)delete j.imagePipelineFailure;
  let rawFigureJob;if(!early){cancelled=false;halt=new AbortController();rawFigureJob=createRawFigureJob(halt.signal);running=j;redraw();}
  else {if(!early.live())return false;rawFigureJob=createRawFigureJob(early.signal);}
  try{
   const consumeSession=async ocr=>{
    const stopped=()=>cancelled||ocr.signal.aborted||!!early&&!early.live();
    const total=j.doc.sections.length;
    const focus=focusPage?sopFocusPageSpan(focusPage,total):null;
    if(focusPage&&(!focus||!fullSopOffline))throw Error('不適用指定頁辨識');
    const start=focus?focus.start+1:j.imageSections.length+1;
    const last=early?early.page:focus?start:$('page-step').checked?Math.min(start,total):total;
    if(early&&(early.page<start||early.page>j.sections.length||!early.live()))return false;
    let focused;
    const commit=(index,section,scan)=>{const timed=pipelineTiming?.begin(index,'commit');let completed=false;try{appendImageSection(j,section,scan);for(const row of pendingOnlineImageDrafts.get(section)??[])if(row.epoch===memoryEpoch&&row.current())(j.onlineDraftProposals??=[]).push(row.proposal);pendingOnlineImageDrafts.delete(section);for(const proposal of pendingLocalImageDrafts.get(section)??[])if(localObservedDraftProposalCurrent(proposal))(j.localObservedDraftProposals??=[]).push(proposal);pendingLocalImageDrafts.delete(section);completed=true;}finally{timed?.(completed);reportImagePipelineTiming(j,pipelineTiming);}};
    // The same bounded ordered commit buffer owns early and final reads.
    // A successful ahead owner is never dropped merely because the body
    // resumes or the inference worker's current request token is retired.
    const existingStage=prefetch&&!focus?bodyFigureStageBuffers.get(prefetch):null;
    const stageCurrent=existingStage&&existingStage.job===j&&existingStage.doc===imageJobDocument&&existingStage.sections===j.imageSections&&existingStage.stamp===stamp&&existingStage.batch===activeBatch;
    if(existingStage&&!stageCurrent)existingStage.buffer.clear();
    const staged=stageCurrent?existingStage.buffer:createOrderedImageCommitBuffer({next:()=>j.imageSections.length+1,commit});
    if(prefetch&&!focus&&!stageCurrent)bodyFigureStageBuffers.set(prefetch,{job:j,doc:imageJobDocument,sections:j.imageSections,stamp,batch:activeBatch,buffer:staged});
    const store=(index,section,scan=null,current=()=>!stopped())=>{
     if(stopped())return;
     if(focus){focused=section;return;}
     staged.store(index,section,scan,current);
     // The exact completed ahead page is available to native page Preview,
     // not the ordered document ledger or Save. Do not await unrelated OCR.
     if(scan&&staged.has(index)&&retainStagedFigurePreview(j,index,section,{current,revision:()=>coverageRevision(j)}))offerProgressivePreview(j);
    };
    const consume=async(index,data,sourcePrefetch=null)=>{
        if(stopped())return;
        const consumeTiming=pipelineTiming?.begin(index,'consume');let readingTiming=null,imageFailurePhase='source-admission';reportImagePipelineTiming(j,pipelineTiming);try{
        const confirmationRecord=data,confirmationCurrent=takeHeldConfirmationRecord(data),ownerContinuationCurrent=takeOwnerContinuationRecord(data);
        if(ownerContinuationCurrent&&!ownerContinuationCurrent())throw Error('原始圖字辨識範圍或用語已變動，請重新辨識。');
        const continuationPageContext=ownerContinuationCurrent?captureImageCoverageContext(imageJobDocument,index,imageJobRevision,imageDocumentContext):null;
        const continuationSelection=ownerContinuationCurrent?{selected:current,epoch:nativeSelectionEpoch}:null;
        const ownerContinuationLive=ownerContinuationCurrent&&stickyHeldConfirmationCurrent(()=>!stopped()&&(!sourcePrefetch||sourcePrefetch.current?.()===true)&&imageWorkCurrent()&&current===continuationSelection.selected&&nativeSelectionEpoch===continuationSelection.epoch&&j.doc===imageJobDocument&&ownerContinuationCurrent()&&pageSourceContextCurrent(continuationPageContext,imageJobDocument,index,coverageRevision(j)));
        const freshBulkSourceRoster=data.freshBulkSourceRoster;
        const requireConfirmation=()=>{if(confirmationCurrent&&(data!==confirmationRecord||!confirmationCurrent())||ownerContinuationLive&&!ownerContinuationLive()||freshBulkSourceRoster&&(!freshBulkSourceRoster.current()||freshBulkSourceRoster.nativeBulkSourceOnly!==true||!readFreshReviewedGraphicSourceCoverage(freshBulkSourceRoster.section,{doc:j.doc,page:index,revision:coverageRevision(j)})?.current()))throw Error('原始圖字辨識範圍或用語已變動，請重新辨識。');};
        requireConfirmation();
        if(confirmationCurrent&&(data.savedSection||reviewedNativeOcrPage(j,index)||isPublicTechnicalImagePage(j,index)||bulkClaimAt(j,index).length||graphicSourceUnknownAt(j.doc.fileDigest,index)))throw Error('原始圖字辨識範圍或用語已變動，請重新辨識。');
        const reviewedRevisit=!focus&&index<start&&reviewedNativeOcrPage(j,index);
        if(data.freshSourceReading){
         const f=data.freshSourceReading,section=f.section,proof=readFreshReviewedGraphicSourceCoverage(section,{doc:j.doc,page:index,revision:coverageRevision(j)});
         if(focus||reviewedRevisit||!f.current()||!proof?.current())throw Error('原始圖字來源已變動。');
         for(const [ordinal,row]of proof.rows.entries()){const unresolved=row.unresolved===true,state=row.literal&&!unresolved?'exact-printed-literal':screenReading(row.source,row.target,{unresolved}).state;noteImmediateSemanticComparison(j,{kind:'image',page:index,ordinal,source:row.source,target:row.target,state,unresolved,ownerBound:true});}
         const currentFresh=()=>!stopped()&&f.current()&&proof.current();
         const followCurrent=()=>!cancelled&&!ocr.signal.aborted&&(early?early.durableCurrent():!stopped())&&f.current()&&proof.current();
         store(index,section,null,f.pendingOriginalUIReading===true?followCurrent:currentFresh);
         if(f.pendingOriginalUIReading===true&&followCurrent()){
          // Show authenticated siblings immediately. The remaining original
          // region uses the existing native owner worker without old target
          // replay or duplicate page OCR. Failure leaves only that role held.
          if(staged.has(index)&&retainStagedFigurePreview(j,index,section,{current:followCurrent,revision:()=>coverageRevision(j)}))offerProgressivePreview(j);
          let token=null;try{token=await j.doc.preparePublicTechnicalImageSource?.(index,{signal:ocr.signal,shouldStop:()=>!followCurrent()});}catch{/* unknown original role remains explicit */}
          const settled=followCurrent()&&resolvePendingReviewedOriginalUIReading(section,{doc:j.doc,page:index,revision:coverageRevision(j),token});
          if(settled?.current()){
           const next=settled.section,nextCurrent=()=>followCurrent()&&settled.current();
           let installed=false;
           if(j.imageSections[index-1]===section&&nextCurrent()){j.imageSections[index-1]=next;installed=true;}
           else installed=staged.replaceCurrent(index,section,next,null,nextCurrent);
           if(installed){for(const [offset,row]of settled.acquired.entries())noteImmediateSemanticComparison(j,{kind:'image',page:index,ordinal:proof.rows.length+offset,source:row.source,target:row.target,state:screenReading(row.source,row.target).state,unresolved:false,ownerBound:true});if(j.sections[index-1])publishCurrentNativePageCompletion(j,index);if(current===j)redraw();scheduleOrdinaryVisualCompletion(j);}
          }
         }
         return;
        }
        if(data.savedSection){
         if(reviewedRevisit)return; // Old page remains held until an original scan proves the exact reading.
         $('progress').dataset.reusedImages=String(Number($('progress').dataset.reusedImages??0)+1);
         const saved=data.savedSection,localLines=j.doc.sections[index-1]?.units.map(u=>u.text);
         if(data.bundledSourceReading&&!data.bundledSourceReading.current())throw Error('原始圖字來源已變動。');
         const refreshed=await refreshConflictImageSection(saved,localLines,j.docConsumables,terms,(y,reason)=>translateOnDemand(y,halt.signal,requestMeta('restore',saved,null,reason)));
         if(j.pageReuse?.current&&!j.pageReuse.current())throw Error('原始頁面或用語已變更，請重新辨識。');
         const revalidated=await revalidatePublicImageSaved(j,index,refreshed,terms);
         if(j.pageReuse?.current&&!j.pageReuse.current())throw Error('原始頁面或用語已變更，請重新辨識。');
         const bundledCurrent=()=>!stopped()&&data.bundledSourceReading?.current()===true;
         const projected=bundledCurrent()?projectCanonicalBundledImageSource({doc:j.doc,page:index,bytes:j.file.size,section:revalidated,current:bundledCurrent}):revalidated;
         store(index,projected,null,()=>!stopped()&&(!j.pageReuse?.current||j.pageReuse.current())&&(!data.bundledSourceReading||data.bundledSourceReading.current()));
         return;
        }
        let publicImageToken=null,publicImageRecovery=null,publicImageLive=()=>false;
        const publicImagePhase=phase=>{if(current===j)$('progress').dataset.publicImagePhase=JSON.stringify([index,phase]);};
        if(isPublicTechnicalImagePage(j,index)){
         j.publicTechnicalImagePending??=new Set();
         if(publicTechnicalImageOverridden(j,index,terms)){j.publicTechnicalImagePending.delete(index);publicImagePhase('scope-overridden');}
         else{
          const singleFence=bulkSourceFence(j,index,terms,stopped);
          publicImagePhase('original-owner-start');
          publicImageToken=singleFence.current()?await singleFence.document.preparePublicTechnicalImageSource?.(index,{signal:ocr.signal,shouldStop:()=>!singleFence.current()}):null;
          publicImagePhase(publicImageToken?'original-owner-verified':'original-owner-held');
          if(stopped())return;
          requireConfirmation();
          publicImageLive=()=>singleFence.current()&&!publicTechnicalImageOverridden(j,index,terms);
          if(publicImageLive())publicImageRecovery=recoverPublicTechnicalImageLabel(publicImageToken,data.labels,publicTechnicalImageClaimAt(j,index));
          if(publicImageToken)publicImagePhase(publicImageRecovery?'label-source-recovered':'label-source-held');
          if(publicImageRecovery&&j.imageSections[index-1]&&!focus){
           const old=j.imageSections[index-1],singleUpdated=revalidatePublicTechnicalImageSection(publicImageToken,old,publicTechnicalImageClaimAt(j,index))??reconcilePublicTechnicalImageAfterFresh(publicImageToken,publicImageRecovery,old,publicTechnicalImageClaimAt(j,index),singleFence.overridden);
           const updated=singleUpdated&&bulkClaimAt(j,index).length?revalidateBulkImageSection(publicImageLive()?publicImageToken:null,singleUpdated,singleFence.edition,index,singleFence.rotation,singleFence.overridden):singleUpdated;
           if(updated){j.imageSections[index-1]=updated;j.publicTechnicalImagePending.delete(index);publicImagePhase('saved-source-revalidated');if(j.sections[index-1])publishCurrentNativePageCompletion(j,index);if(current===j)redraw();}
           else {j.imageSections[index-1]=holdPublicTechnicalImageSection(old,publicTechnicalImageClaimAt(j,index));j.publicTechnicalImagePending.add(index);}
           return;
          }
          if(j.imageSections[index-1]&&!focus&&!publicImageRecovery){
           if(bulkClaimAt(j,index).length)j.imageSections[index-1]=revalidateBulkImageSection(singleFence.current()?publicImageToken:null,j.imageSections[index-1],singleFence.edition,index,singleFence.rotation,singleFence.overridden)??j.imageSections[index-1];
           j.imageSections[index-1]=holdPublicTechnicalImageSection(j.imageSections[index-1],publicTechnicalImageClaimAt(j,index));
           j.publicTechnicalImagePending.add(index);return;
          }
          if(publicImageRecovery){data={...data,labels:publicImageRecovery.labels};j.publicTechnicalImagePending.add(index);}
          else j.publicTechnicalImagePending.add(index);
         }
        }
        let bulkToken=null,bulkRecovery=null,bulkLive=()=>false;
        const bulkClaims=bulkClaimAt(j,index);
        if(bulkClaims.length){
         const live=bulkSourceFence(j,index,terms,stopped);
         bulkToken=live.current()?(publicImageToken??await live.document.preparePublicTechnicalImageSource?.(index,{signal:ocr.signal,shouldStop:()=>!live.current()})):null;
         if(stopped())return;
         requireConfirmation();
         bulkLive=live.current;
         bulkRecovery=recoverBulkPublicImageReadings(bulkLive()?bulkToken:null,data.labels,live.edition,index,live.rotation,live.overridden);
         if(bulkRecovery){
          data={...data,labels:bulkRecovery.labels};
          // Public exact-source diagnostics only: static group identity and
          // counts, never original OCR text or a new source authority.
          if(!focus){const prior=(j.publicBulkImageDiagnostics??[]).filter(q=>q.page!==index);j.publicBulkImageDiagnostics=[...prior,...bulkRecovery.diagnostics];if(current===j)$('progress').dataset.publicBulkImageDiagnostics=JSON.stringify(j.publicBulkImageDiagnostics);}
         }
        }else if(graphicSourceUnknownAt(j.doc.fileDigest,index)){data={...data,labels:protectUnverifiedBulkImageLabels(data.labels,j.doc.fileDigest,index,j.doc.sections[index-1]?.view?.rotation??0)};}
        requireConfirmation();
        const coverageDoc=imageJobDocument,coverageContext=captureImageCoverageContext(coverageDoc,index,imageJobRevision,imageDocumentContext);
        const fragmentSourceCurrent=()=> (early?early.durableCurrent():!stopped())&&j.doc===coverageDoc&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j));
        const exactFragmentSource=hasExactGraphicFragmentPage(coverageDoc.fileDigest,index)?readInstalledFragmentSourceSection(coverageDoc,index,j.file.size):null;
        const fragmentIntake=!fullSopOffline&&!syntheticPublic&&!focus&&!bulkRecovery&&!publicImageRecovery&&!reviewedNativeOcrPage(j,index)&&exactFragmentSource?prepareCurrentExactGraphicFragmentIntake({doc:coverageDoc,page:index,bytes:j.file.size,section:exactFragmentSource,labels:data.labels,current:fragmentSourceCurrent,overridden:source=>bulkClaimOverride(j,{source},terms)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest),source)||[...(terms.userKeys??[])].some(k=>typeof k==='string'&&source.toLowerCase().includes(k.toLowerCase()))}):null;
        if(fragmentIntake?.current())data={...data,labels:fragmentIntake.labels};
        const ocrContext=captureOcrSourceContext(data.labels);
        const alternateSourceCurrent=()=> (early?early.durableCurrent():!stopped())&&j.doc===coverageDoc&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
        const closedOcrBaseAllowed=!__LITE__&&!reviewedNativeOcrPage(j,index)&&!publicImageRecovery&&!graphicSourceUnknownAt(j.doc.fileDigest,index);
        const closedOcrBulkAllowed=closedOcrBaseAllowed&&!!bulkRecovery&&!isPublicTechnicalImagePage(j,index);
        const closedOcrBulkCurrent=closedOcrBulkAllowed?stickyHeldConfirmationCurrent(()=>alternateSourceCurrent()&&bulkLive()):null;
        const closedOcrOverride=x=>x.lowConfidenceSourceObservation===true||bulkClaimOverride(j,{source:x.text},terms)||[...(terms.userKeys??[])].some(k=>typeof k==='string'&&x.text.toLowerCase().includes(k.toLowerCase()));
        const closedOcrBulkOverride=x=>closedOcrOverride(x)||!disjointBulkClosedOcrOwner(x,coverageDoc.fileDigest,index,coverageDoc.sections[index-1]?.view?.rotation??0)||!!readNativeOcrLineDuplicate(x,coverageDoc,index)||hasNativeLayeredTitleSource(x,coverageDoc,index)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest),x.text);
        const closedOcrReadings=closedOcrBaseAllowed&&!bulkRecovery?prepareOwnedOcrContextReadings(data.labels,{current:alternateSourceCurrent,overridden:closedOcrOverride}):closedOcrBulkCurrent?prepareOwnedOcrContextReadings(data.labels,{current:closedOcrBulkCurrent,overridden:closedOcrBulkOverride}):new Map();
        let alternateAccepted=false,acceptedNativeOcrReading=null;
        const imageDraftProposals=[],localObservedFigureRows=[];
        const lines=[],result=[],unresolved=[],labelBoxes=[],draftPreviewLabels=[],graphicRepairCommits=[],publicImageSourceReadings=[],publicImageOcrObservations=[],observations=[],nativeDuplicateGuards=[],nativeTitleGuards=[],closedOcrGuards=[];let untranslated=0,unplaced=0,sourceObservationUncertain=0,retainedVectorLowConfidence=0;
        if(data.wordmark){lines.push(data.wordmark.source);result.push(data.wordmark.translation);unresolved.push(false);observations.push({ordinal:0,source:data.wordmark.source,target:data.wordmark.translation,ownerBound:!!data.wordmark.anchor,placement:'existing-wordmark-reading',unresolved:false});}
        imageFailurePhase='source-reading';if(typeof pipelineTiming!=='undefined')readingTiming=pipelineTiming?.begin(index,'reading');
        // Resolve the current ordinary figure owners as one bounded local
        // vector lane. Known exact labels/relations and special source proof
        // keep priority, and each fresh reading keeps its own source/context
        // and final QA/placement decision in the original ordered loop.
        const acceptedFigureDraft=x=>{
         if(fullSopOffline||syntheticPublic||publicImageRecovery||bulkRecovery||!alternateSourceCurrent()||x.kind!=='label'||x.readingOnly||x.lowConfidenceSourceObservation||x.maskedOwnerGapReading||!Array.isArray(x.box)||!Array.isArray(x.figure)||closedOcrOverride(x)||terms.has(x.text.toLowerCase())||findScopedCorrection(corrections,memoryScopeFor(j),x.text)!==null||!compatibleReviewedParagraphTerms(terms,j.profile,x.text))return null;
         // A source-bound independently reviewed exact row is available even
         // if another unrecognized graphic owner on this page remains held.
         // Its printed identifiers must not be translated by a new model.
         const exact=exactFragmentSource&&readExactCurrentGraphicSourceDraft({doc:coverageDoc,page:index,section:exactFragmentSource,label:x,current:alternateSourceCurrent});
         const r=exact??(!graphicSourceUnknownAt(coverageDoc.fileDigest,index)?readAcceptedPageAssociation({edition:coverageDoc.fileDigest,page:index,kind:'image',source:x.text}):null);
         if(!r||!alternateSourceCurrent()||!printedNumericInvariant(x.text,r.translation).exact||regionIssues(x.text,r.translation,true).length||!acceptsApprovedEtchText(x.text,r.translation)||!acceptsApprovedBrandText(x.text,r.translation))return null;
         const draft=guardDomainSenseDraft(x.text,{text:r.translation});
         return draft.text===r.translation&&!draft.untranslated&&!draft.issue?draft:null;
        };
        const figureCompared=new Map();
        function compareGraphicOwner(x,row){
         if(focus||syntheticPublic)return null;
         const ordinal=data.labels.indexOf(x),{source,target,unresolved}=row,maintenance=Boolean(row.maintenance),args={doc:coverageDoc,page:index,source,target,unresolved,maintenance};
         const previous=figureCompared.get(x);
         if(previous&&readImmediateGraphicReading(previous,args))return previous;
         const durableCurrent=()=>j.doc===coverageDoc&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
         const receipt=sealImmediateGraphicReading({...args,entry:x,labels:data.labels,ordinal,context:coverageContext,ocrContext,readRevision:()=>coverageRevision(j),current:durableCurrent});
         const evidence=readImmediateGraphicReading(receipt,args);
         if(evidence){figureCompared.set(x,receipt);noteImmediateSemanticComparison(j,{kind:'image',page:index,ordinal,source,target,state:evidence.state,unresolved,ownerBound:evidence.ownerBound});}
         return evidence?receipt:null;
        }
        function observeGraphic(x,row){
         const receipt=compareGraphicOwner(x,row);observations.push(receipt?{...row,graphicSemanticReceipt:receipt}:row);
        }
        // Source-only public readings have no ordinary OCR figure/box. The
        // actual native owner token was just authenticated by their private
        // claim reader, so classify the immediate reading by that proof,
        // never by invented OCR placement or an absent geometry field.
        function observeVerifiedPublicGraphic(x,row){
         if(!focus&&!syntheticPublic)noteImmediateSemanticComparison(j,{kind:'image',page:index,ordinal:data.labels.indexOf(x),source:row.source,target:row.target,state:screenReading(row.source,row.target,{unresolved:false}).state,unresolved:false,ownerBound:true});
         observations.push(row);
        }
        const reviewedPartitionReading=x=>{
         const row=readReviewedOriginalRasterPartitionLabel(x,coverageDoc,index);
         return row?.current()&&alternateSourceCurrent()&&!bulkClaimOverride(j,{source:row.source},terms)&&!reviewedMemoryOverridePresent(activePrivateEntriesFor(j),memoryScopeFor(j),fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest),row.source)&&
          ![...(terms.userKeys??[])].some(k=>typeof k==='string'&&row.source.toLowerCase().includes(k.toLowerCase()))?row:null;
        };
        const figurePrepared=new Map();
        const figureVector=typeof __MOZILLA_ENGINE__!=='undefined'&&__MOZILLA_ENGINE__&&!syntheticPublic&&!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&!isPublicTechnicalImagePage(j,index)&&!bulkClaims.length;
        if(figureVector){
         const sourceLabels=data.labels,signal=halt.signal,localLines=coverageDoc.sections[index-1]?.units.map(u=>u.text)??[];
         let live=true,executing=true;
         const ownerCurrent=()=>live=live&&activeGlossary(j)===stamp&&data.labels===sourceLabels&&alternateSourceCurrent();
         const vectorCurrent=()=>executing=executing&&ownerCurrent()&&(!fragmentIntake||fragmentIntake.current())&&!stopped()&&!signal.aborted&&imageWorkCurrent()&&halt?.signal===signal&&ownerCurrent();
         const known=x=>{
          if(fragmentIntake?.reading(x)||reviewedPartitionReading(x))return true;
          if(x.lowConfidenceSourceObservation===true)return false;
          if(x.bulkImageSourceHeld===true||x.sourceGroupedObservation===true||x.kind==='reference'||closedOcrReadings.has(x)||hasNativeLayeredTitleSource(x,coverageDoc,index)||readNativeOcrLineDuplicate(x,coverageDoc,index))return true;
          const learned=canonicalMiraWipeReading(x.text,findScopedCorrection(corrections,memoryScopeFor(j),x.text));
          return !!(acceptsApprovedEtchText(x.text,learned)&&acceptsApprovedBrandText(x.text,learned)&&learned||
            approvedBrandTerm(x.text.trim())||approvedEtchEquipmentTerm(x.text.trim())||
            p15CursorReading(j.doc.fileDigest,index,x.text,{image:true})||
            catalogConflict(x.text,j.docConsumables)||scopedLexicalConflict(x.text,terms[lexicalResolutionKey])||
            exactVerifiedEquipmentLabel(x.text,terms,localLines)||readApprovedDomainRelation(x.text,localLines)!==null||acceptedFigureDraft(x));
         };
         if(!vectorCurrent())throw Error('圖中文字辨識來源已變動，請重新辨識。');
         requireConfirmation();
         const fresh=sourceLabels.map((x,ordinal)=>({x,ordinal,source:x.text,area:x.lowConfidenceSourceObservation===true||x.readingOnly||!Array.isArray(x.box)||!Array.isArray(x.figure)?'figure-uncertain':'figure'})).filter(r=>!known(r.x));
         if(!vectorCurrent())throw Error('圖中文字辨識來源已變動，請重新辨識。');
         const ownerWindow=chooseMozillaOwnerWindow({cores:navigator.hardwareConcurrency,memory:navigator.deviceMemory,mobile:matchMedia('(pointer: coarse)').matches});
         const batch=createMozillaPageBatch(async rows=>{const engine=await ensureEngine();if(!vectorCurrent())throw new DOMException('已暫停','AbortError');return dispatchDocumentModel(()=>{if(!vectorCurrent())throw new DOMException('已暫停','AbortError');return engine.translateBatch(rows,{signal,width:ownerWindow});},signal);},{signal,current:vectorCurrent,width:ownerWindow});
         try{
          const prepared=await runOrderedMozillaOwners(fresh,async r=>{
           const same=()=>ownerCurrent()&&sourceLabels[r.ordinal]===r.x&&r.x.text===r.source;
           if(!vectorCurrent()||!same())throw Error('圖中文字辨識來源已變動，請重新辨識。');
           let remembered=null;
           if(!fullSopOffline&&memoryOption.checkbox.checked&&onlineDraftMemory.length&&r.area==='figure'&&!r.x.maskedOwnerGapReading&&!terms.has(r.source.toLowerCase())&&!bulkClaimOverride(j,{source:r.source},terms)&&!documentDisallowsEgress(j)){
            const snapshot=onlineDraftMemory,ctx=await captureOnlineDraftContext({doc:coverageDoc,imageOwner:{page:index,pageSection:coverageDoc.sections[index-1],labels:sourceLabels,ordinal:r.ordinal,unit:r.x,current:same},scope:j.automaticScope??scopeFor(j),profile:j.profile});
            const candidate=reusableOnlineDraft(snapshot,ctx,terms);if(candidate&&same()&&ctx?.current()&&onlineDraftMemory===snapshot)remembered={text:candidate,review:true,verifiedProcedure:false,untranslated:false,issue:'online-draft-memory'};
           }
           let localModel=false;const draft=remembered??await renderText(r.source,terms,(y,reason)=>{if(!vectorCurrent()||!same())throw new DOMException('已暫停','AbortError');localModel=true;return batch.request(y,requestMeta(r.area,coverageContext,r.x,reason));},{nativePageLines:localLines});
           requireConfirmation();if(!vectorCurrent()||!same())throw Error('圖中文字辨識來源已變動，請重新辨識。');
           const screened=figureNumericDraftCurrent(r.source,guardDomainSenseDraft(r.source,draft));
           compareGraphicOwner(r.x,{source:r.source,target:screened.text,unresolved:Boolean(screened.untranslated||r.area==='figure-uncertain'),maintenance:maintenanceContext(localLines)});
           return {r,draft,same,localModel};
          },{signal,width:ownerWindow});
          for(const q of prepared)figurePrepared.set(q.r.x,q);
         }finally{await batch.close();}
         if(!vectorCurrent())throw Error('圖中文字辨識來源已變動，請重新辨識。');
        }
        const takeFigurePrepared=x=>{const q=figurePrepared.get(x);if(!q)return null;if(!q.same())throw Error('圖中文字辨識來源已變動，請重新辨識。');closedOcrGuards.push(q.same);return q.draft;};
        imageFailurePhase='figure-translation';
        for(const x of data.labels){
          if(stopped())return;
          requireConfirmation();
          if(fragmentIntake&&!fragmentIntake.current())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
          const partitionReading=reviewedPartitionReading(x);
          if(partitionReading){closedOcrGuards.push(partitionReading.current);observeVerifiedPublicGraphic(x,{ordinal:lines.length,source:partitionReading.source,target:partitionReading.target,ownerBound:true,placement:'reading-only',unresolved:false});lines.push(partitionReading.source);result.push(partitionReading.target);unresolved.push(false);unplaced++;continue;}
          const exactFragmentReading=fragmentIntake?.reading(x);
          if(exactFragmentReading){
           if(!alternateSourceCurrent()||!fragmentIntake.current())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
           closedOcrGuards.push(fragmentIntake.current);
           observeGraphic(x,{ordinal:lines.length,source:exactFragmentReading.source,target:exactFragmentReading.target,ownerBound:true,sourceOwnerKind:'raster',sourceOwnerReason:'raster-current',placement:'reading-only',unresolved:false});
           lines.push(exactFragmentReading.source);result.push(exactFragmentReading.target);unresolved.push(false);unplaced++;continue;
          }
          if(x.lowConfidenceSourceObservation===true){
           const source=x.text,vectorObservation=x.lowConfidenceVectorObservation===true,ordinal=data.labels.indexOf(x),localLines=coverageDoc.sections[index-1]?.units.map(u=>u.text)??[];
           let live=true;const same=()=>live=live&&alternateSourceCurrent()&&data.labels[ordinal]===x&&x.text===source&&x.lowConfidenceSourceObservation===true&&(x.lowConfidenceVectorObservation===true)===vectorObservation;
           if(!same())throw Error('圖中文字辨識來源已變動，請重新辨識。');
           const draft=takeFigurePrepared(x)??await renderText(source,terms,(y,reason)=>translateOnDemand(y,halt.signal,requestMeta('figure-uncertain',coverageContext,x,reason)),{nativePageLines:localLines});
           requireConfirmation();if(!same())throw Error('圖中文字辨識來源已變動，請重新辨識。');
           const screened=figureNumericDraftCurrent(source,guardDomainSenseDraft(source,draft));
           const target=!screened.untranslated&&!screened.issue&&!screened.review&&/\p{Script=Han}/u.test(screened.text)&&printedNumericInvariant(source,screened.text).exact?screened.text:source;
           if(!same())throw Error('圖中文字辨識來源已變動，請重新辨識。');
           closedOcrGuards.push(same);
           observeGraphic(x,{ordinal:lines.length,source,target,ownerBound:false,placement:'reading-only',unresolved:true});
           if(vectorObservation)retainedVectorLowConfidence++;
           if(target===source)publicImageOcrObservations.push(lines.length);
           lines.push(source);result.push(target);unresolved.push(true);continue;
          }
          if(!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&hasNativeLayeredTitleSource(x,coverageDoc,index)){
           const nativeScope=memoryScopeFor(j),nativeExact=fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest);
           const nativeCurrent=()=>alternateSourceCurrent()&&(early?early.durableCurrent():imageWorkCurrent())&&activeGlossary(j)===stamp;
           const nativeBlocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,terms))||reviewedMemoryOverridePresent(corrections,nativeScope,nativeExact,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),nativeScope,nativeExact,source)||findScopedCorrection(corrections,nativeScope,source)!==null||findScopedCorrection(corrections,nativeExact,source)!==null;
           const literal=reviewedNativeLayeredTitleLiteral({label:x,doc:coverageDoc,page:index,terms,current:nativeCurrent,blocked:nativeBlocked});
           if(literal&&currentNativeLayeredTitleLiteral(literal,coverageDoc,index,x.text,x.text,true)){
            nativeTitleGuards.push(()=>currentNativeLayeredTitleLiteral(literal,coverageDoc,index,x.text,x.text,true));
            observeGraphic(x,{ordinal:lines.length,source:x.text,target:x.text,ownerBound:true,placement:'printed-literal-preserved',unresolved:false,retainedNativeTitle:literal});
            lines.push(x.text);result.push(x.text);unresolved.push(false);continue;
           }
          }
          if(!publicImageRecovery&&!bulkRecovery&&!graphicSourceUnknownAt(coverageDoc.fileDigest,index)&&!reviewedNativeOcrPage(j,index)&&readNativeOcrLineDuplicate(x,coverageDoc,index)){
           const nativeBody=focus?focusBody:j.sections[index-1],nativeScope=memoryScopeFor(j),nativeExact=fileCorrectionScope(scopeFor(j),coverageDoc.fileDigest);
           const nativeCurrent=()=>alternateSourceCurrent()&&(early?early.durableCurrent():imageWorkCurrent())&&activeGlossary(j)===stamp&&(focus?focusBody:j.sections[index-1])===nativeBody;
           const nativeBlocked=source=>Boolean(sourceConflictFor(source,j.docConsumables,terms))||reviewedMemoryOverridePresent(corrections,nativeScope,nativeExact,source)||reviewedMemoryOverridePresent(activePrivateEntriesFor(j),nativeScope,nativeExact,source)||findScopedCorrection(corrections,nativeScope,source)!==null||findScopedCorrection(corrections,nativeExact,source)!==null;
           const nativeContext=maintenanceRenderingContext(coverageDoc,index-1,chamberScopeFor(j),documentMaintenanceFor(coverageDoc),j.cassetteFeedContext,j.automaticScope);
           const duplicate=await reviewedNativeOcrDuplicateBody({label:x,doc:coverageDoc,page:index,body:nativeBody,terms,profile:j.profile,context:nativeContext,current:nativeCurrent,blocked:nativeBlocked});
           if(duplicate?.current()){nativeDuplicateGuards.push(duplicate.current);continue;}
          }
          const bulkReading=bulkPublicImageReading(bulkToken,x);
          if(bulkReading){
           if(!bulkLive())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
           publicImageSourceReadings.push({i:lines.length,owner:bulkReading.marker.owner,box:[...bulkReading.marker.box]});
           observeVerifiedPublicGraphic(x,{ordinal:lines.length,source:x.text,target:bulkReading.target,ownerBound:true,placement:"reading-only",unresolved:false});lines.push(x.text);result.push(bulkReading.target);unresolved.push(false);unplaced++;continue;
          }
          if(x.bulkImageSourceHeld===true){const ordinal=lines.length;observeGraphic(x,{ordinal,source:x.text,target:x.text,ownerBound:false,placement:"reading-only",unresolved:true});if(x.bulkImageObservationHeld===true){publicImageOcrObservations.push(ordinal);sourceObservationUncertain++;}else untranslated++;lines.push(x.text);result.push(x.text);unresolved.push(true);continue;}
          const publicImageTarget=publicTechnicalImageTarget(publicImageToken,x);
          if(publicImageTarget!==null&&!publicImageLive()){observeGraphic(x,{ordinal:lines.length,source:x.text,target:x.text,ownerBound:false,placement:"reading-only",unresolved:true});lines.push(x.text);result.push(x.text);unresolved.push(true);untranslated++;continue;}
          if(publicImageTarget!==null){
           publicImageSourceReadings.push({i:lines.length,owner:publicImageRecovery.marker.owner,box:[...publicImageRecovery.marker.box]});
           observeVerifiedPublicGraphic(x,{ordinal:lines.length,source:x.text,target:publicImageTarget,ownerBound:true,placement:"reading-only",unresolved:false});lines.push(x.text);result.push(publicImageTarget);unresolved.push(false);unplaced++;continue;
          }
          const closedOcr=closedOcrReadings.get(x);
          if(closedOcr){
           if(!closedOcr.current())throw Error('圖中文字原始群組或詞庫已變動，請重新辨識。');
           // Even ordinary groups may now wait for an earlier page.
           closedOcrGuards.push(closedOcr.current);
           observeGraphic(x,{ordinal:lines.length,source:x.text,target:closedOcr.text,ownerBound:true,placement:'reading-only',unresolved:false});
           lines.push(x.text);result.push(closedOcr.text);unresolved.push(false);unplaced++;continue;
          }
          if(!__LITE__&&x.sourceGroupedObservation===true){const ordinal=lines.length;observeGraphic(x,{ordinal,source:x.text,target:x.text,ownerBound:false,placement:"reading-only",unresolved:true});publicImageOcrObservations.push(ordinal);sourceObservationUncertain++;lines.push(x.text);result.push(x.text);unresolved.push(true);continue;}
          const learned=canonicalMiraWipeReading(x.text,findScopedCorrection(corrections,memoryScopeFor(j),x.text));
          const remembered=acceptsApprovedEtchText(x.text,learned)&&acceptsApprovedBrandText(x.text,learned)?learned:null;
          const approvedEquipment=approvedBrandTerm(x.text.trim())??approvedEtchEquipmentTerm(x.text.trim());
          const cursorReading=p15CursorReading(j.doc.fileDigest,index,x.text,{image:true});
          const localLines=j.doc.sections[index-1]?.units.map(u=>u.text)??[];
          const conflict=catalogConflict(x.text,j.docConsumables)??scopedLexicalConflict(x.text,terms[lexicalResolutionKey]);
          const lexicalLabel=exactVerifiedEquipmentLabel(x.text,terms,localLines);
          const domainReading=readApprovedDomainRelation(x.text,localLines);
          const rasterOwnerBound=Array.isArray(x.box)&&Array.isArray(x.figure)&&x.box.length===4&&x.figure.length===4;
          const imageOwner={page:index,pageSection:coverageDoc.sections[index-1],labels:data.labels,ordinal:data.labels.indexOf(x),unit:x,current:alternateSourceCurrent};
          const ordinaryImageEligible=!fullSopOffline&&!syntheticPublic&&!focus&&!reviewedNativeOcrPage(j,index)&&rasterOwnerBound&&x.kind==='label'&&!x.readingOnly&&!x.lowConfidenceSourceObservation&&!x.maskedOwnerGapReading&&!conflict&&domainReading===null&&!approvedEquipment&&!remembered&&!cursorReading&&!lexicalLabel&&!terms.has(x.text.toLowerCase())&&!bulkClaimOverride(j,{source:x.text},terms)&&!documentDisallowsEgress(j);
          const imageDraftContext=()=>captureOnlineDraftContext({doc:coverageDoc,imageOwner,scope:j.automaticScope??scopeFor(j),profile:j.profile});
          const acceptedImageAssociation=acceptedFigureDraft(x);
          let rememberedImageDraft=null;
          if(ordinaryImageEligible&&memoryOption.checkbox.checked&&onlineDraftMemory.length){
            const snapshot=onlineDraftMemory,ctx=await imageDraftContext(),candidate=reusableOnlineDraft(snapshot,ctx,terms);
            if(ctx?.current()&&onlineDraftMemory===snapshot&&alternateSourceCurrent()&&candidate){rememberedImageDraft={text:candidate,review:true,verifiedProcedure:false,untranslated:false,issue:'online-draft-memory'};alternateAccepted=true;}
          }
          if(ordinaryImageEligible&&!rememberedImageDraft&&!acceptedImageAssociation)await noteLocalObservedDraftCandidates(j,{doc:coverageDoc,section:index-1,ordinal:imageOwner.ordinal,unit:x,imageOwner,sourceProof:coverageContext,current:alternateSourceCurrent,terms,maintenance:maintenanceContext(localLines)});
          const figureArea=x.readingOnly||!Array.isArray(x.box)||!Array.isArray(x.figure)?'figure-uncertain':'figure';
          const candidateSource=x.text,candidateOrdinal=data.labels.indexOf(x);
          const candidateSignal=halt.signal;
          const preparedFigureDraft=takeFigurePrepared(x);let localFigureModel=figurePrepared.get(x)?.localModel===true;
          const rawFigureAttempt=!preparedFigureDraft&&figureArea==='figure-uncertain'&&!x.maskedOwnerGapReading?beginRawFigureCandidate(rawFigureJob,coverageContext,x,()=>imageWorkCurrent()&&halt?.signal===candidateSignal&&alternateSourceCurrent()&&data.labels[candidateOrdinal]===x&&x.text===candidateSource):null;
          const rawDraft=x.kind==='reference'?{text:x.text}:conflict?await readPrintedConflict(x.text,j.docConsumables,terms,(y,reason)=>translateOnDemand(y,halt.signal,requestMeta('figure-conflict',coverageContext,x,reason)),{nativePageLines:localLines,maintenanceContext:maintenanceContext(localLines)}):domainReading!==null?{text:domainReading,verifiedProcedure:true}:approvedEquipment?{text:approvedEquipment}:
            remembered?{text:remembered}:cursorReading?{text:cursorReading}:lexicalLabel?{text:lexicalLabel}:rememberedImageDraft??acceptedImageAssociation??preparedFigureDraft??await renderText(x.text,terms,(y,reason)=>{localFigureModel=true;return translateOnDemand(y,halt.signal,requestMeta(figureArea,coverageContext,x,reason),rawFigureAttempt);},{nativePageLines:localLines});
          requireConfirmation();
          let tr=figureNumericDraftCurrent(x.text,guardDomainSenseDraft(x.text,rawDraft));const screenedRaw=tr;let graphicRepairDraft=null;
          // Do not turn the native/visual overlap into a paint or automatic
          // learning authority. Preserve a valid ordinary draft; only an
          // untranslated/identical mixed-prose line can receive this exact
          // live source bound reading. Explicit owner correction wins.
          if((tr.untranslated||tr.text===x.text||reviewedNativeOcrPage(j,index))&&!conflict&&domainReading===null&&!approvedEquipment&&!remembered&&!cursorReading&&!lexicalLabel&&reviewedNativeOcrPage(j,index)&&
            !terms.has(x.text.toLowerCase())&&!bulkClaimOverride(j,{source:x.text},terms)){
           const originalReading=readOriginalNativeOcrReading({digest:j.doc.fileDigest,page:index,rotation:j.doc.sections[index-1].view.rotation,
             section:j.doc.sections[index-1],labels:data.labels,label:x,current:alternateSourceCurrent});
           const guardedReading=originalReading?guardDomainSenseDraft(x.text,originalReading):null;
           if(originalReading&&printedNumericInvariant(x.text,originalReading.text).exact&&guardedReading?.text===originalReading.text&&!guardedReading.untranslated&&(tr.untranslated||tr.text===x.text||tr.text===originalReading.text)){
            if(!alternateSourceCurrent())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
            finishRawFigureCandidate(rawFigureAttempt,false);
            observeGraphic(x,{ordinal:lines.length,source:x.text,target:originalReading.text,ownerBound:false,placement:'reading-only',unresolved:false});
            lines.push(x.text);result.push(originalReading.text);unresolved.push(false);unplaced++;alternateAccepted=true;acceptedNativeOcrReading=originalReading;continue;
           }
          }
          const vectorOwner=readVectorGraphicOwner(x,{doc:coverageDoc,page:index,labels:data.labels});
          const ownerBound=!!vectorOwner||Array.isArray(x.box)&&Array.isArray(x.figure)&&x.box.length===4&&x.figure.length===4;
          const ordinaryFigureSource=!conflict&&domainReading===null&&!approvedEquipment&&!remembered&&!cursorReading&&!lexicalLabel&&!rawDraft.privateReviewedSlot&&!bulkClaimOverride(j,{source:x.text},terms);
          const ordinaryFigureDraft=ordinaryFigureSource&&!rawDraft.verifiedProcedure;
          const numericRepair=figureNumericRetryEligible(x.text,x,tr,ordinaryFigureDraft);
          if(tr.untranslated&&!fullSopOffline&&ordinaryFigureDraft&&((ownerBound&&x.kind==='label'&&!x.readingOnly)||numericRepair)){
            const source=x.text,ordinal=data.labels.indexOf(x),prior=tr;
            const same=()=>alternateSourceCurrent()&&data.labels[ordinal]===x&&x.text===source;
            const durableCurrent=()=>j.doc===coverageDoc&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
            tr=await tryTargetRepair({source,draft:tr,maintenance:maintenanceContext(localLines),eligible:true,current:same,previewGraphicRepair:ownerBound&&x.kind==="label"&&!x.readingOnly?{entry:x,labels:data.labels,ordinal,durableCurrent,doc:coverageDoc,page:index,context:coverageContext,outputOrdinal:lines.length}:null,
             alternate:async failed=>{
              const native=await nativeFallback.translate(source,failed,ocr.signal,requestMeta('figure',coverageContext,x,'native-alternate'));
              if(!same())return null;
              const text=native??(ordinaryImageEligible&&$('public-auto').checked&&$('public-sentence-enable').checked?await automaticExcerptFallback({job:j,imageOwner,unit:x,failed,current:same,terms,signal:ocr.signal,onUnavailable:reason=>{j.networkBackupNotice=reason;}}):null);
              return text?{text:canonicalMiraWipeReading(source,text),issue:native?'native-image-reading-draft':'public-sentence-draft'}:null;
             },accept:text=>printedNumericInvariant(source,text).exact&&acceptsApprovedEtchText(source,text)&&acceptsApprovedBrandText(source,text)});
            requireConfirmation();
            if(tr!==prior){graphicRepairDraft=tr;tr=figureNumericDraftCurrent(x.text,guardDomainSenseDraft(x.text,tr));alternateAccepted=true;
             if(!tr.untranslated&&tr.issue==='public-sentence-draft'&&ordinaryImageEligible&&memoryOption.checkbox.checked&&same()){
              const ctx=await imageDraftContext(),proposal=same()?makeOnlineDraft(ctx,tr.text,terms):null;
              if(proposal)imageDraftProposals.push({proposal,current:ctx.current,epoch:memoryEpoch});
             }
            }
          }
          // Only independently clean, non-retried current raw readings may
          // seed a same-job raw candidate. Physical reading-only remains held.
          finishRawFigureCandidate(rawFigureAttempt,()=>tr===screenedRaw&&tr.text===rawDraft.text&&!tr.review&&!tr.untranslated&&!tr.issue&&!tr.retryKind&&!tr.sourceConflict&&typeof tr.text==='string'&&tr.text!==x.text&&
            /\p{Script=Han}/u.test(tr.text)&&!regionIssues(x.text,tr.text,true).length&&acceptsApprovedEtchText(x.text,tr.text)&&acceptsApprovedBrandText(x.text,tr.text));
          // Show only trusted short diagram labels in the PDF. Unclear OCR
          // or model-only guesses remain in the separate review panel.
          let trusted=tr.issue==='public-sentence-draft'||tr.issue==='online-draft-memory'?null:tr.sourceConflict?(!tr.untranslated&&readSupplyLabel(x.text)===tr.text?tr.text:null):domainReading||approvedEquipment||remembered||readSupplyLabel(x.text)||safeLabels(x.text)||terms.get(x.text.toLowerCase());
          if(!syntheticPublic&&!alternateAccepted&&!remembered&&!rawDraft.privateReviewedSlot&&!tr.sourceConflict&&!tr.review&&!tr.untranslated&&!tr.issue){
           const projected=projectRequiredTerminology(x.text,tr.text,terms);
           if(projected!==tr.text){tr={...tr,text:projected};if(typeof trusted==='string')trusted=projectRequiredTerminology(x.text,trusted,terms);}
          }
          const placementDecision=imagePlacementDecision(x,tr,trusted,labelBoxes.length);let placement=placementDecision.placement,previewReason="not-attempted";
          if(placement==='candidate'){
            const labelBox={i:lines.length,box:x.box,figure:x.figure};labelBoxes.push(labelBox);
            // A trusted exact reading previously used only the ideal flat
            // legacy rectangle. Reuse the independently current visual
            // source-owner path, with the original label retained for Save.
            if(focus)previewReason='draft-role-held';
            else if(typeof trusted!=='string'||!trusted)previewReason='draft-trusted-kind-held';
            else if(!alternateSourceCurrent())previewReason='draft-current-held';
            else{
             const current=()=>j.doc===coverageDoc&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
             const preview=prepareGraphicDraftPreviewWithReason({entry:x,draft:tr,labels:data.labels,ordinal:lines.length,maintenance:maintenanceContext(localLines),current,trustedPreview:{row:labelBox,target:trusted,allowCurrentScreenDraft:true}});
             previewReason=preview.reason==='draft-semantic-held'&&trusted!==tr.text?'draft-trusted-current-target-held':preview.reason;if(preview.token){draftPreviewLabels.push(preview.token);placement='preview-draft-candidate';}
            }
          }
          else{
           // Novel current screen-clear ordinary labels may be painted in Preview
           // only. Keep the reading held for Save/review and never create a
           // durable approved relation from this geometry.
           const draftCurrent=()=>j.doc===coverageDoc&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
           const maintenance=maintenanceContext(localLines);
           const verifiedProcedureDraft=()=>ordinaryFigureSource&&verifiedGraphicProcedureDraftCurrent(x,rawDraft,tr,maintenance);
           const vectorExactTrusted=!!vectorOwner&&typeof trusted==='string'&&trusted===tr.text&&!tr.untranslated&&!tr.caution&&!tr.sourceConflict;
           const draftEligible=tr.issue!=='public-sentence-draft'&&tr.issue!=='online-draft-memory'&&(ordinaryFigureDraft||verifiedProcedureDraft()||vectorExactTrusted);
           const draftResult=trusted&&!vectorExactTrusted||!draftEligible?{token:null,reason:"draft-role-held"}:!alternateSourceCurrent()?{token:null,reason:"draft-current-held"}:focus?{token:null,reason:"draft-role-held"}:prepareGraphicDraftPreviewWithReason({entry:x,draft:tr,labels:data.labels,ordinal:lines.length,maintenance,repairDraft:graphicRepairDraft,screenedDraft:ordinaryFigureDraft?rawDraft:null,trustedVectorTarget:vectorExactTrusted?trusted:null,current:()=>draftCurrent()&&(ordinaryFigureDraft||verifiedProcedureDraft()||vectorExactTrusted&&readVectorGraphicOwner(x,{doc:coverageDoc,page:index,labels:data.labels})===vectorOwner)});
           const draft=draftResult.token;previewReason=draftResult.reason;
           if(draft){draftPreviewLabels.push(draft);if(graphicRepairDraft)graphicRepairCommits.push({repairDraft:graphicRepairDraft,entry:x,labels:data.labels,ordinal:lines.length});placement='preview-draft-candidate';}
           if(x.kind==='label'&&!tr.untranslated&&tr.text!==x.text&&/\p{Script=Han}/u.test(tr.text))unplaced++;
          }
          const observedSource=readVectorGraphicSourceReason(x),sourceOwnerKind=vectorOwner?"vector":ownerBound?"raster":observedSource==="native-duplicate"?"native-duplicate":"unbound",sourceOwnerReason=vectorOwner?"vector-current":ownerBound?"raster-current":observedSource==="vector-current"?"vector-source-held":observedSource??(x.kind==="label"?"source-anchor-missing":"reading-only");
          observeGraphic(x,{ordinal:lines.length,source:x.text,target:tr.text,ownerBound,sourceOwnerKind,sourceOwnerReason,placement,placementReason:placementDecision.reason,previewReason,unresolved:!!tr.untranslated,maintenance:maintenanceContext(localLines)});
          if(localFigureModel&&ordinaryFigureSource&&ordinaryImageEligible&&!tr.untranslated&&!tr.verifiedProcedure&&tr.text!==x.text&&!String(tr.issue??'').startsWith('public-')&&tr.issue!=='online-draft-memory')localObservedFigureRows.push({imageOwner,outputOrdinal:lines.length,source:x.text,target:tr.text});
          lines.push(x.text);result.push(tr.text);unresolved.push(Boolean(tr.untranslated));
          if(tr.untranslated)untranslated++;
        }
        readingTiming?.();readingTiming=null;
        requireConfirmation();
        if(nativeTitleGuards.some(current=>!current()))throw Error('原文設備名稱來源或詞庫已變動，請重新辨識。');
        if(nativeDuplicateGuards.some(current=>!current()))throw Error('正文與重複圖字來源已變更，請重新辨識。');
        if(closedOcrGuards.some(current=>!current()))throw Error('圖中文字原始群組或詞庫已變動，請重新辨識。');
        if(alternateAccepted&&!alternateSourceCurrent())throw Error('圖中文字備援譯文來源或詞庫已變動，請重新處理此頁。');
        if(bulkRecovery?.entries.length&&!bulkLive())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
        if(publicImageRecovery&&publicImageSourceReadings.length&&!publicImageLive())throw Error('圖中文字閱讀來源或詞庫已變動，請重新處理此頁。');
        const label='PDF 第 '+index+' 頁 · 圖片辨識待校（'+(data.labels.length+Number(!!data.wordmark)-nativeDuplicateGuards.length)+' 段）';
        const labels=lines.length,empty=labels?null:data.reviewedPhotoOnly?'reviewed-photo':data.imageCount?'unknown-image':'no-raster';
        if(!lines.length){lines.push(noConfirmedImageText);result.push(data.reviewedPhotoOnly?'此版照片已逐張核對。當頁的操作圖說仍由正文處理；照片上的日期、衣物或其他非操作標記保留原樣。':data.imageCount?'可能無英文，或辨識不清。請查看原圖。':'本頁無可辨識的點陣圖片。');unresolved.push(false);}
        const counts=data.rejected;
        // Retained vector-only observations may not be in the raster rejection counter.
        // Keep source uncertainty separate from actual untranslated owners.
        const uncertainRows=(counts.lowConfidence??0)+retainedVectorLowConfidence+(counts.unverified??0)+sourceObservationUncertain;
        const sourceHeld=data.sourceCoverageHeld??0;
        const unsure=uncertainRows+sourceHeld;
        if(uncertainRows){lines.push('另有 '+uncertainRows+' 段辨識不確定。');result.push('辨識未確認；已保留原圖。');unresolved.push(false);}
        if(sourceHeld){lines.push('圖像或向量來源範圍尚未完整核對。');result.push('仍待核對來源範圍；不能視為全部翻譯完成。');unresolved.push(false);}
        if(untranslated){lines.push('另有 '+untranslated+' 段圖中文字尚未譯出。');result.push('圖中文字尚未確認；已保留原圖。');unresolved.push(false);}
        if(publicImageRecovery&&publicImageSourceReadings.length&&publicImageLive()){j.publicTechnicalImagePending.delete(index);publicImagePhase('source-reading-committed');}
        const graphicSourceUnknown=graphicSourceUnknownAt(j.doc.fileDigest,index)+(bulkRecovery?.held??0);
        const imageReview={images:data.imageCount,labels,uncertain:unsure,untranslated,...(nativeDuplicateGuards.length?{nativeDuplicate:nativeDuplicateGuards.length}:{}),...(unplaced?{unplaced}:{}),...(graphicSourceUnknown?{graphicSourceUnknown}:{})};
        const section={label,lines,result,unresolved,imageReview,review:true,caution:false,...(publicImageSourceReadings.length?{publicImageSourceReadings}:{}),...(publicImageOcrObservations.length?{publicImageOcrObservations}:{}),...(data.wordmark?.anchor?{imageAnchor:data.wordmark.anchor,verifiedWordmark:data.wordmark.verifiedPlacement===true}:{}),...(labelBoxes.length?{labelBoxes}:{})};
        requireConfirmation();
        const recorded=alternateSourceCurrent()&&recordImageCoverage(j.doc,index,section,observations,{context:coverageContext,revision:coverageRevision(j),diagnostics:{empty,uncertainRows,sourceHeld,untranslated},graphicRepairCommits});
        if(recorded&&draftPreviewLabels.length&&!focus)bindGraphicDraftPreview(section,draftPreviewLabels);
        const scan=recorded&&!focus?[index-1,section,data.sourceCoverage]:null;
        if(reviewedRevisit){
         if(scan)liveReader(j,{scan});
         // Keep the prior page and its custody on any missing/uncertain
         // fresh row, changed unrelated reading/marker, or absent proof.
         // Revisit once in this pass and retain its pending/held state.
         const replacement=recorded?replaceFreshNativeOcrSection({digest:j.doc.fileDigest,page:index,rotation:j.doc.sections[index-1]?.view?.rotation??0,start,sections:j.imageSections,section,reading:acceptedNativeOcrReading,current:alternateSourceCurrent}):'held';
         if(replacement==='replaced'){j.publicTechnicalImagePending?.delete(index);if(current===j)redraw();}
         return; // A held or replaced existing page must never append.
        }
        if(reviewedNativeOcrPage(j,index)&&acceptedNativeOcrReading&&recorded&&!focus)j.publicTechnicalImagePending?.delete(index);
        requireConfirmation();
        const commitCurrent=()=>{try{requireConfirmation();return alternateSourceCurrent()&&
          nativeTitleGuards.every(current=>current())&&nativeDuplicateGuards.every(current=>current())&&closedOcrGuards.every(current=>current())&&
          (!bulkRecovery?.entries.length||bulkLive())&&(!publicImageRecovery||!publicImageSourceReadings.length||publicImageLive());}catch{return false;}};
        if(recorded&&!focus&&commitCurrent()&&imageDraftProposals.length)pendingOnlineImageDrafts.set(section,imageDraftProposals);
        if(recorded&&!focus&&commitCurrent()&&localObservedFigureRows.length&&!fullSopOffline&&!syntheticPublic&&memoryOption.checkbox.checked&&j.automaticScope){
         const epoch=memoryEpoch,scope=j.automaticScope,profile=j.profile,proposals=[];
         let valid=true;const current=()=>valid=valid&&jobs.includes(j)&&j.doc===coverageDoc&&memoryEpoch===epoch&&memoryOption.checkbox.checked&&j.automaticScope===scope&&j.profile===profile&&activeGlossary(j)===stamp&&pageSourceContextCurrent(coverageContext,coverageDoc,index,coverageRevision(j))&&ocrSourceContextCurrent(ocrContext,data.labels);
         for(const row of localObservedFigureRows){
          if(!current())break;
          const token=await captureLocalObservedDraftContext({doc:coverageDoc,section:index-1,ordinal:row.imageOwner.ordinal,unit:row.imageOwner.unit,imageOwner:{...row.imageOwner,current},scope,profile,sourceProof:coverageContext,readRevision:()=>coverageRevision(j),current});
          const proposal=token&&await makeLocalObservedDraft(token,row.target,terms,{current,outputSection:section,outputOrdinal:row.outputOrdinal,maintenance:maintenanceContext(coverageDoc.sections[index-1]?.units.map(u=>u.text)??[])});
          if(proposal&&current())proposals.push(proposal);
         }
         if(proposals.length&&commitCurrent())pendingLocalImageDrafts.set(section,proposals);
        }
        imageFailurePhase='page-commit';store(index,section,scan,commitCurrent);
        if(!early||current===j)status('正在處理圖片：已整理 '+j.imageSections.length+' / '+total+' 頁。');
    }catch(error){throw tagImagePipelineFailure(error,imageFailurePhase,index);}
    finally{readingTiming?.(false);consumeTiming?.();reportImagePipelineTiming(j,pipelineTiming);}};
    if(early){
     if(early.ocr){
      if(stopped()||early.page!==j.imageSections.length+1)return false;
      await scanImageRange(j,early.page,early.page,consume,stopped,early.ocr);
      return !stopped()&&j.imageSections.length>=early.page;
     }
     // This exact source is already recognized by the same active prefetch.
     // Reuse the normal guarded consume/ordered commit; no recognition
     // session, duplicate scan, focus-only result, or queue closure.
     const item=prefetch.takeReadyNow(early.page,(p,data)=>early.live()&&
      (p===j.imageSections.length+1||staged.canStage(p))&&(!early.ordinaryOnly||ordinaryReadyFigureForAhead(j,p,data)));
     if(!item||item.page!==early.page||stopped())return false;
     await consume(item.page,item.data,prefetch);
     return !stopped()&&(j.imageSections.length>=early.page||staged.has(early.page));
    }
    // An old snapshot with an unresolved public screenshot is revisited
    // on its exact page only. No cached image or photo-only shortcut.
    if(!focus)for(const page of [...(j.publicTechnicalImagePending??[])].filter(p=>p<start&&j.imageSections[p-1])){
      await scanImageRange(j,page,page,consume,stopped,ocr,0,true);
      if(stopped())return;
    }
    let next=start;
    if(prefetch){
      status('離線辨識圖片：第 '+next+' / '+total+' 頁。');
      // Only ordinary fresh source pages may run ahead. Proof-bearing
      // revisits, saved/confirmation/continuation/group readings stay on
      // their established ordered path.
      const ahead=(page,data)=>staged.canStage(page)&&ordinaryReadyFigureForAhead(j,page,data);
      while(next<=last&&!stopped()){
        const item=await prefetch.takeReady(next,ahead);
        if(!item||stopped())break;
        await consume(item.page,item.data,prefetch);
        next=j.imageSections.length+1;
      }
      // On failure or cap, wait for all upstream workers before fallback.
      await prefetch.close();
      const failure=prefetch.failure();if(failure)throw failure;
    }
    // Manual figure-only or ordinary fallback uses the same bounded
    // recognition scheduler as automatic body+figure translation. One
    // shared PDF source, one worker per lane, ordered publication, and no
    // waiting for an earlier page's OCR before recognizing another.
    const readyPhotoPages=[...(j.reviewedPhotoOnly?.keys()??[])].filter(p=>!reviewedNativeOcrPage(j,p)&&!isPublicTechnicalImagePage(j,p)&&!bulkClaimAt(j,p).length),photo=new Set(readyPhotoPages),recognition=sourceImageRecognitionWorkload(j.doc,next,last);
    const manualScheduler=!focus&&next<last?createImageWorkController({pages:last-next+1,bytes:j.file.size,workload:sourceImageWorkload(j.doc,next,last),recognitionWorkload:recognition?.map((v,i)=>v&&!photo.has(next+i)),memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,signal:ocr.signal}):null,manualLanes=manualScheduler?.snapshot().ceiling??1;
    if(manualLanes>1&&!stopped()){
     const startManual=next,manualDoc=j.doc,costAt=page=>imagePageWorkCost(j.doc,page,photo.has(page)),alreadyReady=page=>j.doc===manualDoc&&(j.imageSections.length>=page||staged.has(page)),onLanes=n=>{if(current===j&&n>0)$('progress').dataset.ocrLanes=String(n);};
     const ahead=(page,data)=>staged.canStage(page)&&ordinaryReadyFigureForAhead(j,page,data);
     const q=prefetchImagePages((emit,signal)=>scanImageGroups((from,to,deliver,held,lane)=>scanImageRange(j,from,to,deliver,held,ocr,lane),{first:startManual,last,lanes:manualLanes,controller:manualScheduler,costAt,resources:ocr.resources,releaseResources:ocr.releaseRaster,onLanes,alreadyReady,shouldStop:()=>stopped()||signal.aborted,emitReady:true,readyPhotoPages,emit}),{owner:j});
     try{
      if(current===j)$('progress').dataset.ocrLanes=String(manualScheduler.snapshot().width);
      while(next<=last&&!stopped()){
       const item=await q.takeReady(next,ahead);if(!item||stopped())break;
       await consume(item.page,item.data,q);next=j.imageSections.length+1;
      }
     }finally{await q.close();}
     const failure=q.failure();if(failure)throw failure;
    }
    for(let page=next;page<=last&&!stopped();){
      status('離線辨識圖片：第 '+page+' / '+total+' 頁。');
      let end=Math.min(page+3,last);
      for(let p=page+1;p<=end;p++)if(staged.has(p)){end=p-1;break;}
      await scanImageRange(j,page,end,consume,stopped,ocr);
      page=focus?end+1:j.imageSections.length+1;
      if(page<=end)throw Error('圖片辨識未按原始頁面完成。');
    }
    if(stopped())throw new DOMException('已停止本次圖片辨識','AbortError');
    if(focus)return focused;
    if(j.publicTechnicalImagePending?.size)status('第 '+[...j.publicTechnicalImagePending].join('、')+' 頁圖字仍待原圖核對，保留既有內容。',true);else status('已辨識 '+j.imageSections.length+' / '+total+' 頁。已核對位置的圖字可原位顯示；辨識不清的部分保留原圖，仍待核對。');
   };
   if(early)return await consumeSession(early.ocr??{signal:early.signal});
   return await withDocumentOCR(j,halt.signal,consumeSession);
  }catch(e){const interrupted=cancelled||e.name==='AbortError';
   if(!interrupted&&j.doc===imageJobDocument){const receipt=readImagePipelineFailure(e)??readImagePipelineFailure(tagImagePipelineFailure(e,'image-session'));if(receipt)j.imagePipelineFailure={doc:imageJobDocument,receipt};}
   if(!interrupted&&!fullSopOffline&&!syntheticPublic)recordOrdinaryFigureFailure(j,e,imageJobDocument);
   // Earlier body remains independently valid. A held source/figure may
   // follow the existing ordinary recovery after the body batch.
   if(early)return false;
   if(current===j)status(interrupted?'已暫停圖片辨識。可按同一按鈕繼續。':'圖片辨識未完成：'+(ordinaryFigureFailureReceipt(j)?.stage??e.message)+'。仍保留已辨識頁。',!interrupted);}
  finally{if(!early){clearStagedFigurePreviews(j);if(prefetch)bodyFigureStageBuffers.delete(prefetch);}closeRawFigureJob(rawFigureJob);if(!early){running=null;halt=null;persistLearning();redraw();}}
}
$('ocr').onclick=async()=>{if(syntheticPublic||activeBatch)return;const j=current;if(!loading&&!running){clearOrdinaryFigureFailure(j);refreshDocumentCatalog(j);}await translateImages(j);if(!cancelled){await saveOnlineDraftProposals(j);await saveHistory(j);}};
$('ocr-save').onclick=()=>{if(syntheticPublic)return;const j=current;if(j?.imageSections?.length)save(new Blob([makeExport(j.file.name,j.imageSections)],{type:'text/html;charset=utf-8'}),translatedName(j.file,'_圖片中英對照_待校對.html'));};
$('save').onclick=async()=>{
 const selectedOrdinaryJob=current,selectedDoc=selectedOrdinaryJob?.doc,completeReadOnlyPdf=activeBatch?.multiDocument&&!documentWorkActive(selectedOrdinaryJob)?currentReadOnlyCompletePdfSave(selectedOrdinaryJob,()=>current===selectedOrdinaryJob&&selectedOrdinaryJob?.doc===selectedDoc):null,independentMounted=currentIndependentMountedVisualDraft(selectedOrdinaryJob,()=>current===selectedOrdinaryJob&&selectedOrdinaryJob?.doc===selectedDoc).length>0;
 if(ordinarySaveHandoffPending||ordinarySaveWaitingJob||current?.ordinaryExactFigureReadiness?.blocked(current.imageSections)&&!independentMounted||fullSopOffline&&!partialSopFreshPagesReady(current))return;
 delete $('save').dataset.exportFailure;delete $('save').dataset.exportStage;delete $('save').dataset.completeArchiveHold;
 let mixedCompletePlan=currentCompleteMixedMountedVisualPlan(selectedOrdinaryJob,()=>current===selectedOrdinaryJob&&selectedOrdinaryJob?.doc===selectedDoc);
 if(completeReadOnlyPdf?.current()===true)mixedCompletePlan=null;
 if(mixedCompletePlan?.held){
  if(independentMounted&&['sibling-inspection-held','sibling-mounted-held'].includes(mixedCompletePlan.reason))mixedCompletePlan=null;
  else{$('save').dataset.exportStage='visual-draft-frame-held';$('save').dataset.exportFailure='exception';$('save').dataset.completeArchiveHold=mixedCompletePlan.reason;status('目前選定的原位畫面尚未完整核對，已保留現有結果。',true);return;}
 }
 if(selectedOrdinaryJob&&!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf?.current()){ordinarySaveWaitingJob=selectedOrdinaryJob;try{if(!await waitForSelectedOrdinarySavePages(selectedOrdinaryJob)||current!==selectedOrdinaryJob)return;}finally{ordinarySaveWaitingJob=null;}}
 const sourceHeld=currentOrdinarySourceHeldForSave(selectedOrdinaryJob);
 if(sourceHeld.length&&!independentMounted&&!completeReadOnlyPdf?.current()&&!(mixedCompletePlan?.partial&&mixedCompletePlan.current())){
  $('save').dataset.exportStage='visual-draft-frame-held';$('save').dataset.exportFailure='exception';
  status('第 '+sourceHeld.join('、')+' 頁仍有原文或譯文待補處理，已保留現有結果。',true);return;
 }
 ordinarySaveHandoffPending=true;try{
 if(!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf?.current()&&typeof stopOrdinaryVisualCompletion==='function'&&selectedOrdinaryJob){await stopOrdinaryVisualCompletion(selectedOrdinaryJob,{finishCurrent:true});if(current!==selectedOrdinaryJob)return;}
 if(current?.earlyDraft&&!current.doc){const selected=current;if(await downloadEarlyCompletedVisualDraft(selected))return;if(activeBatch?.multiDocument)return;
  const prior=selected.earlyDraft?.prior,partialArchive=!fullSopOffline&&!syntheticPublic&&!__LITE__&&prior?.completedFramePages?.length>0&&prior.completedFramePages.length<prior.body.length;
  if(current!==selected||!await materializeEarlyDraft(selected,Number($('pdf-compare-page').value)||1,{openPreview:!partialArchive}))return;}
 let draftHandoff=null;
 // The exact mounted partial route composes selected frames with the
 // authenticated unselected original pages. Hydrating every native page
 // here would replace unrelated current archive/source leases and cause
 // redraw to discard and schedule them after the download.
 if(current?.lazyDraftPrior&&!independentMounted&&!mixedCompletePlan&&!completeReadOnlyPdf?.current()&&!currentCompleteArchiveFrames(current,()=>current===selectedOrdinaryJob&&current?.doc===selectedDoc)){
  const selected=current,doc=selected.doc,epoch=nativeSelectionEpoch;
  const still=()=>current===selected&&selected.doc===doc&&nativeSelectionEpoch===epoch&&!cancelled;
  if(selected.bundledDraftRevision&&selected.reviewedPackCheck==='draft')draftHandoff=await captureLazyVisualDraftHandoff(selected,{figureRevision:()=>coverageRevision(selected),writeCurrent:still});
  if(!still()||!await prepareLazyDraftPage(selected,Number($('pdf-compare-page').value)||1,{all:true})||!still())return;
 }
  const control=$('save'),observe=(stage,detail)=>{try{
    if(stage==='native-export-fallback-composition-held'){
      if($('save')===control&&!control.dataset.exportComposition)control.dataset.exportComposition=JSON.stringify(detail);
    }else control.dataset.exportStage=stage;
  }catch{}};delete control.dataset.exportFailure;delete control.dataset.visualDraftLinkStage;delete control.dataset.visualDraftFrameReuse;delete control.dataset.visualDraftPageTiming;delete control.dataset.visualDraftAssemblyTiming;delete control.dataset.mixedDraftPlan;delete control.dataset.ordinaryNativePagePlan;delete control.dataset.visualPageHistory;
  const intent=await reserveDocumentExport(observe);if(!intent)return;
  delete control.dataset.exportComposition;
  const {job:j,epoch:saveSelectionEpoch,generation,context:coverageContext}=intent;
  // Diagnostic only: exact existing post-download operations, no new work,
  // receipt, source read, deadline, or acceptance. Each owned Save publishes
  // at most 32 closed phase/timestamp pairs. Earlier Save stages stay intact.
  const postStages=new Set(['download-issued','history-entered','history-identity-returned','history-evidence-entered','history-evidence-returned','history-store-entered','history-current-entered','history-current-returned','history-store-returned','history-readback-entered','history-readback-returned','history-refresh-entered','history-refresh-returned','history-returned','redraw-entered','redraw-queue-returned','redraw-cards-returned','redraw-terminal-entered','redraw-terminal-returned','redraw-coverage-entered','redraw-coverage-returned','redraw-current-returned','redraw-buttons-returned','redraw-returned','late-retry-entered','late-retry-dispatched']);
  let postStart=null,postLast=0,postClosed=false;
  const postRows=[];
  const post=stage=>{try{
   if(postClosed||!postStages.has(stage)||postRows.length>=32)return;
   const now=performance.now();
   if(postStart===null){if(stage!=='download-issued'||!Number.isFinite(now))return;postStart=now;}
   const elapsed=Math.round(now-postStart);
   if(!Number.isSafeInteger(elapsed)||elapsed<postLast||elapsed>60000){postClosed=true;return;}
   postLast=elapsed;postRows.push([stage,elapsed]);
   control.dataset.exportPostDownloadTiming=JSON.stringify({schema:'save-post-download-timing-v1',rows:postRows});
  }catch{postClosed=true;}};
  try{delete control.dataset.exportPostDownloadTiming;}catch{}
  try{
    requireDocumentExportIntent(intent);
    setButtons();status('在本機儲存現有譯文 '+j.file.name+'…');
    requireDocumentExportIntent(intent);
    const out=await exportResult(j,generation,intent.current,observe,draftHandoff,independentMounted&&!mixedCompletePlan,mixedCompletePlan,intent.readOnlyPdf);
    const observeOutput=stage=>{if(out&&typeof out==='object')observe(stage);};
    observeOutput('native-export-result-ready');
    requireDocumentExportIntent(intent);
    observeOutput('native-output-receipt-entered');
    j.overflow=out.overflow??[];j.layout=out.layout??[];j.lastOutputVisualDraft=out.visualDraft===true;
    if(!out.visualDraft&&(!generation||generation.current())&&outputCoverageCurrent(coverageContext,j.doc,j.sections,j.imageSections,coverageRevision(j)))
     uploadOutputReceipts.set(j,{context:coverageContext,generation,selectionEpoch:saveSelectionEpoch,overflow:j.overflow.length,layoutRows:j.layout.length});
    else uploadOutputReceipts.delete(j);
    observeOutput('native-output-coverage-entered');
    const ext=documentOutputExtension(j.file.name.split('.').at(-1),j.doc);
    const imageNotice=imageReviewNotice(imageReviewReport(j.imageSections));
    const retained=readRetainedReadingCoverage({edition:j.doc.fileDigest,body:j.sections}),retainedRows=new Set(retained.exclusions.map(x=>x.section+':'+x.unit)),currentOrdinaryReadings=new Set();
    // An actual source-bound approved reading is not missing translation
    // merely because native Save deliberately retains its raw unresolved
    // owner. Ordinary draft status distinguishes that reading from geometry.
    if(out.visualDraft===true&&!fullSopOffline){
      const {captureOrdinaryArchiveBody,readOrdinaryArchiveBody}=await import('./ordinary-archive-body.mjs');
      for(const [i,body] of j.sections.entries())if(body.unresolved?.some(Boolean)){
        const token=captureOrdinaryArchiveBody({doc:j.doc,page:i+1,body,readings:nativeParagraphReadings.get(body)??[],current:()=>intent.current(),...ordinaryArchiveReadOptions(j)});
        const projected=token&&readOrdinaryArchiveBody(token,{doc:j.doc,page:i+1,body});
        if(projected?.current())for(const row of projected.projection)currentOrdinaryReadings.add((i+1)+':'+(row.ordinal+1));
      }
    }
    for(const r of out.protectedSupplementRows??[]){const body=j.sections[r.page-1];if(!intent.current()||!r.current()||!body||r.ordinals.map(i=>body.lines[i]).join(' ')!==r.source)continue;for(const i of r.ordinals)if(body.unresolved?.[i]===true)currentOrdinaryReadings.add(r.page+':'+(i+1));}
    const gaps=untranslatedParagraphs(j.sections).filter(x=>!retainedRows.has(x.section+':'+x.unit)&&!currentOrdinaryReadings.has(x.section+':'+x.unit));
    const coverage=uploadCoverage(j.doc,j.sections,j.imageSections,{maintenance:documentMaintenanceFor(j.doc),revision:coverageRevision(j),reviewedBitmapReading:typeof readBundledFigureReadingDisposition==='function'&&!fullSopOffline?(page,inventory)=>(typeof readReviewedZeroRasterVectorDisposition==='function'?readReviewedZeroRasterVectorDisposition(j.doc,page,{bytes:j.file.size,inventory}):null)??readRetrospectiveReviewedPhotoDisposition(j.doc,page,{bytes:j.file.size,inventory})??readBundledFigureReadingDisposition(j.doc,page,{bytes:j.file.size,inventory}):undefined});
    const physicalSupplementCount=out.protectedSupplementRows?.length?currentOrdinaryReadings.size:0;
    const sourceScreenPending=Math.max(0,coverage.body-(coverage.counts['reading-screen-clear']??0)-(coverage.counts['exact-printed-literal']??0)-physicalSupplementCount),graphicReadingPending=Math.max(0,coverage.graphicSourceUnknown-(coverage.graphicReadingReviewedPages?.length??0));
    const suffix=originalOnlyCurrent(j)?'_原文_保留格式':(out.heldOriginalPages?.length||out.retainedOriginalDraftPages?.length)?'_繁中_原頁待核對草稿':out.mixedVisualDraft===true?'_繁中_原位混合草稿':out.visualDraft===true?'_繁中_原位視覺草稿':j.overflow.length?draftSuffix(j.sections,j.overflow.length):(imageNotice||graphicReadingPending)?'_繁中_圖中文字待校對':(gaps.length||sourceScreenPending)?'_繁中_有待補譯':j.protected&&!j.incomplete?'_繁中_保留操作原文':draftSuffix(j.sections,0);
    // The visible layout report belongs to this download, not to the later IndexedDB commit.
    if(syntheticPublic&&(!await syntheticOutputCurrent(j,'save')||current!==j))throw Error('Synthetic source held');
    requireDocumentExportIntent(intent);
    observeOutput('native-output-layout-entered');
    if(current===j)showLayoutResult(j);
    requireDocumentExportIntent(intent);
    observeOutput('native-download-entered');
    save(out.blob??out,translatedName(j.file,suffix+'.'+ext));observe('download-issued');post('download-issued');
    status(originalOnlyCurrent(j)?'已儲存原始內容及原格式；未進行翻譯或辨識。':out.mixedVisualDraft===true?'已匯出原位混合草稿：已驗原生頁保留原生；其他原位預覽頁為影像，有位置證據的文字可搜尋。維修仍須核對核准原文。':out.visualDraft===true?'已匯出原位視覺草稿。頁面外觀沿用現行預覽；有位置證據的文字可搜尋，頁面仍為影像、非原生可編輯 PDF。維修仍須核對核准原文。':j.overflow.length?'已匯出 PDF 草稿；'+j.overflow.length+' 處保留原文（版面放不下、非水平文字或避免蓋住原圖）。':imageNotice?'已匯出待校對稿。':suffix.endsWith('待校對')?'已匯出待校對稿。請先核對預覽中標示的原文。':'已匯出。維修仍須核對核准的原文。');
    if(out.retainedOriginalDraftPages?.length)status($('status').textContent+' 第 '+out.retainedOriginalDraftPages.join('、')+' 頁仍保留原始頁面及連結，未翻譯完成。');
    if(out.imageCodecNotice)status($('status').textContent+' '+out.imageCodecNotice);
    if(gaps.length){
     const readingReview=gaps.filter(x=>/\p{Script=Han}/u.test(j.sections?.[x.section-1]?.result?.[x.unit-1]??'')).length,missing=gaps.length-readingReview;
     status((out.visualDraft===true?$('status').textContent+' ':'已匯出待補譯版：')+(missing?'另核對到 '+missing+' 段譯文未完成。':'')+(readingReview?'另有 '+readingReview+' 段已有中文草稿，仍待補齊或內容核對。':'')+'不能把處理完的頁數當成完整中文。');
    }
    else if(Math.max(0,(j.incomplete??0)-currentOrdinaryReadings.size))status($('status').textContent+' '+Math.max(0,(j.incomplete??0)-currentOrdinaryReadings.size)+' 處譯文無法確認，原版未覆蓋，請看中英對照。');
    if(out.visualDraft===true){if(j.overflow.length)status($('status').textContent+' '+j.overflow.length+' 項原位尚未確認，請看排版檢查。');}else if(j.protected)status($('status').textContent+' '+j.protected+' 處操作指令保留英文；中英閱讀版可對照。');
    if(retained.members)status($('status').textContent+' 已載入 '+retained.groups+' 組既有完整閱讀資料（'+retained.readingNeedsReview+' 個來源成員待校對），原位另驗，不列為未翻譯。');
    if(imageNotice)status($('status').textContent+' '+imageNotice);
    if(graphicReadingPending||sourceScreenPending)status($('status').textContent+' 來源／譯文檢查尚有 '+sourceScreenPending+' 段及 '+graphicReadingPending+' 頁圖像範圍待核對。');
    if(out.retainedOriginalDraftPages?.length)status($('status').textContent+' 第 '+out.retainedOriginalDraftPages.join('、')+' 頁尚未確認完整原位譯文，保留原始頁及原始連結，此為部分原位草稿。');
    if(out.heldOriginalPages?.length)status($('status').textContent+' 第 '+out.heldOriginalPages.join('、')+' 頁因原始連結位置未核對，保留原始 PDF 與全部原始連結，這些頁面尚未翻譯完成。');
    if(!intent.independent)await saveHistory(j,post);post('history-returned');
  }catch(e){try{control.dataset.exportFailure=e instanceof StaleRenderGenerationError?'stale':'exception';}catch{}status('匯出失敗：'+e.message,true);}
  finally{if(intent.independent){if(independentBatchExport===intent)independentBatchExport=null;}else loading=false;post('redraw-entered');redraw(post);post('redraw-returned');post('late-retry-entered');void retrySettledEvidence();post('late-retry-dispatched');}
 }finally{ordinarySaveHandoffPending=false;drainMountedCompletionAudit();scheduleOrdinaryVisualCompletion(current);scheduleUnselectedPartialArchives();}
};
$('reading').onclick=async()=>{const j=current;if(j?.doc?.exportImageReading){if(loading||awaitingImages(j)||!finished(j)||!j.doc.imagePreviewCurrent?.())return;try{const doc=j.doc,out=await doc.exportImageReading();if(current===j&&j.doc===doc&&doc.imagePreviewCurrent())save(out.blob,translatedName(j.file,'_圖片中英閱讀.html'));}catch(error){status(error.message,true);}return;}if(j?.earlyDraft&&!j.doc){if(!j.earlyDraft.current())return;save(new Blob([makeExport(j.file.name,[...j.sections,...j.imageSections.filter(keepImageReading)])],{type:'text/html;charset=utf-8'}),translatedName(j.file,'_中英閱讀.html'));return;}if(awaitingImages(j)||!(finished(j)||ocrReady(j)))return;
 const body=j.sections.slice(),doc=j.doc,readings=await Promise.all(body.map(s=>reconstructedBodySection(j,s)));
 if(current!==j||j.doc!==doc||body.length!==j.sections.length||body.some((s,i)=>s!==j.sections[i])||awaitingImages(j)||!(finished(j)||ocrReady(j)))return;
 const main=body.map(s=>mainBodyProjection(j,s)),cross=new Map();
 for(const [i,left] of body.entries()){
  const right=crossMainNeighbor(j,left),k=body.indexOf(right);if(k<0||cross.has(left)||cross.has(right))continue;
  const pair=crossMainPair(j,left,right),sides=pair&&readCrossPageMainProjection(pair,main[i],main[k]);if(!sides)continue;
  cross.set(left,{pair,part:sides[0]});cross.set(right,{pair,part:sides[1]});
 }
 const display=body.map((s,i)=>{const rotated=freshRotatedDisplayRow(j,s);if(rotated)return rotated;const c=cross.get(s);return c?.pair.current()?{...s,label:s.label+' · 跨頁完整段落閱讀（原位待核對）',result:c.part.result,review:true,caution:true}:main[i]?.current()?{...s,label:s.label+' · 完整段落閱讀（原位待核對）',result:main[i].result,review:true,caution:true}:s;});
 const canonical=body.map(s=>readReconstructedFullRawDraftSection({doc,body:s,canonical:true}));
 const extra=[...readings.map((r,i)=>canonical[i]?.current()?canonical[i].withoutDuplicates(r):r),...canonical,...body.map(s=>readReconstructedFullRawDraftSection({doc,body:s})),...body.map((s,i)=>nativeParagraphSection(j,s,{excludeSingleton:true,excludedRecords:main[i]?.current()?main[i].records:null})),...body.map((s,i)=>nativeParagraphSection(j,s,{singletonOnly:true,excludedRecords:main[i]?.current()?main[i].records:null})),...body.map(s=>cross.get(s)?.pair.current()?null:reviewedCrossPageSection(j,s))].filter(x=>x?.current()).map(x=>x.section);
 save(new Blob([makeExport(j.file.name,[...display,...extra,...(j.imageSections??[]).filter(keepImageReading),...(j.repairs??[]).map(repairCard)])],{type:'text/html;charset=utf-8'}),translatedName(j.file,'_中英閱讀.html'));
};
$('overflow').onclick=()=>{const j=current;if(j?.overflow?.length)save(new Blob([JSON.stringify(j.overflow,null,2)],{type:'application/json'}),translatedName(j.file,'_待排版清單.json'));};
$('layout-report').onclick=()=>{const j=current,report=reportFor(j);if(report.length)save(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}),translatedName(j.file,'_排版檢查.json'));};
$('workspace-save').onclick=async()=>{
  const control=$('workspace-save');delete control.dataset.workspaceSaveFailure;
  const held=syntheticPublic?'held-synthetic':loading?'held-loading':running?'held-running':activeBatch?'held-batch':!jobs.length?'held-empty':jobs.some(j=>j.earlyDraft&&!j.earlyDraft.current())?'held-stale':null;
  if(held){control.dataset.workspaceSaveStage=held;return;}
  loading=true;setButtons();
  try{
    control.dataset.workspaceSaveStage='serialize';
    const b=await makeWorkspace(jobs.filter(j=>j.doc||j.earlyDraft),$('terms').value,lastPreset);
    control.dataset.workspaceSaveStage='serialized';
    save(b,'翻譯翻譯_本機工作快照.paperflow');
    control.dataset.workspaceSaveStage='download-issued';
    status('工作快照已匯出，包含原始文件和已完成譯文。請依公司規定保管這個本機檔。');
  }catch(e){control.dataset.workspaceSaveStage='error';control.dataset.workspaceSaveFailure=JSON.stringify(workspaceReceiptFailure(e));status(e.message,true);}
  finally{loading=false;setButtons();}
};
$('workspace-open').onchange=async e=>{if(syntheticPublic)return;
  const f=e.currentTarget.files?.[0];e.currentTarget.value='';
  await memoryBootstrap;
  if(!f||loading||running||activeBatch)return;
  if(jobs.length&&!confirm('開啟快照會換掉畫面上的工作；確認已另外儲存？'))return;
  loading=true;setButtons();
  try{
    const state=await readWorkspace(f);
    jobs=[];current=null;localCache.clear();
    lastPreset='auto';$('terms').value=normalizeAutomaticGlossary(state.preset,state.glossary);
    let primed=0,failed=0;
    for(const j of state.jobs){
      const restored=await addOne(j.file,j.sections,j.glossary,j.imageSections,j.imageGlossary,j.repairs,false,0,null,null,{workspaceRestore:true});
      if(restored?.error||!restored?.doc&&!restored?.earlyDraft?.workspaceCurrent?.()){failed++;continue;}
      if(await saveRepeat(restored,{fromSnapshot:true}))primed++;
    }
    if(failed)status('有 '+failed+' 份工作快照未能讀回。已讀回 '+(state.jobs.length-failed)+' 份；請查看各文件的原始讀取結果。',true);
    else status('已讀回本機快照，可以切換文件或繼續翻譯。'+(primed?'已加入 '+primed+' 份同檔快速再開。':''));
  }catch(e){status('快照無法讀回：'+e.message,true);}
  finally{loading=false;redraw();if($('status').dataset.bad!=='true')openPdfPreview(current,{automatic:true});}
};
if(memoryPending)memoryBootstrap=loadVettedMemory({retryOpening:true});
const relationScopeLabel=scope=>{
 if(/^(?:fab|litho):document-[a-f0-9]{64}$/u.test(scope))return '僅同一份原檔';
 const titles={'fab:amat-p5000-pecvd':'AMAT P5000／PE-CVD','fab:amat-p5000-chamber-a-teos':'AMAT P5000／腔室 A TEOS','fab:lam-2300-exelan-flex-hotplate-oxide':'Lam 2300 Exelan Flex／氧化物蝕刻熱板'};
 if(titles[scope])return titles[scope];
 const m=scope.match(/^fab:amat-endura-(degas|preclean|transfer|buffer)$/u);
 return m?'AMAT Endura／'+m[1]:'原始核對的適用範圍';
};
const builtinRelationRows=[
 ...profileGlossaryRelationRows([['薄膜／電鍍／PM',parseGlossary(defaultTerms('fab'))],['黃光／量測／維修',parseGlossary(defaultTerms('litho'))]]),
 ...reviewedCorpusRelationRows(),
 ...semiconductorNames.map(row=>({source:row.english,target:row.chinese,kind:'equipment',context:'廠商名稱',url:row.url}))
];
const relationScopeProcesses=scope=>/^(?:fab:amat-p5000-(?:pecvd|chamber-a-teos)|fab:amat-endura-(?:degas|preclean|transfer|buffer))$/u.test(scope)?['薄膜']:
 scope==='fab:lam-2300-exelan-flex-hotplate-oxide'?['蝕刻']:['未分類'];
const relationEditAllowed=()=>!fullSopOffline&&!loading&&!running&&!memoryPending;
const currentGlossaryBaseline=()=>defaultTerms($('profile').value);
async function editCustomTerm(action,values){
 if(!relationEditAllowed())return false;
 try{
  const next=updateGlossaryText({raw:$('terms').value,baseline:currentGlossaryBaseline(),parse:parseGlossary,action,...values});
  if(!memoryOption.checkbox.checked){$('terms').value=next;localCache.clear();$('memory-status').textContent='本次使用，未跨次儲存。';return true;}
  if(action==='delete'){await applyMemoryRecycle({type:'move-custom',source:values.source,target:values.target});$('memory-status').textContent='已移至回收區。';return true;}
  memoryPending=true;setButtons();
  const preset=$('profile').value;
  await vettedMemory.save({glossary:JSON.stringify({terms:next,preset})});
  $('terms').value=next;localCache.clear();queueFolderBackup();
  $('memory-status').textContent='自訂術語已儲存。';return true;
 }catch{$('memory-status').textContent='未能確認儲存，原資料保留。';return false;}
 finally{memoryPending=false;setButtons();}
}
async function editLocalRelation(action,relation,values){
 if(!relationEditAllowed()||!memoryOption.checkbox.checked||!corrections.includes(relation.entry))return false;
 const entry=relation.entry;
 try{
  let next;
  if(action==='delete'){await applyMemoryRecycle({type:'move-correction',record:entry});$('memory-status').textContent='已移至回收區。';return true;}
  else{
   // Reviewed page/raster associations bind exact source and approved content:
   // dispose only the explicitly chosen record, never forge a new approval.
   if(entry.association||values.source!==entry.source)return false;
   next=rememberCorrection(corrections,{scope:entry.scope,source:entry.source,translation:values.target,...(entry.nativeActions?{nativeActions:entry.nativeActions}:{})});
  }
  const serialized=serializeCorrections(next);
  memoryPending=true;setButtons();
  const readback=await vettedMemory.save({corrections:serialized});if(readback?.data?.corrections!==serialized)throw Error('Correction readback');
  corrections=next;if(automaticMemoryBasis)automaticMemoryBasis=Object.freeze({...automaticMemoryBasis,corrections:serialized});localCache.clear();queueFolderBackup();
  $('memory-status').textContent=action==='delete'?'已刪除所選本機核准詞句。':'本機詞句已儲存。';return true;
 }catch{$('memory-status').textContent='未能確認儲存，原資料保留。';return false;}
 finally{memoryPending=false;setButtons();}
}
const isLocalObservedRow=row=>row?.kind==='local-observed-v1'&&row.status==='draft';
async function editLocalObservedRelation(action,relation,values){
 if(!relationEditAllowed()||!memoryOption.checkbox.checked||!isLocalObservedRow(relation.entry)||!onlineDraftMemory.includes(relation.entry))return false;
 const entry=relation.entry;
 try{
  if(action==='delete'){await applyMemoryRecycle({type:'move-local-draft',record:entry});$('memory-status').textContent='草稿已移至回收區。';return true;}
  if(values.source!==entry.source)return false;
  const prior=onlineDraftMemory,epoch=memoryEpoch,allowed=()=>memoryOption.checkbox.checked&&memoryEpoch===epoch&&onlineDraftMemory===prior;
  const next=await changeLocalObservedDraft(prior,{key:entry.key,expectedTarget:entry.target,action:'edit',target:values.target,terms:parseGlossary(defaultTerms(entry.profile)),maintenance:entry.scope.startsWith('fab:')});
  if(!next||!allowed())return false;
  memoryPending=true;setButtons();const bytes=serializeOnlineDraftMemory(next),readback=await vettedMemory.save({drafts:bytes},{allowed});
  if(!allowed()||readback?.data?.drafts!==bytes)return false;
  onlineDraftMemory=next;queueFolderBackup();refreshMemory();$('memory-status').textContent='草稿已更正並儲存；尚未標為核准。';return true;
 }catch{$('memory-status').textContent='未能確認儲存，原資料保留。';return false;}
 finally{memoryPending=false;setButtons();}
}
const relationUI=mountRelationBrowser({lookup:$,readRows:()=>[
 ...builtinRelationRows,
 ...onlineDraftMemory.filter(isLocalObservedRow).map(row=>({source:row.source,target:row.target,kind:'draft',context:relationScopeLabel(row.scope)+' · '+(row.area==='figure'?'圖字':'正文'),processes:relationScopeProcesses(row.scope),pages:[row.occurrence.page],entry:row,editable:relationEditAllowed(),deletable:relationEditAllowed()})),
 ...customGlossaryRows($('terms').value,currentGlossaryBaseline(),parseGlossary).map(row=>({...row,context:row.context+(memoryOption.checkbox.checked?'':'（僅本次）'),editable:relationEditAllowed(),deletable:relationEditAllowed()})),
 ...corrections.filter(row=>!isLegacyCorrection(row.scope)&&!regionIssues(row.source,row.translation).length).map(row=>({source:row.source,target:row.translation,kind:'local',context:relationScopeLabel(row.scope),processes:relationScopeProcesses(row.scope),pages:Number.isSafeInteger(row.association?.page)?[row.association.page]:[],entry:row,editable:relationEditAllowed()&&memoryOption.checkbox.checked&&!row.association,deletable:relationEditAllowed()&&memoryOption.checkbox.checked}))
],readHeld:()=>automaticMemory.length+corrections.filter(row=>isLegacyCorrection(row.scope)||regionIssues(row.source,row.translation).length).length,
 onAdd:fullSopOffline?undefined:values=>editCustomTerm('add',values),
 onEdit:fullSopOffline?undefined:(row,values)=>row.kind==='custom'?editCustomTerm('edit',{...values,originalSource:row.source,originalTarget:row.target}):row.kind==='draft'?editLocalObservedRelation('edit',row,values):editLocalRelation('edit',row,values),
 onDelete:fullSopOffline?undefined:row=>row.kind==='custom'?editCustomTerm('delete',{source:row.source,target:row.target}):row.kind==='draft'?editLocalObservedRelation('delete',row):editLocalRelation('delete',row),
 onRetain:fullSopOffline?undefined:row=>row.kind==='custom'?customGlossaryRows($('terms').value,currentGlossaryBaseline(),parseGlossary).some(x=>x.source===row.source&&x.target===row.target):row.kind==='draft'?onlineDraftMemory.includes(row.entry):corrections.includes(row.entry)
});
let storageUI=null,recycleUI=null,localMemoryUI=null,publicAppCacheBytes=0;
const publicAppCache=publicAppCachePolicy();
async function refreshPublicAppCacheUsage(){publicAppCacheBytes=await publicAppCache.usage();storageUI?.schedule();}
async function listRecycleRows(){
 const rows=[];let unavailable=false;
 try{await historyBootstrap;if(!historyStore)throw Error('history unavailable');for(const x of await historyStore.recycleList())rows.push({...x,kind:'document',title:x.name,subtitle:'保留譯稿 · '+(x.status==='approved'?'已通過':'待校對')});}catch{unavailable=true;}
 try{const state=await vettedMemory.peek();for(const x of state?.recycle??[]){
  const v=x.value,title=x.kind==='custom'?v.source:x.kind==='automatic'?v.translation:v.source,
   subtitle=x.kind==='custom'?v.target+' · '+({fab:'薄膜／電鍍',litho:'黃光／量測',auto:'自動'}[v.preset]):x.kind==='correction'?v.translation+' · '+relationScopeLabel(v.scope):x.kind==='local-draft'?v.target+' · 本機草稿（未核） · '+relationScopeLabel(v.scope):'本機自動核對譯句';
  rows.push({...x,title,subtitle});
 }}catch{unavailable=true;}
 return {rows,unavailable};
}
async function recycleAction(row,type){
 if(row.kind==='document'){
  const {generation}=await historyStore.snapshot();const synced=await changeHistoryRecycle(backupFolderId=>type==='restore'?historyStore.restoreRecycle(row.key,{generation,deletedAt:row.deletedAt,deletedGeneration:row.deletedGeneration,backupFolderId}):historyStore.purgeRecycle(row.key,{generation,deletedAt:row.deletedAt,deletedGeneration:row.deletedGeneration,confirmed:true,backupFolderId}),{retireRepeat:type==='purge'?[row.key]:[]});
  await refreshHistory();return (type==='restore'?'已還原譯稿。':'已永久刪除本機回收紀錄。')+(synced?'':' 暫存或備份尚未同步。');
 }
 await applyMemoryRecycle({type,id:row.id,deletedAt:row.deletedAt,...(type==='purge'?{confirmed:true}:{})});return type==='restore'?'已還原本機詞句。':'已永久刪除本機回收紀錄。';
}
if(!fullSopOffline)recycleUI=mountRecyclePanel({lookup:$,list:listRecycleRows,busy:()=>loading||!!running||memoryPending,restore:row=>recycleAction(row,'restore'),purge:row=>recycleAction(row,'purge')});
const utilityUI=mountUtilityPanel({lookup:$,onOpen:kind=>{if(kind==='relations')relationUI?.render();if(kind==='storage'){void refreshPublicAppCacheUsage();void storageUI?.refresh({shared:true});void recycleUI?.refresh();localMemoryUI?.render();refreshLearning();}}});
if(globalThis.MutationObserver&&relationUI){
 const memoryNotice=$('memory-status');
 const showNotice=()=>{const text=memoryNotice.textContent.trim();memoryNotice.hidden=!text||text==='已讀回瀏覽器的本機詞句記憶。';};
 const watchNotice=new MutationObserver(showNotice);watchNotice.observe(memoryNotice,{childList:true,characterData:true,subtree:true});showNotice();
 let lastRelationNotice='';const watchRelation=new MutationObserver(()=>{const next=$('memory-count').textContent+'\n'+$('memory-status').textContent;if(next===lastRelationNotice)return;lastRelationNotice=next;if(utilityUI?.current()==='relations')relationUI.render();if(utilityUI?.current()==='storage')localMemoryUI?.render();});
 for(const id of ['memory-count','memory-status'])watchRelation.observe($(id),{childList:true,characterData:true,subtree:true});
}
if(!fullSopOffline){
 localMemoryUI=mountLocalMemoryInventory({lookup:$,confirmAction:message=>confirm(message),readRows:()=>[
  ...customGlossaryRows($('terms').value,currentGlossaryBaseline(),parseGlossary).map(row=>({label:'自訂術語',source:row.source,target:row.target,action:{type:'move-custom',source:row.source,target:row.target}})),
  ...corrections.map(row=>({label:'本機核准 · '+relationScopeLabel(row.scope),source:row.source,target:row.translation,action:{type:'move-correction',record:row}})),
  ...automaticMemory.filter(isRemovableLocalAutomatic).map(row=>({label:'本機自動核對（未保存原文） · '+row.key.slice(0,12),target:row.translation,action:{type:'move-automatic',record:row}})),
  ...onlineDraftMemory.filter(row=>row.status==='draft').map(row=>({label:row.provider==='MyMemory'?'公開補譯暫存（未核）':'本機草稿（未核）',source:row.source,target:row.target,disposable:row.provider==='MyMemory',action:{type:row.provider==='MyMemory'?'delete-online-cache':'move-local-draft',record:row}}))
 ],remove:row=>applyMemoryRecycle(row.action)});
 void memoryProtection();
 storageUI=mountStorageManagement({lookup:$,getStorage:()=>localStorage,origin:location.origin,
  estimate:()=>navigator.storage?.estimate?.(),
  usage:()=>({historyBytes:historyStoredBytes,memoryBytes:vettedMemory?.usage()??null,appCacheBytes:publicAppCacheBytes}),
  workingBytes:()=>jobs.length?jobs.reduce((n,j)=>n+(Number.isFinite(j.file?.size)?j.file.size:0),0):null,
  confirmAction:message=>confirm(message),busy:category=>loading||category==='memory'&&memoryPending||category!=='memory'&&!!running,
  groups:{
   cache:()=>[...new Set([repeatKey,repeatStoragePayloadKey(localStorage),learningKey,publicManualHistoryKey,publicEvidenceKey,publicCandidateEvidenceKey,publicTechnicalReferenceKey,publicDiscoveryKey].filter(k=>typeof k==='string'))],
   memory:[memoryKey,automaticMemoryKey,publicCatalogKey,publicChemicalKey,publicAcceptedEvidenceKey],
   settings:['paperflow.folder-backup-drafts.enabled','paperflow.private-repeat-cleared.v1','paperflow.public-sentence-budget.v1',engineDiagnosticKey]
  },
  actions:{
   cache:{warning:'清除暫存快取（含可重新下載的公共程式）、待確認片段和可重新查詢的公開來源線索？已存譯文、核准詞庫及原始檔不受影響。',run:async()=>{
    $('repeat-note').textContent='';$('learning-storage').textContent='';await $('repeat-clear').onclick();await $('learning-clear').onclick();const queries=publicCatalog.clearOwnedPublic('cache'),program=await publicAppCache.clear();await refreshPublicAppCacheUsage();
    return [$('repeat-note').textContent,$('learning-storage').textContent,queries?'已清除可重查的公開來源暫存。':'未確認清除公開查詢暫存。',program?'已清除可重新下載的公共程式快取。':'未確認清除公共程式快取。'].join(' ');
   }},
   history:{warning:'所有譯稿移入回收區並清除同檔快取？原始檔和詞庫不變。',run:async()=>{if(!historyStore)return '翻譯紀錄尚未就緒。';$('history-status').textContent='';await clearHistoryRecords(true);return $('history-status').textContent;}},
   memory:{warning:'自訂術語及核准詞句移入回收區，清除可重新查證的型錄？內建共用詞庫、原始檔及已存譯文不變。',run:async()=>{if(memoryPending)return '詞庫尚未就緒。';$('memory-status').textContent='';await $('memory-clear').onclick();const known=publicCatalog.clearOwnedPublic('memory');relationUI?.render();return [$('memory-status').textContent,known?'已清除本機查證型錄資料。':'未確認清除本機查證型錄資料。'].join(' ');}}
  }
 });
 void refreshPublicAppCacheUsage();
}else $('settings-open').hidden=true;
status(__LITE__?'選擇文件後將使用裝置端翻譯。':document.querySelector('meta[name="paperflow-shared-runtime"]')?'選擇文件後自動開始；需要時載入公共本機翻譯資源，原稿不離裝置。':'選擇文件後自動開始；本檔已內嵌語言模型，不用連網下載。');redraw();

const surprise=$('title-surprise'),surpriseTrigger=$('title-surprise-trigger'),surpriseImage=$('title-surprise-image');
surpriseTrigger.onclick=()=>{
 if(surprise.open)return;
 if(!surpriseImage.hasAttribute('src')){
  const encoded=$('title-surprise-data').content.textContent.trim();
  if(!encoded||encoded.startsWith('@@'))return;
  surpriseImage.src='data:image/png;base64,'+encoded;
 }
 surprise.showModal();
};
surprise.onclick=event=>{if(event.target===surprise)surprise.close();};
surprise.addEventListener('close',()=>{
 // Native close already restores prior focus. Only help when focus is lost;
 // its queued event must not take focus from a newly selected control.
 const active=document.activeElement;
 if(!surprise.open&&(!active||active===document.body||surprise.contains(active)))
  surpriseTrigger.focus({preventScroll:true});
});

// Exact hosted startup signal: all normal source and UI handlers are attached.
document.documentElement.dataset.paperflowAppReady='true';
