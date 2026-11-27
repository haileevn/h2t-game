import {test} from 'node:test';import assert from 'node:assert/strict';import {discoveryQuery,installDiscovery} from './discovery.js';
test('published only and pagination',()=>{const p=discoveryQuery({page:2});assert.match(p.sql,/WHERE published/);assert.deepEqual(p.args,[24])});
test('terms parameterized',()=>{const p=discoveryQuery({q:"x' OR 1=1"});assert.ok(!p.sql.includes("x'"));assert.deepEqual(p.args,["x'",'OR','1=1',0])});
test('filters',()=>{const p=discoveryQuery({system:'NES',genre:'Action',year:'1987'});assert.deepEqual(p.args,['NES','Action','1987',0])});
test('invalid options',()=>{for(const q of [{page:-1},{sort:'hack'},{year:'a'},{system:'foo'}])assert.throws(()=>discoveryQuery(q))});
test('random single row',()=>{const p=discoveryQuery({sort:'random',page:3});assert.match(p.sql,/ORDER BY random\(\) LIMIT 1 OFFSET 0/);assert.equal(p.page,1)});
test('route pagination',async()=>{let fn;installDiscovery({get:(path,handler)=>{assert.equal(path,'/api/discovery');fn=handler}},{db:{query:async()=>({rows:Array.from({length:25},(_,id)=>({id}))})},wrap:f=>f});let result;await fn({query:{}},{json:r=>result=r});assert.equal(result.items.length,24);assert.equal(result.hasMore,true)});
