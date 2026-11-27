import test from 'node:test';import assert from 'node:assert/strict';import {matchCatalog} from './universal-catalog.js';import {readFileSync} from 'node:fs';
const x={fileName:'Contra.nes',size:10},g={id:1,filename:'contra.nes',bytes:'10',system:'NES'};
test('matching raw ROM by filename and size',()=>assert.equal(matchCatalog([x],[g])[0].status,'matched'));
test('different size rejected',()=>assert.equal(matchCatalog([x],[{...g,bytes:11}])[0].status,'missing'));
test('ambiguous candidates not selected',()=>assert.equal(matchCatalog([x],[g,{...g,id:2}])[0].status,'ambiguous'));
test('ZIP not guessed as NES',()=>assert.equal(matchCatalog([{...x,fileName:'Contra.zip'}],[])[0].status,'review'));
test('catalog records available',()=>assert.equal(JSON.parse(readFileSync(new URL('./universal-catalog-data.json',import.meta.url))).length,2282));
