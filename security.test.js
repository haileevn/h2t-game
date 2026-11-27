import {test} from 'node:test';import assert from 'node:assert/strict';import {allowedOrigin,limiter} from './security.js';
test('same origin',()=>{assert.equal(allowedOrigin('https://game.example','game.example'),true);assert.equal(allowedOrigin('https://other.example','game.example'),false)});
test('configured origin',()=>{assert.equal(allowedOrigin('https://game.example','internal','https://game.example'),true);assert.equal(allowedOrigin('http://game.example','internal','https://game.example'),false)});
test('invalid origin',()=>{assert.equal(allowedOrigin('null','game.example'),false);assert.equal(allowedOrigin(undefined,'game.example'),true)});
test('rate limiting and expiry',()=>{let t=0;const hit=limiter({max:2,windowMs:10,now:()=>t});assert.equal(hit('a'),true);assert.equal(hit('a'),true);assert.equal(hit('a'),false);assert.equal(hit('b'),true);t=10;assert.equal(hit('a'),true)});
test('bounded buckets',()=>{let t=0;const hit=limiter({capacity:1,windowMs:10,now:()=>t});assert.equal(hit('a'),true);assert.equal(hit('b'),false);t=11;assert.equal(hit('b'),true)});
