'use client';
// Chats live on this device only. Audio is not saved, only text.
const KEY = 'ambila.chats.v1';
export const COLORS = ['#D9822B', '#7A5AC8', '#1E8E5A', '#C94A6B', '#2A8FA8'];

const seed = () => [{
  id: 'c-kanyoka', name: 'Kanyoka Prince', lang: 'kqn', color: COLORS[0],
  messages: [
    { id: 'm1', from: 'them', text: 'Muji byeepi?', translated: 'How are you?', srcLang: 'kqn', dstLang: 'en', t: Date.now() - 3600e3 },
    { id: 'm2', from: 'me', text: 'I am well, thank you.', translated: 'Nji bulongo, nasanta', srcLang: 'en', dstLang: 'kqn', t: Date.now() - 3500e3 },
  ],
}];

export function loadChats() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(v) && v.length) return v;
  } catch {}
  return seed();
}
export function saveChats(chats) {
  try { localStorage.setItem(KEY, JSON.stringify(chats)); } catch {}
}
