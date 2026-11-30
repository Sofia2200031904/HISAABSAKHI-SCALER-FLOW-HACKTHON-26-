import { cloudEnabled, transcribeAudio } from '../lib/cloudSpeech.js';
import { useEffect, useRef, useState } from 'react';
import { createRecorder, recognitionSupported, stopSpeaking } from '../lib/speech.js';
import { t } from '../lib/i18n.js';

export default function MicButton({ language, houseNames = [], onComplete, onError, disabled = false, compact = false, label }) {
  const recognition = useRef(null);
  const media = useRef(null);
  const stream = useRef(null);
  const chunks = useRef([]);
  const completedText = useRef('');
  const intent = useRef('recording');
  const mounted = useRef(true);
  const finishing = useRef(false);
  const recognitionFailed = useRef(false);
  const [state, setState] = useState('idle');
  const [transcript, setTranscript] = useState('');
  const [audioWarning, setAudioWarning] = useState(false);
  const [recognitionWarning, setRecognitionWarning] = useState('');
  const lastRecording = useRef(null);
  const [cloudError, setCloudError] = useState('');
  const [preview, setPreview] = useState('');
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const supported = recognitionSupported();

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      recognition.current?.cancel();
      if (media.current?.state !== 'inactive') media.current?.stop();
      stream.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  async function finish(text) {
    if (finishing.current) return;
    finishing.current = true;
    let audioBlob;
    if (media.current && media.current.state !== 'inactive') {
      audioBlob = await new Promise(resolve => {
        media.current.onstop = () => resolve(new Blob(chunks.current, { type: media.current.mimeType || 'audio/webm' }));
        media.current.stop();
      });
    }
    stream.current?.getTracks().forEach(track => track.stop());
    media.current = null;
    stream.current = null;
    if (!mounted.current) return;
    if (audioBlob?.size) setPreview(URL.createObjectURL(audioBlob));
    lastRecording.current = audioBlob;
    if (cloudEnabled() && audioBlob?.size) {
      setState('transcribing');
      try { text = await transcribeAudio(audioBlob, language, houseNames); setCloudError(''); }
      catch (error) { if(mounted.current) { setCloudError('Cloud transcription failed (' + error.message + '). Recording retained; retry or type your entry.'); setState('idle'); } return; }
    }
    if (!mounted.current) return;
    setState('idle');
    onComplete(text, { audioBlob, input: 'voice' });
  }

  function segment() {
    intent.current = 'recording';
    if (cloudEnabled()) { setState('recording'); return; }
    if (!supported || recognitionFailed.current) {
      setRecognitionWarning('recognitionOffline');
      setState('recording');
      return;
    }
    let failed = false;
    let partial = '';
    recognition.current = createRecorder(language, {
      onTranscript: value => { partial = value; setTranscript(`${completedText.current} ${value}`.trim()); },
      onListening: value => {
        if (!value) recognition.current = null;
        if (value && intent.current !== 'recording') recognition.current?.stop();
      },
      onError: key => {
        failed = true;
        completedText.current = `${completedText.current} ${partial}`.trim();
        recognition.current = null;
        recognitionFailed.current = true;
        if (mounted.current) {
          setRecognitionWarning(key);
          if (intent.current === 'stop') finish(completedText.current);
          else if (media.current?.state === 'recording') setState('recording');
          else setState('paused');
        }
      },
      onComplete: value => {
        if (failed || !mounted.current) return;
        completedText.current = `${completedText.current} ${value}`.trim();
        setTranscript(completedText.current);
        if (intent.current === 'stop') finish(completedText.current);
        else {
          if (media.current?.state === 'recording') media.current.pause();
          setState('paused');
        }
      },
    });
    setState('recording');
    recognition.current.start();
  }

  async function start() {
    if (disabled || state !== 'idle') return;
    finishing.current = false;
    recognitionFailed.current = false;
    setRecognitionWarning('');
    setPreview('');
    stopSpeaking();
    completedText.current = '';
    chunks.current = [];
    setTranscript('');
    setAudioWarning(false);
    setState('starting');
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) throw new Error('audio-unavailable');
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: {echoCancellation:true,noiseSuppression:true,autoGainControl:true} });
      if (!mounted.current) { audioStream.getTracks().forEach(track => track.stop()); return; }
      stream.current = audioStream;
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(type => MediaRecorder.isTypeSupported(type));
      media.current = new MediaRecorder(audioStream, mimeType ? { mimeType } : undefined);
      media.current.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data); };
      media.current.start();
    } catch (error) {
      stream.current?.getTracks().forEach(track => track.stop());
      if (error.name === 'NotAllowedError') { setState('idle'); onError('permission'); return; }
      setAudioWarning(true);
      if (!supported) { setState('idle'); onError('audioUnavailable'); return; }
    }
    if (mounted.current) segment();
  }

  function pause() {
    intent.current = 'pause';
    setState('pausing');
    if (media.current?.state === 'recording') media.current.pause();
    if (recognition.current) recognition.current.stop();
    else setState('paused');
  }

  function resume() {
    if (media.current?.state === 'paused') media.current.resume();
    segment();
  }

  function stop() {
    intent.current = 'stop';
    setState('stopping');
    if (recognition.current) recognition.current.stop();
    else finish(completedText.current);
  }

  const active = state !== 'idle';
  const waiting = ['starting', 'pausing', 'stopping', 'transcribing'].includes(state);
  const statusKey = state === 'recording' ? 'recordingNow' : state === 'paused' ? 'paused' : waiting ? 'working' : 'tapRecord';
  return <div className={`mic-area ${compact ? 'compact' : ''}`}>
    <button type="button" className={`mic-button ${state === 'recording' ? 'listening' : ''}`}
      aria-label={t(language, active ? 'stopRecord' : 'tapRecord')} aria-pressed={state === 'recording'}
      disabled={disabled || waiting} onClick={active ? stop : start}>
      {active ? <span className="stop-record-icon" aria-hidden="true">■</span> : <svg viewBox="0 0 48 48" width="48" height="48" fill="none" aria-hidden="true"><rect x="17" y="5" width="14" height="25" rx="7" stroke="currentColor" strokeWidth="3" /><path d="M10 23v3a14 14 0 0 0 28 0v-3M24 40v5M17 45h14" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></svg>}
    </button>
    <strong role="status">{t(language, statusKey)}</strong>
    {label && <p className="small muted">{label}</p>}
    {active && <div className="record-controls"><button className="secondary" disabled={waiting} onClick={state === 'paused' ? resume : pause}>{state === 'paused' ? '▶' : 'Ⅱ'} {t(language, state === 'paused' ? 'resumeRecord' : 'pauseRecord')}</button><button className="primary" disabled={waiting} onClick={stop}>■ {t(language, 'stopRecord')}</button></div>}
    {cloudError && <div role="alert"><p>{cloudError}</p><button type="button" disabled={waiting} onClick={async()=>{setState('transcribing');try{const text=await transcribeAudio(lastRecording.current,language,houseNames);setCloudError('');setState('idle');onComplete(text,{audioBlob:lastRecording.current,input:'voice'});}catch(e){setCloudError('Retry failed: '+e.message);setState('idle');}}}>Retry saved recording</button></div>}
    {!cloudEnabled() && (recognitionWarning || !supported) && <p className="notice" role="alert">{t(language, recognitionWarning || 'recognitionOffline')} {media.current && t(language, 'recordingOnly')}</p>}
    {preview && <div><p>{t(language, 'recordingPreview')}</p><audio controls src={preview} /></div>}
    {audioWarning && <p className="notice">{t(language, 'audioUnavailable')}</p>}
    {transcript && <p className="live-transcript" aria-live="polite">“{transcript}”</p>}
  </div>;
}
