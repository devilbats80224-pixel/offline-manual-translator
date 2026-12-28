import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import pack from '../src/public-technical-phrase-pack.json' with {type:'json'};
import {readFile} from 'node:fs/promises';
const edition='fc1db5e63dbbd88707c247779d1a218aec441c8764069e7e9646553e3f3d0e1f',H=s=>createHash('sha256').update(s).digest('hex');
test('Fo35 exact previously reviewed technical phrase retains original source proof and corrects scoped terminology',async()=>{
 const g=pack.filter(x=>x.edition===edition),r=g.flatMap(x=>x.rows),by=new Map(r.map(x=>[x.sourceSHA,x]));
 const first=by.get('1608096bc90aadbd121b1b471bdadab7c301b93912c90b7da5749d2613c0aff6');
 const metal=by.get('c74c1b0783447154f8739fe16cb2c4d5f65c32d6748dfe12e41ea3bcd99c06fc');
 const wipe=by.get('2ca2601a5259e3666d73cfdef207396cd7ee5de4b4937475092aed8098969a3d');
 assert.equal(first.targetSHA,'ccf3fe856c5929e043bf0c06cffa64dccd4a2c18799046e3a8895cc2536e6b52');assert.match(first.target,/金屬蝕刻腔室/);assert.match(first.target,/140 至 800 Grit/);
 assert.match(metal.target,/露出金屬底材/);assert.match(metal.target,/不到 20 分鐘/);assert.equal(metal.targetSHA,H(metal.target));
 assert.match(wipe.target,/異丙醇（IPA）/);assert.match(wipe.target,/HT5790S MiraWIPE® 高纖無塵布/);assert.match(wipe.target,/HT1000 CleanWIPE® 清潔拭子/);assert.match(wipe.target,/整個腔室/);assert.doesNotMatch(wipe.target,/整個 Chamber|泡棉清潔拭子/);assert.equal(wipe.targetSHA,H(wipe.target));
 const terms=await readFile(new URL('../src/verified-corpus-terms.mjs',import.meta.url),'utf8');const entry=terms.slice(terms.indexOf('"lam-9600-ptx"'),terms.indexOf('"kla-p7"'));
 assert.match(entry,/"metal etch chamber": "金屬蝕刻腔室"/);assert.match(entry,/"ht1000": "CleanWIPE® 清潔拭子"/);assert.match(entry,/"ht5790s": "MiraWIPE® 高纖無塵布"/);
});
