export function gateways(env){
 if(env.FM_OFFLINE==='1')return [];
 const result=[];
 for(const [id,label,url,key,list] of [
 ['ollama','Ollama · local','http://127.0.0.1:11434/v1',null,env.OLLAMA_MODELS],
 ['hf','Hugging Face · remote','https://router.huggingface.co/v1','HF_TOKEN',env.HF_MODELS]
 ]){
 if(!list)continue;
 if(key&&(!env[key]||env.FM_ALLOW_HF!=='1'))throw Error('HF requires explicit FM_ALLOW_HF=1 and HF_TOKEN');
 const names=[...new Set(list.split(',').map(x=>x.trim()))];
 if(names.some(x=>!/^[-a-zA-Z0-9_.:/]+$/.test(x)||id==='ollama'&&/cloud/i.test(x)))throw Error('Invalid model or cloud tag');
 result.push({id,label,baseURL:url,keyEnv:key,models:names.map(name=>({id:name,label:name,capabilities:['chat']}))});
 }
 return result;
}
