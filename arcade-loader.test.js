import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('./player.js',import.meta.url),'utf8');
const branch=source.match(/const arcade=g\.system==='Arcade';.*?const romUrl=url;/)?.[0];
function load(g){const frame={};const result=runInNewContext(`let url;${branch}({romUrl,arcade})`,{g,frame,File,URL,Error});return {frame,result}}
test('Arcade retains original romset name instead of display title or blob URL',async()=>{assert.ok(branch);const {frame,result}=load({system:'Arcade',name:'Metal Slug 2',filename:'mslug2.zip',file:new Blob(['rom'])});assert.equal(result.romUrl,null);assert.equal(frame.h2tArcadeROM.name,'mslug2.zip');assert.equal(await frame.h2tArcadeROM.text(),'rom');const script=source.match(/const originalROM=window\.frameElement\.h2tArcadeROM;window\.EJS_gameUrl=new File\(\[originalROM\],originalROM\.name,\{type:'application\/zip'\}\);/)?.[0];assert.ok(script);const window={frameElement:frame};runInNewContext(script,{window,File});assert.equal(window.EJS_gameUrl.name,'mslug2.zip');assert.equal(await window.EJS_gameUrl.text(),'rom');assert.match(source,/delete frame\.h2tArcadeROM/)});
test('non-Arcade still uses blob URL; invalid Arcade filename is rejected',()=>{const {result}=load({system:'NES',filename:'Contra.nes',file:new Blob(['rom'])});assert.match(result.romUrl,/^blob:/);URL.revokeObjectURL(result.romUrl);assert.throws(()=>load({system:'Arcade',filename:'../dino.zip',file:new Blob(['rom'])}),/romset/)});
