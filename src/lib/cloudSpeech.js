export function cloudEnabled() { return typeof sessionStorage !== 'undefined' && Boolean(sessionStorage.getItem('hisaab.cloud.code')); }
export async function cloudRequest(action, data, signal) {
 const response=await fetch('/api/voice',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+sessionStorage.getItem('hisaab.cloud.code')},body:JSON.stringify({action,...data}),signal:signal || AbortSignal.timeout(55000)});
 if(!response.ok){const body=await response.json().catch(()=>({}));throw new Error(body.error||'speech_failed');}
 return response;
}
export async function transcribeAudio(blob, language, names) {
 if(blob.size>3000000)throw new Error('recording_too_large');
 const audio=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});
 return (await (await cloudRequest('transcribe',{audio,mime:blob.type,language,names})).json()).text;
}
