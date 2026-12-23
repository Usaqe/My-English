// Finds the mistakes French speakers make most often in English. Runs in the phone, without Internet.
// It cannot find every mistake, and the app says so.
const checkEnglish = (() => {
  const ING = v => /ie$/.test(v) ? v.slice(0, -2) + 'ying' : /[^eoy]e$/.test(v) ? v.slice(0, -1) + 'ing' : /^(get|put|sit|run|swim|stop|plan|begin|cut|set)$/.test(v) ? v + v.at(-1) + 'ing' : v + 'ing';
  const THIRD = v => /(s|sh|ch|x|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
  const VERBS = 'work|live|speak|do|make|write|read|use|study|see|meet|hear|receive|start|visit|join|go|come|take|get|learn|travel|cook|eat|drink|drive|wake|deal|discuss|help|present|collaborate';
  const COMP = { easy: 'easier', cheap: 'cheaper', big: 'bigger', small: 'smaller', fast: 'faster', high: 'higher', low: 'lower', hard: 'harder', old: 'older', young: 'younger', long: 'longer', short: 'shorter', good: 'better', bad: 'worse', near: 'nearer', close: 'closer', hot: 'hotter', cold: 'colder', new: 'newer', late: 'later', early: 'earlier', strong: 'stronger', deep: 'deeper', steep: 'steeper', wide: 'wider', nice: 'nicer', happy: 'happier' };
  const SUP = Object.fromEntries(Object.entries(COMP).map(([k, v]) => [k, { good: 'best', bad: 'worst' }[k] || v.replace(/r$/, 'st')]));
  const BASE = { went: 'go', came: 'come', saw: 'see', had: 'have', was: 'be', were: 'be', took: 'take', made: 'make', got: 'get', found: 'find', said: 'say', knew: 'know', thought: 'think', wrote: 'write', received: 'receive', finished: 'finish', worked: 'work', started: 'start', understood: 'understand', wanted: 'want', needed: 'need', arrived: 'arrive', studied: 'study', gave: 'give', left: 'leave', told: 'tell', spoke: 'speak', liked: 'like', used: 'use' };
  const PAST = { live: 'lived', work: 'worked', study: 'studied', learn: 'learned', teach: 'taught', know: 'known' };
  const PLACES = 'Morocco|Romania|France|Spain|Portugal|Germany|Italy|Europe|Africa|Timi[șs]oara|Bucharest|Marrakech|Agadir|Casablanca|Lisbon|Paris', END = '(?=\\s*$|\\s*[.,!?;]|\\s+(?:and|is|was|for|in|on|with|because|to|from|since|but|last|next)\\b)';
  const DAYS = 'monday|tuesday|wednesday|thursday|friday|saturday|sunday', NUM = '[2-9]|[1-9]\\d|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty', UNIT = 'day|week|month|year|hour|minute|semester';
  const AUX = '(?<!\\b(?:did|does|do|can|could|will|would|should|may|might|must|let|lets|make|makes|made|help|helps|see|saw|watch|have|had|and|to|that|if|suggest|recommend|is|was|were|what\'s|that\'s|how\'s)\\s)';
  const SPELL = { recieve: 'receive', recieved: 'received', wich: 'which', becouse: 'because', becaus: 'because', thier: 'their', teh: 'the', adress: 'address', exemple: 'example', developpement: 'development', developement: 'development', responsable: 'responsible', necesary: 'necessary', neccessary: 'necessary', seperate: 'separate', confortable: 'comfortable', futur: 'future', langage: 'language', enviroment: 'environment', environnement: 'environment', goverment: 'government', definitly: 'definitely', begining: 'beginning', writting: 'writing', studing: 'studying', untill: 'until', tommorow: 'tomorrow', tomorow: 'tomorrow', beautifull: 'beautiful', usefull: 'useful', succesful: 'successful', ressources: 'resources', ressource: 'resource', litterature: 'literature', mounth: 'month', mounths: 'months', wheather: 'weather', childs: 'children', childrens: 'children', mens: 'men', womans: 'women', persones: 'people', professeur: 'professor', carte: 'map', univercity: 'university', univerity: 'university' };
  const UNC = { informations: 'information', advices: 'advice', equipments: 'equipment', furnitures: 'furniture', datas: 'data', homeworks: 'homework', knowledges: 'knowledge', luggages: 'luggage', baggages: 'baggage', softwares: 'software', evidences: 'evidence', feedbacks: 'feedback', researches: 'research', transports: 'transport', musics: 'music', progresses: 'progress', landslidings: 'landslides' };
  const obj = { i: 'me', you: 'you', he: 'him', she: 'her', we: 'us', they: 'them', it: 'it' };
  const R = (src, to, why, t) => ({ re: new RegExp(src, 'gi'), to, why, t });
  const RULES = [
    R("\\b(am|is|are|'m|'re|was|were)\\s+(not\\s+)?agree\\b", (m, a, n) => n ? "don't agree" : 'agree', "Agree est un verbe : I agree.", 'word form'),
    R('\\bI have (\\d{1,2}) years(?: old)?(?!\\s+(?:of|in|exp|to|left|\\w*exp))\\b', "I am $1 years old", "L'âge avec be : I am 26 years old.", 'vocabulary'),
    R('\\bI(?:\'m| am) here since\\b', 'I have been here since', "Depuis + situation actuelle : present perfect.", 'tense'),
    R('\\bI (live|work|study|learn|teach|know)\\b([^.!?]{0,45}?)\\bsince\\b', (m, v, x) => `I have ${PAST[v.toLowerCase()]}${x}since`, "Since : present perfect.", 'tense'),
    R(`\\bsince ((?:about |almost |nearly )?(?:${NUM}|one|a few|several|many|a|an)) (${UNIT})(s?)\\b(?!\\s+ago)`, 'for $1 $2$3', "Durée : for. Date de départ : since.", 'preposition'),
    R('\\bI(?:\'m| am) (arrived|come)\\b', 'I have $1', "Arrive et come se conjuguent avec have.", 'tense'),
    R('\\bI have (\\w+ed)\\b([^.!?]*\\b(?:yesterday|last (?:week|month|year|night|summer|weekend)|\\w+ (?:days?|weeks?|months?|years?) ago)\\b)', 'I $1$2', "Moment passé précis : prétérit, sans have.", 'tense'),
    R(`\\b(didn't|did not|doesn't|does not|don't|do not|did (?:you|he|she|they|we|it)) (${Object.keys(BASE).join('|')})\\b`, (m, a, v) => `${a} ${BASE[v.toLowerCase()]}`, "Après did ou do : base verbale.", 'tense'),
    R("(?<!\\b(?:know|wonder|sure|ask|asked|see|check|unsure|doubt)\\s)\\bif (I|you|we|they) will\\b", 'if $1', "Après if : présent, pas will.", 'tense'),
    R("(?<!\\b(?:know|ask|asked|wonder|sure|say|idea|tell you|tell me)\\s)\\bwhen (I|you|we|they) will\\b", 'when $1', "Après when : présent, pas will.", 'tense'),
    R(`${AUX}\\b(he|she|it) (want|need|like|work|live|study|speak|look|depend|explain|show|give|seem|know|think|say|go|take|help|start|use|contain|mean)\\b`, (m, p, v) => `${p} ${THIRD(v.toLowerCase())}`, "He, she, it : le verbe prend un -s.", 'agreement'),
    R(`${AUX}\\b((?:this|the|our|my) (?:study|paper|map|method|model|research|article|thesis|analysis)) (aim|show|use|explain|focus|present|help|suggest|confirm|depend|need|highlight|include|combine)\\b`, (m, a, v) => `${a} ${THIRD(v.toLowerCase()).replace('focuss', 'focus')}`, "Sujet singulier : le verbe prend un -s.", 'agreement'),
    R('\\bI write (?:to )?you\\b', 'I am writing to you', "Dans un e-mail : I am writing to you.", 'tense'),
    R(`${AUX}\\b(he|she|it) have\\b`, '$1 has', "He, she, it : has.", 'agreement'),
    R("\\b(he|she|it) (don't|do not)\\b", (m, p, d) => `${p} ${/'/.test(d) ? "doesn't" : 'does not'}`, "He, she, it : doesn't.", 'agreement'),
    R("\\b(I|you|we|they) (doesn't|does not)\\b", (m, p, d) => `${p} ${/'/.test(d) ? "don't" : 'do not'}`, "I, you, we, they : don't.", 'agreement'),
    R('\\bpeople (is|was|has)\\b', (m, v) => 'people ' + { is: 'are', was: 'were', has: 'have' }[v.toLowerCase()], "People est pluriel.", 'agreement'),
    R(`\\bthere is ((?:many|several|a few|${NUM})\\b)`, 'there are $1', "Pluriel : there are.", 'agreement'),
    R(`(?<!\\b(?:a|an|the|my|our|this|\\d)\\s)\\b(${NUM}) (day|week|month|year|hour|minute|student|course|map|image|layer|sample|site|people s)(?![\\w-]|\\s+(?:old|long|stay|course|period|project|program))`, '$1 $2s', "Après un nombre : pluriel avec -s.", 'plural'),
    R('\\bevery (day|week|month|year|morning)s\\b', 'every $1', "Every + singulier.", 'plural'),
    R(`\\b(${Object.keys(UNC).join('|')})\\b`, m => UNC[m.toLowerCase()], "Nom indénombrable : jamais de -s.", 'plural'),
    R('\\b(an) (information|advice|equipment|evidence)\\b', 'some $2', "Indénombrable : some, pas a/an.", 'article'),
    R('\\bmuch (people|students|things|countries|maps|courses|friends|problems)\\b', 'many $1', "Dénombrable : many.", 'vocabulary'),
    R('\\bothers (people|students|countries|courses|words|things|researchers)\\b', 'other $1', "Other ne s'accorde pas devant un nom.", 'plural'),
    R('\\ban other\\b', 'another', "Another en un seul mot.", 'spelling'),
    R("\\b(I am|I'm|he is|she is|he's|she's) (PhD student|doctoral student|student|teacher|researcher|doctor|geographer|professor|geologist)(?=\\s*$|\\s*[.,!?;]|\\s+(?:and|at|in|from|of|who|here|with|for|working|now|but)\\b)", '$1 a $2', "Métier ou statut : a ou an obligatoire.", 'article'),
    R("\\b(I am|I'm|he is|she is|he's|she's) (engineer|architect|assistant)(?=\\s*$|\\s*[.,!?;]|\\s+(?:and|at|in|from|of|who|here|with|for|working|now|but)\\b)", '$1 an $2', "Métier ou statut : a ou an obligatoire.", 'article'),
    { re: /\ba (?=(?:[aei](?!u)|o(?!n(?:e|ce)\b)|ho(?:ur|nest)|u(?:mb|nd|nu|rg|gly|pd|nc|nh|nf|ns|nl|pp))[a-z]*)/g, to: 'an ', why: "Devant un son voyelle : an.", t: 'article' },
    { re: /\ban (?=(?:uni[a-z]+|european\b|European\b|use(?:ful|r)?\b|[bcdfgjklmnpqrstvwz][a-z]{2,}))/g, to: 'a ', why: "Devant un son consonne : a.", t: 'article' },
    { re: new RegExp(`\\bthe (${PLACES})${END}`, 'g'), to: '$1', why: "Pas d'article devant un pays ou une ville.", t: 'article' },
    R(`\\bmore (${Object.keys(COMP).join('|')})\\b(?!\\s+(?:people|students|ideas|things|\\w+s)\\b)`, (m, a) => COMP[a.toLowerCase()], "Adjectif court : -er, sans more.", 'word form'),
    R(`\\bthe most (${Object.keys(SUP).join('|')})\\b`, (m, a) => 'the ' + SUP[a.toLowerCase()], "Adjectif court : the -est.", 'word form'),
    R('\\bmore (better|worse|easier|cheaper|bigger|faster|older)\\b', '$1', "Un seul comparatif : better, sans more.", 'word form'),
    R("\\b(can|can't|cannot|could|couldn't|must|should|shouldn't|may|might) to (?=[a-z]+)", '$1 ', "Après can, must, should : pas de to.", 'word form'),
    R(`\\b(am|is|are|'m|'re|get|getting|got) used to (${VERBS})\\b`, (m, a, v) => `${a} used to ${ING(v)}`, "Be used to + -ing.", 'word form'),
    R(`\\b(look|looking) forward to (${VERBS})\\b(?!\\s+(?:of|with)\\b)`, (m, a, v) => `${a} forward to ${ING(v)}`, "Look forward to + -ing.", 'word form'),
    R('\\bthank you for (help|invite|give|accept|take|come|send|listen|wait|receive)\\b', (m, v) => 'thank you for ' + ING(v), "Après for : verbe en -ing.", 'word form'),
    R(`\\b(suggest|suggested|recommend|recommended|avoid|enjoy|finish) to (${VERBS})\\b`, (m, a, v) => `${a} ${ING(v)}`, "Suggest, enjoy, avoid + -ing.", 'word form'),
    R('\\bwant that (I|you|he|she|we|they|it)\\b', (m, p) => `want ${obj[p.toLowerCase()]} to`, "Want someone to do something.", 'word order'),
    R('\\bI no (have|know|want|understand|like|speak)\\b', "I don't $1", "Négation : don't + verbe.", 'word order'),
    R('\\bdepend(s|ed|ing)? (?:of|from)\\b', 'depend$1 on', "Depend on.", 'preposition'),
    R('\\b(interested) (?:by|for|on|about)\\b', '$1 in', "Interested in.", 'preposition'),
    R('\\binteresting (?:in|by) (?=\\w)', 'interested in ', "Interested (ce que je ressens) in.", 'word form'),
    R('\\bresponsible of\\b', 'responsible for', "Responsible for.", 'preposition'),
    R('\\bcomposed (?:by|with)\\b', 'composed of', "Composed of.", 'preposition'),
    R('\\bconsists? (?:in|on)\\b', m => (/s /i.test(m) ? 'consists' : 'consist') + ' of', "Consist of.", 'preposition'),
    R('\\bdifferent (?:of|than)\\b', 'different from', "Different from.", 'preposition'),
    R('\\bsimilar (?:with|of|than)\\b', 'similar to', "Similar to.", 'preposition'),
    R('\\bparticipat(e|ed|es|ing) (?:to|at)\\b', 'participat$1 in', "Participate in.", 'preposition'),
    R('\\bgood in (?=english|french|arabic|maths|mathematics|cooking|languages|sport)', 'good at ', "Good at.", 'preposition'),
    R('\\bin the same time\\b', 'at the same time', "At the same time.", 'preposition'),
    R('\\bat the (morning|afternoon|evening)\\b', 'in the $1', "In the morning, mais at night.", 'preposition'),
    R('\\b(?:in|at) (internet|the internet)\\b', 'on the internet', "On the internet.", 'preposition'),
    R('\\b(?:in|at) (' + DAYS + ')\\b', (m, d) => 'on ' + d[0].toUpperCase() + d.slice(1), "Jour : on Monday.", 'preposition'),
    R('\\bon the (photo|picture)\\b', 'in the $1', "In the photo.", 'preposition'),
    { re: new RegExp(`\\b(go|going|went|travel|travelling|travelled|fly|flying|flew|moving|move) (?:in|at) (${PLACES})\\b`, 'g'), to: '$1 to $2', why: "Déplacement : to.", t: 'preposition' },
    { re: new RegExp(`\\b(arrive|arrives|arrived|arriving) (?:to|at) (${PLACES})\\b`, 'g'), to: '$1 in $2', why: "Arrive in + ville ou pays.", t: 'preposition' },
    R('\\b(arrive|arrives|arrived|arriving) to (the|my|a)\\b', '$1 at $2', "Arrive at + lieu, jamais arrive to.", 'preposition'),
    R('\\bexplain(ed)? me (this|that|it)\\b', 'explain$1 $2 to me', "Explain something to someone.", 'preposition'),
    R('\\bexplain(ed)? (me|you|us|him|her|them)\\b', 'explain$1 to $2', "Explain something to someone.", 'preposition'),
    R('\\bdiscuss(ed|ing)? about\\b', 'discuss$1', "Discuss, sans about.", 'preposition'),
    R('\\blisten(ing|ed)? (the|music|this|my|a)\\b', 'listen$1 to $2', "Listen to.", 'preposition'),
    R('\\bwait(ing|ed)? (you|me|him|her|them|us|the|my|your)\\b', 'wait$1 for $2', "Wait for.", 'preposition'),
    R('\\benter(ed|ing)? in\\b', 'enter$1', "Enter, sans in.", 'preposition'),
    R('\\bI search (a|an|the|for|my)\\b', (m, a) => 'I am looking for' + (a.toLowerCase() === 'for' ? '' : ' ' + a), "Chercher : look for.", 'false friend'),
    R('\\bassist(ed|ing)? (?:to |at )?(a|the|my|this) (course|class|conference|meeting|lecture|seminar|lesson)\\b', 'attend$1 $2 $3', "Assister à : attend.", 'false friend'),
    R('\\baccording to me\\b', 'in my opinion', "In my opinion, pas according to me.", 'false friend'),
    R('\\b(my|the|a) travel(?=\\s+(?:was|is|to|from|will|took)\\b|\\s*[.,!?]|\\s*$)', '$1 trip', "Un voyage : a trip.", 'false friend'),
    R('\\bpass(ed|ing)? (my|the|our|some|a) (holidays?|weekend|time|week|day)\\b', (m, s, d, n) => `${{ ed: 'spent', ing: 'spending' }[s] || 'spend'} ${d} ${n}`, "Passer du temps : spend.", 'false friend'),
    R('\\bmak(e|ing) (a|some|many) (photo|picture)s?\\b', (m, e, d, n) => m.replace(/^mak/i, 'tak'), "Take a photo.", 'vocabulary'),
    R('\\bma(?:ke|de) (?:a |some )?research(?:es)?\\b', m => (/made/i.test(m) ? 'did' : 'do') + ' research', "Do research.", 'vocabulary'),
    R('\\bdo (a|some|many) mistakes?\\b', m => m.replace(/^do/i, 'make'), "Make a mistake.", 'vocabulary'),
    R('\\btake (a|the) (coffee|tea|breakfast|lunch|dinner)\\b', (m, a, n) => 'have ' + (/coffee|tea/.test(n) ? a + ' ' : '') + n, "Have a coffee, have lunch.", 'vocabulary'),
    R('\\b(say|said) me\\b', (m, v) => (/said/i.test(v) ? 'told' : 'tell') + ' me', "Tell me ; say something to me.", 'vocabulary'),
    R('\\btell to (me|you|him|her|us|them)\\b', 'tell $1', "Tell someone, sans to.", 'preposition'),
    R('\\bI have (hungry|thirsty|afraid|sleepy|tired|right|hot)\\b', 'I am $1', "Avoir faim, raison… : be.", 'vocabulary'),
    R('\\bI(?:\'m| am) (?:very )?boring\\b', "I am bored", "Bored : ce que je ressens. Boring : ennuyeux.", 'word form'),
    R("\\bit(?:'s| is) depends?\\b", 'it depends', "It depends, sans is.", 'word form'),
    R('\\bhow (?:do you call|is called|it is called)\\b', 'what do you call', "What do you call…?", 'word order'),
    R('\\bthe both\\b', 'both', "Both, sans the.", 'article'),
    R('\\bplease to\\b', 'please', "Please + verbe.", 'word form'),
    R('\\bpropose you to\\b', 'suggest that you', "Suggest that you…", 'vocabulary'),
    R(`\\b(${Object.keys(SPELL).join('|')})\\b`, m => SPELL[m.toLowerCase()], "Orthographe.", 'spelling')
  ];
  const TYPED = [
    { re: /(^|[\s"(])i(?=[\s'’,.!?]|$)/g, to: '$1I', why: "I prend toujours une majuscule.", t: 'spelling' },
    { re: /\b(english|french|arabic|spanish|romanian|moroccan|european|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|morocco|romania)\b/g, to: m => m[0].toUpperCase() + m.slice(1), why: "Langues, pays, jours et mois : majuscule.", t: 'spelling' }
  ];
  const around = (s, a, b) => { let i = a, j = b; for (let n = 0; n < 2; n++) { const k = s.lastIndexOf(' ', i - 2); if (/[.!?\n]\s*$/.test(s.slice(0, i))) break; i = k + 1; if (k < 0) break; } for (let n = 0; n < 2; n++) { if (/^\s*[.!?\n]/.test(s.slice(j)) || j >= s.length) break; const k = s.indexOf(' ', j + 1); if (k < 0) { j = s.length; break; } j = k; } return [i, j]; };
  return (text, { spoken = false } = {}) => {
    let s = String(text).replace(/[’]/g, "'").replace(/[ \t]+/g, ' ').trim(); const errors = [];
    for (const r of spoken ? RULES : [...RULES, ...TYPED]) {
      s = s.replace(r.re, (...a) => {
        const m = a[0], at = a.find((x, i) => i > 0 && typeof x === 'number'), whole = a.at(-1), g = a.slice(1, a.indexOf(at));
        let out = typeof r.to === 'function' ? r.to(m, ...g) : r.to.replace(/\$(\d)/g, (_, n) => g[n - 1] ?? '');
        if (/^[A-Z]/.test(m) && !/^[A-Z]/.test(out)) out = out[0].toUpperCase() + out.slice(1);
        if (out.toLowerCase().trim() === m.toLowerCase().trim() && out.trim() === m.trim()) return m;
        const [i, j] = around(whole, at, at + m.length), bad = whole.slice(i, j).trim(), good = (whole.slice(i, at) + out + whole.slice(at + m.length, j)).trim();
        if (!errors.some(e => e.why === r.why && r.t === 'spelling')) errors.push({ t: r.t, bad, good, why: r.why });
        return out;
      });
    }
    return { fixed: s, errors: errors.slice(0, 10) };
  };
})();
