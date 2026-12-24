// Classify only fixed Node startup error kinds. Never return the path,
// dependency name, message, source code or any raw child output.
export function classifySyntheticStartupLine(line){
 if(typeof line!=='string'||line.length>4096)return null;
 if(/^SyntaxError: The requested module .+ does not provide an export named /u.test(line))return 'esm-missing-export';
 if(/^(?:Error|TypeError) \[ERR_(?:MODULE_NOT_FOUND|UNKNOWN_FILE_EXTENSION|PACKAGE_PATH_NOT_EXPORTED)\]:/u.test(line))return 'esm-import-failed';
 if(/^SyntaxError:/u.test(line))return 'esm-syntax-failed';
 if(/^AssertionError \[ERR_ASSERTION\]:/u.test(line))return 'startup-assertion-failed';
 if(/^ReferenceError:/u.test(line))return 'startup-reference-failed';
 if(/^TypeError:/u.test(line))return 'startup-type-failed';
 return null;
}
