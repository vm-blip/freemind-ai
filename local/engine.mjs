import {getLlama,LlamaChatSession} from 'node-llama-cpp';
import http from 'node:http';
import {resolve} from 'node:path';
const llama=await getLlama({gpu:false,build:'never'});
const model=await llama.loadModel({modelPath:resolve(process.env.GGUF_PATH||'model.gguf')});
const ctx=await model.createContext({contextSize:2048,threads:4});
let busy=false;
const server=http.createServer(async(req,res)=>{
 const send=(code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))};
 if(req.headers.host!=='127.0.0.1:8791'||req.headers.origin||req.headers['sec-fetch-site'])return send(403,{});
 if(req.url==='/health'&&req.method==='GET')return send(200,{ready:true});
 if(!req.headers['content-type']?.startsWith('application/json'))return send(415,{});
 if(req.url!='/v1/chat/completions'||req.method!=='POST')return send(404,{});
 if(busy)return send(429,{});
 busy=true;
 let session;
 const closed=new AbortController();
 res.on('close',()=>{if(!res.writableEnded)closed.abort()});
 try{
 let b='';req.setEncoding('utf8');for await(const part of req){b+=part;if(b.length>250000)return send(413,{})}
 let parsed;
 try{parsed=JSON.parse(b)}catch{return send(400,{})}
 if(!Array.isArray(parsed?.messages)||!parsed.messages.length||parsed.messages.some(x=>typeof x?.content!=='string'))return send(400,{});
 const {messages,max_tokens,model:id}=parsed;
 if(max_tokens!==undefined&&(!Number.isSafeInteger(max_tokens)||max_tokens<1))return send(400,{});
 if(id!=='local-gguf'||typeof messages.at(-1)?.content!=='string')return send(400,{});
 const q=messages.at(-1).content;
 const prior=messages.slice(0,-1).map(x=>x.role+' '+x.content).join('\n').slice(-1800);
 const prompt=prior?prior+'\nUser: '+q:q;
 if(model.tokenize(prompt).length>1500)return send(413,{});
 session=new LlamaChatSession({contextSequence:ctx.getSequence(),systemPrompt:'Answer briefly and accurately.'});
 const text=await session.prompt(prompt,{temperature:0,maxTokens:Math.min(256,max_tokens||128),signal:AbortSignal.any([closed.signal,AbortSignal.timeout(90000)])});
 send(200,{choices:[{message:{role:'assistant',content:text}}]});
 }catch{send(500,{})}finally{try{await session?.dispose({disposeSequence:true});}finally{busy=false}}
});
server.listen(8791,'127.0.0.1',()=>console.log('Local CPU model on 8791'));
