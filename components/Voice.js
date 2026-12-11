'use client';
import { useEffect, useRef, useState } from 'react';
import { MOCK, deleteVoice, enrollVoice } from '../lib/api';
import { saveProfile } from '../lib/profile';
import { useRecorder } from '../lib/useRecorder';

const MIN = 5, MAX = 10; // seconds
const SAMPLE = 'Hello, my name is ___. I am speaking so that Ambila Chat can learn how my voice sounds.';

export default function Voice({ profile, onChange }) {
  const [step, setStep] = useState('home'); // home | consent | record | review
  const [agree, setAgree] = useState(false);
  const [blob, setBlob] = useState(null);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [localOnly, setLocalOnly] = useState(false); // offered when server deletion fails
  const player = useRef(null);
  const mic = useRecorder();

  const reset = () => { setBlob(null); setError(''); };
  useEffect(() => { if (url) return () => URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { if (mic.recording && mic.secs >= MAX) stopRecording(); }); // auto-stop

  const begin = () => { reset(); setLocalOnly(false); setStep(profile.voiceConsentAt ? 'record' : 'consent'); };
  const accept = () => { onChange(saveProfile({ voiceConsentAt: new Date().toISOString() })); setStep('record'); };

  async function stopRecording() {
    const b = await mic.stop();
    if (!b || !b.size) return;
    setBlob(b); setUrl(URL.createObjectURL(b)); setStep('review');
  }
  const toggle = () => (mic.recording ? (mic.secs >= MIN && stopRecording()) : mic.start());

  const play = () => {
    player.current?.pause();
    player.current = new Audio(url);
    player.current.play().catch(() => setError('Could not play the recording.'));
  };

  const save = async () => {
    setBusy(true); setError('');
    try {
      const { voiceId } = await enrollVoice(blob);
      onChange(saveProfile({ voiceId }));
      setBlob(null); setUrl(''); setStep('home');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true); setError('');
    try {
      await deleteVoice(profile.voiceId);
      onChange(saveProfile({ voiceId: null }));
    } catch (e) { setError(e.message); setLocalOnly(true); }
    finally { setBusy(false); }
  };
  const removeLocal = () => { onChange(saveProfile({ voiceId: null })); setLocalOnly(false); setError(''); };

  const shown = error || mic.error;

  return (
    <div className="voice">
      <h2>My voice</h2>
      {MOCK && <p className="note">Demo mode: nothing is sent anywhere, and no real voice is made.</p>}

      {step === 'home' && (
        <>
          {profile.voiceId ? (
            <p>Your voice is set up. Translated speech can be played in your own voice.</p>
          ) : (
            <p>Record about 5 seconds of your voice. Ambila Chat uses it to speak translations in a voice that sounds like yours.</p>
          )}
          <div className="vrow">
            <button type="button" className="btn" onClick={begin} disabled={busy}>{profile.voiceId ? 'Record again' : 'Set up my voice'}</button>
            {profile.voiceId && <button type="button" className="btn g" onClick={remove} disabled={busy}>Delete my voice</button>}
            {localOnly && <button type="button" className="btn g" onClick={removeLocal}>Remove from this device only</button>}
          </div>
        </>
      )}

      {step === 'consent' && (
        <>
          <h3>Before you record</h3>
          <ul className="plain">
            <li>Your recording is sent to the Ambila server to make a voiceprint, a small file that describes how your voice sounds.</li>
            <li>This device keeps only a voice ID. The recording itself is not saved on this device.</li>
            <li>You can delete your voice at any time from this screen.</li>
            <li>Only record your own voice. If you are under 18, ask a parent or guardian first.</li>
          </ul>
          <label className="check">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I understand, and I agree to record my voice.</span>
          </label>
          <div className="vrow">
            <button type="button" className="btn" disabled={!agree} onClick={accept}>Continue</button>
            <button type="button" className="btn g" onClick={() => setStep('home')}>Cancel</button>
          </div>
        </>
      )}

      {step === 'record' && (
        <>
          <p>Find a quiet place. Tap the mic, then read this aloud for at least {MIN} seconds:</p>
          <blockquote className="sample">{SAMPLE}</blockquote>
          <div className="vrow">
            <button type="button" className={`mic big${mic.recording ? ' rec' : ''}`} onClick={toggle}
              disabled={mic.recording && mic.secs < MIN}
              aria-label={mic.recording ? 'Stop recording' : 'Start recording'}>
              <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
            </button>
            <span role="status" aria-live="polite">
              {mic.recording
                ? (mic.secs < MIN ? `Recording ${mic.secs}s. Keep going, ${MIN - mic.secs}s to go.` : `Recording ${mic.secs}s. Tap to stop.`)
                : 'Tap the mic to start.'}
            </span>
          </div>
          <div className="vrow"><button type="button" className="btn g" disabled={mic.recording} onClick={() => setStep('home')}>Cancel</button></div>
        </>
      )}

      {step === 'review' && (
        <>
          <p>Listen to your recording. Is it clear, with no other voices or loud noise?</p>
          <div className="vrow">
            <button type="button" className="btn g" onClick={play}>Play</button>
            <button type="button" className="btn" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Use this voice'}</button>
            <button type="button" className="btn g" disabled={busy} onClick={() => { reset(); setStep('record'); }}>Record again</button>
          </div>
        </>
      )}

      {shown && <p className="err" role="alert">{shown}</p>}
    </div>
  );
}
