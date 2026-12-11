'use client';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGES, langName } from '../lib/languages';
import LangNotice from './LangNotice';
import { translateAudio, translateText } from '../lib/api';
import { COLORS, loadChats, saveChats } from '../lib/chats';
import { MAX_SECONDS, useRecorder } from '../lib/useRecorder';

const BARS = [8, 14, 20, 12, 22, 16, 9, 18, 24, 13, 19, 10];
const PlayIcon = () => <svg viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z" /></svg>;
const time = (t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Chats({ profile }) {
  const [chats, setChats] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [speaker, setSpeaker] = useState('me'); // who is talking: me | them
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLang, setNewLang] = useState('');
  const audio = useRef({});       // message id -> playable url (this session only)
  const player = useRef(null);
  const endRef = useRef(null);
  const mic = useRecorder();

  useEffect(() => { setChats(loadChats()); }, []);
  useEffect(() => { if (chats) saveChats(chats); }, [chats]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [chats, activeId, busy]);
  useEffect(() => { if (mic.recording && mic.secs >= MAX_SECONDS) finishRecording(); }); // auto-stop

  if (!chats) return null;
  const chat = chats.find((c) => c.id === activeId);

  const push = (msg) => setChats((cs) => cs.map((c) => c.id === chat.id
    ? { ...c, messages: [...c.messages, { id: `m${Date.now()}${Math.random().toString(36).slice(2, 6)}`, t: Date.now(), ...msg }] }
    : c));
  const langs = () => speaker === 'me'
    ? { from: profile.lang, to: chat.lang } : { from: chat.lang, to: profile.lang };

  const createChat = () => {
    const c = { id: `c${Date.now()}`, name: newName.trim(), lang: newLang, color: COLORS[chats.length % COLORS.length], messages: [] };
    setChats([c, ...chats]); setActiveId(c.id); setAdding(false); setNewName(''); setNewLang('');
  };

  const sendText = async () => {
    const text = draft.trim();
    if (!text || busy) return;
    const { from, to } = langs();
    setDraft(''); setError(''); setBusy(true);
    try {
      const r = await translateText({ text, from, to });
      push({ from: speaker, text, translated: r.translatedText, srcLang: from, dstLang: to });
    } catch (e) { setError(e.message); setDraft(text); }
    finally { setBusy(false); }
  };

  async function finishRecording() {
    const blob = await mic.stop();
    if (!blob || !blob.size) return;
    const { from, to } = langs();
    setError(''); setBusy(true);
    try {
      const r = await translateAudio({ audioBlob: blob, from, to, voiceId: profile.voiceId });
      const id = `m${Date.now()}`;
      audio.current[id] = r.audioUrl || URL.createObjectURL(blob);
      push({ id, from: speaker, text: r.sourceText, translated: r.translatedText, srcLang: from, dstLang: to, hasAudio: true });
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const toggleMic = () => { if (!busy) (mic.recording ? finishRecording() : mic.start()); };

  const play = (id) => {
    const url = audio.current[id];
    if (!url) return;
    player.current?.pause();
    player.current = new Audio(url);
    player.current.play().catch(() => setError('Could not play this audio.'));
  };

  const shownError = error || mic.error;
  const last = (c) => c.messages[c.messages.length - 1];

  return (
    <div className={`chats${chat ? ' open' : ''}`}>
      <aside className="clist" aria-label="Conversations">
        <div className="chead">
          <h2>Chats</h2>
          <button type="button" className="btn" onClick={() => setAdding(!adding)} aria-expanded={adding}>New chat</button>
        </div>
        {adding && (
          <div className="newchat">
            <label htmlFor="nn">Their name</label>
            <input id="nn" maxLength={40} value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Mutinta" />
            <label htmlFor="nl">They speak</label>
            <select id="nl" value={newLang} onChange={(e) => setNewLang(e.target.value)}>
              <option value="">Choose a language</option>
              {LANGUAGES.map((l) => <option key={l.id} value={l.id}>{l.name}{l.status === 'soon' ? ' (coming soon)' : ''}</option>)}
            </select>
            <button type="button" className="btn" disabled={!newName.trim() || !newLang} onClick={createChat}>Start chat</button>
          </div>
        )}
        <div className="rows">
          {chats.map((c) => (
            <button type="button" key={c.id} className="row" aria-selected={c.id === activeId} onClick={() => { setActiveId(c.id); setError(''); }}>
              <span className="av" style={{ background: c.color }}>{c.name[0].toUpperCase()}</span>
              <span className="t">
                <b>{c.name}<i>{langName(c.lang)}</i></b>
                <p>{last(c) ? last(c).translated : 'No messages yet'}</p>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <section className="cview" aria-label="Conversation">
        {!chat ? (
          <div className="empty"><p>Pick a conversation, or start a new chat.</p></div>
        ) : (
          <>
            <div className="chd">
              <button type="button" className="icon-btn back" onClick={() => setActiveId(null)} aria-label="Back to chats">Back</button>
              <span className="av" style={{ background: chat.color }}>{chat.name[0].toUpperCase()}</span>
              <div><b>{chat.name}</b><small>Speaks {langName(chat.lang)}</small></div>
            </div>
            <div className="msgs">
              {chat.messages.length === 0 && <p className="empty-note">Choose who is talking, then tap the mic or type. Both of you see the translation.</p>}
              {chat.messages.map((m) => (
                <div key={m.id} className={`m${m.from === 'me' ? ' me' : ''}`}>
                  {m.hasAudio && audio.current[m.id] && (
                    <div className="vo">
                      <button type="button" className="play" onClick={() => play(m.id)} aria-label="Play audio"><PlayIcon /></button>
                      <div className="wave">{BARS.map((h, i) => <s key={i} style={{ height: h }} />)}</div>
                    </div>
                  )}
                  <div className="tr"><em>{langName(m.srcLang)}</em>{m.text}</div>
                  <div className="tr"><em>{langName(m.dstLang)}</em>{m.translated}</div>
                  <time>{time(m.t)}</time>
                </div>
              ))}
              {busy && <div className="m typing" role="status">Translating&hellip;</div>}
              <div ref={endRef} />
            </div>
            <LangNotice ids={[profile.lang, chat.lang]} />
            {shownError && <p className="err" role="alert">{shownError}</p>}
            <div className="who-talks" role="group" aria-label="Who is talking">
              <button type="button" aria-pressed={speaker === 'me'} onClick={() => setSpeaker('me')}>I speak {langName(profile.lang)}</button>
              <button type="button" aria-pressed={speaker === 'them'} onClick={() => setSpeaker('them')}>{chat.name.split(' ')[0]} speaks {langName(chat.lang)}</button>
            </div>
            <div className="comp">
              <input value={draft} disabled={mic.recording} onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendText()}
                placeholder={mic.recording ? `Recording ${mic.secs}s, tap the mic to send` : 'Type a message'} aria-label="Message" />
              {draft.trim() ? (
                <button type="button" className="btn" disabled={busy} onClick={sendText}>Send</button>
              ) : (
                <button type="button" className={`mic${mic.recording ? ' rec' : ''}`} onClick={toggleMic} disabled={busy}
                  aria-label={mic.recording ? 'Stop and send' : 'Record a voice message'}>
                  <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
