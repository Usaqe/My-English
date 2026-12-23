// Connects the pages to the phone: storage, voice, microphone, reminder, and Claude through the person's own API key.
(() => {
  const N = window.Native; if (!N) return;
  const on = {}, fire = (t, d) => (on[t] || []).forEach(f => f(d)), when = (t, f) => { (on[t] ||= []).push(f); };
  window.NativeEvent = fire;
  window.AppStore = { getItem: k => N.get(k), setItem: (k, v) => { N.set(k, v); }, removeItem: k => N.remove(k) };

  /* Claude */
  const live = {}; let seq = 0, saver = false;
  when('data', e => live[e.id]?.data(e.json)); when('done', e => live[e.id]?.done()); when('fail', e => live[e.id]?.fail(e.status, e.body));
  const month = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const usage = () => { try { const u = JSON.parse(N.get('te.usage')); if (u?.month === month()) return u; } catch { } return { month: month(), in: 0, out: 0, usd: 0 }; };
  const PRICE = { 'claude-haiku-5-5': [.1, .5] };
  const codeOf = (status, body) => /credit balance|billing/i.test(body) ? 'no_credit' : status === 401 || status === 403 ? 'bad_key' : status === 429 ? 'rate_limited' : status === 0 ? 'offline' : 'upstream_error';
  const sample = (input, o = {}) => new Promise((res, rej) => {
    if (!N.hasKey()) return rej({ code: 'no_key' });
    if (o.signal?.aborted) return rej({ code: 'cancelled' });
    const model = api.model(), messages = typeof input === 'string' ? [{ role: 'user', content: input }] : input.filter(m => m.content.trim()).map(m => ({ role: m.role, content: m.content }));
    let id, text = '', stop = '', u = { in: 0, out: 0 }, over = false;
    const end = () => { over = true; delete live[id]; if (u.in) { const t = usage(), p = PRICE[model]; t.in += u.in; t.out += u.out; if (p) t.usd += (u.in * p[0] + u.out * p[1]) / 1e6; else t.other = true; N.set('te.usage', JSON.stringify(t)); } };
    const bad = code => { if (over) return; end(); rej({ code, ...(text ? { text } : {}) }); };
    const go = effort => {
      id = 'r' + (++seq); const body = { model, max_tokens: o.max || 6000, stream: true, messages, ...(effort ? { output_config: { effort } } : {}) };
      live[id] = {
        data(line) {
          let e; try { e = JSON.parse(line); } catch { return; }
          if (e.type === 'message_start') u.in = (e.message?.usage?.input_tokens || 0) + (e.message?.usage?.cache_read_input_tokens || 0);
          else if (e.type === 'content_block_delta' && e.delta?.type === 'text_delta') { text += e.delta.text; if (text.trim()) o.onText?.({ text, delta: e.delta.text }); }
          else if (e.type === 'message_delta') { stop = e.delta?.stop_reason || stop; u.out = e.usage?.output_tokens || u.out; }
          else if (e.type === 'error') bad(e.error?.type === 'rate_limit_error' ? 'rate_limited' : 'upstream_error');
        },
        done() { if (over) return; if (stop === 'refusal') return bad('refused'); if (!stop && text) return bad('upstream_error'); if (!text.trim()) return bad('empty_completion'); end(); res({ text, truncated: stop === 'max_tokens' }); },
        fail(status, msg) { delete live[id]; if (over) return; if (status === 400 && effort && /effort|output_config/.test(msg)) return go(null); bad(codeOf(status, msg || '')); }
      };
      N.ask(id, JSON.stringify(body));
    };
    o.signal?.addEventListener('abort', () => { if (over) return; N.cancel(id); bad('cancelled'); });
    go(o.effort);
  });
  const parse = t => { const f = t.match(/```(?:json)?\s*([\s\S]*?)```/); for (const c of [t, f?.[1], t.slice(t.search(/[{[]/), Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')) + 1)]) try { if (c) return JSON.parse(c); } catch { } return undefined; };
  const memo = new Map();
  sample.json = async (p, o = {}) => { const k = o.cache ? String(p) : null; if (k && memo.has(k)) return memo.get(k); const { text } = await sample(p + '\n\nYour reply is read by a program: output the JSON value only.', o), v = parse(text); if (v === undefined) throw { code: 'invalid_json', text }; if (k) memo.set(k, v); return v; };
  sample.ready = () => N.hasKey();

  /* microphone, with the same shape as the web version */
  const hear = { p: [], f: [], s: [] };
  when('partial', e => hear.p.forEach(f => f(e))); when('final', e => hear.f.forEach(f => f({ text: ' ' + e.text })));
  let ended = null; when('mic', e => { if (e.state === 'idle') { ended?.(); ended = null; } hear.s.forEach(f => f(e)); });
  const dictation = { start: async ({ language } = {}) => { N.listen(language || 'en-GB'); }, stop: () => new Promise(r => { ended = r; N.stopListening(); setTimeout(r, 2500); }), onPartial: f => { hear.p.push(f); }, onFinal: f => { hear.f.push(f); }, onState: f => { hear.s.push(f); } };

  /* voice */
  const said = {}; when('said', e => { const f = said[e.id]; delete said[e.id]; f?.(e.error); });
  let talking = 0, run = 0;
  const voices = () => { try { return JSON.parse(N.voices()); } catch { return []; } };
  const NAMES = { GB: 'British', US: 'American', AU: 'Australian', IN: 'Indian', NG: 'Nigerian', IE: 'Irish', CA: 'Canadian', ZA: 'South African' };
  const voiceList = () => { const n = {}; return voices().filter(v => !v.net).sort((a, b) => a.lang.localeCompare(b.lang) || b.q - a.q || a.name.localeCompare(b.name)).filter(v => !/language$/.test(v.name) || voices().length < 6).map(v => { const c = v.lang.split('-')[1] || '', t = NAMES[c] || v.lang; n[t] = (n[t] || 0) + 1; return { ...v, label: `${t} ${n[t]}` }; }); };
  const tts = {
    speak: (lines, { rate = 1 } = {}) => new Promise((res, rej) => {
      if (N.ttsState() !== 1) return rej({ code: 'unavailable' }); const mine = ++run, all = voiceList(), A = all.find(v => v.name === api.voice()) || all.find(v => v.lang === api.lang()), other = all.find(v => A && v.lang !== A.lang && /GB|US/.test(v.lang)) || all.find(v => A && v.name !== A.name);
      talking++; const out = f => { talking--; f(); }; let left = lines.length, bad = false;
      lines.forEach((l, i) => { const v = l.b ? other : A, id = mine + ':' + i; said[id] = err => { bad ||= !!err; if (--left === 0) out(mine !== run ? () => rej({ code: 'stopped' }) : bad ? () => rej({ code: 'upstream_error' }) : res); }; N.speak(id, l.text, v?.name || '', v?.lang || api.lang(), rate, l.b && !other ? .8 : 1, i === 0); });
    }),
    stop: async () => { run++; N.hush(); for (const k in said) { const f = said[k]; delete said[k]; f(); } }, active: () => talking > 0
  };

  const api = window.AppNative = { N, when, usage, voiceList, model: () => 'claude-haiku-5-5', voice: () => '', lang: () => 'en-GB' };
  const have = { sample: async () => sample, dictation: async () => dictation, tts: () => new Promise(r => { const c = () => N.ttsState() ? (r(N.ttsState() === 1 ? tts : null), true) : false; if (!c()) when('tts', c); }) };
  window.claude = { use: async n => have[n] ? have[n]() : null };
})();
