import { parseTranscript } from './parser.js';
import { dateKey } from './calc.js';
import { cloudEnabled, cloudRequest } from './cloudSpeech.js';
export async function understand(transcript,houses){
 const fallback=parseTranscript(transcript,houses);
 if(!cloudEnabled())return fallback;
 try {
  const result=await (await cloudRequest('parse',{text:transcript,today:dateKey(),houses:houses.map(h=>({id:h.id,name:h.name,flat_number:h.flat_number}))})).json();
  if(!Array.isArray(result.entries)||!Array.isArray(result.unclear))return fallback;
  return result;
 }catch{return fallback;}
}
