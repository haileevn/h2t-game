import test from 'node:test';import assert from 'node:assert/strict';import './performance-monitor.js';
const {sample,guard}=globalThis.H2TPerformance;
test('core counter produces FPS and inferred frame duration',()=>{assert.deepEqual(sample({frames:0,time:0},{frames:50,time:1000}),{fps:50,frameMs:20})});
test('rejects invalid samples and suspended intervals',()=>{for(const b of [{frames:null,time:1000},{frames:0,time:1000},{frames:20,time:6000},{frames:20,time:0}])assert.equal(sample({frames:10,time:0},b),null)});
test('fallback requires consecutive low positive FPS, resets after pause',()=>{const g=guard();assert.equal(g.update({fps:30}),false);assert.equal(g.update({fps:0}),false);assert.equal(g.update({fps:30}),false);assert.equal(g.update({fps:30}),false);assert.equal(g.update({fps:30}),true);g.reset();assert.equal(g.update({fps:30}),false)});
