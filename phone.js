// The phone side of the app when Chrome installs it: storage, voice, microphone and Claude, using only what the browser offers.
(async () => {
  const API = 'https://api.anthropic.com/v1/messages', ev = (t, d) => setTimeout(() => window.NativeEvent?.(t, d), 0);

  /* storage: IndexedDB, read once into memory at start */
  const open = () => new Promise((ok, no) => { const r = indexedDB.open('my-english', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const mem = new Map(); let db = null, chain = Promise.resolve(), apiKey = null;
  try {
    db = await open();
    await new Promise((ok, no) => { const r = db.transaction('kv').objectStore('kv').openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(); mem.set(c.key, c.value); c.continue(); }; r.onerror = () => no(r.error); });
  } catch { db = null; }
  const write = f => { chain = chain.then(() => new Promise(ok => { if (!db) return ok(); const t = db.transaction('kv', 'readwrite'); f(t.objectStore('kv')); t.oncomplete = t.onerror = t.onabort = () => ok(); })); return chain; };
  const put = (k, v) => { mem.set(k, v); write(s => s.put(v, k)); }, del = k => { mem.delete(k); write(s => s.delete(k)); };
  navigator.storage?.persist?.().catch(() => { });

  /* the API key is encrypted with a key the page itself cannot read out */
  const box = async () => { let k = mem.get('_wrap'); if (!k) { k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); put('_wrap', k); } return k; };
  try { const c = mem.get('_key'); if (c) apiKey = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: c.iv }, mem.get('_wrap'), c.data)); } catch { apiKey = null; }

  /* Claude */
  const live = {};
  const ask = async (id, body) => {
    const ctl = live[id] = new AbortController(); let started = false;
    try {
      const r = await fetch(API, { method: 'POST', signal: ctl.signal, body, headers: { 'content-type': 'application/json', 'anthropic-version': '2023-06-01', 'x-api-key': apiKey, 'anthropic-dangerous-direct-browser-access': 'true' } });
      started = true; if (!r.ok) return window.NativeEvent('fail', { id, status: r.status, body: await r.text() });
      const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
      for (; ;) { const { value, done } = await rd.read(); buf += done ? dec.decode() + '\n' : dec.decode(value, { stream: true }); const lines = buf.split('\n'); buf = lines.pop(); for (const l of lines) if (l.startsWith('data:')) window.NativeEvent('data', { id, json: l.slice(5).trim() }); if (done) break; }
      window.NativeEvent('done', { id });
    } catch (e) { if (!ctl.signal.aborted) window.NativeEvent('fail', { id, status: 0, body: started ? 'cut' : String(e) }); }
    finally { delete live[id]; }
  };

  /* voice out */
  const synth = window.speechSynthesis; let state = synth ? 0 : 2, run = 0; const queue = [];
  const ready = () => { if (state) return; state = 1; ev('tts', { ok: true }); };
  if (synth) { if (synth.getVoices().length) state = 1; else { synth.addEventListener?.('voiceschanged', () => synth.getVoices().length && ready()); setTimeout(ready, 2500); } }
  const tag = l => (l || '').replace('_', '-'), voices = () => synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : [];
  const speak = (id, text, name, lang, rate, pitch, first) => {
    if (first) { queue.length = 0; run++; synth.cancel(); }
    const parts = (text.match(/[^.!?]+[.!?]*\s*/g) || [text]).map(t => t.trim()).filter(Boolean); parts.forEach((t, i) => queue.push({ id: i === parts.length - 1 ? id : null, t, name, lang, rate, pitch })); if (first) setTimeout(next, 80, run);
  };
  const next = mine => { if (mine !== run) return; const q = queue.shift(); if (!q) return; const u = new SpeechSynthesisUtterance(q.t), v = voices().find(x => x.name === q.name && tag(x.lang) === q.lang) || voices().find(x => tag(x.lang) === q.lang); u.lang = q.lang; if (v) u.voice = v; u.rate = q.rate; u.pitch = q.pitch; const end = bad => { if (q.id) window.NativeEvent('said', { id: q.id, error: bad }); next(mine); }; u.onend = () => end(false); u.onerror = e => end(!/interrupted|canceled/.test(e.error)); next.keep = u; synth.speak(u); };

  /* voice in: restarted after each pause, so there is time to think */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let rec = null, on = false, closing = false, part = '', last = 0, lang = 'en-GB', wake = null;
  const idle = reason => { if (!on) return; on = false; if (part) { window.NativeEvent('final', { text: part }); part = ''; } wake?.release?.().catch(() => { }); wake = null; try { rec?.abort(); } catch { } window.NativeEvent('mic', { state: 'idle', reason }); };
  const hear = () => {
    const r = rec = new SR(); let bad = ''; r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = e => { last = Date.now(); let t = ''; for (const x of e.results) { const s = x[0].transcript.trim(); t = t && s.toLowerCase().startsWith(t.toLowerCase()) ? s : (t + ' ' + s).trim(); } part = t; if (on) window.NativeEvent('partial', { text: t }); };
    r.onerror = e => { bad = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', 'audio-capture': 'upstream_error', network: 'offline', 'language-not-supported': 'language' }[e.error] || ''; };
    r.onend = () => { if (!on || rec !== r) return; if (part) { window.NativeEvent('final', { text: part }); part = ''; } if (closing) return idle('stopped'); if (bad) return idle(bad); if (Date.now() - last > 45000) return idle('time_limit'); setTimeout(() => { if (on && !closing) hear(); else if (on) idle('stopped'); }, 100); };
    try { r.start(); } catch { idle('upstream_error'); }
  };

  const pickFile = () => { const i = document.createElement('input'); i.type = 'file'; i.onchange = async () => { const f = i.files[0]; if (f) window.NativeEvent('import', { text: await f.text() }); }; i.click(); };
  window.Native = {
    web: true, get: k => mem.get(k) ?? null, set: (k, v) => { put(k, v); return true; }, remove: del,
    hasKey: () => !!apiKey, setKey: k => { apiKey = k.trim(); box().then(async w => { const iv = crypto.getRandomValues(new Uint8Array(12)); put('_key', { iv, data: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, w, new TextEncoder().encode(k.trim())) }); }); return true; }, clearKey: () => { apiKey = null; del('_key'); },
    ask, cancel: id => live[id]?.abort(), ttsState: () => state, voices: () => JSON.stringify(voices().map(v => ({ name: v.name, lang: tag(v.lang), net: false, q: v.localService ? 2 : 1 }))), speak, hush: () => { run++; queue.length = 0; synth?.cancel(); },
    listen: l => { if (on) return; if (!SR) return ev('mic', { state: 'idle', reason: 'unavailable' }); lang = l; on = true; closing = false; part = ''; last = Date.now(); navigator.wakeLock?.request('screen').then(w => { if (on) wake = w; else w.release(); }).catch(() => { }); hear(); ev('mic', { state: 'listening' }); },
    stopListening: () => { if (!on) return ev('mic', { state: 'idle', reason: 'stopped' }); closing = true; const r = rec; try { r.stop(); } catch { } setTimeout(() => { if (on && closing && rec === r) idle('stopped'); }, 1500); },
    reminder: () => '{"on":false,"h":20,"m":0}', setReminder: () => { }, importData: pickFile, openUrl: u => window.open(u, '_blank', 'noopener'), appSettings: () => { }, copy: t => navigator.clipboard?.writeText(t),
    exportData: (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); ev('exported', { ok: true }); }
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { window.NativeEvent?.('pause', {}); if (on) idle('hidden'); } });

  /* install button and offline copy */
  window.installApp = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); window.installApp = e; window.NativeEvent?.('installable', {}); }); addEventListener('appinstalled', () => { window.installApp = null; window.NativeEvent?.('installable', {}); });
  const sw = navigator.serviceWorker, had = !!sw?.controller; let reg = null, fresh = false;
  sw?.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => { });
  sw?.addEventListener('controllerchange', () => { if (had && !fresh) { fresh = true; window.updateReady = true; window.NativeEvent?.('update', {}); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg?.update().catch(() => { }); });
  window.Native.checkUpdate = async tell => { if (!navigator.onLine || !reg) return tell('Connecte-toi à Internet pour chercher une mise à jour.'); try { await reg.update(); } catch { return tell('Impossible de vérifier pour le moment.'); } if (fresh) return tell("Une nouvelle version est prête : ferme les réglages et touche « Update now »."); tell(reg.installing || reg.waiting ? 'Nouvelle version trouvée, elle se télécharge.' : "Tu as déjà la dernière version."); };
  for (const f of ['native.js', 'data.js', 'scenes.js', 'checker.js', 'app.js']) { const s = document.createElement('script'); s.src = f; s.async = false; document.body.append(s); }
})();
