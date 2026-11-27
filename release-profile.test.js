import test from 'node:test';import assert from 'node:assert/strict';import {releaseProfile} from './release-profile.js';import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
test('standard is the default and disables experimental features',()=>assert.deepEqual(releaseProfile({}),{mode:'standard',experimental:false}));
test('lab explicitly enables experimental features',()=>assert.deepEqual(releaseProfile({RELEASE_PROFILE:'lab'}),{mode:'lab',experimental:true}));
test('invalid release profile fails closed',()=>assert.throws(()=>releaseProfile({RELEASE_PROFILE:'production'})));
test('experimental client modules opt in',()=>{for(const f of ['upscale.js','layout-ui.js','netplay-ui.js','quick-save-ui.js'])assert.match(read(f),/window\.H2TRelease\?\.experimental===true|window\.H2TRelease\?\.experimental!==true/)});
test('server gates websocket and ICE and does not cache dynamic profile',()=>{const s=read('server.js');assert.match(s,/if\(profile.experimental\|\|remoteEnabled\)installNetplay/);assert.match(s,/!profile.experimental&&!remoteEnabled\?res.sendStatus\(404\)/);assert.match(s,/release-config.js[\s\S]*?no-store/);assert.ok(!read('sw.js').includes('release-config.js'))});
