import './globals.css';

export const metadata = { title: 'Ambila Chat', description: 'Speak, listen and study in your own language.' };
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Sets the saved (or system) theme before first paint, so there is no flash.
const themeScript = `try{var p=JSON.parse(localStorage.getItem('ambila.profile.v1')||'{}');
var t=p.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
