'use client';
import { useEffect, useRef, useState } from 'react';

export const MAX_SECONDS = 60;

export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [error, setError] = useState('');
  const rec = useRef(null), chunks = useRef([]), timer = useRef(null), stream = useRef(null);

  const release = () => {
    clearInterval(timer.current);
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  useEffect(() => release, []);

  const start = async () => {
    setError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('This browser cannot record audio. Open Ambila Chat in Chrome or Safari over HTTPS.');
      return false;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream.current);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.start();
      rec.current = r;
      setSecs(0);
      timer.current = setInterval(() => setSecs((x) => x + 1), 1000);
      setRecording(true);
      return true;
    } catch {
      release();
      setError('The microphone is blocked. Allow microphone access in your browser settings, then try again.');
      return false;
    }
  };

  // Resolves with the recorded Blob, or null if nothing was recorded.
  const stop = () => new Promise((resolve) => {
    const r = rec.current;
    if (!r || r.state === 'inactive') { setRecording(false); resolve(null); return; }
    r.onstop = () => {
      const blob = new Blob(chunks.current, { type: r.mimeType || 'audio/webm' });
      release(); setRecording(false); resolve(blob);
    };
    r.stop();
  });

  return { recording, secs, error, setError, start, stop };
}
