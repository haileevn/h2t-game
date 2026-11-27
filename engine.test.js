import test from 'node:test';import assert from 'node:assert/strict';import {engineConfig,engineStatus} from './engine.js';
const yes=async()=>({isFile:()=>true,size:1}),no=async()=>{throw Error('missing')};
for(const [mode,check,source] of [['auto',yes,'local'],['auto',no,'cdn'],['local',no,'unavailable'],['local',yes,'local'],['cdn',yes,'cdn']])test(`${mode} ${source}`,async()=>assert.equal((await engineStatus(engineConfig({ENGINE_MODE:mode}),check)).source,source));
test('invalid mode',()=>assert.throws(()=>engineConfig({ENGINE_MODE:'bad'})));

test('empty loader is unavailable',async()=>assert.equal((await engineStatus(engineConfig({ENGINE_MODE:'local'}),async()=>({isFile:()=>true,size:0}))).source,'unavailable'));
test('directory or symlink loader is rejected',async()=>assert.equal((await engineStatus(engineConfig({ENGINE_MODE:'auto'}),async()=>({isFile:()=>false,size:100}))).source,'cdn'));
