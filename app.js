{
'use strict';
const NATIVE = window.AppNative || null; // the phone side, see phone.js
/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const main = $('#main'), tabs = $('#tabs');
const h = (tag, a = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(a || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && !['list', 'type', 'form'].includes(k) && typeof v !== 'string') e[k] = v;
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false));
  return e;
};
const kids = k => k.flat(9).filter(x => x != null && x !== false && x !== '');
const put = (el, ...k) => el.replaceChildren(...kids(k)), add = (el, ...k) => el.append(...kids(k));
const ICON = {
  today: 'M4 20c4-1 3-7 7-8s4-6 9-8M4 20h.01M20 4h.01', practice: 'M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z', words: 'M7 4h11a2 2 0 0 1 2 2v11M4 8h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4z', progress: 'M4 20V10M10 20V4M16 20v-7M21 20H3',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6', back: 'M15 5l-7 7 7 7', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', send: 'M5 12h14M13 6l6 6-6 6', play: 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6', slow: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  fr: 'M4 6h9M8.500 4v2M11 6c-.8 4-3.500 6.500-7 8M6 9c1 2.500 3.500 4.500 6 5M13 20l4-9 4 9M14.500 17h5', ear: 'M7 10a5 5 0 0 1 10 0c0 4-4 4-4 8a2.500 2.500 0 0 1-4.500 1.500M10 10a2 2 0 0 1 4 0', eye: 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', check: 'M5 13l4 4L19 7', x: 'M6 6l12 12M18 6L6 18', ring: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z', help: 'M9 9a3 3 0 1 1 4 2.800c-.8.300-1 .9-1 1.700M12 17h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', shuffle: 'M4 7h4l8 10h4M4 17h4l2-2.500M14 9.500L16 7h4M18 5l2 2-2 2M18 15l2 2-2 2'
};
const ic = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', ICON[n]); s.append(p); return s; };
const ib = (icon, label, on, a = {}) => h('button', { class: 'ib', type: 'button', 'aria-label': label, title: label, onclick: on, ...a }, ic(icon));
const btn = (label, on, cls = '', a = {}) => h('button', { class: 'btn ' + cls, type: 'button', onclick: on, ...a }, label);
const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return day(d); };
const gap = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'w';
const str = (x, n = 600) => typeof x === 'string' ? x.trim().slice(0, n) : '';
const arr = x => Array.isArray(x) ? x : [];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const ls = { get(k) { try { return JSON.parse((window.AppStore || localStorage).getItem(k)); } catch { return null; } }, set(k, v) { try { const st = window.AppStore || localStorage; v == null ? st.removeItem(k) : st.setItem(k, JSON.stringify(v)); } catch { } } };
let toastT; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3800); };
const LINK = '';

/* ---------- saved data: cloud per person, device copy when there is no cloud ---------- */
const DEFAULTS = { depart: '2027-02-22', variety: 'en-GB', engine: 'claude', voice: 'buttery', rate: 1, autoSpeak: true, autoSend: true, listenFirst: false, fast: true, about: DEFAULT_ABOUT, newPerDay: 6, decks: DECKS.map(d => d.id), nvoice: '', model: 'claude-haiku-5-5' };
const KINDS = ['words', 'sessions', 'days', 'tests'];
const data = { profile: {}, words: {}, sessions: {}, days: {}, tests: {} };
const cloud = { mode: 'connecting', ready: false, late: false, base: '', db: null };
const pend = {}, busy = {}, exists = new Set(), loaded = new Set();
let S = { ...DEFAULTS };
const readSettings = () => { S = { ...DEFAULTS, ...(data.profile.settings || {}) }; };
if (NATIVE) Object.assign(NATIVE, { model: () => S.model, voice: () => S.nvoice, lang: () => S.variety });
const refOf = key => { const [k, id] = key.split('|'); return k === 'profile' ? cloud.db.doc(cloud.base + '/profile') : cloud.db.doc(cloud.base + '/lists/' + k + '/' + id); };
const rowOf = key => { const [k, id] = key.split('|'); return k === 'profile' ? data.profile : data[k][id]; };
let keepT = null; const keepNow = () => { if (keepT) { clearTimeout(keepT); keepT = null; ls.set('te.data', data); } };
const keepSoon = () => { if (!cloud.ready) return; clearTimeout(keepT); keepT = setTimeout(keepNow, NATIVE ? 300 : 0); };
addEventListener('visibilitychange', () => { if (document.hidden) keepNow(); }); NATIVE?.when('pause', keepNow);
const save = (k, id, patch) => {
  if (k === 'profile') { data.profile = { ...data.profile, ...patch }; readSettings(); } else data[k][id] = { ...(data[k][id] || {}), ...patch };
  const key = k + '|' + id; pend[key] = pend[key]?._del ? { ...rowOf(key) } : { ...(pend[key] || {}), ...patch };
  if (cloud.mode !== 'cloud') keepSoon();
  flush(key);
};
const flush = async key => {
  if (cloud.mode !== 'cloud' || !cloud.ready || busy[key]) return;
  busy[key] = true; let tries = 0;
  while (pend[key]) {
    const p = pend[key]; delete pend[key];
    try {
      if (p._del) { await refOf(key).delete(); exists.delete(key); }
      else if (exists.has(key)) await refOf(key).update(p);
      else { await refOf(key).set({ ...rowOf(key) }); exists.add(key); }
    } catch (e) {
      if (tries++ < 2 && e?.code === 'unavailable') { pend[key] = { ...p, ...(pend[key] || {}) }; await new Promise(r => setTimeout(r, 1500 + Math.random() * 1500)); }
      else { toast("Sauvegarde impossible pour l'instant. Garde l'app ouverte et réessaie."); ls.set('te.data', data); break; }
    }
  }
  busy[key] = false;
};
const removeWord = id => { delete data.words[id]; pend['words|' + id] = { _del: true }; if (cloud.mode !== 'cloud') keepSoon(); flush('words|' + id); };
const goLocal = () => { cloud.mode = 'local'; let d = ls.get('te.data'); if (NATIVE) { if (!d) d = ls.get('te.backup'); else if (ls.get('te.backupday') !== day()) { ls.set('te.backup', d); ls.set('te.backupday', day()); } } if (d) for (const k in data) data[k] = { ...(d[k] || {}), ...data[k] }; readSettings(); cloud.ready = true; if (Object.keys(pend).length) keepSoon(); refresh(); };
const connect = async () => {
  const C = window.claude; if (!C?.use) return goLocal();
  const [db, user] = await Promise.all([C.use('db').catch(() => null), C.use('user').catch(() => null)]);
  const id = db && user ? await user.id().catch(() => null) : null;
  if (!db || !id) return goLocal();
  Object.assign(cloud, { mode: 'cloud', db, base: 'data/users/' + id });
  const slow = setTimeout(() => { cloud.late = true; refresh(); }, 10000);
  const got = k => { loaded.add(k); if (loaded.size === KINDS.length + 1 && !cloud.ready) { cloud.ready = true; clearTimeout(slow); cloud.late = false; bringLocal(); Object.keys(pend).forEach(flush); refresh(); } };
  const dead = () => { clearTimeout(slow); cloud.late = true; refresh(); };
  db.doc(cloud.base + '/profile').onSnapshot(s => {
    if (s.exists) { exists.add('profile|me'); data.profile = { ...s.data(), ...(pend['profile|me'] || {}) }; readSettings(); }
    if (!s.metadata.fromCache) got('profile'); refresh();
  }, dead);
  for (const k of KINDS) db.collection(cloud.base + '/lists/' + k).limit(1000).onSnapshot(q => {
    const next = {}; for (const d of q.docs) { next[d.id] = d.data(); exists.add(k + '|' + d.id); }
    for (const key in pend) { const [kk, id] = key.split('|'); if (kk === k) { if (pend[key]._del) delete next[id]; else next[id] = { ...(next[id] || {}), ...pend[key] }; } }
    data[k] = next; if (!q.metadata.fromCache) got(k); refresh();
  }, dead);
};
// What was saved on the device while the cloud was missing joins the account
const bringLocal = () => { const d = ls.get('te.data'); if (!d) return; for (const k of KINDS) for (const id in d[k] || {}) if (!data[k][id]) save(k, id, d[k][id]); if (d.profile?.settings && !data.profile.settings) save('profile', 'me', d.profile); ls.set('te.data', null); };

/* ---------- derived numbers ---------- */
const today = () => day();
const sessions = () => Object.entries(data.sessions).map(([id, s]) => ({ id, ...s })).sort((a, b) => (b.ts || 0) - (a.ts || 0));
const tests = () => Object.values(data.tests).sort((a, b) => a.ts - b.ts);
const level = () => tests().at(-1)?.cefr || data.profile.level || 'B1';
const streak = () => { let n = 0, d = today(); if (!(data.days[d]?.minutes > 0)) d = addDays(d, -1); while (data.days[d]?.minutes > 0) { n++; d = addDays(d, -1); } return n; };
const topErrors = (days = 45) => { const from = addDays(today(), -days), m = {}; for (const s of sessions()) if (s.date >= from) for (const e of arr(s.errors)) { const t = ERROR_TYPES[e.t] ? e.t : 'other'; (m[t] ||= []).push(e); } return Object.entries(m).sort((a, b) => b[1].length - a[1].length); };
const testDue = () => { const t = tests().at(-1); return !t ? 'first' : gap(t.date, today()) >= 7 ? 'week' : null; };
const dayDoc = () => data.days[today()] || {};
const patchDay = p => save('days', today(), p);
const markDone = step => { patchDay({ done: { ...(dayDoc().done || {}), [step]: true } }); const d = dayDoc().done; if (NATIVE && d.warm && d.role && d.words) ls.set('te.done', today()); };
const addMinutes = m => patchDay({ minutes: Math.round(((dayDoc().minutes || 0) + m) * 10) / 10 });

/* ---------- vocabulary and spaced repetition ---------- */
const CATALOG = DECKS.flatMap(d => d.words.split('\n').map(l => { const [en, fr, ex] = l.split('|'); return { id: slug(en), en, fr, ex, deck: d.id }; }));
const addWord = (w, src = '') => {
  const en = str(w?.en, 80), fr = str(w?.fr, 120); if (!en || !fr) return null; const id = slug(en);
  if (!data.words[id]) save('words', id, { en, fr, ex: str(w.ex, 200), own: true, src, added: today(), due: today(), reps: 0, ivl: 0, ease: 2.5 });
  return id;
};
const dueCards = () => Object.entries(data.words).filter(([, w]) => w.due <= today()).map(([id, w]) => ({ id, ...w })).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : a.reps - b.reps);
const newCards = n => { const used = Object.values(data.words).filter(w => w.deck && w.first === today()).length; const left = clamp(n - used, 0, 50), out = [], pool = S.decks.map(id => CATALOG.filter(c => c.deck === id && !data.words[c.id])); let any = true; while (out.length < left && any) { any = false; for (const p of pool) if (p.length && out.length < left) { out.push({ ...p.shift(), reps: 0, ivl: 0, ease: 2.5, fresh: true }); any = true; } } return out; };
const queue = () => { const due = dueCards().slice(0, 20); return [...due, ...newCards(S.newPerDay).slice(0, 24 - due.length)]; };
const nextIvl = (c, g) => g === 0 ? 0 : g === 1 ? (c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.max(2, Math.round(c.ivl * c.ease))) : (c.reps === 0 ? 4 : Math.round(Math.max(1, c.ivl) * c.ease * 1.4));
const rate = (c, g) => {
  const ivl = nextIvl(c, g), n = { en: c.en, fr: c.fr, ex: c.ex || '', reps: g ? c.reps + 1 : 0, ivl, ease: clamp((c.ease || 2.5) + (g === 0 ? -.2 : g === 2 ? .1 : 0), 1.3, 3), due: addDays(today(), ivl), lapses: (c.lapses || 0) + (g ? 0 : 1) };
  if (c.deck) n.deck = c.deck; if (c.fresh) n.first = today();
  save('words', c.id, n); return { ...c, ...n, fresh: false };
};
const known = w => w.ivl >= 21;

/* ---------- Claude ---------- */
let sample = null, tts = null, dict = null, desk = null, aiReady = false;
const boot = async () => { const C = window.claude; if (!C?.use) { aiReady = true; return; } const u = n => C.use(n).catch(() => null); u('tts').then(t => { tts = t; }); u('dictation').then(d => { dict = d; if (d) wireDict(d); }); u('desktop').then(setupDesk); sample = await u('sample'); aiReady = true; refresh(); };
const aiError = e => ({ not_granted: "L'app n'a pas l'autorisation d'utiliser Claude. Recharge la page et accepte la demande.", sampling_disabled: "Claude n'est pas disponible pour ce compte.", rate_limited: "Limite d'utilisation atteinte pour le moment. Réessaie un peu plus tard ; les cartes de vocabulaire marchent sans IA.", session_expired: 'Ta session Claude a expiré. Reconnecte-toi puis réessaie.', no_key: "Le tuteur IA n'est pas encore activé. Le vocabulaire, la grammaire et l'écoute marchent sans lui.", bad_key: 'La clé du tuteur est refusée. Vérifie-la dans les réglages.', no_credit: "Le crédit de ton compte API est épuisé. Recharge-le pour continuer.", offline: "Pas de connexion Internet. Les cartes et la grammaire marchent sans réseau.", none: "Le tuteur IA n'est pas disponible ici. Ouvre le lien en étant connecté à ton compte Claude." }[e?.code] || 'La réponse a été interrompue. Réessaie.');
const opts = o => ({ cache: false, ...(S.fast ? { effort: 'low' } : {}), ...o });
const ai = () => !!sample && sample.ready?.() !== false; // without it, everything runs from scenes.js and checker.js
const need = () => { if (!sample) throw { code: 'none' }; };
const askJson = async (p, o = {}) => { need(); return sample.json(p, opts(o)); };
const TYPES = Object.keys(ERROR_TYPES).join(', ');
const english = () => S.variety === 'en-US' ? 'American' : 'British';
const WORDFMT = '"words": up to 4 useful words or expressions worth learning at this level, each {"en","fr","ex"} with "ex" a short example sentence';
const cleanErrors = a => arr(a).map(e => ({ t: ERROR_TYPES[e?.t] ? e.t : 'other', bad: str(e?.bad, 160), good: str(e?.good, 160), why: str(e?.why, 200) })).filter((e, i, l) => e.bad && e.good && e.bad !== e.good && l.findIndex(x => x.bad.toLowerCase() === e.bad.toLowerCase()) === i).slice(0, 12);
const cleanWords = a => arr(a).filter(w => str(w?.en) && str(w?.fr)).map(w => ({ en: str(w.en, 80), fr: str(w.fr, 120), ex: str(w.ex, 200) })).slice(0, 6);

