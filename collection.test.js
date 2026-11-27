import test from 'node:test';import assert from 'node:assert/strict';import {validateCatalog,categories} from './collection.js';
const row={hash:'a'.repeat(64),source:'Author archive',license:'CC0',homebrew:true};
test('catalog normalizes hash',()=>assert.deepEqual(validateCatalog({items:[{...row,hash:row.hash.toUpperCase()}]}),[row]));
test('catalog rejects duplicate hashes',()=>assert.throws(()=>validateCatalog({items:[row,row]})));
test('catalog requires source and license',()=>assert.throws(()=>validateCatalog({items:[{...row,license:''}]})));
test('catalog rejects malformed hash',()=>assert.throws(()=>validateCatalog({items:[{...row,hash:'abc'}]})));
test('catalog bounds and categories',()=>{assert.throws(()=>validateCatalog({items:Array(41).fill(row)}));assert.ok(categories.includes('homebrew'))});
