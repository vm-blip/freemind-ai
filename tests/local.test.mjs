import {test} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import http from 'node:http';

async function start(t){
 const p=spawn(process.execPath,['server.mjs'],{env:{NODE_ENV:'development',PORT:'0',HOST:'127.0.0.1',FM_OFFLINE:'1',DB_PATH:':memory:',COUNCIL_FILE:'missing',PROVIDERS_FILE:'missing',OPENROUTER_API_KEY:'dummy',HF_MODELS:'dummy'},stdio:['ignore','pipe','inherit']});
 t.after(()=>p.kill());
 const [buf]=await once(p.stdout,'data');
 return buf.toString().trim().split(' ').at(-1);
}
test('Offline process ignores all provider settings and disallows cross-origin writes',async t=>{
 const url=await start(t);
 const data=await(await fetch(url+'/api/models')).json();
 assert.deepEqual(data.models.map(x=>x.id),['cpu:local-gguf']);assert.equal(data.council,false);
 const bad=await fetch(url+'/api/chats',{method:'POST',headers:{Origin:'https://outside.invalid'}});
 assert.equal(bad.status,403);
 const request=http.request(url+'/api/models',{headers:{Host:'outside.invalid'}});
 request.end();const [response]=await once(request,'response');response.resume();assert.equal(response.statusCode,403);
});
test('Malformed project writes are rejected and chats are owner-scoped',async t=>{
 const url=await start(t);
 const r=await fetch(url+'/api/chats',{method:'POST'});
 const cookie=r.headers.get('set-cookie').split(';')[0];
 const {id}=await r.json();
 assert.equal((await fetch(url+'/api/chats/'+id)).status,404);
 assert.equal((await fetch(url+'/api/chats/'+id,{headers:{cookie}})).status,200);
 for(const body of ['null','[]','broken']){
  const response=await fetch(url+'/api/projects',{method:'POST',headers:{cookie,'Content-Type':'application/json'},body});
  assert.equal(response.status,400);
 }
});
