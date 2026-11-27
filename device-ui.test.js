import test from 'node:test';import assert from 'node:assert/strict';import {directionTarget,padAction,shouldDispatch} from './device-ui.js';
test('direction picks aligned nearest control',()=>{const rect={x:0,y:0,width:10,height:10};assert.equal(directionTarget(rect,[{id:'diagonal',rect:{...rect,x:10,y:40}},{id:'right',rect:{...rect,x:30}}],1,0),'right')});
test('standard gamepad mapping and deadzone',()=>{const g={mapping:'standard',axes:[.2,0],buttons:Array.from({length:16},()=>({pressed:false}))};assert.equal(padAction(g),'');g.buttons[1].pressed=true;assert.equal(padAction(g),'back');assert.equal(padAction({...g,mapping:''}),'')});
test('navigation repeats but accept never repeats',()=>{assert.equal(shouldDispatch('right','right',300),true);assert.equal(shouldDispatch('right','right',100),false);assert.equal(shouldDispatch('accept','accept',1000),false);assert.equal(shouldDispatch('accept','',0),true)});

import {joystickDirections,padPreferences} from './device-ui.js';
test('joystick eight sectors and deadzone',()=>{assert.deepEqual(joystickDirections(.1,.1),[]);assert.deepEqual(joystickDirections(1,-1),['up','right']);assert.deepEqual(joystickDirections(-1,1),['down','left']);assert.deepEqual(joystickDirections(0,-1),['up']);assert.deepEqual(joystickDirections(NaN,1),[])});
test('guest controller preferences clamp invalid data',()=>{assert.deepEqual(padPreferences({scale:10,opacity:-1,layout:'wrong'}),{scale:1.15,opacity:.35,layout:'joystick'});assert.deepEqual(padPreferences(null),{scale:1,opacity:1,layout:'joystick'})});
test('TV navigation guard excludes guest game',async()=>{const {readFileSync}=await import('node:fs');assert.match(readFileSync(new URL('device-ui.js',import.meta.url),'utf8'),/!document.querySelector\('\.online-guest-screen\[open\]'\)/)});
