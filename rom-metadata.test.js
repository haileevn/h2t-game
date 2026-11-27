import test from 'node:test';import assert from 'node:assert/strict';import {createCatalogMatcher,matchROMMetadata} from './rom-metadata.js';
const row={id:'x',fileName:'Contra (U).nes',size:100,title:'Contra',regions:['U']};
test('exact filename and size matches only NES, not hash identity',()=>{const m=createCatalogMatcher([row]);assert.equal(m('contra (u).NES','NES',100).title,'Contra');assert.equal(m(row.fileName,'NES',101),null);assert.equal(m(row.fileName,'SNES',100),null);assert.equal(m('Contra.nes','NES',100),null)});
test('ambiguous catalog records are rejected',()=>assert.equal(createCatalogMatcher([row,{...row,id:'y'}])(row.fileName,'NES',100),null));
test('bundled catalog metadata is available',()=>assert.equal(matchROMMetadata('10-Yard Fight (J).nes','NES',24592).title,'10-Yard Fight'));
