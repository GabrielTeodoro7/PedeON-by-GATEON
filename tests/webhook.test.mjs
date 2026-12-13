import test from 'node:test';
import assert from 'node:assert/strict';
import { readWebhookBody, extractMessages, MAX_BODY_BYTES } from '../supabase/functions/whatsapp-ai/webhook.ts';
test('raw webhook bytes preserved including multibyte characters', async()=>{
 const bytes=new TextEncoder().encode('ação');
 assert.deepEqual(await readWebhookBody(new Request('https://example.test',{method:'POST',body:bytes})),bytes);
});
test('rejects oversized declared body and streamed body',async()=>{
 assert.equal(await readWebhookBody(new Request('https://example.test',{method:'POST',headers:{'content-length':String(MAX_BODY_BYTES+1)},body:'x'})),null);
 const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(MAX_BODY_BYTES));c.enqueue(new Uint8Array(1));c.close();}});
 assert.equal(await readWebhookBody(new Request('https://example.test',{method:'POST',body:stream,duplex:'half'})),null);
});
test('accepts exact byte limit',async()=>{
 assert.equal((await readWebhookBody(new Request('https://example.test',{method:'POST',body:new Uint8Array(MAX_BODY_BYTES)}))).length,MAX_BODY_BYTES);
});
test('rejects malformed signed payload structures without throwing',()=>{
 for(const p of [null,[],{}, {entry:{}},{entry:[null]},{entry:[{changes:[null]}]},{entry:[{changes:[{value:{messages:{}}}]}]},{entry:[{changes:[{value:{messages:[null]}}]}]}]) assert.equal(extractMessages(p),null);
});
test('accepts status-only notifications and caps messages at ten',()=>{
 assert.deepEqual(extractMessages({entry:[{changes:[{value:{statuses:[]}}]}]}),[]);
 const messages=Array.from({length:12},(_,i)=>({id:i}));
 assert.deepEqual(extractMessages({entry:[{changes:[{value:{messages}}]}]}),messages.slice(0,10));
});
