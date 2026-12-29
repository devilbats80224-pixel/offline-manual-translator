import test from 'node:test';
import assert from 'node:assert/strict';
import {orderedWordTextSpans} from '../src/word-text-spans.mjs';

const n=(localName,...children)=>({localName,children});
const t=textContent=>({...n('t'),textContent});
const run=(...children)=>n('r',...children);
const spans=p=>orderedWordTextSpans(p,props=>props.style??'');
const strings=p=>spans(p).map(group=>group.map(x=>x.textContent).join(''));

test('Word runs separated by hyperlink, revision or comment anchors preserve original text order and owners',()=>{
 const a=t('Leading '),linkText=t('Center'),b=t(' trailing'),c=t(' insertion'),d=t(' after'),e=t(' end');
 const hyperlink=n('hyperlink',run(linkText)),insertion=n('ins',run(c));
 const p=n('p',run(a),hyperlink,run(b),insertion,run(d),n('commentRangeEnd'),run(e));
 assert.deepEqual(strings(p),['Leading ','Center',' trailing',' insertion',' after',' end']);
 const groups=spans(p);
 assert.deepEqual(groups,[[a],[linkText],[b],[c],[d],[e]]);
 groups.forEach((group,i)=>group[0].textContent='譯'+i);
 assert.equal(hyperlink.children[0].children[0].textContent,'譯1');
 assert.equal(insertion.children[0].children[0].textContent,'譯3');
 assert.equal(p.children[5].localName,'commentRangeEnd');
});
test('adjacent same-style runs may join but differing styles and inline breaks cannot',()=>{
 const bold={...n('rPr'),style:'bold'};
 const p=n('p',run(t('De')),run(t('gas')),run(bold,t('Heater')),run(t(' a'),n('tab'),t(' b')),run(t(' c')),run(n('fldChar')),run(t(' d')));
 assert.deepEqual(strings(p),['Degas','Heater',' a',' b c',' d']);
});
test('nested text boxes are owned by their own paragraphs; tracked deletion is not translated',()=>{
 const inner=n('p',run(t('inside')));
 const p=n('p',run(t('before'),n('drawing',n('txbxContent',inner)),t('after')),n('del',run(t('deleted'))),n('ins',run(t('inserted'))));
 assert.deepEqual(strings(p),['before','after','inserted']);
 assert.deepEqual(strings(inner),['inside']);
});
