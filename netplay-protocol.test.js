import test from 'node:test';import assert from 'node:assert/strict';import {compatible,validHello,acceptInput,iceConfig,validRemoteSignal} from './netplay-protocol.js';
const hash='a'.repeat(64),a={hash,core:'nes',version:'4.test'};
test('matching profiles',()=>assert.equal(compatible(a,a,hash),true));
test('different ROM/core/version rejected',()=>{for(const b of [{...a,hash:'b'.repeat(64)},{...a,core:'snes'},{...a,version:'other'}])assert.equal(compatible(a,b,hash),false);assert.equal(compatible({...a,version:'unverified'},{...a,version:'unverified'},hash),false)});
test('hello format',()=>{assert.ok(validHello(a));assert.ok(!validHello({...a,hash:'bad'}))});
test('sequence rejects replay',()=>{assert.ok(acceptInput(1,{key:'a',down:true,seq:2}));assert.ok(!acceptInput(2,{key:'a',down:false,seq:2}))});
test('ICE config',()=>{assert.deepEqual(iceConfig({}),[]);assert.deepEqual(iceConfig({NETPLAY_ICE_URLS:'stun:example.org,turn:example.org',NETPLAY_TURN_USER:'u',NETPLAY_TURN_PASSWORD:'p'}),[{urls:'stun:example.org'},{urls:'turn:example.org',username:'u',credential:'p'}]);assert.throws(()=>iceConfig({NETPLAY_ICE_URLS:'https://example.org'}))});

test('remote signaling restricts sender roles and rejects old-format or spoofed controller messages',()=>{const m={type:'signal',kind:'offer',data:{type:'offer',sdp:'test'},epoch:'a'.repeat(16)};assert.ok(validRemoteSignal(m,true));assert.ok(!validRemoteSignal(m,false));assert.ok(validRemoteSignal({...m,kind:'answer'},false));assert.ok(!validRemoteSignal({...m,kind:'answer'},true));assert.ok(validRemoteSignal({...m,kind:'ice'},false));assert.ok(!validRemoteSignal({...m,epoch:'bad'},true));assert.ok(!validRemoteSignal({type:'input',key:'a',down:true},true))});
