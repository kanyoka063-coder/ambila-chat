'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '../../components/Logo';
import { LANGUAGES } from '../../lib/languages';
import LangNotice from '../../components/LangNotice';
import { loadProfile, saveProfile } from '../../lib/profile';

function LangPicker({ label, value, onPick }) {
  const id = `lg-${label.replace(/\s/g, '')}`;
  return (
    <>
      <label id={id}>{label}</label>
      <div className="lgs" role="group" aria-labelledby={id}>
        {LANGUAGES.map((l) => (
          <button type="button" key={l.id} className="lg" aria-pressed={value === l.id} onClick={() => onPick(l.id)}>{l.name}{l.status === 'soon' && <small className="soon">Coming soon</small>}</button>
        ))}
      </div>
    </>
  );
}

export default function Start() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [lang, setLang] = useState('');
  const [to, setTo] = useState('');

  // Pre-fill when someone comes back to change their details.
  useEffect(() => {
    const p = loadProfile();
    if (p.name) setName(p.name);
    if (p.lang) setLang(p.lang);
    if (p.to) setTo(p.to);
  }, []);

  const filled = name.trim() && lang && to;
  const ok = filled && lang !== to;
  const hint = !filled ? 'Enter your name and pick both languages to continue.'
    : !ok ? 'Choose two different languages.' : 'You can change this later from your profile.';

  const submit = () => {
    saveProfile({ name: name.trim(), lang, to });
    router.push(`/app/${window.location.hash}`);
  };

  return (
    <section className="onb">
      <div className="box">
        <Logo size={40} className="brand-logo" />
        <h1>Welcome to Ambila Chat</h1>
        <p className="s">Tell us who you are, the language you will speak and the language to translate to.</p>
        <label htmlFor="nm">Your name</label>
        <input id="nm" autoComplete="given-name" placeholder="e.g. Prince" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <LangPicker label="I will speak" value={lang} onPick={setLang} />
        <LangPicker label="Translate to" value={to} onPick={setTo} />
        <LangNotice ids={[lang, to]} />
        <button type="button" className="btn" disabled={!ok} onClick={submit}>Start chatting</button>
        <small>{hint}</small>
      </div>
    </section>
  );
}