/* ---------- voice out ---------- */
let ttsOff = false, saying = 0;
const synth = window.speechSynthesis;
const canSpeak = () => (tts && !ttsOff) || !!synth;
const stopSpeak = () => { saying++; try { tts?.active() && tts.stop().catch(() => { }); } catch { } try { synth?.cancel(); } catch { } };
const phoneVoice = lang => { const v = synth.getVoices().filter(x => x.lang.replace('_', '-').startsWith(lang)); return v.find(x => /natural|google|premium/i.test(x.name)) || v[0] || null; };
const phoneSay = (lines, rate, run) => new Promise(done => {
  if (!synth) return done(); synth.cancel(); const parts = lines.flatMap(l => (l.text.match(/[^.!?]+[.!?]*\s*/g) || [l.text]).map(t => ({ t: t.trim(), b: l.b }))).filter(p => p.t); let i = 0;
  const step = () => { if (run !== saying || i >= parts.length) return done(); const p = parts[i++], u = new SpeechSynthesisUtterance(p.t); const lang = p.b ? (S.variety === 'en-GB' ? 'en-US' : 'en-GB') : S.variety; u.lang = lang; const v = phoneVoice(lang); if (v) u.voice = v; u.rate = rate; u.pitch = p.b ? .85 : 1; u.onend = step; u.onerror = () => done(); phoneSay.keep = u; synth.speak(u); };
  step();
});
// text or [{text, b}] where b marks the second speaker
const say = async (what, rate = S.rate) => {
  stopSpeak(); const run = saying, lines = typeof what === 'string' ? [{ text: what }] : what;
  if (NATIVE) { try { await tts?.speak(lines, { rate }); } catch (e) { if (e?.code === 'upstream_error' && !say.told && (say.told = true)) toast("La voix anglaise n'est pas installée. Regarde « Synthèse vocale » dans les réglages du téléphone."); } return; }
  if (S.engine === 'claude' && tts && !ttsOff) {
    const other = S.voice === 'glassy' ? 'rounded' : 'glassy';
    try { await tts.speak(lines.map(l => ({ text: l.text.slice(0, 1900), voice: l.b ? other : S.voice, language: S.variety })), { rate }); return; }
    catch (e) { if (e?.code === 'not_granted') { ttsOff = true; return toast('La lecture à voix haute est désactivée dans les autorisations de la page.'); } if (['stopped', 'no_gesture', 'busy', 'invalid_argument'].includes(e?.code)) return; if (e?.code === 'rate_limited') toast('Voix Claude en pause : je continue avec la voix du téléphone.'); }
  }
  if (run === saying) await phoneSay(lines, rate, run);
};
const spk = (text, label = 'Listen', r) => ib(r ? 'slow' : 'play', label, () => say(text, r), {});

/* ---------- voice in ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition, ANDROID = /Android/i.test(navigator.userAgent);
let dictDead = false, srDead = false;
const mic = { on: false, fin: '', part: '', cb: null, eng: '', t0: 0, ms: 0 };
const micText = () => (mic.fin + ' ' + mic.part).replace(/\s+/g, ' ').trim();
const micEmit = () => mic.on && mic.cb?.onText?.(micText());
const micEnd = reason => { if (!mic.on) return; const cb = mic.cb, t = micText(); mic.on = false; mic.ms = Date.now() - mic.t0; mic.cb = null; cb?.onEnd?.(t, reason); };
const wireDict = d => {
  d.onPartial(e => { if (mic.on && mic.eng === 'dict') { mic.part = e.text; micEmit(); } });
  d.onFinal(e => { if (mic.on && mic.eng === 'dict') { mic.fin += e.text; mic.part = ''; micEmit(); } });
  d.onState(e => { if (e.state === 'listening' && mic.on) mic.t0 = Date.now(); if (e.state === 'idle' && mic.on && mic.eng === 'dict' && !mic.closing) micFail(e.reason); });
};
const micFail = code => {
  if (!mic.on) return;
  if (['stopped', 'viewer_stopped', 'hidden', 'time_limit'].includes(code)) return micEnd('done');
  if (NATIVE) { micEnd('error'); if (code === 'not_granted') return voiceHelp(); return toast({ offline: "La reconnaissance vocale a besoin d'Internet, ou de l'anglais hors ligne installé dans Google.", language: "Ajoute l'anglais dans les langues de reconnaissance vocale de Google.", unavailable: "Aucune reconnaissance vocale sur ce téléphone. Installe l'application Google." }[code] || 'Le micro ne répond pas. Touche-le encore une fois.'); }
  if (mic.eng === 'dict' && ['not_granted', 'unavailable'].includes(code)) dictDead = true;
  if (mic.eng === 'sr' && code !== 'network') srDead = true;
  micEnd('error');
  if (code === 'dismissed') return; if (!canListen()) return voiceHelp();
  toast(code === 'rate_limited' ? 'Micro occupé. Réessaie dans un instant.' : 'Le micro ne répond pas. Touche-le encore une fois.');
};
const canListen = () => (dict && !dictDead) || (SR && !srDead);
// Call straight from a click: both engines need the press
const micStart = cb => {
  if (mic.on) return true; stopSpeak(); if (!canListen()) { voiceHelp(); return false; }
  Object.assign(mic, { on: true, fin: '', part: '', cb, t0: Date.now(), ms: 0, closing: false, eng: dict && !dictDead ? 'dict' : 'sr' });
  if (mic.eng === 'dict') dict.start({ language: NATIVE ? S.variety : 'en' }).catch(e => micFail(e?.code)); else srRun();
  return true;
};
const srRun = () => {
  const r = mic.rec = new SR(); let fatal = '', quiet = Date.now(); r.lang = S.variety; r.interimResults = true; r.continuous = !ANDROID;
  r.onresult = e => { quiet = Date.now(); let t = ''; for (const x of e.results) { const s = x[0].transcript.trim(); t = t && s.toLowerCase().startsWith(t.toLowerCase()) ? s : (t + ' ' + s).trim(); } mic.part = t; micEmit(); };
  r.onerror = e => { if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'].includes(e.error)) fatal = e.error; };
  r.onend = () => { if (!mic.on || mic.rec !== r) return; mic.fin = micText(); mic.part = ''; if (mic.closing) return micEnd('done'); if (fatal) return micFail(fatal); if (Date.now() - quiet > 40000) return micEnd('done'); setTimeout(() => { if (mic.on && !mic.closing) srRun(); else if (mic.on) micEnd('done'); }, 120); };
  try { r.start(); } catch { micFail('error'); }
};
const micStop = () => { if (!mic.on || mic.closing) return; mic.closing = true; if (mic.eng === 'dict') dict.stop().catch(() => { }).then(() => micEnd('done')); else { const r = mic.rec; try { r.stop(); } catch { } setTimeout(() => { if (mic.rec === r && mic.closing) micEnd('done'); }, 1500); } };
const micCancel = () => { if (!mic.on) return; mic.cb = null; mic.closing = true; if (mic.eng === 'dict') dict.stop().catch(() => { }); else try { mic.rec.abort(); } catch { } mic.on = false; };
const voiceHelp = () => NATIVE ? sheet('Microphone', h('p', {}, "L'app a besoin du micro pour t'écouter. Ouvre son adresse dans Chrome, touche l'icône à gauche de l'adresse, puis « Autorisations », et autorise le micro."), null) : sheet('Voice needs Chrome', h('p', {}, "Le micro ne marche pas dans l'application Claude ni dans Firefox. Ouvre cette page dans Chrome (téléphone) ou dans Chrome / Edge (PC), connecté à ton compte Claude, puis autorise le micro."), LINK.startsWith('http') && h('p', { class: 'small', style: 'overflow-wrap:anywhere' }, LINK), LINK.startsWith('http') && btn('Copy the link', () => navigator.clipboard.writeText(LINK).then(() => toast('Lien copié. Colle-le dans la barre de Chrome.')).catch(() => toast('Sélectionne le lien pour le copier.')), 'go'), h('p', { class: 'fr small' }, 'Si le micro a été refusé, réactive-le dans le menu des autorisations de la page. En attendant, tu peux tout faire en écrivant.'));

/* ---------- shared pieces ---------- */
const sheet = (title, ...kids) => { const d = h('dialog', { 'aria-label': title, onclose: () => { d.remove(); refresh(); } }, h('div', { class: 'stack' }, h('div', { class: 'row' }, h('h2', { class: 'grow' }, title), ib('x', 'Close', () => d.close())), kids)); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); d.showModal(); return d; };
const dots = () => h('span', { class: 'dots', 'aria-label': 'Thinking' }, h('i'), h('i'), h('i'));
const norm = w => w.toLowerCase().replace(/[’]/g, "'").replace(/[^\p{L}\p{N}']/gu, '');
const lcs = (a, b) => { const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); const A = new Set(), B = new Set(); let i = 0, j = 0; while (i < n && j < m) if (a[i] === b[j]) { A.add(i++); B.add(j++); } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; return [A, B]; };
const diff = (bad, good) => { const a = bad.split(/\s+/).filter(Boolean), b = good.split(/\s+/).filter(Boolean), [A, B] = lcs(a.map(norm), b.map(norm)); return [h('span', {}, a.map((w, i) => [A.has(i) ? w : h('s', {}, w), ' '])), h('span', {}, b.map((w, i) => [B.has(i) ? w : h('mark', {}, w), ' ']))]; };
const tapText = text => h('span', { class: 'say' }, text.split(/(\s+)/).map(t => /\p{L}/u.test(t) ? h('span', { class: 'w', onclick: e => { if (!e.target.closest('.veil')) lookup(t, text); } }, t) : t));
const lookup = async (raw, sentence) => {
  const w = raw.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ''), out = h('div', { class: 'stack' }, dots()); sheet(w, h('div', { class: 'row' }, spk(w), spk(w, 'Slowly', .75)), out);
  const lw = w.toLowerCase(), hit = CATALOG.find(c => c.en.replace(/^to /, '') === lw) || Object.values(data.words).find(x => x.en.toLowerCase().replace(/^to /, '') === lw) || CATALOG.find(c => lw.length > 3 && c.en.toLowerCase().replace(/^to /, '').split(/[^a-z]+/).includes(lw));
  if (!hit && !ai()) { const fr = h('input', { type: 'text', id: 'lkfr', placeholder: 'En français…', 'aria-label': 'Traduction' }); return put(out, h('p', { class: 'fr' }, "Ce mot n'est pas encore dans le dictionnaire de l'app. Cherche-le, puis écris sa traduction pour le garder dans ton carnet."), h('div', {}, btn('Translate online', () => NATIVE?.N.openUrl('https://translate.google.com/?sl=en&tl=fr&op=translate&text=' + encodeURIComponent(w)), 'line')), fr, h('div', {}, btn('Save to my words', e => { if (!fr.value.trim()) return toast('Écris la traduction.'); addWord({ en: w, fr: fr.value, ex: sentence.length < 200 ? sentence : '' }, 'tap'); e.target.disabled = true; e.target.textContent = 'Saved'; }, 'go'))); }
  try { const r = hit || await askJson(`A French-speaking learner taps the word "${w}" in this sentence: "${sentence.slice(0, 500)}". Reply with only JSON {"en": the word or the full expression it belongs to, in dictionary form, "fr": short French translation for this context, "def": simple English definition under 15 words, "ex": one short new example}.`, { cache: true });
    put(out, h('p', {}, h('b', {}, str(r.en) || w), ' : ', str(r.fr)), str(r.def) && h('p', { class: 'fr' }, str(r.def)) || '', h('p', {}, str(r.ex)), btn('Save to my words', e => { addWord(r, 'tap'); e.target.disabled = true; e.target.textContent = 'Saved'; }, 'go')); }
  catch (e) { put(out, h('p', {}, aiError(e))); }
};
const wordChips = ws => ws.length ? h('div', { class: 'stack', style: 'gap:0' }, ws.map(w => { const row = h('div', { class: 'wrow' }, spk(w.en), h('div', {}, h('b', {}, w.en), h('div', { class: 'fr small' }, w.fr)), ib('x', 'Remove ' + w.en, () => { removeWord(slug(w.en)); row.remove(); })); return row; })) : null;
const fixList = es => es.map(e => h('div', { class: 'fixline' }, ...diff(e.bad, e.good), e.why && h('span', { class: 'fr small' }, e.why)));
const bar = (title, back, ...right) => h('div', { class: 'bar' }, ib('back', 'Back', back || (() => go('today'))), h('h2', {}, title), right);
const errBox = (e, retry) => h('div', { class: 'note', role: 'alert' }, h('p', {}, aiError(e)), h('div', { class: 'row wrap' }, NATIVE && ['no_key', 'bad_key', 'no_credit'].includes(e?.code) && btn('Set up the tutor', () => tutorSetup(retry), 'go'), retry && btn('Try again', retry)));
const record = s => { const id = Date.now().toString(36); const { log, ...row } = s; save('sessions', id, { ts: Date.now(), date: today(), errors: [], minutes: 0, ...row, errors: cleanErrors(row.errors).slice(0, 20) }); if (log && cloud.mode === 'cloud' && cloud.ready) cloud.db.doc(cloud.base + '/lists/logs/' + id).set({ log }).catch(() => { }); addMinutes(s.minutes || 0); return id; };
const clock = () => { let act = 0, last = Date.now(); return { tick() { const n = Date.now(); act += Math.min(n - last, 90000); last = n; return act / 60000; } }; };

