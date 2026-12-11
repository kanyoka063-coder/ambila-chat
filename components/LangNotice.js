import { MOCK } from '../lib/api';
import { soonLanguages } from '../lib/languages';

// Shown whenever a language pair includes a "coming soon" language.
export default function LangNotice({ ids }) {
  const soon = soonLanguages(...ids);
  if (!soon.length) return null;
  const names = soon.map((l) => l.name).join(' and ');
  return (
    <p className="note" role="note">
      <b>{names} {soon.length > 1 ? 'are' : 'is'} coming soon.</b>{' '}
      {MOCK
        ? 'You are seeing demo data, not real translation.'
        : 'Translation is not available for this language yet.'}{' '}
      We still need {soon.map((l) => l.needs).join('; ')}. A &ldquo;Help us build this language&rdquo; page is planned.
    </p>
  );
}
