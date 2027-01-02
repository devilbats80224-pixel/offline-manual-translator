// Independent approved literal source/target census, including the six
// actual diagram word rows recovered from the unchanged page-2 archive.
// This is not a pixel/font/line-count gate on new translations.
import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
const approved=new Map([[1,[['Foamtec International','豐美國際'],['Wilshire Contamination Control Division','Wilshire 污染管制部'],['cleaning critical surfaces','清潔關鍵表面']]],[2,[['PLASMA','電漿'],['IGNITION','點火'],['HEAD','頭'],['TOP','上方'],['UNIT','單元'],['BOTTOM','下方']]]]);
export const currentFo13ColdGraphicTotal=Array.from(approved.values()).reduce((n,rows)=>n+rows.length,0);
export function compareCurrentFo13ColdGraphicRows(page,rows){
 const expected=approved.get(page)??[],actual=Array.isArray(rows)?rows:[],pairs=actual.map(r=>[r.source,r.translation]);
 return {ok:JSON.stringify(pairs)===JSON.stringify(expected),page,expected:expected.length,actual:actual.length,expectedPairSHA:H(JSON.stringify(expected)),actualPairSHA:H(JSON.stringify(pairs))};
}
