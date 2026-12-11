'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '../../components/Logo';
import ThemeButton from '../../components/ThemeButton';
import { MOCK } from '../../lib/api';
import { langName } from '../../lib/languages';
import { loadProfile } from '../../lib/profile';
import Chats from '../../components/Chats';
import Voice from '../../components/Voice';

const TABS = [
  { id: 'chats', label: 'Chats' }, { id: 'rooms', label: 'Rooms' },
  { id: 'voice', label: 'My voice' }, { id: 'notes', label: 'Study' },
];

export default function AppShell() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [tab, setTab] = useState('chats');

  useEffect(() => {
    const p = loadProfile();
    if (!p.name || !p.lang || !p.to) { router.replace('/start/'); return; }
    setProfile(p);
    const h = window.location.hash.slice(1);
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, [router]);

  const pick = (id) => { setTab(id); history.replaceState(null, '', `#${id}`); };
  if (!profile) return null;
  const current = TABS.find((t) => t.id === tab);

  return (
    <div className="shell">
      <header className="top">
        <h1><Logo size={26} className="brand-logo" /> Ambila Chat</h1>
        <span className="who">{profile.name} · {langName(profile.lang)} → {langName(profile.to)}</span>
        <ThemeButton className="icon-btn" />
        <button type="button" className="icon-btn" onClick={() => router.push('/start/')}>Edit</button>
      </header>
      {tab === 'chats' ? (
        <main className="main flush"><Chats profile={profile} /></main>
      ) : tab === 'voice' ? (
        <main className="main"><Voice profile={profile} onChange={setProfile} /></main>
      ) : (
        <main className="main">
          <h2>{current.label}</h2>
          <p className="note">
            {MOCK ? 'Running in mock mode, so no backend is needed.' : 'Connected to the live backend.'} This screen is built in a later part.
          </p>
        </main>
      )}
      <nav className="tabs" aria-label="Main">
        {TABS.map((t) => (
          <button key={t.id} type="button" className="tab" aria-current={t.id === tab ? 'page' : undefined} onClick={() => pick(t.id)}>{t.label}</button>
        ))}
      </nav>
    </div>
  );
}