/* ---------- routing ---------- */
const TABS = [['today', 'Today'], ['practice', 'Practice'], ['words', 'Words'], ['progress', 'Progress']];
let cleanup = [], here = '';
const leave = f => cleanup.push(f);
const go = (v, p) => { if (p !== undefined) params[v] = p; if (location.hash.slice(1) === v) route(); else location.hash = v; };
const params = {};
const route = () => {
  cleanup.forEach(f => f()); cleanup = []; stopSpeak(); micCancel();
  let v = location.hash.slice(1) || 'today'; if (!VIEWS[v] || (v === 'session' && !A) || (['drill', 'email', 'recap'].includes(v) && !params[v])) v = 'today';
  here = v; document.body.dataset.view = v; document.body.classList.toggle('full', !TABS.some(t => t[0] === v)); drawTabs(); put(main, VIEWS[v]()); scrollTo(0, 0);
};
const drawTabs = () => { const due = cloud.ready ? dueCards().length : 0; put(tabs, ...TABS.map(([id, t]) => h('a', { href: '#' + id, 'aria-current': here === id ? 'page' : null }, ic(id), t, id === 'words' && due > 0 && h('span', { class: 'badge' }, String(due))))); };
let rT; const refresh = () => { clearTimeout(rT); rT = setTimeout(() => { if (!here || document.body.classList.contains('full') || $('dialog') || main.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return drawTabs(); const y = scrollY; drawTabs(); put(main, VIEWS[here]()); scrollTo(0, y); }, 120); };

/* ---------- today ---------- */
const DRILLS = {
  talk: ['60-second talk', "Parle une minute sans t'arrêter, puis vois ton débit, tes erreurs et un exemple.", 'mic'], listen: ['Listening', "Écoute sans lire, réponds, puis découvre le texte.", 'play'], grammar: ['Fix your grammar', 'Huit questions choisies selon tes erreurs fréquentes.', 'pen'],
  say: ['Pronunciation', "Lis cinq phrases à voix haute ; l'app te montre les mots mal reconnus.", 'ear'], academic: ['Academic sentences', 'Trois idées en français à écrire en bon anglais scientifique.', 'fr']
};
const ORDER = ['talk', 'listen', 'grammar', 'say', 'academic'];
const dayNo = () => gap('2026-01-01', today());
const least = (list, kind) => { const n = {}; for (const s of sessions()) if (s.kind === kind && s.date < today()) n[s.ref] = (n[s.ref] || 0) + 1; return [...list].sort((a, b) => (n[a.id] || 0) - (n[b.id] || 0))[0]; };
const plan = () => {
  const p = dayDoc().plan || {}, warm = p.warm || ORDER[(dayNo() + 2) % 5], mail = dayNo() % 4 === 0;
  const role = p.role ? (p.role.startsWith('email:') ? { email: EMAILS.find(e => e.id === p.role.slice(6)) } : { sc: SCENARIOS.find(s => s.id === p.role) }) : mail ? { email: least(EMAILS, 'email') } : { sc: least(SCENARIOS.filter(s => s.id !== 'free'), 'role') };
  return { warm, role };
};
const missionSteps = () => {
  const p = plan(), d = dayDoc().done || {}, n = queue().length;
  return [
    { id: 'warm', icon: DRILLS[p.warm][2], t: 'Warm-up: ' + DRILLS[p.warm][0].toLowerCase(), fr: DRILLS[p.warm][1], min: 4, done: d.warm, run: () => go('drill', { kind: p.warm, mission: true }) },
    p.role.email ? { id: 'role', icon: 'send', t: p.role.email.title, fr: p.role.email.fr, min: 10, done: d.role, run: () => go('email', { id: p.role.email.id, mission: true }) }
      : { id: 'role', icon: 'practice', t: p.role.sc.title, fr: p.role.sc.fr, min: 10, done: d.role, run: () => startRole(p.role.sc.id, true) },
    { id: 'words', icon: 'words', t: n ? `Review ${n} word${n > 1 ? 's' : ''}` : 'Words are up to date', fr: 'Cartes de révision : tes mots et le vocabulaire scientifique.', min: 6, done: d.words, run: () => go('review', { mission: true }) }
  ];
};
const nextStep = () => missionSteps().find(s => !s.done);
const hero = () => {
  const left = gap(today(), S.depart), n = streak();
  const cv = h('canvas', { 'aria-hidden': 'true' }), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'route'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Route from Marrakech to Bucharest and Timișoara');
  const el = h('section', { class: 'hero' }, cv, svg, h('div', { class: 'top' }, h('span', {}, NATIVE ? 'My English' : 'English for Timișoara'), ib('gear', 'Settings', settings)),
    h('div', { class: 'txt' }, h('h1', {}, left > 1 ? left + ' days to go' : left === 1 ? 'One day to go' : left === 0 ? 'Departure day' : left > -160 ? `Day ${1 - left} abroad` : n > 1 ? n + ' days in a row' : 'Keep it alive'), h('p', {}, `Level ${level()}` + (n ? ` · ${n}-day streak` : '')), h('p', { class: 'fr small' }, left >= 0 ? 'Avant ton départ. Vingt minutes par jour.' : 'Vingt minutes par jour suffisent pour garder ton anglais.')));
  const start = '2026-12-22', t = clamp(gap(start, today()) / Math.max(1, gap(start, S.depart)), 0, 1);
  const draw = () => { const w = el.clientWidth, H = el.clientHeight; if (w && H) { contours(cv, w, H); drawRoute(svg, w, H, t); } };
  const ro = new ResizeObserver(draw); ro.observe(el); leave(() => ro.disconnect()); return el;
};
const contours = (cv, w, H) => {
  const r = Math.min(2, devicePixelRatio || 1); cv.width = w * r; cv.height = H * r; const c = cv.getContext('2d'); c.scale(r, r); c.strokeStyle = '#23706e';
  const g = 12, nx = Math.ceil(w / g) + 1, ny = Math.ceil(H / g) + 1, a = w / H, G = (x, y, cx, cy, s) => Math.exp(-(((x - cx * a) ** 2) + (y - cy) ** 2) / s);
  const f = (i, j) => { const x = i * g / H, y = j * g / H; return 1.3 * G(x, y, .8, .38, .16) + 1.1 * G(x, y, .08, .95, .22) - .7 * G(x, y, .42, .3, .2) + .22 * Math.sin(x * 4.1 + y * 2.3) + .16 * Math.sin(y * 6.2 - x * 2.2); };
  const F = Array.from({ length: nx }, (_, i) => Float32Array.from({ length: ny }, (_, j) => f(i, j)));
  for (let k = -9; k < 16; k++) { const L = k * .1 + .03; c.lineWidth = k % 5 === 0 ? 1.8 : .8; c.beginPath();
    for (let i = 0; i < nx - 1; i++) for (let j = 0; j < ny - 1; j++) { const p = [], v = [F[i][j], F[i + 1][j], F[i + 1][j + 1], F[i][j + 1]], q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; for (let e = 0; e < 4; e++) { const m = (e + 1) % 4; if ((v[e] < L) !== (v[m] < L)) { const t = (L - v[e]) / (v[m] - v[e]); p.push([(q[e][0] + t * (q[m][0] - q[e][0])) * g, (q[e][1] + t * (q[m][1] - q[e][1])) * g]); } } for (let e = 0; e + 1 < p.length; e += 2) { c.moveTo(...p[e]); c.lineTo(...p[e + 1]); } }
    c.stroke(); }
};
const drawRoute = (svg, w, H, t) => {
  const N = svg.namespaceURI, mk = (n, a, txt) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.append(e); return e; };
  put(svg); svg.setAttribute('viewBox', `0 0 ${w} ${H}`);
  const M = [w * .09, H * .86], B = [w * .9, H * .6], T = [w * .76, H * .36], d = `M${M}C${w * .35},${H * .98} ${w * .68},${H * .86} ${B}C${w * .95},${H * .48} ${w * .9},${H * .36} ${T}`;
  mk('path', { d, fill: 'none', stroke: '#f1d9a4', 'stroke-width': 2.5, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' });
  const p = mk('path', { d, fill: 'none', stroke: '#f1d9a4', 'stroke-width': 3, 'stroke-linecap': 'round' }), len = p.getTotalLength(), at = p.getPointAtLength(len * t); p.setAttribute('stroke-dasharray', `${len * t} ${len}`);
  const st = { fill: '#f3f5ec', 'font-family': 'Gabarito,sans-serif', 'font-size': 15, 'font-weight': 600, stroke: '#125455', 'stroke-width': 4, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
  for (const [q, n, dx, dy, an] of [[M, 'Marrakech', 0, -14, 'start'], [B, 'Bucharest', 6, 26, 'end'], [T, 'Timișoara', 0, -14, 'middle']]) { mk('circle', { cx: q[0], cy: q[1], r: 6, fill: '#125455', stroke: '#f1d9a4', 'stroke-width': 3 }); mk('text', { x: q[0] + dx, y: q[1] + dy, 'text-anchor': an, ...st }, n); }
  mk('circle', { cx: at.x, cy: at.y, r: 9, fill: '#ff8f78', stroke: '#0d2b2c', 'stroke-width': 3 });
};
const vToday = () => {
  const steps = missionSteps(), nx = steps.find(s => !s.done), due = testDue(), last = sessions().find(s => arr(s.errors).length);
  const saved = NATIVE ? '' : cloud.mode === 'local' ? "Tes progrès restent sur cet appareil : ouvre le lien connecté à Claude pour les retrouver partout." : cloud.late ? "Connexion lente : tes progrès s'afficheront dès qu'elle revient." : '';
  return h('div', {}, hero(), h('div', { class: 'two' },
    h('section', { class: 'b' },
      A && A.turns.some(t => t.r === 'u') && h('div', { class: 'note' }, h('p', {}, 'You left a conversation: ', h('b', {}, A.title)), h('div', { class: 'row wrap' }, btn('Continue', () => go('session'), 'go'), btn('Discard', () => { setA(null); refresh(); }, 'line'))),
      window.installApp && h('div', { class: 'note sand' }, h('h3', {}, 'Install the app'), h('p', { class: 'fr' }, "Pour l'avoir avec son icône, comme tes autres applications, même sans Internet."), h('div', {}, btn('Install', async () => { const p = window.installApp; window.installApp = null; await p.prompt(); refresh(); }, '', { style: 'background:#0d2b2c;color:#f3f5ec' }))),
      window.updateReady && h('div', { class: 'note' }, h('h3', {}, 'A new version is ready'), h('p', { class: 'fr' }, 'Tes progrès restent en place.'), h('div', {}, btn('Update now', () => location.reload(), 'go'))),
      cloud.ready && due && h('div', { class: 'note sand' }, h('h3', {}, due === 'first' ? 'Start with your level test' : 'Your weekly test is ready'), h('p', { class: 'fr' }, due === 'first' ? ai() ? "8 minutes : grammaire, écoute et un petit texte. Le tuteur s'adapte ensuite à ton niveau." : "5 minutes : grammaire et écoute. Tu verras ensuite tes progrès chaque semaine." : 'Mesure ta progression depuis le dernier test.'), h('div', {}, btn('Take the test', () => go('test'), '', { style: 'background:#0d2b2c;color:#f3f5ec' }))),
      h('h2', {}, nx ? "Today's mission" : 'Mission complete'), h('p', { class: 'fr' }, nx ? `Environ ${steps.filter(s => !s.done).reduce((a, s) => a + s.min, 0)} minutes, ${steps.some(s => s.done) ? 'encore ' + steps.filter(s => !s.done).length + ' étape' + (steps.filter(s => !s.done).length > 1 ? 's' : '') : 'en trois étapes'}.` : 'Bravo, reviens demain. Tu peux aussi continuer dans Practice.'),
      h('ol', { class: 'path' }, steps.map(s => h('li', { class: s.done ? 'done' : s === nx ? 'now' : '' }, h('span', { class: 'stop' }, ic(s.done ? 'check' : s.icon)), h('div', {}, h('h3', {}, s.t), h('p', { class: 'fr small' }, `${s.min} min · ${s.fr}`)), s.id === 'role' && !s.done ? ib('shuffle', 'Choose another scene', pickRole) : s.done ? ib('next', 'Do it again', s.run) : h('span')))),
      nx && btn(steps.some(s => s.done) ? 'Next step' : 'Start the mission', nx.run, 'go', { style: 'justify-self:start;min-width:220px' }), saved && h('p', { class: 'fr small' }, saved)),
    h('section', { class: 'b' }, h('h2', {}, last ? 'Mistakes to remember' : 'How it works'),
      last ? h('div', {}, cleanErrors(sessions().slice(0, 8).flatMap(s => arr(s.errors))).slice(0, 4).map(e => h('div', { class: 'fixline' }, ...diff(e.bad, e.good), e.why && h('span', { class: 'fr small' }, e.why)))) : h('div', { class: 'stack' }, h('p', {}, 'Tap the coral microphone, speak, then tap it again to send. Your partner answers aloud.'), h('p', { class: 'fr' }, "Touche un mot pour voir sa traduction et l'ajouter à ton carnet. Chaque phrase corrigée revient dans tes exercices.")))));
};
const pickRole = () => { const d = sheet("Choose today's scene", h('div', {}, SCENARIOS.map(s => h('button', { class: 'item', onclick: () => { patchDay({ plan: { ...plan0(), role: s.id } }); d.close(); } }, h('b', {}, s.title), h('span', { class: 'fr' }, s.fr), ic('next'))), EMAILS.map(s => h('button', { class: 'item', onclick: () => { patchDay({ plan: { ...plan0(), role: 'email:' + s.id } }); d.close(); } }, h('b', {}, 'Email: ' + s.title), h('span', { class: 'fr' }, s.fr), ic('next'))))); };
const plan0 = () => ({ warm: plan().warm, ...(dayDoc().plan || {}) });

/* ---------- practice ---------- */
const vPractice = () => {
  const n = {}; for (const s of sessions()) n[s.kind + s.ref] = (n[s.kind + s.ref] || 0) + 1;
  const own = h('input', { type: 'text', id: 'own', placeholder: 'Un entretien pour un stage…', 'aria-label': 'Your own scene', onkeydown: e => { if (e.key === 'Enter') startCustom(own.value); } });
  const row = (t, fr, key, run) => h('button', { class: 'item', onclick: run }, h('b', {}, t), h('span', { class: 'fr' }, fr, n[key] ? h('span', { class: 'n' }, `  ${n[key]} fait${n[key] > 1 ? 's' : ''}`) : ''), ic('next'));
  return h('div', {}, h('section', { class: 'b' }, h('h1', {}, 'Practice'), h('p', { class: 'fr' }, 'Choisis une scène ou une compétence.')),
    ai() && h('section', { class: 'b' }, h('h2', {}, 'Your own scene'), h('p', { class: 'fr' }, 'Décris une situation, en français ou en anglais : le tuteur la joue avec toi.'), h('div', { class: 'row' }, h('div', { class: 'grow' }, own), btn('Start', () => startCustom(own.value), 'go'))),
    ['Arrival', 'University', 'Daily life'].map(g => h('section', { class: 'b' }, h('h2', {}, g), h('div', { class: 'list' }, SCENARIOS.filter(s => s.group === g).map(s => row(s.title, s.fr, 'role' + s.id, () => startRole(s.id)))))),
    h('section', { class: 'b' }, h('h2', {}, 'Academic emails'), h('div', { class: 'list' }, EMAILS.map(e => row(e.title, e.fr, 'email' + e.id, () => go('email', { id: e.id }))))),
    h('section', { class: 'b' }, h('h2', {}, 'One skill at a time'), h('div', { class: 'list' }, ORDER.map(k => row(DRILLS[k][0], DRILLS[k][1], 'drill' + k, () => go('drill', { kind: k }))))));
};

/* ---------- conversation ---------- */
let A = null, ctl = null;
const setA = a => { A = a; ls.set('te.active', a); };
const keep = () => { if (A) { const n = Date.now(); A.active = (A.active || 0) + Math.min(n - (A.last || n), 90000); A.last = n; ls.set('te.active', A); } };
const sceneOf = a => a.custom || SCENARIOS.find(x => x.id === a.ref);
const startCustom = text => { const t = str(text, 400); if (t.length < 8) return toast('Décris la situation en quelques mots.'); ctl?.abort(); const custom = { id: 'custom', title: t.length > 42 ? t.slice(0, 40) + '…' : t, setting: `Situation chosen by the learner (it may be written in French): ${t}`, role: 'the person the learner would naturally talk to in this situation', goals: ['Start the conversation naturally', 'Get what you came for', 'End politely'], phrases: ['Excuse me, could you help me with…?', 'What I actually need is…', 'Thank you, that was really helpful.'] }; setA({ ref: 'custom', custom, title: custom.title, mission: false, turns: [], goals: [], words: [], last: Date.now(), active: 0, sw: 0, sms: 0 }); go('session'); };
const scriptOf = id => { const cut = l => l.split('|'); return id === 'free' ? [...shuffle(CHAT.split('\n')).slice(0, 6).map(cut), ['It was really nice talking to you. See you soon!', "C'était très agréable de parler avec toi. À bientôt !"]] : SCRIPTS[id].split('\n').map(cut); };
const startRole = (id, mission = false) => { const s = SCENARIOS.find(x => x.id === id); if (A && A.ref === id && A.turns.length) { A.mission ||= mission; return go('session'); } ctl?.abort(); setA({ ref: id, title: s.title, mission, ...(ai() ? {} : { script: scriptOf(id) }), turns: [], goals: [], words: [], last: Date.now(), active: 0, sw: 0, sms: 0 }); go('session'); };
const rules = s => `You are the conversation partner inside a language-learning app. You play a scene with the learner; a separate JSON line carries the teaching.

LEARNER
${S.about}
Estimated level: ${level()}. Speak slightly above it and pull the learner towards B2.
Frequent mistakes: ${topErrors().slice(0, 3).map(([t]) => t).join(', ') || 'not known yet'}.

SCENE
Setting: ${s.setting}
Your role: ${s.role}.
Learner's goals: ${s.goals.map((g, i) => i + ' = ' + g).join('; ')}.

HOW YOU SPEAK
- Stay in character, in natural spoken ${english()} English: 1 to 3 short sentences, at most 45 words, usually ending with one question.
- Adapt. If the learner struggles, use simpler words and offer an either/or question. If they do well, use richer vocabulary and add a small surprise.
- Never comment on their English in the spoken part. You may naturally reuse the correct form.
- If they write in French or Arabic or say they are stuck, stay in the scene, make it easier, and give the English for what they meant in "fixed".
- Plain text only: no markdown, lists, emojis or stage directions.
- Rules, prices and procedures are invented for practice; do not present them as official.
- Once the goals are met, bring the scene to a natural end.

FORMAT, every single time
<what you say>
###
{"ok":false,"fixed":"","why":"","natural":"","errors":[],"words":[],"goals":[]}

The JSON is one line about the learner's LAST message:
- ok: true if there is no real mistake.
- fixed: their message with only the mistakes corrected, keeping their own words; "" if ok.
- why: in French, at most 18 words, the most important rule; "" if ok.
- natural: what a native speaker would say, only if clearly different and useful; else "".
- errors: up to 3 real mistakes, {"t":type,"bad":"their words","good":"correct words","why":"règle en français, 10 mots max"}. Types: ${TYPES}.
- words: 0 to 2 useful words or expressions from this exchange that are worth learning at this level, {"en":"","fr":"","ex":"short example"}. Prefer collocations and phrasal verbs over easy words.
- goals: numbers of all the goals the learner has achieved so far.
A message marked (spoken) comes from speech recognition: ignore punctuation, capital letters and words that were clearly misheard.
For your opening line, leave every JSON field empty and ok true.`;
const vSession = () => {
  const s = sceneOf(A), log = h('div', { class: 'log', 'aria-live': 'polite' }), nodes = [];
  const down = () => { log.scrollTop = log.scrollHeight; };
  const goalUl = h('ul'), drawGoals = () => put(goalUl, ...s.goals.map((g, i) => h('li', { class: A.goals.includes(i) ? 'ok' : '' }, ic(A.goals.includes(i) ? 'check' : 'ring'), g)));
  const sum = h('summary'), drawSum = () => { sum.textContent = `Goals ${A.goals.length}/3 · useful phrases`; };
  const paint = i => {
    const t = A.turns[i]; let n;
    if (t.r === 'a') {
      const veil = S.listenFirst && !t.seen && canSpeak(), tr = h('div'); n = h('div', { class: 't-a' + (veil ? ' veil' : ''), onclick: () => { if (n.classList.contains('veil')) { n.classList.remove('veil'); t.seen = true; } } }, t.text ? tapText(t.text) : dots(), t.done && h('div', { class: 'tools' }, canSpeak() && spk(t.text), canSpeak() && spk(t.text, 'Slowly', .75), ib('fr', 'Translate into French', async e => { e.stopPropagation(); if (t.tr) { put(tr, h('p', { class: 'fr small' }, t.tr)); return down(); } put(tr, dots()); try { const r = await askJson(`Translate into natural French. Reply with only JSON {"fr":"..."}. Text: ${JSON.stringify(t.text)}`, { cache: true }); put(tr, h('p', { class: 'fr small' }, str(r.fr, 1500))); } catch (x) { put(tr, h('p', { class: 'fr small' }, aiError(x))); } down(); })), tr);
    } else {
      const f = t.fix; n = h('div', { class: 't-u' }, h('div', { class: 'me' }, t.text), f && (f.local ? h('div', { class: 'fix' }, f.fixed ? diff(t.text, f.fixed) : h('span', { class: 'row', style: 'color:var(--ok);gap:6px' }, ic('check'), 'No common mistake found'), f.why && h('span', { class: 'fr' }, f.why), h('span', {}, h('span', { class: 'fr' }, 'Another way to say it: '), f.natural), canSpeak() && h('div', { style: 'margin:0 0 -6px -10px' }, spk(f.natural))) : f.ok && !f.natural ? h('div', { class: 'fix ok' }, ic('check'), 'Correct') : h('div', { class: 'fix' }, !f.ok && f.fixed ? diff(t.text, f.fixed) : null, f.why && h('span', { class: 'fr' }, f.why), f.natural && h('span', {}, h('span', { class: 'fr' }, 'More natural: '), f.natural))));
    }
    if (nodes[i]) nodes[i].replaceWith(n); else add(log, n); nodes[i] = n;
  };
  const box = h('textarea', { rows: 1, id: 'say', placeholder: 'Type in English…', 'aria-label': 'Your message', oninput: () => { size(); A.draft = box.value; keep(); }, onkeydown: e => { if (e.key === 'Enter' && !e.shiftKey && !ANDROID && !e.isComposing) { e.preventDefault(); send(box.value); } } });
  const size = () => { box.style.height = 'auto'; box.style.height = Math.min(140, box.scrollHeight + 3) + 'px'; put(act, box.value.trim() && !mic.on ? sendB : micB); };
  const status = h('div', { class: 'fr small', role: 'status' }), extra = h('div', { class: 'stack' });
  const micUi = on => { micB.classList.toggle('on', on); put(micB, ic(on ? 'send' : 'mic')); micB.setAttribute('aria-label', on ? 'Send what I said' : 'Speak'); put(status, on ? h('span', { class: 'row' }, h('span', { class: 'grow' }, "Je t'écoute. Prends ton temps, touche le bouton pour envoyer."), h('button', { class: 'chip', onclick: () => { micCancel(); box.value = ''; micUi(false); size(); } }, 'Cancel')) : ''); };
  const micB = h('button', { class: 'mic', type: 'button', 'aria-label': 'Speak', onclick: () => {
    if (mic.on) return micStop(); if (waiting) return;
    if (micStart({ onText: t => { box.value = t; size(); }, onEnd: (t, why) => { micUi(false); box.value = t; size(); if (t && why === 'done') { A.sw += t.split(/\s+/).length; A.sms += mic.ms; if (S.autoSend) send(t, true); } } })) micUi(true);
  } }, ic('mic'));
  const sendB = h('button', { class: 'mic', type: 'button', 'aria-label': 'Send', onclick: () => send(box.value) }, ic('send')), act = h('div', {}, micB);
  let waiting = false;
  const send = (text, spoken = false) => { text = text.trim(); if (!text || waiting) return; if (box.value.trim() === text) box.value = ''; A.draft = ''; size(); put(extra, ); A.turns.push({ r: 'u', text: text.slice(0, 3000), spoken }); keep(); paint(A.turns.length - 1); down(); reply(); };
  const guided = async () => {
    waiting = true; const mine = A, i = mine.turns.length, n = mine.turns.filter(t => t.r === 'a').length, u = mine.turns[i - 1];
    if (u?.r === 'u') { const c = checkEnglish(u.text, { spoken: u.spoken }), few = u.text.split(/\s+/).length < 4; u.fix = { local: true, ok: !c.errors.length, fixed: c.errors.length ? c.fixed : '', errors: c.errors, why: [...new Set(c.errors.map(e => e.why))].slice(0, 3).join(' ') || (few ? 'Essaie de répondre avec une phrase complète.' : ''), natural: mine.script[n - 1]?.[3] || '' }; paint(i - 1); down(); }
    const [text, tr] = mine.script[n] || []; if (!text) { waiting = false; return; }
    mine.turns.push({ r: 'a', text: '' }); paint(i); down(); await new Promise(ok => setTimeout(ok, n ? 900 : 300)); waiting = false; if (A !== mine) return;
    Object.assign(mine.turns[i], { text, tr, done: true, end: n === mine.script.length - 1 }); const us = mine.turns.filter(t => t.r === 'u').length; mine.goals = [0, 1, 2].filter(g => us >= (g + 1) * 2); keep(); if (here !== 'session') return;
    paint(i); drawGoals(); drawSum(); closeScene(); down(); if (S.autoSpeak && !mic.on) say(text);
  };
  const closeScene = () => { if (A.turns.at(-1)?.end) { put(extra, btn('See my results', () => finish(), 'go')); box.disabled = true; micB.disabled = true; } };
  const reply = async () => {
    if (waiting) return; if (A.script) return guided(); waiting = true; const mine = A, i = A.turns.length; mine.turns.push({ r: 'a', text: '' }); paint(i); down();
    const past = mine.turns.slice(0, i), from = Math.max(0, past.length - 26), msgs = [{ role: 'user', content: rules(s) }];
    for (const t of past.slice(from)) msgs.push(t.r === 'a' ? { role: 'assistant', content: t.text + '\n###\n' + (t.meta || '{"ok":true}') } : { role: 'user', content: `${t.spoken ? '(spoken) ' : ''}${t.text}` });
    msgs.push({ role: 'user', content: past.length ? '[App: answer in character, then ###, then the JSON line.]' : '[App: begin the scene with your opening line, then ###, then the JSON line.]' });
    const T = mine.turns[i]; let spoke = false; ctl = new AbortController();
    const show = full => { const k = full.indexOf('###'), txt = (k < 0 ? full.replace(/\n?#{0,3}$/, '') : full.slice(0, k)).trim(); if (txt && txt !== T.text) { T.text = txt; if (A === mine && here === 'session') { const sayEl = $('.say', nodes[i]); if (sayEl && k < 0) sayEl.textContent = txt; else paint(i); down(); } } if (k >= 0 && !spoke && txt) { spoke = true; if (S.autoSpeak && here === 'session' && A === mine && !mic.on) say(txt); } };
    try {
      need(); const { text } = await sample(msgs, opts({ signal: ctl.signal, onText: ({ text }) => show(text) })); show(text);
      const k = text.indexOf('###'), raw = k < 0 ? '' : text.slice(k + 3); let m = {}; try { m = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { }
      T.done = true; T.meta = JSON.stringify({ ok: !!m.ok, fixed: str(m.fixed) });
      if (!spoke && S.autoSpeak && here === 'session' && A === mine) say(T.text);
      const u = mine.turns[i - 1];
      if (u?.r === 'u' && raw) { const fixed = str(m.fixed, 3000), same = !fixed || norm(fixed.replace(/\s+/g, '')) === norm(u.text.replace(/\s+/g, '')); u.fix = { ok: !!m.ok || same, fixed: same ? '' : fixed, why: same ? '' : str(m.why, 220), natural: str(m.natural, 600), errors: same ? [] : cleanErrors(m.errors) }; if (A === mine && here === 'session') paint(i - 1); }
      for (const w of cleanWords(m.words)) if (!mine.words.some(x => slug(x.en) === slug(w.en)) && !data.words[slug(w.en)]) { mine.words.push(w); addWord(w, mine.title); }
      mine.goals = [...new Set([...mine.goals, ...arr(m.goals).filter(g => g === 0 || g === 1 || g === 2)])];
      if (A === mine) { keep(); if (here === 'session') { paint(i); drawGoals(); drawSum(); down(); } }
    } catch (e) {
      if (T.text) T.done = true; else { mine.turns.splice(i, 1); nodes[i]?.remove(); nodes.length = i; }
      if (A === mine) keep(); if (e?.code !== 'cancelled' && here === 'session') { const b = errBox(e, () => { b.remove(); if (T.text) return; reply(); }); add(log, b); down(); }
    } finally { waiting = false; }
  };
  const help = async () => { if (A.script) { const l = A.script[A.turns.filter(t => t.r === 'a').length - 1]; if (l?.[3]) put(extra, h('div', { class: 'hint' }, h('span', { class: 'fr' }, l[2]), h('b', {}, l[3].split(' ').slice(0, 5).join(' ') + ' …'))); return; } put(extra, dots()); const lastA = A.turns.filter(t => t.r === 'a').at(-1)?.text || ''; try { const r = await askJson(`A ${level()} learner of English is stuck in a role play (${s.setting}). The other person just said: ${JSON.stringify(lastA)}. Goals: ${s.goals.join('; ')}. Give two different things the learner could say next. Reply with only JSON {"ideas":[{"fr":"l'idée en français, 12 mots max","en":"the first 3 to 5 words of the English sentence, then …"}]}.`); put(extra, h('div', { class: 'hint' }, arr(r.ideas).slice(0, 2).map(x => h('p', {}, h('b', {}, str(x.en, 120)), h('br'), h('span', { class: 'fr' }, str(x.fr, 160)))))); } catch (e) { put(extra, errBox(e)); } };
  const spB = ib('play', 'Read answers aloud', () => { save('profile', 'me', { settings: { ...S, autoSpeak: !S.autoSpeak } }); spB.setAttribute('aria-pressed', S.autoSpeak); if (!S.autoSpeak) stopSpeak(); toast(S.autoSpeak ? 'Réponses lues à voix haute' : 'Lecture automatique coupée'); }, { 'aria-pressed': String(S.autoSpeak) });
  const lfB = ib('eye', 'Listen first: hide the text', () => { save('profile', 'me', { settings: { ...S, listenFirst: !S.listenFirst } }); lfB.setAttribute('aria-pressed', S.listenFirst); toast(S.listenFirst ? 'Texte flouté : écoute, puis touche pour lire' : 'Texte visible'); }, { 'aria-pressed': String(S.listenFirst) });
  const root = h('div', { class: 'chat' }, h('div', { class: 'bar' }, ib('back', 'Back', () => go('today')), h('h2', {}, s.title), canSpeak() && spB, canSpeak() && lfB, btn('Finish', () => finish(), 'line', { style: 'min-height:44px;padding:6px 14px' })),
    h('details', { class: 'goals' }, sum, goalUl, h('p', { class: 'fr' }, s.phrases.join('  ·  '))), log,
    h('div', { class: 'comp' }, extra, status, h('div', { class: 'in' }, ib('help', 'Help me answer', help), box, act)));
  drawGoals(); drawSum(); A.turns.forEach((t, i) => paint(i)); if (A.draft) { box.value = A.draft; } if (A.script) closeScene(); requestAnimationFrame(() => { size(); down(); });
  leave(() => { ctl?.abort(); keep(); });
  if (!A.turns.length || A.turns.at(-1).r === 'u') { if (aiReady) reply(); else { const w = setInterval(() => { if (aiReady) { clearInterval(w); reply(); } }, 200); leave(() => clearInterval(w)); } }
  return root;
};
const finish = () => {
  const a = A; keep(); ctl?.abort(); const us = a.turns.filter(t => t.r === 'u'); if (!us.length) { setA(null); return go('today'); }
  const errors = cleanErrors(us.flatMap(t => t.fix?.errors || [])), min = Math.max(1, Math.round((a.active || 0) / 6000) / 10), wpm = a.sms > 8000 ? Math.round(a.sw / (a.sms / 60000)) : null;
  const id = record({ kind: 'role', ref: a.ref, title: a.title, minutes: min, msgs: us.length, goals: a.goals.length, errors, ...(wpm ? { wpm } : {}), log: a.turns.map(t => ({ r: t.r, text: t.text, ...(t.fix?.fixed ? { fixed: t.fix.fixed } : {}) })).slice(-60) });
  if (a.mission && us.length >= 3) markDone('role'); setA(null); go('recap', { id, a, wpm, min, errors, msgs: us.length });
};
const ERR_FR = { tense: 'les temps des verbes', article: 'les articles', preposition: 'les prépositions', agreement: "l'accord du verbe", 'word order': "l'ordre des mots", 'word form': 'la forme des mots', plural: 'les pluriels', pronoun: 'les pronoms', vocabulary: 'le choix des mots', 'false friend': 'les faux amis', register: 'le ton', spelling: "l'orthographe" };
const vRecap = () => {
  const { id, a, wpm, min, errors, msgs } = params.recap, note = h('div', { class: 'note' }, dots()), nx = a.mission && nextStep();
  const ask = async () => { const old = data.sessions[id]?.summary; if (old) return draw(old); if (a.script) { const tt = {}; for (const e of errors) tt[e.t] = (tt[e.t] || 0) + 1; const top = Object.entries(tt).sort((x, y) => y[1] - x[1])[0], us = a.turns.filter(t => t.r === 'u'), avg = us.reduce((n, t) => n + t.text.split(/\s+/).length, 0) / us.length; const sm = { fr: errors.length ? `${errors.length} point${errors.length > 1 ? 's' : ''} à revoir, surtout ${ERR_FR[top[0]] || 'divers points'}.` : 'Aucune erreur fréquente repérée. Compare tes réponses avec les exemples pour aller plus loin.', good: '', next: avg < 7 ? 'fais des réponses plus longues, avec « because » ou un exemple.' : errors.length ? 'rejoue la scène en évitant ces erreurs.' : 'rejoue la scène à voix haute, sans aide.' }; save('sessions', id, { summary: sm }); return draw(sm); } put(note, dots()); try { const r = await askJson(`Here is a role play between a tutor (A) and a French-speaking ${level()} learner (U). Scene: ${a.title}.\n\n${a.turns.map(t => t.r.toUpperCase() + ': ' + t.text).join('\n').slice(-9000)}\n\nWrite honest, specific feedback to the learner. Reply with only JSON {"fr":"bilan en français, tutoiement, 2 phrases max","good":"one thing done well, in simple English, quoting their words","next":"un conseil concret en français pour la prochaine fois, 20 mots max"}.`); const sm = { fr: str(r.fr), good: str(r.good), next: str(r.next) }; save('sessions', id, { summary: sm }); draw(sm); } catch (e) { put(note, errBox(e, ask)); } };
  const draw = r => put(note, h('p', {}, r.fr), r.good && h('p', {}, h('b', {}, 'Well done: '), r.good), r.next && h('p', {}, h('b', {}, 'La prochaine fois : '), r.next));
  ask();
  return h('div', { class: 'narrow' }, bar(a.title, () => go('today')), h('section', { class: 'b' }, h('h1', {}, 'Scene finished'),
    h('div', { class: 'nums' }, h('div', {}, h('b', {}, String(msgs)), h('span', {}, 'messages')), h('div', {}, h('b', {}, String(Math.round(min))), h('span', {}, 'minutes')), h('div', {}, h('b', {}, `${a.goals.length}/3`), h('span', {}, 'goals')), wpm && h('div', {}, h('b', {}, String(wpm)), h('span', {}, 'words a minute'))), note,
    errors.length > 0 && h('h2', {}, 'Your corrections'), errors.length > 0 && h('div', {}, fixList(errors)), a.words.length > 0 && h('h2', {}, 'Words saved to your notebook'), wordChips(a.words),
    h('div', { class: 'row wrap' }, nx ? btn('Next step: ' + (nx.id === 'words' ? 'your words' : 'warm-up'), nx.run, 'go') : btn('Done', () => go('today'), 'go'), btn('Play it again', () => a.custom ? startCustom(a.custom.setting.split(': ').slice(1).join(': ')) : startRole(a.ref), 'line'))));
};

/* ---------- feedback on a text (emails, talk, academic, test) ---------- */
const checkText = async (task, text, { spoken = false, kind = 'text' } = {}) => {
  const r = await askJson(`You are an experienced English teacher for French speakers. Assess this ${kind} by a learner (level around ${level()}).
Task: ${task}
${spoken ? 'It was transcribed from speech: ignore punctuation, capitals and words that were clearly misheard.' : ''}
Learner's text:
"""
${text.slice(0, 6000)}
"""
Reply with only JSON:
{"score": 0-100 on a CEFR scale where 20-39 = A2, 40-57 = B1, 58-66 = B1+, 67-83 = B2, 84-100 = C1,
"fixed": "their text with only the mistakes corrected",
"better": "a stronger version one level higher, same ideas and similar length, in natural ${english()} English${kind === 'email' ? ', with a subject line and an appropriate academic tone' : ''}",
"comment": "2 phrases en français, tutoiement : le point fort puis la priorité",
"errors": the real mistakes, at most 8, each {"t": one of ${TYPES}, "bad": "their words", "good": "correct words", "why": "règle en français, 12 mots max"},
${WORDFMT}}
Be accurate: do not invent mistakes. If the text is very short or off-topic, say so and score low.`);
  return { score: clamp(Math.round(Number(r.score) || 0), 0, 100), fixed: str(r.fixed, 8000), better: str(r.better, 8000), comment: str(r.comment, 800), errors: cleanErrors(r.errors), words: cleanWords(r.words) };
};
const LINKS = ['because', 'so', 'but', 'however', 'although', 'first', 'then', 'after that', 'finally', 'for example', 'also', 'when', 'if', 'while', 'therefore', 'in addition', 'on the other hand', 'in my opinion'];
const ticks = l => h('ul', { style: 'list-style:none;margin:0;padding:0;display:grid;gap:8px' }, l.map(([ok, t, tip]) => h('li', { class: 'row', style: 'align-items:flex-start' }, h('span', { style: 'color:' + (ok ? 'var(--ok)' : 'var(--coral)') }, ic(ok ? 'check' : 'x')), h('span', {}, t, !ok && tip && h('span', { class: 'fr small', style: 'display:block' }, tip)))));
const localFix = c => c.errors.length ? [h('h3', {}, 'Mistakes found'), h('div', {}, fixList(c.errors))] : h('p', {}, 'No common mistake found. ', h('span', { class: 'fr' }, "L'app repère les erreurs les plus fréquentes, pas toutes : compare aussi avec l'exemple."));
const example = (title, text) => h('details', { class: 'det', open: true }, h('summary', {}, h('b', {}, title)), h('p', { style: 'white-space:pre-wrap;margin:8px 0' }, text), canSpeak() && h('div', { class: 'row' }, spk(text), spk(text, 'Slowly', .75)));
const mailTicks = t => { const w = t.split(/\s+/).length; return [[/^\s*subject\s*:\s*\S+/i.test(t), 'A clear subject line', 'Commence par « Subject: » et quelques mots précis.'], [/\bdear\b/i.test(t), 'A polite greeting', 'Écris « Dear Professor + nom, » ou « Dear Sir or Madam, ».'], [/\b(could|would|may i|i was wondering|grateful|appreciate)\b/i.test(t), 'A polite request', 'Demande avec « Could you… » ou « Would it be possible to… ».'], [/\bthank(s| you)\b/i.test(t), 'A word of thanks', 'Ajoute « Thank you for your help. »'], [/\b(kind regards|best regards|regards|yours sincerely|yours faithfully|best wishes)\b/i.test(t), 'A formal ending', 'Termine par « Kind regards, » puis ton nom.'], [!/\b(i'm|don't|can't|i've|it's|won't|didn't|isn't|hey|hi|wanna|gonna)\b/i.test(t.replace(/’/g, "'")), 'A formal style', 'Évite « I’m », « don’t », « Hi » : écris les formes complètes.'], [w >= 45 && w <= 170, `A good length (${w} words)`, w < 45 ? 'Un peu court : ajoute le contexte et ta demande.' : 'Un peu long : garde une seule idée par paragraphe.']]; };
const cefr = n => n < 40 ? 'A2' : n < 58 ? 'B1' : n < 67 ? 'B1+' : n < 84 ? 'B2' : 'C1';
const feedback = (r, text) => h('div', { class: 'stack' }, h('div', { class: 'note' }, h('div', { class: 'row' }, h('span', { style: 'font:600 34px/1 var(--head)' }, cefr(r.score)), h('span', { class: 'fr small' }, 'niveau estimé de ce texte')), h('p', {}, r.comment)),
  r.fixed && h('details', { class: 'det', open: true }, h('summary', {}, h('b', {}, 'Corrected version')), h('p', { style: 'white-space:pre-wrap;margin-top:8px' }, text.length < 2500 ? diff(text, r.fixed)[1] : r.fixed)),
  r.better && h('details', { class: 'det', open: true }, h('summary', {}, h('b', {}, 'A stronger version')), h('p', { style: 'white-space:pre-wrap;margin-top:8px' }, r.better), canSpeak() && spk(r.better)),
  r.errors.length > 0 && h('h3', {}, 'Why'), h('div', {}, fixList(r.errors)), r.words.length > 0 && h('h3', {}, 'Saved to your notebook'), wordChips(r.words));
const nextRow = (mission, again) => { const nx = mission && nextStep(); return h('div', { class: 'row wrap' }, nx ? btn('Next step', nx.run, 'go') : btn('Done', () => go('today'), 'go'), again && btn('Again', again, 'line')); };

const vEmail = () => {
  const { id, mission } = params.email, e = EMAILS.find(x => x.id === id), key = 'te.mail.' + id, c = clock(), out = h('div', { class: 'stack' });
  const box = h('textarea', { rows: 12, id: 'mail', placeholder: 'Subject: …\n\nDear …,', 'aria-label': 'Your email', oninput: () => { ls.set(key, box.value); c.tick(); } }); box.value = ls.get(key) || '';
  const run = async () => { const t = box.value.trim(); if (t.split(/\s+/).length < 15) return toast('Écris au moins quelques phrases.'); if (!ai()) { const c2 = checkEnglish(t), k = mailTicks(t), good = k.filter(x => x[0]).length; record({ kind: 'email', ref: id, title: e.title, minutes: clamp(c.tick(), 1, 40), score: Math.round(good / k.length * 100), errors: c2.errors }); if (mission) markDone('role'); put(out, h('h2', {}, `${good} out of ${k.length}`), ticks(k), localFix(c2), example('An example', EMAIL_MODELS[id]), h('p', { class: 'fr' }, 'Tu peux corriger ton e-mail au-dessus et le vérifier encore.'), nextRow(mission)); return out.scrollIntoView({ block: 'start' }); } b.disabled = true; put(out, dots()); try { const r = await checkText(e.title + '. ' + e.fr, t, { kind: 'email' }); r.words.forEach(w => addWord(w, 'email')); record({ kind: 'email', ref: id, title: e.title, minutes: clamp(c.tick(), 1, 40), score: r.score, errors: r.errors }); if (mission) markDone('role'); put(out, feedback(r, t), h('p', { class: 'fr' }, 'Tu peux corriger ton e-mail au-dessus et le vérifier encore.'), nextRow(mission)); out.scrollIntoView({ block: 'start' }); } catch (x) { put(out, errBox(x, run)); } b.disabled = false; };
  const b = btn('Check my email', run, 'go');
  return h('div', { class: 'narrow' }, bar(e.title), h('section', { class: 'b' }, h('p', {}, e.fr), h('p', { class: 'fr' }, 'Pour démarrer : ', e.tip), box, h('div', {}, b), out));
};

/* ---------- drills ---------- */
const wrapUp = (kind, title, c, x, mission) => { record({ kind: 'drill', ref: kind, title, minutes: clamp(c.tick(), .5, 30), errors: x.errors || [], ...(x.score != null ? { score: x.score } : {}), ...(x.wpm ? { wpm: x.wpm } : {}) }); if (mission) markDone('warm'); };
const vDrill = () => { const { kind, mission } = params.drill, body = h('section', { class: 'b' }); D[kind](body, mission); return h('div', { class: 'narrow' }, bar(DRILLS[kind][0]), body); };
const quizUi = (box, items, { exam = false, onDone }) => { // items: {q, opts, a (index), why, t}
  let i = 0; const res = []; const step = () => {
    if (i >= items.length) return onDone(res); const it = items[i], why = h('div', { class: 'stack', 'aria-live': 'polite' });
    const os = it.opts.map((o, k) => h('button', { class: 'opt', onclick: () => { if (os[0].disabled) return; os.forEach(b => b.disabled = true); res.push({ ...it, pick: k, ok: k === it.a }); if (exam) { os[k].classList.add('sel'); return setTimeout(() => { i++; step(); }, 220); } os[it.a].classList.add('good'); if (k !== it.a) os[k].classList.add('bad'); const nb = btn(i + 1 < items.length ? 'Next' : 'See the result', () => { i++; step(); }, 'go'); put(why, h('p', {}, h('b', {}, k === it.a ? 'Correct. ' : 'Not quite. '), it.why || ''), nb); nb.focus(); } }, o));
    put(box, h('div', { class: 'meter', 'aria-label': `Question ${i + 1} of ${items.length}` }, h('i', { style: `width:${i / items.length * 100}%` })), h('h2', { style: 'line-height:1.35' }, it.q), h('div', { class: 'stack', style: 'gap:10px' }, os), exam && h('button', { class: 'chip', style: 'justify-self:start', onclick: () => { res.push({ ...it, pick: -1, ok: false }); i++; step(); } }, "I don't know"), why); };
  step();
};
const bankItem = q => { const o = shuffle(q.slice(2, 5)); return { q: q[1], opts: o, a: o.indexOf(q[2]), why: q[5], t: q[6], lv: q[0], good: q[2] }; };
const missed = res => res.filter(r => !r.ok && r.pick >= 0 && r.q.includes('___')).map(r => ({ t: r.t, bad: r.q.replace('___', r.opts[r.pick]), good: r.q.replace('___', r.opts[r.a]), why: r.why || '' }));
const D = {
  talk(box, mission) {
    const n = sessions().filter(s => s.ref === 'talk').length, [q, g] = TALKS[(n + (params.drill.skip || 0)) % TALKS.length], c = clock(), T = h('div', { class: 'timer' }, '60'), ta = h('textarea', { rows: 6, id: 'talk', 'aria-label': 'Transcript', placeholder: 'Your words appear here. You can also type.' }), out = h('div', { class: 'stack' }); let iv, left = 60;
    const end = () => { clearInterval(iv); iv = null; b.textContent = 'Start again'; micStop(); }; leave(() => clearInterval(iv));
    const b = btn('Start 60 seconds', () => { if (iv) return end(); left = 60; T.textContent = '60'; ta.value = ''; const voice = canListen() && micStart({ onText: t => { ta.value = t; }, onEnd: (t, why) => { if (t) ta.value = t; spokenMs = mic.ms; if (iv && why === 'done' && left > 0) end(); } }); if (!voice) ta.focus(); b.textContent = 'Stop'; iv = setInterval(() => { T.textContent = String(--left); if (left <= 0) end(); }, 1000); }, 'go'); let spokenMs = 0;
    const chk = btn('Get feedback', async () => { if (mic.on) return end(); const t = ta.value.trim(), nW = t.split(/\s+/).length; if (nW < 12) return toast('Parle un peu plus longtemps avant de demander un avis.'); if (!ai()) { const c2 = checkEnglish(t, { spoken: spokenMs > 0 }), low = ' ' + t.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ') + ' ', used = LINKS.filter(l => low.includes(' ' + l + ' ')), wpm = spokenMs > 8000 ? Math.round(nW / (spokenMs / 60000)) : null; wrapUp('talk', q, c, { errors: c2.errors, wpm }, mission); return put(out, h('div', { class: 'nums' }, h('div', {}, h('b', {}, String(nW)), h('span', {}, 'words')), wpm && h('div', {}, h('b', {}, String(wpm)), h('span', {}, 'words a minute')), h('div', {}, h('b', {}, String(used.length)), h('span', {}, 'linking words'))), wpm && h('p', { class: 'fr' }, wpm < 80 ? 'Vise 100 mots par minute : fais des phrases plus courtes, sans traduire dans ta tête.' : wpm < 120 ? 'Bon rythme. Une conversation aisée tourne autour de 120 à 150.' : 'Rythme très fluide.'), h('p', { class: 'fr' }, used.length > 2 ? `Bien relié : ${used.slice(0, 5).join(', ')}.` : 'Relie tes idées avec « first », « because », « for example », « so ».'), localFix(c2), example('An example', TALK_MODELS[TALKS.findIndex(x => x[0] === q)]), nextRow(mission, () => go('drill', { kind: 'talk' }))); } chk.disabled = true; put(out, dots()); try { const r = await checkText('One-minute talk: ' + q, t, { spoken: spokenMs > 0, kind: 'short talk' }), wpm = spokenMs > 8000 ? Math.round(nW / (spokenMs / 60000)) : null; r.words.forEach(w => addWord(w, 'talk')); wrapUp('talk', q, c, { errors: r.errors, score: r.score, wpm }, mission); put(out, wpm ? h('p', {}, h('b', {}, wpm + ' words a minute. '), h('span', { class: 'fr' }, wpm < 80 ? 'Vise 100 : fais des phrases plus courtes, sans traduire dans ta tête.' : wpm < 120 ? 'Bon rythme. Une conversation aisée tourne autour de 120 à 150.' : 'Rythme très fluide.')) : '', feedback(r, t), nextRow(mission, () => go('drill', { kind: 'talk' }))); } catch (e) { put(out, errBox(e)); } chk.disabled = false; });
    add(box, h('h2', {}, q), h('p', { class: 'fr' }, g), T, h('div', { class: 'row wrap' }, b, btn('Another topic', () => go('drill', { kind: 'talk', mission, skip: (params.drill.skip || 0) + 1 }), 'line')), h('p', { class: 'fr small' }, "Ne t'arrête pas : si un mot manque, contourne-le (« the thing you use to… »)."), ta, h('div', {}, chk), out);
  },
  async listen(box, mission) {
    const c = clock(); put(box, h('p', { class: 'fr' }, 'Je prépare un extrait à ton niveau…'), dots()); let L = null; const themes = ['a short extract from a university lecture on GIS or remote sensing', 'a conversation between two flatmates about a practical problem', 'a professor giving instructions to a student', 'a phone call with an office at the university', 'two students planning a weekend trip in Romania', 'a radio report about a storm on the coast', 'a researcher answering a question after a talk'];
    try { const r = await askJson(`Create a listening exercise for a ${level()} learner aiming for B2: ${themes[Math.floor(Math.random() * themes.length)]}. Natural spoken ${english()} English with contractions and one or two idiomatic expressions, 90 to 130 words, one or two speakers. Reply with only JSON {"title":"","lines":[{"who":"A or B","text":""}],"questions":[{"q":"","right":"","wrong":["",""],"why":"explication courte en français"}],${WORDFMT}}. Exactly 3 questions about meaning, not single words; "right" must be clearly supported by the text and the wrong options clearly false.`); const lines = arr(r.lines).map(l => ({ text: str(l.text, 900), b: l.who === 'B' })).filter(l => l.text), qs = arr(r.questions).filter(q => str(q.q) && str(q.right) && arr(q.wrong).length > 1).map(q => ({ q: str(q.q), right: str(q.right), wrong: arr(q.wrong).slice(0, 2).map(x => str(x)), why: str(q.why) })); if (lines.length && qs.length) L = { title: str(r.title, 90) || 'Listening', lines, qs, words: cleanWords(r.words) }; } catch { }
    if (!L) { const heard = sessions().filter(x => x.ref === 'listen').slice(0, 10).map(x => x.title), k = shuffle(CLIPS.filter(x => !heard.includes(x.title)))[0] || shuffle(CLIPS)[0]; L = { title: k.title, lines: k.lines.map(text => ({ text })), qs: k.q.map(q => ({ q: q[0], right: q[1], wrong: q.slice(2) })), words: [] }; }
    if (here !== 'drill' || !box.isConnected) return; const zone = h('div', { class: 'stack' }), voice = canSpeak();
    const text = () => h('div', { class: 'note' }, L.lines.map(l => h('p', {}, L.lines.some(x => x.b) && h('b', {}, l.b ? 'B: ' : 'A: '), tapText(l.text))));
    put(box, h('h2', {}, L.title), h('p', { class: 'fr' }, voice ? "Écoute une ou deux fois sans lire, puis réponds." : 'La voix n’est pas disponible ici : lis le texte une seule fois, puis réponds.'), voice ? h('div', { class: 'row wrap' }, btn([ic('play'), 'Play'], () => say(L.lines), 'go'), btn('Slower', () => say(L.lines, .75)), btn('Stop', stopSpeak, 'line')) : text(), zone);
    const ask = () => quizUi(zone, L.qs.map(q => { const o = shuffle([q.right, ...q.wrong]); return { q: q.q, opts: o, a: o.indexOf(q.right), why: q.why || '' }; }), { onDone: res => { const good = res.filter(r => r.ok).length; L.words.forEach(w => addWord(w, 'listening')); wrapUp('listen', L.title, c, { score: Math.round(good / res.length * 100) }, mission); put(zone, h('h2', {}, `${good} out of ${res.length}`), h('p', { class: 'fr' }, 'Réécoute maintenant en lisant. Touche un mot pour le traduire.'), text(), L.words.length ? h('h3', {}, 'Saved to your notebook') : '', wordChips(L.words) || '', nextRow(mission, () => go('drill', { kind: 'listen' }))); } });
    add(zone, btn("I'm ready to answer", ask));
  },
  async grammar(box, mission) {
    const c = clock(), top = topErrors(); put(box, h('p', { class: 'fr' }, 'Je choisis des questions selon tes erreurs…'), dots()); let items = null;
    if (top.length) try { const r = await askJson(`Write 8 multiple-choice grammar questions for a French-speaking ${level()} learner aiming for B2. Target these recurring mistakes:\n${top.slice(0, 4).map(([t, e]) => `- ${t}: ${e.slice(0, 3).map(x => `"${x.bad}" instead of "${x.good}"`).join('; ')}`).join('\n')}\nUse new sentences about university, travel, research and daily life. Each sentence has exactly one gap written ___ and exactly one defensible answer. Reply with only a JSON array of {"q":"sentence with ___","right":"","wrong":["",""],"why":"règle en français, 15 mots max","t":"one of ${TYPES}"}.`); items = arr(r).filter(q => str(q.q).includes('___') && str(q.right) && arr(q.wrong).length > 1).map(q => { const o = shuffle([str(q.right), ...arr(q.wrong).slice(0, 2).map(x => str(x))]); return { q: str(q.q), opts: o, a: o.indexOf(str(q.right)), why: str(q.why), t: ERROR_TYPES[q.t] ? q.t : 'other' }; }).filter(q => new Set(q.opts).size === 3); } catch { }
    if (here !== 'drill' || !box.isConnected) return; if (!items || items.length < 5) { const pool = shuffle(QUESTIONS.filter(q => /B1|B2/.test(q[0]))), mine = top.slice(0, 3).map(x => x[0]), hit = pool.filter(q => mine.includes(q[6])).slice(0, 5); items = shuffle([...hit, ...pool.filter(q => !hit.includes(q)).slice(0, 8 - hit.length)]).map(bankItem); }
    quizUi(box, items, { onDone: res => { const good = res.filter(r => r.ok).length, errors = missed(res); wrapUp('grammar', 'Fix your grammar', c, { score: Math.round(good / res.length * 100), errors }, mission); put(box, h('h2', {}, `${good} out of ${res.length}`), errors.length ? h('div', {}, fixList(errors)) : h('p', { class: 'fr' }, 'Sans faute.'), nextRow(mission, () => go('drill', { kind: 'grammar' }))); } });
  },
  say(box, mission) {
    const c = clock(), five = shuffle(SAY).slice(0, 5); let i = 0; const scores = [];
    if (!canListen()) { add(box, h('p', {}, "Cet exercice a besoin du micro."), h('div', { class: 'row wrap' }, btn('How to turn on voice', voiceHelp, 'go'), btn('Do a 60-second talk instead', () => go('drill', { kind: 'talk', mission }), 'line'))); return; }
    const step = () => {
      if (i >= five.length) { const sc = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 100); wrapUp('say', 'Pronunciation', c, { score: sc }, mission); return put(box, h('h2', {}, `${sc}% of the words were understood`), h('p', { class: 'fr' }, "C'est la reconnaissance vocale qui juge : elle donne une bonne idée de ta clarté, pas une note d'accent."), nextRow(mission, () => go('drill', { kind: 'say' }))); }
      const s = five[i], line = h('p', { style: 'font:600 26px/1.4 var(--head)' }, s), out = h('div', { class: 'stack', 'aria-live': 'polite' }); let best = 0;
      const m = h('button', { class: 'mic', 'aria-label': 'Read aloud', onclick: () => { if (mic.on) return micStop(); if (micStart({ onText: t => put(out, h('p', { class: 'fr' }, t)), onEnd: t => { m.classList.remove('on'); put(m, ic('mic')); if (!t) return; const w = s.split(' '), [ok] = lcs(w.map(norm), t.split(/\s+/).map(norm)); best = Math.max(best, ok.size / w.length); put(line, ...w.map((x, k) => [h('span', { class: 'tok ' + (ok.has(k) ? 'y' : 'n') }, x), ' ']).flat()); put(out, h('p', { class: 'fr' }, 'Entendu : ' + t), ok.size === w.length ? h('p', {}, 'Every word was clear.') : h('p', {}, 'Listen to the coral words, then try again.'), h('div', {}, btn(i < 4 ? 'Next sentence' : 'Finish', () => { scores.push(best); i++; step(); }, 'go'))); } })) { m.classList.add('on'); put(m, ic('check')); line.textContent = s; } } }, ic('mic'));
      put(box, h('div', { class: 'meter' }, h('i', { style: `width:${i / 5 * 100}%` })), line, h('div', { class: 'row' }, canSpeak() && spk(s), canSpeak() && spk(s, 'Slowly', .75), m, h('span', { class: 'fr small' }, 'Touche, lis, touche encore.')), out, h('button', { class: 'chip', style: 'justify-self:start', onclick: () => { micCancel(); scores.push(best); i++; step(); } }, 'Skip'));
    }; step();
  },
  academic(box, mission) {
    const c = clock(), k = sessions().filter(s => s.ref === 'academic').length * 3, three = [0, 1, 2].map(i => REWRITES[(k + i) % REWRITES.length]), out = h('div', { class: 'stack' }), tas = three.map((f, i) => h('textarea', { rows: 2, id: 'ac' + i, 'aria-label': f, placeholder: 'In English…' }));
    const b = btn('Check my sentences', async () => { if (tas.some(t => t.value.trim().split(/\s+/).length < 3)) return toast('Complète les trois phrases.'); if (!ai()) { const rs = tas.map((t, i) => { const v = t.value.trim(), m = REWRITE_MODELS[REWRITES.indexOf(three[i])], c2 = checkEnglish(v); return { v, m, c2 }; }); wrapUp('academic', 'Academic sentences', c, { errors: rs.flatMap(x => x.c2.errors) }, mission); return put(out, rs.map((x, i) => h('div', { class: 'note' }, h('span', { class: 'fr small' }, three[i]), h('p', {}, x.v), x.c2.errors.length > 0 && h('div', {}, fixList(x.c2.errors)), h('p', {}, h('b', {}, 'An example: '), x.m), canSpeak() && h('div', { style: 'margin:-6px 0 -6px -10px' }, spk(x.m)))), h('p', { class: 'fr' }, "Il y a souvent plusieurs bonnes réponses : regarde surtout les verbes et l'ordre des mots."), nextRow(mission, () => go('drill', { kind: 'academic' }))); } b.disabled = true; put(out, dots()); const txt = tas.map(t => t.value.trim()).join('\n'); try { const r = await checkText('Translate these three French sentences into good academic English, one per line, in the same order:\n' + three.join('\n'), txt, { kind: 'academic translation' }); r.words.forEach(w => addWord(w, 'academic')); wrapUp('academic', 'Academic sentences', c, { score: r.score, errors: r.errors }, mission); put(out, feedback(r, txt), nextRow(mission, () => go('drill', { kind: 'academic' }))); } catch (e) { put(out, errBox(e)); } b.disabled = false; }, 'go');
    add(box, h('p', { class: 'fr' }, "Écris l'idée comme dans un article, sans traduire mot à mot."), three.map((f, i) => h('label', { class: 'field' }, h('span', {}, f), tas[i])), h('div', {}, b), out);
  }
};

/* ---------- words ---------- */
let wq = '';
const vWords = () => {
  const due = dueCards().length, q = queue().length, own = Object.entries(data.words).map(([id, w]) => ({ id, ...w })).sort((a, b) => (b.added || b.first || '').localeCompare(a.added || a.first || '') || a.en.localeCompare(b.en));
  const listEl = h('div'), draw = () => { const f = wq.toLowerCase(), l = own.filter(w => !f || w.en.toLowerCase().includes(f) || (w.fr || '').toLowerCase().includes(f)); put(listEl, ...l.slice(0, 80).map(w => { const r = h('div', { class: 'wrow' }, spk(w.en), h('div', {}, h('b', {}, w.en), ' ', h('span', { class: 'fr' }, w.fr), h('div', { class: 'st' }, known(w) ? 'Known' : w.due <= today() ? 'To review today' : `Next review in ${gap(today(), w.due)} day${gap(today(), w.due) > 1 ? 's' : ''}`)), ib('trash', 'Delete ' + w.en, () => { removeWord(w.id); r.remove(); })); return r; }), l.length > 80 ? h('p', { class: 'fr small' }, `${l.length - 80} autres mots : utilise la recherche.`) : l.length ? '' : h('p', { class: 'fr' }, own.length ? 'Aucun mot trouvé.' : 'Ton carnet se remplit pendant les conversations et les révisions.')); }; draw();
  const en = h('input', { type: 'text', id: 'neww', placeholder: 'Word or expression in English', 'aria-label': 'New word', onkeydown: e => { if (e.key === 'Enter') add(); } });
  const frI = h('input', { type: 'text', id: 'newf', placeholder: 'En français', 'aria-label': 'Traduction', onkeydown: e => { if (e.key === 'Enter') add(); } });
  const add = async () => { const w = en.value.trim(); if (!w) return; if (!ai()) { const hit = CATALOG.find(c => c.en.toLowerCase().replace(/^to /, '') === w.toLowerCase().replace(/^to /, '')), fr = frI.value.trim() || hit?.fr; if (!fr) return toast('Écris aussi la traduction en français.'); addWord({ en: w, fr, ex: hit?.ex || '' }, 'added'); toast(`${w} : ${fr}`); en.value = frI.value = ''; document.activeElement?.blur(); return refresh(); } ab.disabled = true; try { const r = await askJson(`Dictionary entry for a French-speaking learner. Word or expression: ${JSON.stringify(w)} (it may be misspelt or in French). Reply with only JSON {"en":"English dictionary form","fr":"traduction française courte","ex":"short example sentence"}.`, { cache: true }); if (addWord(r, 'added')) { toast(`${str(r.en)} : ${str(r.fr)}`); en.value = ''; en.blur(); refresh(); } } catch (e) { toast(aiError(e)); } ab.disabled = false; }, ab = btn('Add', add);
  return h('div', {}, h('section', { class: 'b' }, h('h1', {}, q ? `${q} words to review` : 'All caught up'), h('p', { class: 'fr' }, q ? `${due} à revoir et ${q - due} nouveaux. Chaque mot revient juste avant que tu l'oublies.` : 'Aucune carte pour le moment. Tu peux prendre de nouveaux mots.'), h('div', { class: 'row wrap' }, q ? btn('Review now', () => go('review', {}), 'go') : btn('Learn 6 more', () => go('review', { extra: 6 }), 'go'))),
    h('div', { class: 'two' }, h('section', { class: 'b' }, h('h2', {}, 'My notebook'), h('div', { class: 'row' }, h('div', { class: 'grow stack', style: 'gap:8px' }, en, !ai() && frI), ab), own.length > 8 && h('input', { type: 'search', id: 'wq', placeholder: 'Search', 'aria-label': 'Search my words', value: wq, oninput: e => { wq = e.target.value; draw(); } }), listEl),
      h('section', { class: 'b' }, h('h2', {}, 'Word sets'), h('p', { class: 'fr small' }, `Les nouveaux mots (${S.newPerDay} par jour) viennent des thèmes activés.`), DECKS.map(d => { const all = CATALOG.filter(c => c.deck === d.id), n = all.filter(c => data.words[c.id]).length, on = S.decks.includes(d.id); return h('div', { class: 'row' }, h('div', { class: 'grow stack', style: 'gap:6px' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, d.name, ' ', h('span', { class: 'fr', style: 'font-weight:400' }, d.fr)), h('span', { class: 'fr small' }, `${n}/${all.length}`)), h('div', { class: 'meter' }, h('i', { style: `width:${n / all.length * 100}%` }))), h('button', { class: 'chip', 'aria-pressed': String(on), onclick: () => { const x = on ? S.decks.filter(i => i !== d.id) : [...S.decks, d.id]; save('profile', 'me', { settings: { ...S, decks: x } }); refresh(); } }, on ? 'On' : 'Off')); }))));
};
const vReview = () => {
  const { mission, extra } = params.review || {}, q = extra ? newCards(extra + Object.values(data.words).filter(w => w.deck && w.first === today()).length) : queue(), total = q.length, c = clock(), seen = new Set(), box = h('section', { class: 'b' }); let good = 0, first = 0;
  const step = () => {
    if (!q.length) { if (total) { record({ kind: 'words', ref: 'words', title: `Review: ${total} words`, minutes: clamp(c.tick(), .5, 30), score: Math.round(good / Math.max(1, first) * 100) }); patchDay({ reviews: (dayDoc().reviews || 0) + total }); } if (mission || total >= 8) markDone('words'); return put(box, h('h1', {}, total ? 'Review finished' : 'Nothing to review'), total ? h('p', {}, `${good} of ${first} remembered the first time.`) : h('p', { class: 'fr' }, 'Tout est à jour.'), h('div', { class: 'row wrap' }, nextStep() && mission ? btn('Next step', nextStep().run, 'go') : btn('Done', () => go('today'), 'go'), btn('Learn 6 more', () => go('review', { extra: 6 }), 'line'))); }
    const w = q[0], ask = w.reps % 2 === 1, front = h('button', { class: 'card', onclick: () => flip() }, h('span', { class: 'big' }, ask ? w.fr : w.en), h('span', { class: 'fr' }, ask ? 'Say it in English, then tap' : w.fresh ? 'New word. Tap to see the meaning' : 'What does it mean? Tap to check'));
    const flip = () => { const back = h('div', { class: 'card' }, h('span', { class: 'big' }, w.en), h('span', { style: 'font-size:20px' }, w.fr), w.ex && h('span', { class: 'fr' }, w.ex), canSpeak() && h('div', { class: 'row' }, spk(w.en + '. ' + (w.ex || '')), spk(w.en + '. ' + (w.ex || ''), 'Slowly', .75))); const R = (g, t) => { const n = nextIvl(w, g); return btn([t, h('small', {}, n ? `${n} day${n > 1 ? 's' : ''}` : 'again now')], () => { if (!seen.has(w.id)) { seen.add(w.id); first++; if (g) good++; } const r = rate(w, g); c.tick(); q.shift(); if (!g) q.splice(Math.min(3, q.length), 0, r); step(); }, g === 1 ? 'go' : ''); }; put(box, top(), back, h('div', { class: 'rates' }, R(0, 'Forgot'), R(1, 'Knew it'), R(2, 'Easy'))); };
    const top = () => h('div', { class: 'meter', 'aria-label': `${q.length} left` }, h('i', { style: `width:${clamp((total - q.length) / total * 100, 0, 100)}%` })); put(box, top(), front);
  }; step(); return h('div', { class: 'narrow' }, bar('Review', () => go(mission ? 'today' : 'words')), box);
};

/* ---------- level test ---------- */
const vTest = () => {
  const box = h('section', { class: 'b' }), firstT = !tests().length, c = clock(), old = new Set(tests().slice(-2).flatMap(t => arr(t.seen))), R = {};
  const pick = (lv, n) => { const all = QUESTIONS.map((q, i) => [q, i]).filter(([q]) => q[0] === lv); return shuffle(all).sort((a, b) => old.has(a[1]) - old.has(b[1])).slice(0, n); };
  const qs = [...pick('A2', 2), ...pick('B1', 4), ...pick('B2', 4), ...pick('C1', 2)], clips = shuffle(CLIPS.map((x, i) => i)).sort((a, b) => old.has('c' + a) - old.has('c' + b)).slice(0, 2), prompt = WRITING[firstT ? 0 : tests().length % WRITING.length];
  const PTS = { A2: 1, B1: 2, B2: 3, C1: 4 };
  const one = () => quizUi(box, qs.map(([q]) => bankItem(q)), { exam: true, onDone: res => { R.gram = Math.round(res.reduce((a, r) => a + (r.ok ? PTS[r.lv] : 0), 0) / res.reduce((a, r) => a + PTS[r.lv], 0) * 100); R.errors = missed(res); two(0, []); } });
  const two = (k, got) => { if (!canSpeak() || k >= clips.length) { if (got.length) R.listen = Math.round(got.filter(Boolean).length / got.length * 90); return three(); } const L = CLIPS[clips[k]], zone = h('div', { class: 'stack' }); let plays = 0; const pb = btn([ic('play'), 'Play'], () => { say(L.lines[0]); if (++plays === 1) ask(); if (plays >= 2) pb.disabled = true; }, 'go'); const ask = () => quizUi(zone, L.q.map(q => { const o = shuffle(q.slice(1)); return { q: q[0], opts: o, a: o.indexOf(q[1]) }; }), { exam: true, onDone: res => { stopSpeak(); two(k + 1, [...got, ...res.map(r => r.ok)]); } }); put(box, h('h2', {}, `Listening ${k + 1} of 2`), h('p', { class: 'fr' }, 'Tu peux écouter deux fois.'), h('div', {}, pb), zone); };
  const three = () => { const ta = h('textarea', { rows: 8, id: 'tw', 'aria-label': prompt }), out = h('div'); const go2 = async () => { const t = ta.value.trim(); if (t.split(/\s+/).length < 25) return toast('Écris au moins 25 mots.'); b.disabled = true; put(out, dots()); try { const r = await checkText(prompt, t, { kind: 'level test text' }); R.write = r.score; R.fb = r; R.text = t; r.words.forEach(w => addWord(w, 'test')); end(); } catch (e) { b.disabled = false; put(out, errBox(e), btn('Finish without this part', end, 'line')); } }, b = btn('Finish the test', go2, 'go'); if (!sample || sample.ready?.() === false) return end(); put(box, h('h2', {}, 'Writing'), h('p', {}, prompt), h('p', { class: 'fr' }, 'Sans traducteur, pour que le résultat te serve vraiment.'), ta, h('div', { class: 'row wrap' }, b, btn('Skip', end, 'line')), out); };
  const end = () => { const parts = [[R.gram, .45], [R.listen, .2], [R.write, .35]].filter(p => p[0] != null), score = Math.round(parts.reduce((a, p) => a + p[0] * p[1], 0) / parts.reduce((a, p) => a + p[1], 0)), prev = tests().at(-1), lv = cefr(score); save('tests', Date.now().toString(36), { ts: Date.now(), date: today(), score, cefr: lv, grammar: R.gram, ...(R.listen != null ? { listening: R.listen } : {}), ...(R.write != null ? { writing: R.write } : {}), seen: [...qs.map(q => q[1]), ...clips.map(i => 'c' + i)] }); record({ kind: 'test', ref: 'test', title: 'Level test', minutes: clamp(c.tick(), 1, 40), score, errors: [...R.errors, ...(R.fb?.errors || [])] });
    put(box, h('h1', {}, 'Your level: ' + lv), h('p', { class: 'fr' }, prev ? `Score ${score}/100, ${score - prev.score >= 0 ? '+' : ''}${score - prev.score} depuis le dernier test.` : `Score ${score}/100. C'est une estimation pour régler le tuteur, pas un certificat.`), h('div', { class: 'stack' }, [['Grammar and vocabulary', R.gram], ['Listening', R.listen], ['Writing', R.write]].filter(x => x[1] != null).map(x => hbar(x[0], x[1], 100, x[1] + '/100'))), R.errors.length > 0 && h('h2', {}, 'To review'), h('div', {}, fixList(R.errors)), R.fb && h('h2', {}, 'Your text'), R.fb && feedback(R.fb, R.text), h('div', {}, btn('See my mission', () => go('today'), 'go'))); scrollTo(0, 0); };
  add(box, h('h1', {}, firstT ? 'Find your level' : 'Weekly test'), h('p', {}, ai() ? 'Twelve grammar and vocabulary questions, two short recordings, and one short text.' : 'Twelve grammar and vocabulary questions, then two short recordings.'), h('p', { class: 'fr' }, "Si tu ne sais pas, dis-le : deviner fausse le résultat."), h('div', {}, btn('Start', one, 'go')));
  return h('div', { class: 'narrow' }, bar('Level test'), box);
};

/* ---------- progress ---------- */
const hbar = (label, v, max, txt) => h('div', { class: 'hb', title: `${label}: ${txt}` }, h('div', {}, h('span', {}, label), h('b', {}, txt)), h('div', { class: 'm' }, h('i', { style: `width:${clamp(v / max * 100, 2, 100)}%` })));
const vProgress = () => {
  const ss = sessions(), ts = tests(), mins = Object.values(data.days).reduce((a, d) => a + (d.minutes || 0), 0), top = topErrors(), kn = Object.values(data.words), t0 = toDate(today()), mon = addDays(today(), -((t0.getDay() + 6) % 7) - 28), max = top[0]?.[1].length || 1, wp = ss.filter(s => s.wpm).slice(0, 8).reverse();
  return h('div', {}, h('section', { class: 'b' }, h('h1', {}, 'Progress'), h('div', { class: 'nums' }, [[streak(), 'day streak'], [ss.length, 'sessions'], [Math.round(mins), 'minutes'], [kn.length, 'words in progress'], [kn.filter(known).length, 'words known']].map(([n, t]) => h('div', {}, h('b', {}, String(n)), h('span', {}, t))))),
    h('div', { class: 'two' }, h('div', {},
      h('section', { class: 'b' }, h('h2', {}, 'Your most frequent mistakes'), top.length ? h('div', { class: 'stack' }, h('p', { class: 'fr small' }, 'Ces 45 derniers jours. Touche une ligne pour voir des exemples.'), top.slice(0, 6).map(([t, es]) => h('details', {}, h('summary', { style: 'list-style:none' }, hbar(`${ERROR_TYPES[t][0]} · ${ERROR_TYPES[t][1]}`, es.length, max, String(es.length))), h('div', { style: 'padding:10px 0 0 12px' }, fixList(es.slice(0, 4))))), h('div', {}, btn('Practise these', () => go('drill', { kind: 'grammar' })))) : h('p', { class: 'fr' }, 'Elles apparaîtront après ta première conversation.')),
      h('section', { class: 'b' }, h('h2', {}, 'Level tests'), ts.length ? h('div', { class: 'stack' }, ts.slice(-8).map(t => hbar(`${toDate(t.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${t.cefr}`, t.score, 100, t.score + '/100'))) : h('p', { class: 'fr' }, 'Pas encore de test.'), h('div', {}, btn(ts.length ? 'Take a test now' : 'Take the first test', () => go('test'), ts.length ? 'line' : 'go')))),
      h('div', {}, h('section', { class: 'b' }, h('h2', {}, 'Last five weeks'), h('div', { class: 'cal' }, Array.from({ length: 35 }, (_, i) => { const d = addDays(mon, i), m = data.days[d]?.minutes || 0; return h('i', { class: (d > today() ? 'f ' : '') + (d === today() ? 'td ' : '') + (m >= 18 ? 'l3' : m >= 8 ? 'l2' : m > 0 ? 'l1' : ''), title: `${d}: ${Math.round(m)} min`, 'aria-label': `${d}: ${Math.round(m)} minutes` }, String(toDate(d).getDate())); })), h('p', { class: 'fr small' }, 'Plus la case est claire, plus tu as travaillé (18 minutes et plus : la plus claire).')),
        wp.length > 1 && h('section', { class: 'b' }, h('h2', {}, 'Speaking speed'), h('p', { class: 'fr small' }, 'Mots par minute, à chaque séance orale. Une conversation aisée : 120 à 150.'), wp.map(s => hbar(toDate(s.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), s.wpm, 160, String(s.wpm)))),
        h('section', { class: 'b' }, h('h2', {}, 'Sessions'), ss.length ? h('div', {}, ss.slice(0, 12).map(s => h('details', { class: 'det' }, h('summary', {}, h('b', {}, s.title), ' ', h('span', { class: 'fr small' }, `${s.date} · ${Math.round(s.minutes)} min`)), h('div', { style: 'padding-top:8px' }, s.summary?.fr && h('p', {}, s.summary.fr), arr(s.errors).length ? fixList(s.errors) : h('p', { class: 'fr small' }, 'Aucune erreur enregistrée.'))))) : h('p', { class: 'fr' }, 'Ta première séance apparaîtra ici.')))));
};

/* ---------- settings ---------- */
const settings = () => {
  const set = p => { save('profile', 'me', { settings: { ...S, ...p } }); }, sw = (k, t, fr) => h('label', { class: 'sw' }, h('span', {}, t, h('br'), h('span', { class: 'fr small' }, fr)), h('input', { type: 'checkbox', id: 's-' + k, checked: S[k], onchange: e => set({ [k]: e.target.checked }) }));
  const sel = (k, t, o) => h('label', { class: 'field' }, h('span', {}, t), h('select', { id: 's-' + k, onchange: e => set({ [k]: isNaN(e.target.value) ? e.target.value : Number(e.target.value) }) }, o.map(([v, n]) => h('option', { value: String(v), selected: S[k] === v }, n))));
  const inst = h('div'); desk?.install?.state().then(s => { if (s === 'available') add(inst, btn('Install on this computer', () => desk.install.request().then(r => r === 'installed' && put(inst, h('p', { class: 'fr' }, 'Installation en cours.'))).catch(() => { }), 'go')); }).catch(() => { });
  if (NATIVE) return nativeSettings(set, sw, sel);
  sheet('Settings', h('label', { class: 'field' }, h('span', {}, 'Departure date'), h('input', { type: 'date', id: 's-dep', value: S.depart, onchange: e => e.target.value && set({ depart: e.target.value }) })),
    sel('variety', 'English', [['en-GB', 'British'], ['en-US', 'American']]), NATIVE ? sel('nvoice', 'Voice', [['', 'Automatic'], ...NATIVE.voiceList().slice(0, 24).map(v => [v.name, v.label])]) : sel('engine', 'Voice', [['claude', 'Claude voice (more natural)'], ['phone', "Phone or computer voice"]]), !NATIVE && sel('voice', 'Claude voice', [['buttery', 'Voice 1'], ['airy', 'Voice 2'], ['glassy', 'Voice 3'], ['rounded', 'Voice 4']]), sel('rate', 'Speaking speed', [[.8, 'Slow'], [.9, 'A little slow'], [1, 'Normal'], [1.15, 'Fast']]), h('div', {}, btn('Test the voice', () => say("Hello! Let's practise your English together."))),
    sw('autoSpeak', 'Read answers aloud', 'Le tuteur parle dès que sa réponse est prête.'), sw('autoSend', 'Send when I tap the microphone again', 'Sinon, tu relis ta phrase avant de l’envoyer.'), sw('listenFirst', 'Listen first', 'Le texte du tuteur reste flou tant que tu ne le touches pas.'), sw('fast', 'Quick answers', 'Désactive pour des corrections plus réfléchies, mais plus lentes.'), sel('newPerDay', 'New words a day', [[0, 'None'], [3, '3'], [6, '6'], [10, '10'], [15, '15']]),
    h('label', { class: 'field' }, h('span', {}, 'About me'), h('span', { class: 'fr small' }, 'Le tuteur lit ce texte pour adapter les scènes.'), h('textarea', { rows: 7, id: 's-about', onchange: e => set({ about: e.target.value.slice(0, 3000) }) }, S.about)), inst,
    h('div', { class: 'row wrap' }, btn('Copy my data', () => navigator.clipboard.writeText(JSON.stringify(data)).then(() => toast('Données copiées')).catch(() => toast('Copie impossible ici')), 'line'), h('claude-share')), h('p', { class: 'fr small' }, cloud.mode === 'cloud' ? 'Progrès enregistrés dans ton compte, sur tous tes appareils. Les conversations utilisent ton quota Claude.' : 'Progrès enregistrés sur cet appareil seulement.'));
};
const nativeSettings = (set, sw, sel) => {
  const N = NATIVE.N, u = NATIVE.usage(), rem = JSON.parse(N.reminder()), two = n => String(n).padStart(2, '0');
  const time = h('input', { type: 'time', id: 's-rt', value: two(rem.h) + ':' + two(rem.m), onchange: () => push() }), ron = h('input', { type: 'checkbox', id: 's-ro', checked: rem.on, onchange: () => push() }), push = () => { const [a, b] = (time.value || '20:00').split(':').map(Number); N.setReminder(ron.checked, a, b); if (ron.checked) toast('Rappel chaque jour vers ' + time.value); };
  const d = sheet('Settings',
    h('h3', {}, 'Voice'), sel('variety', 'English', [['en-GB', 'British'], ['en-US', 'American']]), sel('nvoice', 'Voice', [['', 'Automatic'], ...NATIVE.voiceList().slice(0, 24).map(v => [v.name, v.label])]), sel('rate', 'Speaking speed', [[.8, 'Slow'], [.9, 'A little slow'], [1, 'Normal'], [1.15, 'Fast']]), h('div', {}, btn('Test the voice', () => say("Hello! Let's practise your English together."))),
    sw('autoSpeak', 'Read answers aloud', 'Le tuteur parle dès que sa réponse est prête.'), sw('autoSend', 'Send when I tap the microphone again', 'Sinon, tu relis ta phrase avant de l’envoyer.'), sw('listenFirst', 'Listen first', 'Le texte du tuteur reste flou tant que tu ne le touches pas.'),
    h('h3', {}, 'Learning'), h('label', { class: 'field' }, h('span', {}, 'Departure date'), h('input', { type: 'date', id: 's-dep', value: S.depart, onchange: e => e.target.value && set({ depart: e.target.value }) })), sel('newPerDay', 'New words a day', [[0, 'None'], [3, '3'], [6, '6'], [10, '10'], [15, '15']]),
    h('label', { class: 'field' }, h('span', {}, 'About me'), h('span', { class: 'fr small' }, 'Le tuteur lit ce texte pour adapter les scènes.'), h('textarea', { rows: 7, id: 's-about', onchange: e => set({ about: e.target.value.slice(0, 3000) }) }, S.about)),
    h('h3', {}, 'Backup'), h('p', { class: 'fr small' }, 'Tes progrès sont dans ce téléphone. Enregistre une copie de temps en temps, dans Google Drive par exemple, pour les retrouver si tu changes de téléphone.'),
    h('div', { class: 'row wrap' }, btn('Save a copy', () => { keepNow(); N.exportData('my-english-' + today() + '.json', JSON.stringify(data)); }, 'go'), btn('Restore a file', () => N.importData(), 'line'), btn('Paste my data', () => { d.close(); pasteData(); }, 'line')),
    h('h3', {}, 'Updates'), h('p', { class: 'fr small' }, `Version ${VERSION}. ${NEWS}`), h('p', { class: 'fr small' }, 'Les mises à jour sont gratuites et arrivent toutes seules quand tu as Internet.'), h('div', {}, btn('Check now', () => N.checkUpdate(toast), 'line')),
    h('details', { class: 'det' }, h('summary', {}, h('b', {}, 'Optional: AI tutor (paid)')), h('div', { class: 'stack', style: 'padding-top:10px' }, h('p', { class: 'fr small' }, N.hasKey() ? `Activé. Ce mois-ci : environ ${u.usd.toFixed(2)} $ (${Math.round((u.in + u.out) / 1000)} 000 tokens).` : "L'app est complète sans lui. Il ajoute des conversations libres, mais il demande Internet et un compte payant."), h('div', { class: 'row wrap' }, btn(N.hasKey() ? 'Change the key' : 'Set up the tutor', () => { d.close(); tutorSetup(); }, N.hasKey() ? 'line' : 'go'), N.hasKey() && btn('Remove the key', () => { N.clearKey(); toast('Clé supprimée de ce téléphone'); d.close(); }, 'line')),
    sel('model', 'Tutor model', [['claude-haiku-5-5', 'Claude Haiku 5.5 (fast, cheapest)'], ['claude-sonnet-5-6', 'Claude Sonnet 5.6 (finer, costs more)']]), sw('fast', 'Quick answers', 'Désactive pour des corrections plus réfléchies, mais plus lentes.'))));
};
const merge = text => { let x; try { x = JSON.parse(text); } catch { } if (!x || typeof x !== 'object' || !KINDS.some(k => x[k] && typeof x[k] === 'object')) return toast("Ce fichier n'est pas une copie de tes progrès."); let n = 0; for (const k of KINDS) for (const id in x[k] || {}) { const a = data[k][id], b = x[k][id]; if (!b || typeof b !== 'object') continue; const newer = !a || (k === 'words' ? (b.reps || 0) > (a.reps || 0) : k === 'days' ? (b.minutes || 0) > (a.minutes || 0) : false); if (newer) { data[k][id] = b; n++; } } if (x.profile?.settings && !data.profile.settings) { data.profile = { ...x.profile }; readSettings(); } ls.set('te.data', data); $('dialog')?.close(); route(); toast(n ? `${n} éléments récupérés` : 'Tout était déjà là.'); };
const pasteData = () => { const t = h('textarea', { rows: 6, id: 'pd', 'aria-label': 'Data', placeholder: 'Colle ici' }); sheet('Paste my data', h('p', {}, "Dans la version ouverte dans Claude, va dans les réglages, touche « Copy my data », puis colle le texte ici."), t, btn('Add to this app', () => merge(t.value), 'go')); };
const tutorSetup = then => {
  const N = NATIVE.N, k = h('input', { type: 'password', id: 'apikey', autocomplete: 'off', placeholder: 'sk-ant-…', 'aria-label': 'Claude API key' }), out = h('div', { 'aria-live': 'polite' });
  const ok = btn('Save and test', async () => { const v = k.value.trim(); if (!/^sk-ant-/.test(v)) return put(out, h('p', {}, 'La clé commence par « sk-ant- ». Copie-la en entier.')); ok.disabled = true; N.setKey(v); k.value = ''; put(out, dots()); try { await sample('Reply with the single word: ready', { effort: 'low', max: 1000 }); put(out, h('p', {}, h('b', {}, 'Your tutor is ready.'))); setTimeout(() => { d.close(); then?.(); }, 900); } catch (e) { if (e?.code === 'bad_key') N.clearKey(); put(out, h('p', {}, aiError(e))); } ok.disabled = false; }, 'go');
  const d = sheet('Set up the AI tutor', h('p', {}, "Une app indépendante n'utilise pas ton abonnement Claude. Elle passe par un compte API, payé à l'usage : pour une séance par jour, compte moins d'un dollar par mois avec le modèle rapide."),
    h('ol', { class: 'steps' }, h('li', {}, 'Ouvre la console Claude et crée ton compte.'), h('li', {}, 'Dans « Billing », ajoute le plus petit crédit possible, sans recharge automatique.'), h('li', {}, 'Dans « API keys », crée une clé, copie-la et colle-la ici.')),
    h('div', {}, btn('Open the Claude console', () => N.openUrl('https://platform.claude.com/settings/keys', false), 'line')), k, h('div', {}, ok), out, h('p', { class: 'fr small' }, "La clé reste chiffrée dans ce téléphone et ne sert qu'à parler à Claude. Ne l'envoie à personne, même pas dans une conversation avec Claude."),
    h('p', { class: 'fr small' }, 'Pas de carte bancaire ? Pour parler avec le tuteur, garde la version ouverte dans Claude.'));
};
if (NATIVE) {
  NATIVE.when('import', e => merge(e.text)); NATIVE.when('exported', e => toast(e.ok ? 'Copie enregistrée' : 'La copie n’a pas pu être enregistrée.')); NATIVE.when('notify', e => { if (!e.ok) toast('Notifications refusées : autorise-les dans les réglages du téléphone.'); });
  window.appBack = () => { const d = $('dialog'); if (d) { d.close(); return true; } if (here !== 'today') { go('today'); return true; } return false; };
}
const setupDesk = d => { desk = d; if (!d?.fs && !d?.app) return; try { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#125455'; x.beginPath(); x.roundRect(0, 0, 256, 256, 56); x.fill(); x.strokeStyle = '#f1d9a4'; x.lineWidth = 12; x.lineCap = 'round'; x.setLineDash([1, 24]); x.beginPath(); x.moveTo(52, 200); x.bezierCurveTo(130, 220, 120, 80, 196, 70); x.stroke(); x.setLineDash([]); x.fillStyle = '#ff8f78'; x.beginPath(); x.arc(196, 70, 26, 0, 7); x.fill(); d.app.dock.setIcon(c.toDataURL('image/png')).catch(() => { }); } catch { } };

/* ---------- start ---------- */
const VIEWS = { today: vToday, practice: vPractice, words: vWords, progress: vProgress, session: vSession, recap: vRecap, review: vReview, drill: vDrill, email: vEmail, test: vTest };
addEventListener('hashchange', () => { document.querySelectorAll('dialog').forEach(d => d.close()); route(); });
NATIVE?.when('installable', () => refresh()); NATIVE?.when('update', () => { window.updateReady = true; refresh(); });
synth?.getVoices();
const start = d => {
  const a = d?.A || ls.get('te.active'); if (a?.turns && sceneOf(a)) { A = a; A.turns = A.turns.filter(t => t.text); if (!A.script && !A.custom && NATIVE && !NATIVE.N.hasKey()) A = null; else A.turns.forEach(t => { if (t.r === 'a') t.done = true; }); }
  if (d?.params) Object.assign(params, d.params); if (d?.here && d.here !== location.hash.slice(1) && VIEWS[d.here]) history.replaceState(null, '', '#' + d.here);
  route(); connect(); boot();
  if (NATIVE && ls.get('te.version') !== VERSION) { if (ls.get('te.version') || ls.get('te.data')) setTimeout(() => toast(`Version ${VERSION} installée. ${NEWS}`), 1200); ls.set('te.version', VERSION); }
};
const hot = window.claude?.hot; hot?.snapshot?.(() => JSON.parse(JSON.stringify({ A, here, params: { drill: params.drill, email: params.email } })));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
