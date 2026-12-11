// Language table. `status`:
//   'ready'  = full pipeline verified on paper (speech-to-text + translation); TTS coverage still to check.
//   'soon'   = at least one step has no model/data yet. Selectable, but real translation is blocked.
// Codes are null where NOT found in Meta's lists (checked against model pages, see README).
// Do NOT fill a null in from the blueprint without verifying it against the FLORES-200 / MMS lists.
export const LANGUAGES = [
  { id: 'en',  name: 'English',   status: 'ready', mms: 'eng', nllb: 'eng_Latn' },
  { id: 'bem', name: 'Bemba',     status: 'ready', mms: 'bem', nllb: 'bem_Latn' },
  { id: 'nya', name: 'Nyanja',    status: 'ready', mms: 'nya', nllb: 'nya_Latn' },
  { id: 'kqn', name: 'Kiikaonde', status: 'soon',  mms: null,  nllb: null, needs: 'recordings and sentence pairs from Kiikaonde speakers' },
  { id: 'lue', name: 'Luvale',    status: 'soon',  mms: null,  nllb: null, needs: 'recordings and sentence pairs from Luvale speakers' },
  { id: 'lun', name: 'Lunda',     status: 'soon',  mms: null,  nllb: null, needs: 'labelled speech and sentence pairs' },
  { id: 'toi', name: 'Tonga',     status: 'soon',  mms: null,  nllb: null, needs: 'a speech model (data exists) and sentence pairs' },
  { id: 'loz', name: 'Lozi',      status: 'soon',  mms: null,  nllb: null, needs: 'a speech model (data exists) and sentence pairs' },
];

const find = (id) => LANGUAGES.find((l) => l.id === id);
export const langName = (id) => find(id)?.name ?? id;
export const isReady = (id) => find(id)?.status === 'ready';
export const soonLanguages = (...ids) => ids.map(find).filter((l) => l && l.status === 'soon');
export const pairReady = (a, b) => isReady(a) && isReady(b);
