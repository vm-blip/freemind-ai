import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
export function production(env,db){
 const origin=new URL(env.PUBLIC_ORIGIN);
 if(origin.protocol!=='https:'||origin.origin!==env.PUBLIC_ORIGIN)throw Error('PUBLIC_ORIGIN must be an HTTPS origin');
 if(!env.DB_PATH||env.DB_PATH===':memory:'||!env.COUNCIL_FILE||env.ALLOW_PUBLIC_GUESTS==='1')throw Error('Require persistent storage, named council and private access');
 const users=JSON.parse(readFileSync(env.USERS_FILE,'utf8')), accounts=new Map(), ids=new Set();
 if(!Array.isArray(users)||!users.length)throw Error('No users');
 for(const {id,hash} of users){
  if(!/^[a-f0-9]{64}$/.test(hash)||!/^u_[a-f0-9]{32}$/.test(id)||accounts.has(hash)||ids.has(id))throw Error('Invalid or duplicate account');
  ids.add(id);accounts.set(hash,id);
  db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?)').run(id,Date.now());
 }
 const limits=new Map();
 function limit(key,n){
  const bucket=Math.floor(Date.now()/60000);
  let v=limits.get(key);
  if(!v||v.bucket!==bucket){v={bucket,n:0};limits.set(key,v)}
  if(++v.n>n)throw Object.assign(Error('Too many requests. Retry next minute.'),{status:429});
 }
 return req=>{
  if(req.headers.origin&&req.headers.origin!==origin.origin)throw Object.assign(Error('Invalid origin'),{status:403});
  const token=/^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization||'')?.[1];
  const owner=token&&accounts.get(createHash('sha256').update(token).digest('hex'));
  if(!owner){limit('invalid',120);throw Object.assign(Error('Enter your personal access token in Settings.'),{status:401})}
  limit(owner,120);return owner;
 };
}
export async function bounded(response,max){
 const chunks=[];let size=0;
 for await(const chunk of response.body){
  if((size+=chunk.length)>max)throw Error('Oversized provider response');
  chunks.push(chunk);
 }
 return JSON.parse(Buffer.concat(chunks).toString());
}
