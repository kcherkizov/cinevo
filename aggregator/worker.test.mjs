import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {createAggregator} from './core.mjs';
test('health',async()=>{const r=await worker.fetch(new Request('https://example.com/health'));assert.equal(r.status,200);assert.equal((await r.json()).ok,true)});
test('missing query',async()=>{assert.equal((await worker.fetch(new Request('https://example.com/resolve'))).status,400)});
test('unknown route',async()=>{assert.equal((await worker.fetch(new Request('https://example.com/nope'))).status,404)});
test('provider failure and duplicate filtering',async()=>{const v={url:'https://example.com/video.mp4',source:'https://example.com',license:'CC BY'};const resolve=createAggregator([{resolve:()=>[v,v,{url:'http://example.com'}]},{resolve:()=>{throw Error('offline')}}]);assert.deepEqual(await resolve({title:'test'}),[v])});
