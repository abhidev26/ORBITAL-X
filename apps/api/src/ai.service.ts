import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import OpenAI from 'openai';
@Injectable()
export class AiService {
 async chat(provider:string,message:string){
  if(provider==='openai'){
   if(!process.env.OPENAI_API_KEY) throw new ServiceUnavailableException('OPENAI_API_KEY is not configured in the API environment.');
   try { const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY}); const response=await client.chat.completions.create({model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages:[{role:'system',content:'You are ORBIT AI, an enterprise IT operations assistant. Be concise. Do not claim access to live company systems unless data is explicitly provided. Never execute operational changes.'},{role:'user',content:message}]}); return {provider,answer:response.choices[0]?.message?.content||'No response returned.'}; }
   catch(e){throw new BadGatewayException(e instanceof Error?e.message:'OpenAI request failed');}
  }
  if(provider==='gemini'){
   const key=process.env.GEMINI_API_KEY;if(!key) throw new ServiceUnavailableException('GEMINI_API_KEY is not configured in the API environment.');
   const model=process.env.GEMINI_MODEL||'gemini-2.5-flash';
   try { const url=`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`; const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:'You are ORBIT AI, an enterprise IT operations assistant. Be concise. Do not claim access to live systems unless data is provided. Never execute operational changes.'}]},contents:[{parts:[{text:message}]}]})}); const data=await r.json() as any;if(!r.ok)throw new Error(data?.error?.message||'Gemini request failed');return {provider,answer:data?.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||'').join('')||'No response returned.'}; }
   catch(e){throw new BadGatewayException(e instanceof Error?e.message:'Gemini request failed');}
  }
  throw new ServiceUnavailableException('Unsupported AI provider. Choose openai or gemini.');
 }
}
