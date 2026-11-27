import test from 'node:test';import assert from 'node:assert/strict';import {artKey,matchArtwork} from './artwork.js';
const games=[{id:1,name:'Contra',filename:'Contra (USA).nes',system:'NES'},{id:2,name:'Contra',filename:'Contra (Japan).nes',system:'NES'},{id:3,name:'Contra',filename:'Contra.sfc',system:'SNES'}];
test('normalizes accents and separators',()=>assert.equal(artKey('Đấu_Trường.jpg'),'đau truong'));
test('exact ROM filename takes priority',()=>assert.deepEqual(matchArtwork({name:'Contra (USA).png'},games).map(g=>g.id),[1]));
test('generic title stays ambiguous across systems',()=>assert.equal(matchArtwork({name:'Contra.png'},games).length,3));
test('system folder constrains match',()=>assert.equal(matchArtwork({name:'Contra.png',webkitRelativePath:'art/NES/Contra.png'},games).length,2));
test('missing match',()=>assert.deepEqual(matchArtwork({name:'unknown.png'},games),[]));
