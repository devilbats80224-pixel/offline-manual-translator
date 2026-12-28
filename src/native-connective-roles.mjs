// Generic single-Han connective/operator vocabulary. The actual complete
// source/target relationship is reviewed separately: membership never
// translates an English word, changes a literal, or grants placement.
export const nativeConnectiveGlyphs=Object.freeze(Array.from(new Set('或及與和至到由從向於在用以依按將把為對經並且之自沿順跟另再未不')).sort());

import {nativeConsumableRoleGlyphs} from './supply-labels.mjs';
// Printed brand/notation glyph shapes are not semantic substitutions.
const printed='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 ()[]-–/+.:%®™×°';
export const nativeRetainedRoleGlyphs=Object.freeze(Array.from(new Set([...nativeConnectiveGlyphs,...nativeConsumableRoleGlyphs(),...printed])).sort());
