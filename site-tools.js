/* Free tools on evenrole.ca: resume check, cover letter check, job market. Everything runs in the visitor's browser;
   nothing typed here is sent anywhere. Rules cite their sources on the page. Brand v3.0: short, warm, true. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var SRC = {
    jobBank: '<a href="https://www.jobbank.gc.ca/findajob/resources/write-good-resume" rel="noopener">Job Bank</a>',
    ohrc: '<a href="https://www.ohrc.on.ca/en/iv-human-rights-issues-all-stages-employment/4-designing-application-forms" rel="noopener">Ontario Human Rights Commission</a>',
    peo: '<a href="https://www.peo.on.ca/" rel="noopener">PEO</a>',
    cpa: '<a href="https://www.cpaontario.ca/" rel="noopener">CPA Ontario</a>',
    cno: '<a href="https://www.cno.org/" rel="noopener">College of Nurses of Ontario</a>',
    resumeGuide: '<a href="/guides/canadian-resume">our resume guide</a>',
    letterGuide: '<a href="/guides/cover-letter">our cover letter guide</a>'
  };
  var flag = function (kind, label, text, src) {
    var ic = kind === 'ok' ? '✓' : '!';
    return '<div class="flag ' + kind + '"><span class="ic">' + ic + '</span><div><b class="lbl">' + label + '</b><p>' + text + '</p>' + (src ? '<p class="src">' + src + '</p>' : '') + '</div></div>';
  };
  var words = function (t) { return (t.match(/[A-Za-zÀ-ÿ0-9'’-]+/g) || []).length; };
  var findAll = function (t, list) { var out = []; list.forEach(function (w) { var re = new RegExp('\\b' + w + '\\b', 'i'); if (re.test(t)) out.push(w); }); return out; };
  var STOCK = ['results-driven', 'results driven', 'proven track record', 'passionate', 'spearheaded', 'leveraged', 'dynamic', 'detail-oriented', 'team player', 'go-getter', 'synergy', 'hard-working', 'hardworking', 'perfect fit', 'think outside the box'];
  var US = { color: 'colour', colors: 'colours', favor: 'favour', behavior: 'behaviour', labor: 'labour', honor: 'honour', neighbor: 'neighbour', center: 'centre', centers: 'centres', defense: 'defence', catalog: 'catalogue', endeavor: 'endeavour', flavor: 'flavour', rumor: 'rumour', savior: 'saviour', counselor: 'counsellor', traveled: 'travelled', traveling: 'travelling', modeling: 'modelling', canceled: 'cancelled' };

  // ---------- Resume check (exported for tests)
  function checkResume(t, meta) {
    var bad = [], warn = [], good = [];
    var w = words(t);
    if (w < 80) return { short: true };
    if (/\b(date of birth|birth ?date|d\.?o\.?b\.?|born (on|in) \d)/i.test(t) || /\bage\s*[:\-]\s*\d{2}\b/i.test(t)) bad.push(flag('bad', 'Remove your date of birth or age', 'Canadian resumes leave these out. Employers aren’t meant to ask about age, so there’s no reason to volunteer it.', 'Source: ' + SRC.ohrc));
    if (/marital status|civil status/i.test(t) || /^\s*(married|single|divorced|widowed)\s*$/im.test(t)) bad.push(flag('bad', 'Remove marital status', 'Marital and family status are protected grounds in Ontario. Leave them off your resume.', 'Source: ' + SRC.ohrc));
    if (/\b(nationality|religion|gender|sex)\s*[:\-]/i.test(t)) bad.push(flag('bad', 'Remove nationality, religion or gender', 'These are protected grounds. Your right to work in Canada is what matters, and only if a form asks.', 'Source: ' + SRC.ohrc));
    if (/\b(SIN|social insurance (number|no))\b/.test(t) || /\b\d{3}[ -]\d{3}[ -]\d{3}\b/.test(t)) bad.push(flag('bad', 'Remove your Social Insurance Number', 'Never put your SIN on a resume. An employer asks for it only after hiring you.', 'Source: ' + SRC.jobBank));
    if (/\b(photo|photograph)\b/i.test(t)) warn.push(flag('warn', 'Leave out the photo', 'Your text mentions a photo. Canadian resumes don’t include one.', 'Source: ' + SRC.jobBank));
    if (/references (are )?available (up)?on request/i.test(t)) warn.push(flag('warn', 'Drop “references available on request”', 'Employers assume it. Use the line for a result instead.', 'See ' + SRC.resumeGuide));
    if (/\d+\s+[A-Z][a-z]+\s+(Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Crescent|Cres\.?)\b/.test(t)) warn.push(flag('warn', 'Your street address isn’t needed', 'City and province are enough, for example “Toronto, ON”.', 'See ' + SRC.resumeGuide));
    if (/curriculum vitae/i.test(t)) warn.push(flag('warn', 'Call it a resume', 'In Canada a “CV” usually means an academic CV. For most jobs, title it with your name and target role.', 'See ' + SRC.resumeGuide));
    var realPages = meta && meta.pages, pages = realPages || Math.ceil(w / 500);
    if (realPages && realPages > 2) warn.push(flag('warn', 'Longer than two pages', 'Your file is ' + realPages + ' pages. Two pages at most is the Canadian norm: give older roles two bullets each.', 'Source: ' + SRC.jobBank));
    else if (realPages) good.push(flag('ok', 'Length looks right', 'Your file is ' + realPages + ' page' + (realPages > 1 ? 's' : '') + ', within the two-page norm.', 'Source: ' + SRC.jobBank));
    else if (w > 1100) warn.push(flag('warn', 'Probably longer than two pages', 'About ' + w.toLocaleString('en-CA') + ' words, which usually runs to ' + pages + ' pages. Two pages at most is the Canadian norm: give older roles two bullets each.', 'Source: ' + SRC.jobBank));
    else good.push(flag('ok', 'Length looks right', 'About ' + w.toLocaleString('en-CA') + ' words, so likely two pages or fewer.', 'Source: ' + SRC.jobBank));
    var us = []; Object.keys(US).forEach(function (k) { if (new RegExp('\\b' + k + '\\b', 'i').test(t)) us.push(k + ' → ' + US[k]); });
    if (us.length) warn.push(flag('warn', 'US spellings', 'Canadian employers expect Canadian spelling: ' + esc(us.slice(0, 6).join(', ')) + '.', 'See ' + SRC.resumeGuide));
    var duties = (t.match(/\b(responsible for|duties included|tasks included|in charge of)\b/gi) || []).length;
    if (duties >= 2) warn.push(flag('warn', 'Lead with results, not duties', '“Responsible for” appears ' + duties + ' times. Your title already says what your duties were. Start bullets with what changed because of you.', 'See ' + SRC.resumeGuide));
    var lines = t.split(/\n+/).map(function (l) { return l.trim(); }).filter(function (l) { return /^[•\-\*–·▪●]/.test(l); });
    if (lines.length >= 5) {
      var withNum = lines.filter(function (l) { return /\d/.test(l); }).length;
      var share = Math.round(withNum / lines.length * 100);
      if (share < 30) warn.push(flag('warn', 'Few results with numbers', 'Only ' + withNum + ' of ' + lines.length + ' bullets have a number. Add sizes, amounts or time saved where they’re true.', 'See ' + SRC.resumeGuide));
      else good.push(flag('ok', 'Results with numbers', withNum + ' of ' + lines.length + ' bullets show a number. Keep every figure true.', ''));
    }
    var firstI = (t.match(/(^|\n)\s*[•\-\*–·▪●]?\s*I\s/g) || []).length;
    if (firstI >= 3) warn.push(flag('warn', 'Drop “I” at the start of lines', 'Canadian resumes use short phrases without “I”: “Led a team of six…”, not “I led a team of six…”.', 'See ' + SRC.resumeGuide));
    var st = findAll(t, STOCK);
    if (st.length) warn.push(flag('warn', 'Stock phrases', 'Recruiters skim past these: ' + esc(st.join(', ')) + '. Show it with a result instead.', 'See ' + SRC.letterGuide));
    var titles = [];
    if (/\bP\.?\s?Eng\b|professional engineer/i.test(t)) titles.push('P.Eng / Professional Engineer (licensed by ' + SRC.peo + ')');
    if (/\bCPA\b|chartered professional accountant/i.test(t)) titles.push('CPA (granted by ' + SRC.cpa + ')');
    if (/\bR\.?N\.?\b|registered nurse/i.test(t)) titles.push('RN / Registered Nurse (registered with the ' + SRC.cno + ')');
    if (titles.length) warn.push(flag('warn', 'Protected title: only if you hold it in Canada', 'Your resume uses ' + titles.join('; ') + '. These titles are protected by law in Ontario. If your licence is from abroad or in progress, say so, for example “EIT, P.Eng. application in progress”.', 'See ' + '<a href="/guides/fields/">licence rules by field</a>'));
    var hasEmail = /[\w.+-]+@[\w-]+\.[\w.]+/.test(t), hasPhone = /(\+?1[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/.test(t), hasLi = /linkedin\.com\//i.test(t);
    var miss = []; if (!hasEmail) miss.push('email'); if (!hasPhone) miss.push('phone'); if (!hasLi) miss.push('LinkedIn link');
    if (miss.length) warn.push(flag('warn', 'Contact details', 'Couldn’t find your ' + miss.join(', ') + '. Put name, city, phone, email and LinkedIn at the top.', 'See ' + SRC.resumeGuide));
    else good.push(flag('ok', 'Contact details', 'Email, phone and LinkedIn found.', ''));
    if (!bad.length && !/date of birth|marital|SIN/i.test(t)) good.push(flag('ok', 'No personal details to remove', 'No date of birth, marital status or SIN found.', 'Source: ' + SRC.ohrc));
    return { bad: bad, warn: warn, good: good, words: w };
  }

  // ---------- Cover letter check
  function checkLetter(t, company) {
    var bad = [], warn = [], good = [];
    var w = words(t);
    if (w < 40) return { short: true };
    if (w > 250) warn.push(flag('warn', 'Over 250 words', 'This letter is about ' + w + ' words. Recruiters read quickly: aim for under 250 and keep only the strongest proof.', 'See ' + SRC.letterGuide));
    else good.push(flag('ok', 'Short enough', 'About ' + w + ' words, under the 250 we suggest.', ''));
    if (/I am writing (to|in order to) (express|apply)|I am writing (this letter )?to|please accept this letter/i.test(t)) warn.push(flag('warn', 'Change the opening line', '“I am writing to…” is the most common opening there is. Start with what the employer needs and your best reason to fit.', 'See ' + SRC.letterGuide));
    if (/to whom it may concern/i.test(t)) warn.push(flag('warn', 'Find a name', '“To whom it may concern” reads as a form letter. Use the hiring manager’s name if the posting or company site gives it, or “Dear hiring team”.', 'See ' + SRC.letterGuide));
    var st = findAll(t, STOCK);
    if (st.length) warn.push(flag('warn', 'Stock phrases', 'These read as generic: ' + esc(st.join(', ')) + '. Replace each with a real result.', 'See ' + SRC.letterGuide));
    else good.push(flag('ok', 'No stock phrases', 'None of the usual buzzwords found.', ''));
    if (company && company.trim()) {
      if (t.toLowerCase().indexOf(company.trim().toLowerCase()) === -1) bad.push(flag('bad', 'Company name missing', 'The letter never names ' + esc(company.trim()) + '. Add your real reason for wanting to work there.', 'See ' + SRC.letterGuide));
      else good.push(flag('ok', 'Names the company', esc(company.trim()) + ' appears in the letter.', ''));
    }
    var sents = t.split(/[.!?]\s+/).filter(function (s) { return s.trim().length > 3; });
    var iStarts = sents.filter(function (s) { return /^\s*(I|I’m|I'm|I’ve|I've|My)\b/.test(s); }).length;
    if (sents.length >= 6 && iStarts / sents.length > 0.5) warn.push(flag('warn', 'Too much about you', iStarts + ' of ' + sents.length + ' sentences start with “I” or “My”. Turn some round to start with the employer’s need.', 'See ' + SRC.letterGuide));
    if (!/\d/.test(t)) warn.push(flag('warn', 'No results with numbers', 'Two or three real results make the letter believable. Add a number where it’s true.', 'See ' + SRC.letterGuide));
    else good.push(flag('ok', 'Has results', 'At least one result with a number. Make sure every figure is true.', ''));
    if (!/(conversation|discuss|talk|speak|meet|call|interview|hear from you)/i.test(t)) warn.push(flag('warn', 'Ask for a conversation', 'End with a clear next step, such as “I’d welcome a conversation about…”.', 'See ' + SRC.letterGuide));
    else good.push(flag('ok', 'Clear close', 'It ends by asking for a next step.', ''));
    if (/dear sir|dear madam|sir\/madam/i.test(t)) warn.push(flag('warn', 'Use a neutral greeting', '“Dear Sir or Madam” sounds dated in Canada. “Dear hiring team” works.', 'See ' + SRC.letterGuide));
    return { bad: bad, warn: warn, good: good, words: w };
  }

  function verdict(r, noun) {
    if (r.short) return '<div class="card verdict info"><p class="kicker" style="margin-top:0">Paste a bit more</p><p>Paste your full ' + noun + ' so we can check it properly.</p></div>';
    var n = r.bad.length + r.warn.length;
    var cls = r.bad.length ? 'bad' : n ? 'warn' : 'ok';
    var head = r.bad.length ? r.bad.length + ' thing' + (r.bad.length > 1 ? 's' : '') + ' to remove, ' + r.warn.length + ' to improve' : n ? n + ' thing' + (n > 1 ? 's' : '') + ' to improve' : 'Looks ready';
    return '<div class="card verdict ' + cls + '"><p class="kicker" style="margin-top:0">' + head + '</p><p>Checked against Canadian norms. These are suggestions from public guidance, not a guarantee. We don’t keep anything you check.</p></div>' + r.bad.join('') + r.warn.join('') + r.good.join('');
  }
  function wire(boxId, goId, clearId, outId, run, noun) {
    var go = $(goId); if (!go) return;
    go.addEventListener('click', function () { var out = $(outId); out.innerHTML = verdict(run(), noun); out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
    $(clearId).addEventListener('click', function () { META[boxId] = null; $(boxId).value = ''; $(outId).innerHTML = ''; var c = $('company'); if (c) c.value = ''; $(boxId).focus(); });
  }
  wire('resume', 'goResume', 'clearResume', 'outResume', function () { return checkResume($('resume').value, META.resume); }, 'resume');
  wire('letter', 'goLetter', 'clearLetter', 'outLetter', function () { return checkLetter($('letter').value, ($('company') || {}).value); }, 'cover letter');


  // ---------- Bring your file: upload (read here in the browser) or a Google Docs / Drive / Dropbox link
  var MAX = 5 * 1024 * 1024, pdfLib = null;
  async function unzipEntry(buf, name) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), i;
    for (i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) break;
    if (i < 0) throw new Error('notzip');
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      var fname = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
      if (fname === name) {
        var start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true), data = u8.subarray(start, start + csize);
        if (method === 0) return new TextDecoder().decode(data);
        return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      }
      p += 46 + nlen + xlen + clen;
    }
    return null;
  }
  function wordXmlText(xml) {
    return xml.split('</w:p>').map(function (para) {
      var bullet = para.indexOf('<w:numPr>') !== -1 || /<w:pStyle w:val="[^"]*(List|Bullet)[^"]*"/i.test(para) ? '• ' : '';
      var t = para.replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
      return t.trim() ? bullet + t.trim() : '';
    }).filter(Boolean).join('\n');
  }
  async function docxText(buf) {
    var body = await unzipEntry(buf, 'word/document.xml');
    if (!body) throw new Error('notdocx');
    var head = '';
    for (var h = 1; h <= 3; h++) { var x = await unzipEntry(buf, 'word/header' + h + '.xml'); if (x) head += wordXmlText(x) + '\n'; }
    return { text: (head + wordXmlText(body)).trim(), pages: null };
  }
  async function pdfText(buf) {
    pdfLib = pdfLib || await import('/vendor/pdfjs/pdf.min.mjs');
    pdfLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
    var doc = await pdfLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise, lines = [];
    for (var i = 1; i <= Math.min(doc.numPages, 10); i++) {
      var tc = await (await doc.getPage(i)).getTextContent(), line = '';
      tc.items.forEach(function (it) { line += it.str; if (it.hasEOL) { lines.push(line); line = ''; } });
      if (line) lines.push(line);
    }
    return { text: lines.join('\n').replace(/[ \t]+\n/g, '\n').trim(), pages: doc.numPages };
  }
  async function readBuffer(buf, name) {
    var u8 = new Uint8Array(buf.slice(0, 4)), sig = String.fromCharCode.apply(null, u8);
    if (sig.indexOf('%PDF') === 0 || /\.pdf$/i.test(name)) return pdfText(buf);
    if (sig.indexOf('PK') === 0 || /\.docx$/i.test(name)) return docxText(buf);
    if (/\.doc$/i.test(name) || (u8[0] === 0xD0 && u8[1] === 0xCF)) throw new Error('olddoc');
    return { text: new TextDecoder().decode(buf).trim(), pages: null };
  }
  var META = {};
  function sourcePicker(boxId, goId, noun) {
    var box = $(boxId); if (!box || box.dataset.picker) return; box.dataset.picker = '1';
    var linkOn = !!window.ER_CHECK, wrap = document.createElement('div');
    wrap.className = 'srcpick';
    wrap.innerHTML = '<label class="btn ghost fileb"><span>⬆ Upload your ' + noun + '</span><input type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label>' +
      (linkOn ? '<span class="or">or</span><span class="linkrow"><input type="url" inputmode="url" placeholder="Paste a Google Docs, Drive or Dropbox link" aria-label="Link to your ' + noun + '"><button type="button" class="btn ghost">Read link</button></span>' : '') +
      '<p class="src st" aria-live="polite">PDF, Word (.docx) or text, up to 5 MB. Uploaded files are read in your browser and never sent anywhere.' + (linkOn ? ' A link is opened by our Google script and nothing is kept.' : '') + ' Or paste the text below.</p>';
    box.parentNode.insertBefore(wrap, box.previousElementSibling && box.previousElementSibling.tagName === 'LABEL' ? box.previousElementSibling : box);
    var st = wrap.querySelector('.st'), file = wrap.querySelector('input[type=file]');
    var say = function (msg, bad) { st.innerHTML = msg; st.style.color = bad ? 'var(--alert)' : ''; };
    var done = function (r, label) {
      if (!r.text || r.text.replace(/\s/g, '').length < 40) { say('We couldn’t find text in ' + esc(label) + '. If it’s a scanned image, export it again from Word or Google Docs, or paste the text below.', true); return; }
      box.value = r.text; META[boxId] = { pages: r.pages };
      say('Read ' + esc(label) + (r.pages ? ' (' + r.pages + ' page' + (r.pages > 1 ? 's' : '') + ')' : '') + '. The text is below; your results follow.');
      $(goId).click();
    };
    var fail = function (e, label) {
      var m = e && e.message;
      say(m === 'olddoc' ? 'That’s an older Word file (.doc). Save it as .docx or PDF and try again.' : m === 'big' ? 'That file is over 5 MB. Try a PDF or Word export of just your ' + noun + '.' : 'We couldn’t read ' + esc(label) + '. Try a PDF or Word (.docx) file, or paste the text below.', true);
    };
    var takeFile = function (f) {
      if (!f) return; if (f.size > MAX) return fail({ message: 'big' }, f.name);
      say('Reading ' + esc(f.name) + '…');
      f.arrayBuffer().then(function (b) { return readBuffer(b, f.name); }).then(function (r) { done(r, f.name); }, function (e) { fail(e, f.name); });
    };
    file.addEventListener('change', function () { takeFile(file.files[0]); file.value = ''; });
    box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('drop'); });
    box.addEventListener('dragleave', function () { box.classList.remove('drop'); });
    box.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); box.classList.remove('drop'); takeFile(e.dataTransfer.files[0]); } });
    if (linkOn) {
      var url = wrap.querySelector('input[type=url]'), btn = wrap.querySelector('.linkrow button');
      var go = function () {
        var u = url.value.trim();
        if (!/^https:\/\//i.test(u)) return say('Paste a full link starting with https://', true);
        if (/linkedin\.com/i.test(u)) return say('We never open LinkedIn pages. Download your resume as a PDF and upload it instead.', true);
        btn.disabled = true; say('Opening the link…');
        fetch(window.ER_CHECK, { method: 'POST', body: new URLSearchParams({ action: 'doc', url: u }) }).then(function (r) { return r.json(); }).then(function (j) {
          btn.disabled = false;
          if (!j.ok) { var er = j.error || 'We couldn’t open that link.'; return say(esc(er) + (/download/i.test(er) ? '' : ' You can also download the file and upload it.'), true); }
          if (j.kind === 'txt') return done({ text: j.text, pages: null }, 'your linked document');
          var bin = atob(j.b64), u8 = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          readBuffer(u8.buffer, j.kind === 'pdf' ? 'file.pdf' : 'file.docx').then(function (r) { done(r, 'your linked file'); }, function (e) { fail(e, 'that file'); });
        }, function () { btn.disabled = false; say('We couldn’t open that link right now. Download the file and upload it instead.', true); });
      };
      btn.addEventListener('click', go);
      url.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } });
    }
  }
  sourcePicker('resume', 'goResume', 'resume');
  sourcePicker('letter', 'goLetter', 'cover letter');

  // ---------- Job market (Statistics Canada, figures as published in October 2026 releases)
  var PROV = {
    'Ontario': { u: 7.3, jobs: 25400, share: 43.0, per: 3.6 }, 'Quebec': { u: 5.7, jobs: -105500, share: 18.1, per: 2.3 },
    'British Columbia': { u: 6.3, jobs: 800, share: 13.1, per: 2.6 }, 'Alberta': { u: 7.3, jobs: 41300, share: 13.9, per: 2.8 },
    'Manitoba': { u: 5.0, jobs: 15900, share: 2.6, per: 1.9 }, 'Saskatchewan': { u: 5.9, jobs: 6200, share: 2.6, per: null },
    'Nova Scotia': { u: 6.2, jobs: 21600, share: 2.4, per: null }, 'New Brunswick': { u: 7.4, jobs: 4600, share: 2.2, per: 3.8 },
    'Newfoundland and Labrador': { u: 8.7, jobs: 4500, share: 1.6, per: 5.4 }, 'Prince Edward Island': { u: 7.4, jobs: 1800, share: 0.5, per: null }
  };
  var CITY = {
    'Toronto': ['Ontario', 7.1, 8.6], 'Ottawa (Ont. part)': ['Ontario', 7.3, 7.3], 'Hamilton': ['Ontario', 7.6, null], 'London': ['Ontario', 8.1, null], 'Oshawa': ['Ontario', 8.9, null], 'Windsor': ['Ontario', 7.5, null], 'Thunder Bay': ['Ontario', 3.6, null],
    'Montréal': ['Quebec', 6.9, 6.3], 'Québec City': ['Quebec', 4.5, null], 'Saguenay': ['Quebec', 3.8, null], 'Sherbrooke': ['Quebec', 4.2, null],
    'Vancouver': ['British Columbia', 6.7, 6.3], 'Kelowna': ['British Columbia', 9.6, null], 'Kamloops': ['British Columbia', 4.4, null],
    'Calgary': ['Alberta', 6.6, 7.8], 'Edmonton': ['Alberta', 7.1, 8.4]
  };
  var CANADA = 6.7;
  var fmtJobs = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-CA'); };
  var stat = function (num, label, src, cls) { return '<div class="stat in"><span class="num ' + (cls || '') + '">' + num + '</span><p class="lbl2">' + label + '</p><p class="src">' + src + '</p></div>'; };
  var bar = function (label, v, max, cls) { return '<div class="bar ' + cls + ' in"><div class="t"><span>' + label + '</span><b>' + v.toFixed(1) + '%</b></div><div class="track"><div class="fill" style="width:' + Math.min(100, v / max * 100).toFixed(0) + '%"></div></div></div>'; };
  function market() {
    var p = $('jmProv').value, c = $('jmCity').value, f = $('jmField').value, out = $('jmOut');
    var P = PROV[p]; var html = '';
    html += '<h2>' + esc(p) + (c ? ', ' + esc(c) : '') + '</h2><div class="stats">';
    html += stat(P.u.toFixed(1) + '%', 'unemployment rate in ' + esc(p) + ', against ' + CANADA + '% for Canada.', 'Statistics Canada, Table 14-10-0287-01, Oct 2026', P.u > CANADA ? 'alert' : 'ok');
    html += stat(P.per != null ? P.per.toFixed(1) : 'n/a', P.per != null ? 'unemployed people for every open job (Canada: 2.9).' : 'We don’t have the per-vacancy figure for this province in our table.', 'Tables 14-10-0432-01 and 14-10-0287-01, Aug 2026', P.per != null && P.per > 2.9 ? 'alert' : '');
    html += stat(fmtJobs(P.jobs), 'jobs in one year (Oct 2025 to Oct 2026).', 'Table 14-10-0287-01', P.jobs < 0 ? 'alert' : 'ok');
    if (c) { var C = CITY[c]; html += stat(C[1].toFixed(1) + '%', 'unemployment in ' + esc(c) + (C[2] != null ? ', from ' + C[2].toFixed(1) + '% a year earlier.' : '.'), 'Table 14-10-0459-01, Oct 2026, 3-month average. Small cities have wide margins of error.', C[1] > CANADA ? 'alert' : 'ok'); }
    html += '</div>';
    if (f) {
      var F = (window.ER_FIELDS || []).filter(function (x) { return x.slug === f; })[0];
      if (F) {
        var max = Math.max(15, F.imm, F.born);
        html += '<div class="card"><h3 style="margin-top:0">' + esc(F.name) + ': recent immigrants vs born in Canada</h3><div class="bars">' + bar('Recent immigrants with this degree', F.imm, max, 'imm') + bar('Born in Canada, same degree', F.born, max, 'born') + '</div><p>Gap: <b>+' + (F.imm - F.born).toFixed(1) + ' points</b>. ' + esc(F.note) + ' <a href="/guides/fields/' + F.slug + '">Licence rules and first steps →</a></p><p class="src">Unemployment rate, ages 25–64, Canada. Statistics Canada, Census 2021, Table 98-10-0442-01 (May 2021).</p></div>';
      }
    }
    html += '<div class="card"><h3 style="margin-top:0">How employers fill jobs</h3><div class="chart">' +
      [['Job boards', 78], ['Referrals and contacts', 72], ['Company website', 65], ['Social media', 57], ['School fairs', 27], ['Agencies', 21]].map(function (r) { return '<div class="row"><span>' + r[0] + '</span><div class="track"><div class="fill" style="width:' + r[1] + '%;background:var(--ok)"></div></div><b>' + r[1] + '%</b></div>'; }).join('') +
      '</div><p>Almost as many openings are filled through people as through job boards. Pair every application with one conversation.</p><p class="src">Share of vacancies using each method. Statistics Canada, Table 14-10-0443-01, Q2 2026. Employers use several methods, so shares add up to more than 100%.</p></div>';
    out.innerHTML = html;
  }
  if ($('jmProv')) {
    var syncCities = function () {
      var p = $('jmProv').value, sel = $('jmCity'), keep = sel.value;
      sel.innerHTML = '<option value="">Whole province</option>' + Object.keys(CITY).filter(function (k) { return CITY[k][0] === p; }).map(function (k) { return '<option' + (k === keep ? ' selected' : '') + '>' + k + '</option>'; }).join('');
      sel.disabled = sel.options.length < 2;
    };
    $('jmProv').addEventListener('change', function () { syncCities(); market(); });
    $('jmCity').addEventListener('change', market); $('jmField').addEventListener('change', market);
    syncCities(); market();
  }

  if (typeof window !== 'undefined') window.ER_TOOLS = { checkResume: checkResume, checkLetter: checkLetter };
})();
