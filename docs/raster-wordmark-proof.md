# Reviewed embedded wordmarks
`src/raster-wordmark-allowlist.json` is a local, reviewed allowlist of decoded
opaque RGBA artwork identities and image-local pixel geometry. It does not store
any image, PDF, source URL from an uploaded manual, or legal identity assertion.
Brands, named divisions and taglines are separate roles. A text label approved
for display is not necessarily the company's legal name. The reference is a
first-party public page corroborating the English naming and division role.

Adding an artwork needs the exact decoded width, height and SHA-256, a reviewed
protected-symbol polygon bounded by rectangles, three disjoint text strips in
original image pixels, and approved text for each role. One exact identity must
match. No document/page name, OCR approximation, or perceptual hash is a paint
authorization. Rotated pages and skewed, reflected or ambiguous placements
are held. More than one possible image of an allowlisted size on the same page
is currently held rather than guessed; different pages may reuse the same
artwork proof anywhere its native orientation and proportions hold.

The analysis and display PDF.js operator lists can assign different image
names. The actual display operation must match the placement and independently
decode to the same pixel hash. The regular page raster with just that image
paint operation omitted must be opaque white in **each** intended strip.
The compositor measures the complete glyph bounds and publishes all three
roles once, clipped to their original strips. A failed backing check or glyph
fit leaves all original artwork untouched; there is no adjacent replacement
caption for an exactly identified but unpainted artwork.

Before release, verify the exact package through standalone preview, direct SOP
selection with no prior full translation, and independently reopen the PDF
export. Compare pixels outside approved strips and read back the visible
labels. Repeat with the supported PDF.js browser decoders/fonts; a local
raster or unit pass alone is not browser or export acceptance.
