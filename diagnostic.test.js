import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const rom=readFileSync(new URL('diagnostic.nes',import.meta.url));
test('diagnostic is valid-sized iNES NROM with reset vector',()=>{assert.equal(rom.subarray(0,4).toString('hex'),'4e45531a');assert.equal(rom.length,16+16384+8192);assert.equal(rom[4],1);assert.equal(rom[5],1);assert.equal(rom.readUInt16LE(16+16384-4),0x8000)});
