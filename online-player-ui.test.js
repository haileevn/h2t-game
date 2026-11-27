import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('online settings keep game iframe mounted and restore moved controls',()=>{const s=read('lobby.js');assert.match(s,/node===wrap\|\|node===side/);assert.match(s,/node\.matches\('details,\.player-tools,#notice'\)/);assert.match(s,/marker\.replaceWith\(node\)/);assert.match(s,/modal\.addEventListener\('close',restore\)/);assert.match(s,/e\.preventDefault\(\);show\(panel\.hidden\)/)});
test('quality selector exposes adaptive and fixed bitrate presets and panel collapse restores focus',()=>{const s=read('lobby.js');assert.match(s,/\[2000000,'Tiết kiệm'\],\[0,'Tự động'\],\[8000000,'Tối đa'\]/);assert.match(s,/quality\.onchange\(\)/);assert.match(s,/aria-pressed/);assert.match(s,/expand\.focus\(\)/);assert.match(s,/collapse\.focus\(\)/)});
test('guest pad toggle releases held keys and fullscreen retains controls',()=>{const s=read('remote-play-ui.js'),css=read('pixel-ui.css');assert.match(s,/release\(\);pad\.hidden=!pad\.hidden/);assert.match(s,/guest\.requestFullscreen\(\)/);assert.match(css,/\.online-guest-pad\[hidden\]\{display:none!important\}/);assert.match(css,/#modal\.online-host \.player-wrap\{grid-area:2\/1/);assert.match(css,/prefers-reduced-motion:no-preference/)});
