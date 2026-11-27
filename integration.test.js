import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {Script} from 'node:vm';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('inline HTML script parses',()=>{for(const [,js] of read('index.html').matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(js)});
test('active session guard precedes session increment',()=>assert.match(read('player.js'),/launch=async function\(g\)\{if\(modal.open\)[\s\S]*?return false\}const current=\+\+session/));
test('ROM upload rejects empty file and nonstring name',()=>assert.match(read('server.js'),/if\(!f.size\|\|typeof name!=='string'/));
test('missing engine assets preserve 404',()=>assert.match(read('server.js'),/\[400,403,404,413,415,416\].includes\(err.status\)/));
