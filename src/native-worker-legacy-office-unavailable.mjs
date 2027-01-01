// PDF native worker is not a legacy Office host. Never copy browser-only
// conversion state or its independent asset into a PDF worker request.
export const legacyOfficeOutputExtension=()=>null;
export const openLegacyLayout=async()=>{throw Error('PDF worker does not accept Office input');};
