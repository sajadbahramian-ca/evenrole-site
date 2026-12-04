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
    go.addEventListener('click', function () { var out = $(outId), r = run(); out.innerHTML = verdict(r, noun); if (window.erTrack) erTrack('tool_result', { tool: boxId === 'resume' ? 'resume_check' : 'letter_check', mode: META[boxId] ? 'file' : 'pasted', result: r.bad.length ? 'to_remove' : (r.warn.length ? 'to_improve' : 'ready'), choice: (r.bad.length + r.warn.length) + ' flags' }); out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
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
      if (!r.text || r.text.replace(/\s/g, '').length < 40) { if (window.erTrack) erTrack('file_upload', { tool: noun, result: 'no_text' }); say('We couldn’t find text in ' + esc(label) + '. If it’s a scanned image, export it again from Word or Google Docs, or paste the text below.', true); return; }
      box.value = r.text; META[boxId] = { pages: r.pages }; if (window.erTrack) erTrack('file_upload', { tool: noun, file_type: /\.(\w+)$/.test(label) ? RegExp.$1.toLowerCase() : 'link', result: 'read' });
      say('Read ' + esc(label) + (r.pages ? ' (' + r.pages + ' page' + (r.pages > 1 ? 's' : '') + ')' : '') + '. The text is below; your results follow.');
      $(goId).click();
    };
    var fail = function (e, label) {
      var m = e && e.message;
      if (window.erTrack) erTrack('file_upload', { tool: noun, file_type: /\.(\w+)$/.test(label || '') ? RegExp.$1.toLowerCase() : '', result: m || 'error' });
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
        btn.disabled = true; say('Opening the link…'); if (window.erTrack) erTrack('doc_link', { tool: noun, result: 'tried' });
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


  // ---------- Posting check (link mode): live stages while it works, then what each stage found, and every source it searched
  var STAGES = [
    ['page', 'Reading the job posting', 'Opening the page and reading the job details'],
    ['company', 'Checking the company and its website', 'Employer job board, website age, contact emails'],
    ['web', 'Searching forums, reports and reposts', 'Scam reports, Reddit and other forums, copies of the job'],
    ['official', 'Checking official sources', 'Federal corporation registry, Job Bank, government websites']
  ];
  var stBox = null, stTimers = [];
  function stStop() { stTimers.forEach(clearTimeout); stTimers = []; if (stBox && stBox.parentNode) stBox.parentNode.removeChild(stBox); stBox = null; }
  function stStart(out) {
    stStop(); stBox = document.createElement('div'); stBox.className = 'card stages'; stBox.setAttribute('role', 'status');
    stBox.innerHTML = '<h3 style="margin-top:0">Checking this posting…</h3><ol class="stagelist">' + STAGES.map(function (x) { return '<li data-k="' + x[0] + '" class="wait"><span class="dot" aria-hidden="true"></span><div><b>' + x[1] + '</b><span class="sd">' + x[2] + '</span></div></li>'; }).join('') + '</ol><p class="src" style="margin:8px 0 0">This usually takes 5 to 20 seconds.</p>';
    out.appendChild(stBox);
    STAGES.forEach(function (x, i) { stTimers.push(setTimeout(function () { var li = stBox && stBox.querySelector('[data-k="' + x[0] + '"]'); if (li) li.className = 'run'; }, i * 900)); });
  }
  var yearsAgo = function (d) { var y = d / 365.25; return y >= 2 ? Math.floor(y) + ' years ago' : y >= 1 ? 'over a year ago' : Math.max(1, Math.round(d / 30)) + ' months ago'; };
  var lnk = function (u, t) { return /^https:\/\//.test(u || '') ? '<a href="' + esc(u) + '" target="_blank" rel="noopener nofollow">' + t + '</a>' : t; };
  var plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };
  function stSummary(j) {
    var c = j.companyInfo || {}, w = c.web || {}, o = c.official || {}, fed = o.federal, jb = o.jobBank, who = j.company || 'the company';
    var page = j.status === 200 ? 'Read “' + esc(j.title || 'the posting') + '”' + (j.company ? ' at ' + esc(j.company) : '') + '.' : j.status ? 'The site answered with an error (HTTP ' + j.status + '), so we read what we could.' : 'The page didn’t load.';
    var comp = c.board ? 'Listed on ' + esc(who) + '’s own ' + esc(c.board.system) + ' job board (' + plural(c.board.open, 'open job') + ').' : j.jobSite ? 'Posted on ' + esc(j.jobSite) + ', a job site, not the employer’s own site.' : 'Not on a Greenhouse, Lever or Ashby employer board.';
    comp += c.domain ? ' Company website: ' + esc(c.domain) + (c.domainAge != null ? ', registered ' + yearsAgo(c.domainAge) : '') + '.' : ' We couldn’t confirm the company’s own website.';
    var web = w.searched ? plural((w.reports || []).length, 'scam report') + ', ' + (Array.isArray(w.forums) ? plural(w.forums.length, 'forum post') + ' and ' : '') + plural(w.elsewhere ? w.elsewhere.count : 0, 'repost') + ' found.' : w.capped ? 'Web search has reached this month’s limit.' : 'Web search wasn’t available for this check.';
    var off = [];
    if (fed) off.push(fed.matches && fed.matches.length ? 'Federal registry: ' + esc(fed.matches[0].name) + ' (' + esc(fed.matches[0].status) + ')' : 'Not in the federal registry (it may be registered in a province)');
    if (jb) off.push(jb.matches ? 'Job Bank: ' + plural(jb.matches, 'job') + ' from this employer' : 'No jobs from this employer on Job Bank');
    if (w.searched && Array.isArray(w.gov)) off.push(w.gov.length ? plural(w.gov.length, 'government page') + ' name the company' : 'no government pages name the company');
    if (!off.length) off.push(j.company ? 'Official sources couldn’t be reached for this check.' : 'We couldn’t read a company name to look up.');
    return { page: page, company: comp, web: web, official: off.join(' · ') + '.' };
  }
  function listOf(items, empty) {
    if (!items || !items.length) return '<p class="src" style="margin:4px 0 0">' + empty + '</p>';
    return '<ul class="srclist">' + items.map(function (r) { return '<li>' + lnk(r.url, esc(r.title || r.host)) + (r.scam ? ' <span class="pill bad">scam words</span>' : '') + (r.direct ? ' <span class="pill ok">posted by the employer</span>' : '') + '<span class="src"> · ' + esc(r.host || 'jobbank.gc.ca') + (r.age || r.date ? ' · ' + esc(String(r.age || r.date).slice(0, 10)) : '') + '</span>' + (r.snippet ? '<br><span class="snip">' + esc(r.snippet) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
  }
  function stAfter(j, out) {
    stStop(); if (!out) return;
    var sm = stSummary(j), c = j.companyInfo || {}, w = c.web || {}, o = c.official || {}, who = esc(j.company || 'this company');
    var done = document.createElement('div'); done.className = 'card stages done';
    done.innerHTML = '<h3 style="margin-top:0">What we checked</h3><ol class="stagelist">' + STAGES.map(function (x) { return '<li class="ok"><span class="dot" aria-hidden="true">✓</span><div><b>' + x[1] + '</b><span class="sd">' + sm[x[0]] + '</span></div></li>'; }).join('') + '</ol>';
    var kids = out.children; out.insertBefore(done, kids[1] || null);
    var sec = document.createElement('div'); sec.className = 'card';
    var html = '<h3 style="margin-top:0">What people and official sources say</h3>';
    if (w.searched) {
      html += '<h4>Scam reports</h4>' + listOf(w.reports, 'No scam reports found that name ' + who + '. That isn’t proof either way.');
      if (Array.isArray(w.forums)) html += '<h4>Forums and discussions</h4>' + listOf(w.forums, 'No posts found on Reddit, RedFlagDeals or Quora that name ' + who + '.');
      html += '<h4>The same job on other sites</h4>' + listOf(w.elsewhere && w.elsewhere.sites, 'We didn’t find this job, from this company, on other sites.') + (w.elsewhere && w.elsewhere.count ? '<p class="src" style="margin:4px 0 0">Job sites often copy postings automatically, so a copy isn’t a warning sign by itself.</p>' : '');
    } else {
      html += '<p class="src">' + (w.capped ? 'Web search has reached this month’s limit, so forums and reposts weren’t searched. Use the buttons below.' : 'Forums and reposts weren’t searched for this check. Use the buttons below.') + '</p>';
    }
    html += '<h4>Official sources</h4>';
    var fed = o.federal, jb = o.jobBank, rows = [];
    if (fed) rows.push('<li><b>Federal corporation registry</b> (Corporations Canada): ' + (fed.matches && fed.matches.length ? fed.matches.map(function (m) { return esc(m.name) + ' · <span class="pill ' + (/^active/i.test(m.status) ? 'ok' : 'bad') + '">' + esc(m.status) + '</span> · corporation number ' + esc(m.number); }).join('<br>') : 'no federal corporation with this exact name. Many companies are registered in a province instead; check ' + lnk('https://ised-isde.canada.ca/cbr-rec/en', 'Canada’s Business Registries') + '.') + ' <span class="src">' + lnk(fed.url, 'Search it yourself') + '</span></li>');
    if (jb) rows.push('<li><b>Job Bank</b> (Government of Canada): ' + (jb.matches ? plural(jb.matches, 'job') + ' from this employer' + (jb.direct ? ', ' + jb.direct + ' posted directly by the employer' : '') + '.' + listOf(jb.items, '') : 'no jobs from this employer right now. Many real employers don’t use Job Bank.') + ' <span class="src">' + lnk(jb.searchUrl, 'Search it yourself') + '</span></li>');
    if (w.searched && Array.isArray(w.gov)) rows.push('<li><b>Government websites</b>: ' + ((w.gov || []).length ? listOf(w.gov, '') : 'none of the canada.ca, gc.ca, Ontario or Canadian Anti-Fraud Centre pages we searched name ' + who + '.') + '</li>');
    if (!rows.length) rows.push('<li class="src">' + (j.company ? 'The official sources didn’t answer this time. Try again in a minute.' : 'We couldn’t read a company name from the posting, so there was nothing to look up.') + '</li>');
    html += '<ul class="official">' + rows.join('') + '</ul>';
    sec.innerHTML = html;
    out.insertBefore(sec, out.lastElementChild);
  }
  function payFromText(text) {
    var t = String(text || ''), re = /\$\s?\d[\d,]*(?:\.\d+)?\s?[kK]?(?:\s?(?:-|–|—|to)\s?\$?\s?\d[\d,]*(?:\.\d+)?\s?[kK]?)?(?:\s?(?:CAD|USD))?(?:\s?(?:per|\/|an?|a)\s?(?:hour|hr|day|year|yr|annum|month|week))?/g, m;
    while ((m = re.exec(t))) {
      var s2 = m[0].replace(/\s+/g, ' ').trim(), ctx = t.slice(Math.max(0, m.index - 90), m.index + m[0].length + 40).toLowerCase();
      var payWord = /(salary|wage|pay\b|pay rate|compensation|remuneration|hourly|per hour|an hour|per year|a year|annually|per annum|base)/.test(ctx);
      if (/(cost|costs|price|pricing|fee\b|fees|plan\b|plans|subscription|per post|per listing|discount|purchase|buy\b|order|shipping|credit)/.test(ctx) && !payWord) continue;
      var per = /hour|hr/i.test(s2) ? 'h' : /\bday\b/i.test(s2) ? 'd' : /month/i.test(s2) ? 'm' : /week/i.test(s2) ? 'w' : /year|yr|annum/i.test(s2) ? 'y' : '';
      var nums = (s2.match(/\d[\d,]*(?:\.\d+)?\s?[kK]?/g) || []).map(function (x) { var n = parseFloat(x.replace(/[,kK\s]/g, '')); return /k/i.test(x) ? n * 1000 : n; });
      if (!nums.length) continue;
      if (!payWord && !per && !nums.every(function (n) { return n >= 20000 && n <= 600000; })) continue;
      var fits = function (n) { return per === 'h' ? n >= 15 && n <= 250 : per === 'd' ? n >= 50 && n <= 2500 : per === 'y' ? n >= 20000 && n <= 600000 : per === 'm' ? n >= 1500 && n <= 50000 : per === 'w' ? n >= 500 && n <= 12000 : (n >= 15 && n <= 250) || (n >= 20000 && n <= 600000); };
      if (nums.every(fits)) return s2;
    }
    return '';
  }
  // Re-check pay that was found in the page text, so a site's own prices ("posting costs $299") never show as salary.
  function stClean(j) {
    if (j && j.facts && j.facts.payFrom === 'posting text') { var p2 = payFromText(j.text); j.facts.pay = p2; if (!p2) { j.facts.payFrom = ''; j.hasPay = false; } }
    return j;
  }
  window.ER_POST = { start: stStart, stop: stStop, after: stAfter, clean: stClean };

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
