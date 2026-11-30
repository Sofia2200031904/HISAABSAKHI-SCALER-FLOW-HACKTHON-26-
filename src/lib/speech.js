import { cloudEnabled, cloudRequest } from './cloudSpeech.js';
let cloudPlayer;
let cloudAbort;
let playGeneration = 0;
import { locale } from './i18n.js';
import { languageInfo } from './languages.js';

export function recognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function createRecorder(language, { onTranscript, onComplete, onError, onListening }) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return null;
  const recognition = new Recognition();
  recognition.lang = locale(language);
  recognition.continuous = true;
  recognition.interimResults = true;
  let transcript = '';
  let failed = false;
  let cancelled = false;
  recognition.onstart = () => onListening(true);
  recognition.onresult = event => {
    transcript = Array.from(event.results).map(result => result[0].transcript).join(' ');
    onTranscript(transcript);
  };
  recognition.onerror = event => {
    if (cancelled) return;
    failed = true;
    onError(event.error === 'not-allowed' || event.error === 'service-not-allowed' ? 'permission' : event.error === 'language-not-supported' ? 'voiceUnavailable' : event.error === 'no-speech' ? 'tooShort' : event.error === 'network' ? 'recognitionNetwork' : event.error === 'audio-capture' ? 'microphoneMissing' : 'speechError');
  };
  recognition.onend = () => {
    onListening(false);
    if (!failed && !cancelled) onComplete(transcript);
  };
  return {
    start() {
      try { recognition.start(); } catch { onError('speechError'); onListening(false); }
    },
    stop() {
      try { recognition.stop(); } catch { /* already stopped */ }
    },
    cancel() {
      cancelled = true;
      recognition.abort();
    },
  };
}

export function speak(text, language) {
  language = languageInfo(language).primary || language;
  if (cloudEnabled() && ['te','hi','en'].includes(language)) {
    stopSpeaking(); const generation=playGeneration; cloudAbort=new AbortController();
    cloudRequest('speak',{text,language},cloudAbort.signal).then(r=>r.blob()).then(async blob=>{if(generation!==playGeneration)return; const url=URL.createObjectURL(blob);cloudPlayer=new Audio(url);cloudPlayer.onended=()=>URL.revokeObjectURL(url);cloudPlayer.onerror=()=>URL.revokeObjectURL(url);await cloudPlayer.play();}).catch(error=>{if(error.name!=='AbortError') window.dispatchEvent(new CustomEvent('hisaab-voice-unavailable',{detail:language}));});
    return true;
  }
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale(language);
  utterance.rate = 0.88;
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find(item => item.lang.toLowerCase().replace('_', '-') === locale(language).toLowerCase()) || voices.find(item => item.lang.toLowerCase().replace('_', '-').split('-')[0] === language);
  if (!voice) {
    window.dispatchEvent(new CustomEvent('hisaab-voice-unavailable', { detail: language }));
    return false;
  }
  utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking() {
  playGeneration++; cloudAbort?.abort(); cloudPlayer?.pause();
  window.speechSynthesis?.cancel();
}
