import test from 'node:test';import assert from 'node:assert/strict';import {checkConfig} from './preflight.js';
const valid={DB_PASSWORD:'abcdefghijklmnop1234',ADMIN_EMAIL:'admin@example.com',ADMIN_PASSWORD:'a-long-password',COOKIE_SECURE:'false'};
test('valid local configuration',()=>assert.deepEqual(checkConfig(valid).errors,[]));
test('reject placeholder and URL unsafe password',()=>{assert.ok(checkConfig({...valid,DB_PASSWORD:'replace_with_password'}).errors.length);assert.ok(checkConfig({...valid,DB_PASSWORD:'abc:1234567890123456'}).errors.length)});
test('HTTPS requires secure cookie',()=>assert.ok(checkConfig({...valid,PUBLIC_ORIGIN:'https://game.example.com'}).errors.length));
test('invalid origin and proxy settings rejected',()=>assert.equal(checkConfig({...valid,PUBLIC_ORIGIN:'https://game.example.com/path',TRUST_PROXY_HOPS:'2',COOKIE_SECURE:'true'}).errors.length,2));
test('local engine needs explicit version',()=>assert.ok(checkConfig({...valid,ENGINE_MODE:'local'}).errors.length));
