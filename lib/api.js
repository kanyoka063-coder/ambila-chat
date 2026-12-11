// THE API CONTRACT. Screens call only these functions, never fetch() directly.
// MOCK=1  -> fake data, no backend needed.
// MOCK=0  -> real FastAPI backend at NEXT_PUBLIC_API_URL.
//
// POST /api/enroll-voice      multipart: audio            -> { voiceId }
// DELETE /api/voice/{voiceId}  -> {}   (added in Part 4: lets a person delete their voiceprint)
// POST /api/translate-audio   multipart: audio, from, to, voiceId? -> { sourceText, translatedText, audioUrl }
// POST /api/translate-text    json: { text, from, to }            -> { translatedText }
// POST /api/study-notes       multipart: file|text, from, to       -> { pages:[{source,translated}], audioUrl }
// WS   /ws/room/{roomId}/{role}   role = host | listener
//        host sends audio chunks; listeners receive JSON
//        { type:'caption', text } and { type:'audio', url }

import { soonLanguages } from './languages';

export const MOCK = process.env.NEXT_PUBLIC_MOCK !== '0';
const BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Real backend only: refuse pairs that include a coming-soon language instead of sending garbage to the models.
function assertReady(...ids) {
  const soon = soonLanguages(...ids);
  if (soon.length) throw new Error(`${soon.map((l) => l.name).join(' and ')} is coming soon. Translation is not available yet.`);
}

async function post(path, form) {
  const res = await fetch(`${BASE}${path}`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`Request failed (${res.status}). Check your connection and try again.`);
  return res.json();
}

export async function enrollVoice(audioBlob) {
  if (MOCK) { await wait(900); return { voiceId: 'mock-voice-1' }; }
  const f = new FormData(); f.append('audio', audioBlob, 'sample.webm');
  return post('/api/enroll-voice', f);
}

export async function deleteVoice(voiceId) {
  if (MOCK) { await wait(400); return {}; }
  const res = await fetch(`${BASE}/api/voice/${encodeURIComponent(voiceId)}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`Could not delete the voice on the server (${res.status}). Try again later.`);
  return {};
}

export async function translateAudio({ audioBlob, from, to, voiceId }) {
  if (MOCK) {
    await wait(1200);
    if (from === 'kqn') return { sourceText: 'Muji byeepi?', translatedText: 'How are you?', audioUrl: null };
    return { sourceText: '(mock) what you said', translatedText: '(mock) translation', audioUrl: null };
  }
  assertReady(from, to);
  const f = new FormData();
  f.append('audio', audioBlob, 'speech.webm');
  f.append('from', from); f.append('to', to);
  if (voiceId) f.append('voiceId', voiceId);
  return post('/api/translate-audio', f);
}

export async function translateText({ text, from, to }) {
  if (MOCK) {
    await wait(500);
    if (from === 'en' && to === 'kqn' && /i am well/i.test(text)) return { translatedText: 'Nji bulongo, nasanta' };
    return { translatedText: `(mock) ${text}` };
  }
  assertReady(from, to);
  const res = await fetch(`${BASE}/api/translate-text`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, from, to }),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status}). Check your connection and try again.`);
  return res.json();
}

export async function studyNotes({ file, text, from, to }) {
  if (MOCK) {
    await wait(1500);
    return { pages: [{ source: 'Photosynthesis is how plants make food.', translated: '(translation appears here)' }], audioUrl: null };
  }
  assertReady(from, to);
  const f = new FormData();
  if (file) f.append('file', file); if (text) f.append('text', text);
  f.append('from', from); f.append('to', to);
  return post('/api/study-notes', f);
}

export function openRoomSocket(roomId, role) {
  if (MOCK) return null; // Part 6 supplies a mock room
  const wsBase = BASE.replace(/^http/, 'ws');
  return new WebSocket(`${wsBase}/ws/room/${encodeURIComponent(roomId)}/${role}`);
}
