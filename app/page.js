'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '../components/Logo';
import ThemeButton from '../components/ThemeButton';
import { loadProfile } from '../lib/profile';

const APK_URL = process.env.NEXT_PUBLIC_APK_URL || '';
const BARS = [8, 14, 20, 12, 22, 16, 9, 18, 24, 13, 19, 10, 15, 21, 11, 17];

const FEATURES = [
  { id: 'voice', title: 'Your voice in 5 seconds', text: 'Record once, then speak other languages as yourself',
    icon: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></> },
  { id: 'chats', title: 'Earbud conversations', text: 'Two-way talk, translated as you speak',
    icon: <path d="M3 4h11v8H8l-3 3v-3H3zM14 9h7v8h-2v3l-3-3h-6v-3" /> },
  { id: 'rooms', title: 'Live event rooms', text: "Send a speaker's voice to every listener's earbuds",
    icon: <><circle cx="12" cy="12" r="2" /><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14" /></> },
  { id: 'notes', title: 'Study notes read aloud', text: 'Turn handouts into spoken lessons',
    icon: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" /> },
];

const Play = () => <svg viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z" /></svg>;
const Wave = () => <div className="wave">{BARS.map((h, i) => <s key={i} style={{ height: h }} />)}</div>;

export default function Landing() {
  const router = useRouter();
  const [about, setAbout] = useState(false);
  const [msg, setMsg] = useState('');

  // Returning visitors who finished setup go straight to the app.
  const enter = (view) => {
    const p = loadProfile();
    const ready = p.name && p.lang && p.to;
    router.push(ready ? `/app/${view ? '#' + view : ''}` : `/start/${view ? '#' + view : ''}`);
  };
  const download = () => {
    if (APK_URL) window.location.href = APK_URL;
    else setMsg('The Android app is not ready yet. You can use Ambila Chat in your browser for now.');
  };

  return (
    <section className={`land${about ? ' about' : ''}`}>
      <div className="lbar">
        <Logo className="brand-logo" />
        Ambila Chat<span className="sp" />
        <button type="button" className="btn g" aria-pressed={about} onClick={() => setAbout(!about)}>About</button>
        <ThemeButton />
      </div>

      <section className="labout" aria-label="About">
        <div>
          <h2>About</h2>
        </div>
      </section>

      <div className="lhero">
        <div>
          <h1>Talk to anyone in Zambia, in your own voice.</h1>
          <p className="lead">Ambila Chat turns speech into Bemba, Kiikaonde, Nyanja and English while you talk, and it still sounds like you.</p>
          <div className="cta">
            <button type="button" className="a" onClick={download}><b>Download the Android app</b><small>Works offline, no data needed</small></button>
            <button type="button" className="b" onClick={() => enter('')}><b>Use in your browser</b><small>Online, nothing to install</small></button>
          </div>
          <p className="lhint" role="status" aria-live="polite">{msg}</p>
          <div className="lfeat">
            {FEATURES.map((f) => (
              <button type="button" key={f.id} className="feat" onClick={() => enter(f.id)}>
                <span className="ic"><svg viewBox="0 0 24 24">{f.icon}</svg></span>
                <span><b>{f.title}</b><small>{f.text}</small></span>
              </button>
            ))}
          </div>
          <p className="lhint">Tap a feature to try it in your browser.</p>
        </div>

        <div className="lvis" aria-hidden="true">
          <Logo className="big" size={440} />
          <div className="phone">
            <div className="ph"><span className="av" style={{ background: '#D9822B' }}>K</span>Kanyoka Prince</div>
            <div className="m">
              <div className="vo"><span className="play"><Play /></span><Wave /></div>
              <div className="tr"><em>Kiikaonde</em>Muji byeepi?</div>
              <div className="tr"><em>English</em>How are you?</div>
            </div>
            <div className="m me">
              <div className="vo"><span className="play"><Play /></span><Wave /></div>
              <div className="tr"><em>English</em>I am well, thank you.</div>
              <div className="tr"><em>Kiikaonde</em>Nji bulongo, nasanta</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
