/* EvenRole free Canadian resume builder (evenrole.ca/tools/resume-builder).
   Runs in the visitor's browser. What they type is kept only in this browser (localStorage) and is never sent,
   except name and email if they choose to create a free account after their free edit.
   Market data: /resume-builder-data.json, counted from real job postings employers placed on Job Bank.
   Rules: nothing is invented. Only items the person says they have reach the resume; drafts are built only from
   their own answers. Brand v3.0: short, warm, true. */
(function () {
  'use strict';
  const root = document.getElementById('rb');
  if (!root) return;
  const KEY = 'erResume', DLKEY = 'erResumeVersions', FREE_VERSIONS = 2;
  const ENDPOINT = window.ER_CHECK || '';
  const track = (n, p) => { try { if (window.erTrack) window.erTrack(n, Object.assign({ tool: 'resume_builder' }, p || {})); } catch (e) {} };
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const $ = (sel, el) => (el || root).querySelector(sel);
  const $$ = (sel, el) => [].slice.call((el || root).querySelectorAll(sel));

  const blank = () => ({ v: 2, step: 0, src: '', me: { name: '', city: '', prov: 'ON', phone: '', email: '', linkedin: '', web: '' },
    target: { roles: [], other: '', headline: '', where: '', remote: false, industries: '' },
    have: {}, own: { skills: '', tools: '', certs: '' },
    jobs: [{ title: '', org: '', place: '', start: '', end: '', now: false, context: '', bullets: '' }],
    edu: [{ degree: '', school: '', place: '', year: '', assess: '' }], projects: [], other: '',
    certs: {}, langs: [], summary: '', summaryTouched: false, docHtml: '', docEdited: false, docBase: '', style: { font: 'Calibri', size: 10.5, color: '#111111' } });
  let S;
  let saved = null; try { saved = JSON.parse(store(KEY) || 'null'); } catch (e) { saved = null; }
  S = Object.assign(blank(), saved || {});
  if (saved && saved.v !== 2) { S.v = 0; }
  S.style = Object.assign({ font: 'Calibri', size: 10.5, color: '#111111' }, S.style || {});
  if (!Array.isArray(S.target.roles)) S.target.roles = S.target.role && S.target.role !== '_other' ? [S.target.role] : [];
  if (S.v !== 2) { S.v = 2; S.step = Math.min(S.step || 0, 1); S.projects = S.projects || []; S.other = S.other || ''; S.src = S.src || ''; }
  const save = () => store(KEY, JSON.stringify(S));
  let DATA = null;
  const MAX_TARGETS = 3;
  const roles = () => (DATA ? S.target.roles.map((n) => DATA.roles.find((r) => r.n === n)).filter(Boolean) : []);
  const roleTitle = () => S.target.other.trim() || S.target.roles[0] || '';
  // Everyday office software: listed for most jobs, so it gets one compact group instead of leading the list.
  const OFFICE = /^(MS (Office|Excel|Word|Outlook|PowerPoint|Windows)|Electronic mail|Internet|Word processing software|Spreadsheet|Google Drive|Electronic scheduler)$/;
  // Titles people actually type (English and French), mapped to the jobs we have posting data for.
  const ALIASES = {
    'Marketing coordinator': 'marketing assistant, marketing associate, coordonnateur marketing, coordonnatrice marketing, adjoint marketing',
    'Marketing manager': 'head of marketing, marketing director, directeur marketing, directrice marketing, brand manager, gestionnaire de marque',
    'Digital marketing specialist': 'digital marketer, seo specialist, sem specialist, performance marketing, growth marketer, paid media, ppc, email marketing, marketing numérique, spécialiste marketing numérique',
    'Marketing specialist': 'marketing officer, marketing consultant, marketing analyst, product marketing, spécialiste marketing, communications specialist, communications officer, public relations, pr specialist, conseiller en communication',
    'Social media coordinator': 'social media manager, social media specialist, community manager, content creator, gestionnaire de communauté, médias sociaux',
    'Graphic designer': 'designer, visual designer, ui designer, ux designer, ux ui designer, web designer, art director, graphiste, designer graphique',
    'Project coordinator': 'project manager, project lead, program coordinator, project administrator, pmo, scrum master, chargé de projet, chargée de projet, coordonnateur de projet, gestionnaire de projet',
    'Business analyst': 'business systems analyst, systems analyst, product owner, process analyst, it business analyst, analyste d’affaires, analyste fonctionnel',
    'Data analyst': 'data scientist, bi analyst, business intelligence, reporting analyst, analytics, database analyst, analyste de données',
    'Financial analyst': 'finance analyst, fp&a, investment analyst, credit analyst, analyste financier, analyste financière',
    'Accountant': 'cpa, staff accountant, senior accountant, cost accountant, auditor, tax accountant, comptable, comptable professionnel agréé',
    'Bookkeeper': 'full charge bookkeeper, teneur de livres, technicien comptable, technicienne comptable',
    'Accounting clerk': 'accounts payable, accounts receivable, ap clerk, ar clerk, billing clerk, accounting assistant, commis comptable, commis aux comptes',
    'Payroll administrator': 'payroll clerk, payroll specialist, payroll coordinator, commis à la paie, technicien en paie, technicienne en paie',
    'Administrative assistant': 'office assistant, admin assistant, secretary, office administrator, clerk, data entry, adjoint administratif, adjointe administrative, secrétaire, commis de bureau',
    'Executive assistant': 'ea, personal assistant, adjoint de direction, adjointe de direction, adjointe exécutive',
    'Office manager': 'office administrator, office coordinator, operations coordinator, directeur de bureau, gestionnaire de bureau',
    'Receptionist': 'front desk, front desk agent, dental receptionist, réceptionniste, préposé à l’accueil',
    'Human resources coordinator': 'hr coordinator, hr generalist, hr assistant, hr advisor, people coordinator, hr officer, conseiller en ressources humaines, conseillère rh, coordonnateur rh',
    'Recruiter': 'talent acquisition, recruitment coordinator, sourcer, headhunter, recruteur, recruteuse, conseiller en recrutement',
    'Customer service representative': 'customer service, csr, call centre agent, call center agent, client service, contact centre, customer support, agent de service à la clientèle, préposé au service à la clientèle',
    'Sales associate (retail)': 'retail associate, cashier, sales clerk, store associate, retail salesperson, vendeur, vendeuse, caissier, caissière, conseiller aux ventes',
    'Sales representative': 'account executive, inside sales, business development, sales executive, account manager, sales consultant, représentant des ventes, représentante, conseiller en vente',
    'Retail store supervisor': 'store manager, assistant store manager, shift supervisor, retail manager, gérant de magasin, superviseur de magasin',
    'Purchasing agent / buyer': 'buyer, procurement, purchaser, procurement specialist, acheteur, acheteuse, agent d’approvisionnement',
    'Logistics coordinator': 'shipping coordinator, dispatcher, freight coordinator, transportation coordinator, coordonnateur logistique, répartiteur',
    'Supply chain analyst': 'supply chain coordinator, inventory analyst, demand planner, inventory planner, materials planner, analyste chaîne d’approvisionnement',
    'Warehouse associate': 'warehouse worker, picker, packer, material handler, shipper receiver, forklift operator, order picker, manutentionnaire, cariste, préposé à l’entrepôt',
    'Truck driver (AZ/DZ)': 'truck driver, az driver, dz driver, class 1 driver, long haul driver, transport driver, camionneur, chauffeur de camion, routier',
    'Delivery driver': 'courier, driver, van driver, uber driver, uber eats, doordash, livreur, chauffeur-livreur',
    'Software developer': 'software engineer, programmer, developer, backend developer, back end developer, frontend developer, front end developer, full stack developer, java developer, python developer, .net developer, mobile developer, développeur, développeuse, programmeur',
    'Web developer': 'wordpress developer, front end web developer, web programmer, développeur web',
    'IT support technician': 'help desk, helpdesk, it support, desktop support, technical support, it technician, service desk, computer technician, technicien informatique, soutien technique',
    'Network / systems administrator': 'network administrator, system administrator, sysadmin, network engineer, systems engineer, it administrator, cloud administrator, administrateur réseau, administrateur de systèmes',
    'QA tester': 'quality assurance, qa analyst, software tester, test analyst, qa engineer, quality control, testeur, analyste assurance qualité',
    'Mechanical engineer': 'mechanical design engineer, ingénieur mécanique, ingénieure mécanique',
    'Civil engineer': 'structural engineer, site engineer, ingénieur civil, ingénieure civile',
    'Electrical engineer': 'power engineer, controls engineer, ingénieur électrique, ingénieur électricien',
    'Engineering technician': 'engineering technologist, cad technician, drafter, draftsperson, autocad drafter, technicien en génie, dessinateur, technologue',
    'Cook': 'line cook, prep cook, chef, sous chef, kitchen helper, cuisinier, cuisinière, aide-cuisinier',
    'Food service supervisor': 'kitchen supervisor, shift lead, food service lead, superviseur service alimentaire',
    'Restaurant manager': 'food service manager, cafe manager, café manager, gérant de restaurant, directeur de restaurant',
    'Personal support worker': 'psw, health care aide, care aide, caregiver, home support worker, nursing attendant, préposé aux bénéficiaires, préposée aux bénéficiaires, aide-soignant, aide-soignante',
    'Early childhood educator': 'ece, child care worker, childcare, daycare worker, éducatrice à l’enfance, éducateur à l’enfance, éducatrice en garderie',
    'Registered nurse': 'nurse, rn, staff nurse, infirmière, infirmier, infirmière autorisée',
    'Medical office assistant': 'medical receptionist, medical secretary, unit clerk, medical administrative assistant, clinic assistant, adjointe médicale, secrétaire médicale',
    'Pharmacy assistant': 'pharmacy technician, pharmacy tech, assistant technique en pharmacie, technicien en pharmacie',
    'Electrician': 'electrical apprentice, industrial electrician, construction electrician, électricien, électricienne',
    'Carpenter': 'framer, finish carpenter, carpentry, charpentier, menuisier, charpentier-menuisier',
    'Welder': 'welding, fitter welder, mig welder, tig welder, soudeur, soudeuse',
    'Construction labourer': 'general labourer, labourer, construction worker, construction helper, journalier, manœuvre, ouvrier de construction',
    'Cleaner / janitor': 'cleaner, janitor, custodian, housekeeper, housekeeping, nettoyeur, préposé à l’entretien, concierge',
    'Security guard': 'security officer, guard, loss prevention, agent de sécurité, gardien de sécurité',
  };
  const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9.#+&\/ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function findRoles(q) {
    const nq = norm(q); if (nq.length < 2 || !DATA) return [];
    const out = [];
    DATA.roles.forEach((r) => {
      const names = [r.n].concat((ALIASES[r.n] || '').split(',')).map(norm).filter(Boolean);
      let best = 0, via = '';
      names.forEach((nm, i) => {
        let sc = 0;
        if (nm === nq) sc = 100; else if (nm.startsWith(nq)) sc = 80; else if ((' ' + nm).includes(' ' + nq)) sc = 60;
        else if (nq.split(' ').every((w) => (' ' + nm).includes(' ' + w))) sc = 40;
        if (sc && i === 0) sc += 5;
        if (sc > best) { best = sc; via = i ? names[i] : ''; }
      });
      if (best) out.push({ r, sc: best, via });
    });
    return out.sort((a, b) => b.sc - a.sc).slice(0, 6);
  }

  const PROV = [['ON', 'Ontario'], ['QC', 'Quebec'], ['BC', 'British Columbia'], ['AB', 'Alberta'], ['MB', 'Manitoba'], ['SK', 'Saskatchewan'], ['NS', 'Nova Scotia'], ['NB', 'New Brunswick'], ['NL', 'Newfoundland and Labrador'], ['PE', 'Prince Edward Island'], ['YT', 'Yukon'], ['NT', 'Northwest Territories'], ['NU', 'Nunavut']];
  const PROV_RE = /\b(ON|QC|BC|AB|MB|SK|NS|NB|NL|PE|PEI|YT|NT|NU|Ontario|Quebec|Québec|British Columbia|Alberta|Manitoba|Saskatchewan|Nova Scotia|New Brunswick|Newfoundland(?: and Labrador)?|Prince Edward Island|Yukon)\b/;
  const STEPS = ['Start', 'Your profile', 'Target jobs', 'What employers ask for', 'Summary', 'Edit and download'];
  // ---------- small UI helpers
  const field = (id, label, val, o = {}) => `<label class="rbf${o.wide ? ' wide' : ''}"><span>${label}${o.opt ? ' <i>(optional)</i>' : ''}</span>${o.area ? `<textarea id="${id}" rows="${o.rows || 4}" placeholder="${esc(o.ph || '')}">${esc(val)}</textarea>` : `<input id="${id}" type="${o.type || 'text'}" value="${esc(val)}" placeholder="${esc(o.ph || '')}" autocomplete="${o.ac || 'off'}"${o.im ? ` inputmode="${o.im}"` : ''}>`}${o.hint ? `<small>${o.hint}</small>` : ''}</label>`;
  const bind = (id, obj, key, after) => { const el = document.getElementById(id); if (!el) return; el.addEventListener('input', () => { obj[key] = el.type === 'checkbox' ? el.checked : el.value; save(); if (after) after(); }); };
  const pct = (c, n) => Math.round((c / n) * 100);

  // ---------- writing checks (same spirit as the resume check tool)
  const US = { color: 'colour', favor: 'favour', behavior: 'behaviour', labor: 'labour', center: 'centre', defense: 'defence', catalog: 'catalogue', traveled: 'travelled', modeling: 'modelling', canceled: 'cancelled', honor: 'honour', neighbor: 'neighbour' };
  const STOCK = ['results-driven', 'proven track record', 'passionate', 'spearheaded', 'leveraged', 'dynamic', 'detail-oriented', 'team player', 'go-getter', 'synergy', 'hard-working', 'hardworking', 'think outside the box'];
  function lintBullet(b) {
    const t = [], s = b.trim();
    if (!s) return t;
    if (/^(responsible for|duties included|in charge of|tasks included)/i.test(s)) t.push('Start with what you did or changed, not “responsible for”.');
    if (/^I\s/.test(s)) t.push('Drop “I” at the start.');
    if (!/\d/.test(s)) t.push('A true number helps: how many, how much, how often, how fast.');
    if (s.split(/\s+/).length > 32) t.push('Long. Aim for one or two lines.');
    STOCK.forEach((w) => { if (new RegExp('\\b' + w + '\\b', 'i').test(s)) t.push('“' + w + '” is a stock phrase: show it with a result.'); });
    Object.keys(US).forEach((w) => { if (US[w] && /^[a-z]+$/.test(US[w]) && new RegExp('\\b' + w + '\\b', 'i').test(s)) t.push('Canadian spelling: ' + US[w] + '.'); });
    return t;
  }
  const bulletsOf = (txt) => String(txt || '').split(/\n+/).map((l) => l.replace(/^\s*[•\-\*–·▪●]\s*/, '').trim()).filter(Boolean);

  // ---------- dates
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtMonth = (v) => { const m = /^(\d{4})-(\d{2})$/.exec(v || ''); return m ? MON[+m[2] - 1] + ' ' + m[1] : String(v || '').trim(); };
  // Dates are typed as text ("Mar 2018" or "2018"); a year alone stays a year, we never invent a month.
  const toN = (v) => { const t = /^(\d{4})(-\d{2})?$/.test(v || '') ? v : toMonth(v); const m = /^(\d{4})(?:-(\d{2}))?$/.exec(t || ''); return m ? +m[1] * 12 + (m[2] ? +m[2] - 1 : 0) : null; };
  // ---------- profile helpers
  const blankJob = () => ({ title: '', org: '', place: '', start: '', end: '', now: false, context: '', bullets: '' });
  const blankEdu = () => ({ degree: '', school: '', place: '', year: '', assess: '' });
  const blankProj = () => ({ name: '', org: '', dates: '', bullets: '' });
  function splitTop(str, sep) { const out = []; let depth = 0, cur = ''; for (const ch of String(str)) { if (ch === '(' || ch === '[') depth++; if ((ch === ')' || ch === ']') && depth) depth--; if (!depth && sep.test(ch)) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map((x) => x.trim()).filter(Boolean); }
  const listOf = (txt) => splitTop(String(txt || ''), /[,;\n•|·]/).map((x) => x.replace(/^[\s\-*–·▪●]+/, '').trim()).filter((x) => x && x.length < 80);
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const uniq = (a) => a.filter((x, i) => a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
  const ownList = (k) => listOf(S.own[k]).map(cap);
  const realJobs = () => S.jobs.filter((j) => j.title.trim() || j.org.trim());
  const profileText = () => [String(S.src || '').replace(/\S+@\S+|\S*(linkedin|github|https?:|www\.)\S*/gi, ' '), S.summary, S.own.skills, S.own.tools, S.own.certs, S.other,
    ...S.jobs.map((j) => [j.title, j.org, j.bullets, j.context].join(' ')), ...S.projects.map((p) => [p.name, p.org, p.bullets].join(' ')),
    ...S.edu.map((e) => [e.degree, e.school].join(' '))].join('\n');

  // Is this posting item already in the person's own profile? (Their words, so it can be pre-ticked; they can untick it.)
  let ptCache = null, ptKey = '';
  function inProfile(item) {
    const raw = profileText(); if (raw !== ptKey) { ptKey = raw; const n = ' ' + norm(raw) + ' '; ptCache = { n, c: n.replace(/ /g, '') }; }
    const base = norm(item), cands = [base, norm(item.replace(/^MS /, '')), norm(item.replace(/\s*\(.*?\)\s*/g, ' ')), norm(item.replace(/\s+(certificate|certification|licen[cs]e|course|training)$/i, ''))].filter((c) => c.split(' ').length >= 2 || /^[a-z0-9]{2,6}$/.test(c) && /^[A-Z0-9]{2,6}$/.test(item.replace(/\s+(Certificate|Certification|Licen[cs]e|Course|Training)$/, '')) || c === base);
    const par = /\(([^)]+)\)/.exec(item); if (par && /^[A-Z0-9 .&-]{2,12}$/.test(par[1])) cands.push(norm(par[1]));
    if (cands.some((c) => c.length >= 2 && ptCache.n.includes(' ' + c + ' '))) return true;
    const compact = base.replace(/ /g, ''); return compact.length >= 6 && base.split(' ').length <= 3 && ptCache.c.includes(compact);
  }

  // ---------- reading a resume (in the browser; nothing is sent)
  async function unzipEntry(buf, name) {
    const dv = new DataView(buf), u8 = new Uint8Array(buf); let i;
    for (i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) break;
    if (i < 0) throw new Error('notzip');
    let n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true);
    for (let k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      const fname = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
      if (fname === name) {
        const start = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true), data = u8.subarray(start, start + csize);
        if (method === 0) return new TextDecoder().decode(data);
        return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      }
      p += 46 + nlen + xlen + clen;
    }
    return null;
  }
  const wordXmlText = (xml) => xml.split('</w:p>').map((para) => {
    const bullet = para.indexOf('<w:numPr>') !== -1 || /<w:pStyle w:val="[^"]*(List|Bullet)[^"]*"/i.test(para) ? '• ' : '';
    const t = para.replace(/<w:tab\/>/g, '\t').replace(/<w:br\/>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
    return t.trim() ? bullet + t.trim() : '';
  }).filter(Boolean).join('\n');
  let pdfLib = null;
  async function readFile(file) {
    if (file.size > 5 * 1024 * 1024) throw new Error('big');
    const buf = await file.arrayBuffer(), u8 = new Uint8Array(buf.slice(0, 4)), sig = String.fromCharCode.apply(null, u8);
    if (sig.indexOf('%PDF') === 0 || /\.pdf$/i.test(file.name)) {
      pdfLib = pdfLib || await import('/vendor/pdfjs/pdf.min.mjs');
      pdfLib.GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs';
      const doc = await pdfLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise, lines = [];
      for (let i = 1; i <= Math.min(doc.numPages, 10); i++) {
        const tc = await (await doc.getPage(i)).getTextContent(); let line = '';
        tc.items.forEach((it) => { line += it.str; if (it.hasEOL) { lines.push(line); line = ''; } });
        if (line) lines.push(line);
      }
      return lines.join('\n').replace(/[ \t]+\n/g, '\n').trim();
    }
    if (sig.indexOf('PK') === 0 || /\.docx$/i.test(file.name)) {
      const body = await unzipEntry(buf, 'word/document.xml'); if (!body) throw new Error('notdocx');
      let head = ''; for (let h = 1; h <= 3; h++) { const x = await unzipEntry(buf, 'word/header' + h + '.xml'); if (x) head += wordXmlText(x) + '\n'; }
      return (head + wordXmlText(body)).trim();
    }
    if (/\.doc$/i.test(file.name) || (u8[0] === 0xD0 && u8[1] === 0xCF)) throw new Error('olddoc');
    return new TextDecoder().decode(buf).trim();
  }

  // Turn resume text (or notes) into profile boxes. Heuristic: the person checks every box afterwards.
  const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12, janv: 1, fevr: 2, fev: 2, mars: 3, avr: 4, mai: 5, juin: 6, juil: 7, aout: 8, déc: 12 };
  const MON_RE = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|déc)[a-zé]*\\.?';
  const DATE_RE = new RegExp('((?:' + MON_RE + '\\s*|\\d{1,2}[/.-])?(?:19|20)\\d{2})\\s*(?:-|–|—|to|à|au|until)\\s*((?:' + MON_RE + '\\s*|\\d{1,2}[/.-])?(?:19|20)\\d{2}|present|current|now|today|aujourd’hui|ongoing|actuel)', 'i');
  function toMonth(s) {
    s = String(s || '').toLowerCase().trim(); if (/present|current|now|today|aujourd|ongoing|actuel/.test(s)) return 'now';
    const y = (/(19|20)\d{2}/.exec(s) || [])[0]; if (!y) return '';
    let m = 0; const mm = /^([a-zéû]+)/.exec(s), nm = /^(\d{1,2})[/.-]/.exec(s);
    if (mm) { const k = mm[1].normalize('NFD').replace(/[̀-ͯ]/g, ''); m = MONTHS[k.slice(0, 4)] || MONTHS[k.slice(0, 3)] || 0; } else if (nm && +nm[1] <= 12) m = +nm[1];
    return m ? y + '-' + String(m).padStart(2, '0') : y;
  }
  const SFX = '(\\s*(&|and|et)\\s*[a-z ]{3,25})?$';
  const HEADS = [['summary', new RegExp('^((professional|executive|career|personal) )?(summary|profile|about( me)?|objective|career objective|highlights|summary of qualifications|qualifications summary|profil|profil professionnel|resume professionnel|sommaire|objectif)$')],
    ['exp', new RegExp('^([a-z]+ ){0,2}(experience|employment|employment history|work history|career history|experience professionnelle|experiences professionnelles)' + SFX)],
    ['edu', new RegExp('^(education|academic background|academic qualifications|education and training|formation|formation academique|etudes|scolarite)' + SFX)],
    ['tools', new RegExp('^(technical skills|tools|tools and technology|tools technology|software|technologies|tech stack|systems|outils|logiciels|computer skills|it skills|technical)' + SFX)],
    ['certs', new RegExp('^(certifications?|certificates?|licen[cs]es?|licen[cs]es and certifications|courses|training|professional development|accreditations?|certifications et formations|tickets)' + SFX)],
    ['skills', new RegExp('^((core |key |professional )?(skills|competencies|expertise|strengths|capabilities)|competences|competences cles|areas of expertise|skills summary)' + SFX)],
    ['langs', new RegExp('^(languages?|langues|language skills)$')],
    ['projects', new RegExp('^((selected |key |academic |personal )?projects?|projets)$')],
    ['other', new RegExp('^(volunteer|volunteering|volunteer experience|community involvement|benevolat|awards|honou?rs|achievements|interests|publications|affiliations|memberships|activities|references)' + SFX)]];
  function parseResume(text) {
    const out = { me: {}, jobs: [], edu: [], projects: [], skills: [], tools: [], certs: [], langs: [], other: [], summary: '' };
    let lines = String(text || '').replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+/g, ' ').trim())
      .filter((l) => !/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}/.test(l) && !/(localhost|127\.0\.0\.1|file:\/\/|^https?:\/\/\S+\s+\d+\/\d+$)/i.test(l) && !/^(page \d+( of \d+)?|\d+\s*\/\s*\d+|-\s*\d+\s*-)$/i.test(l) && !/^(portfolio|website)\s*[↗→]?$/i.test(l));
    // a date range broken over two lines ("Dec 2020 – Sep" / "2022", "Jun 2016 –" / "Aug 2019")
    for (let i = 0; i < lines.length - 1; i++) {
      const a = lines[i], b = lines[i + 1];
      if ((/(?:19|20)\d{2}\s*(?:-|–|—|to)\s*$/i.test(a) && /^((?:[A-Za-zéû]{3,9}\.?\s*)?(?:19|20)\d{2}|present|current|now)\b/i.test(b)) || (new RegExp('(?:-|–|—|to)\\s*' + MON_RE + '$', 'i').test(a) && /^(19|20)\d{2}\b/.test(b))) { lines[i] = a + ' ' + b; lines.splice(i + 1, 1); }
    }
    const all = lines.join('\n');
    out.me.email = (/[\w.+-]+@[\w-]+\.[\w.-]{2,}/.exec(all) || [''])[0];
    out.me.phone = (/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/.exec(all) || [''])[0];
    out.me.linkedin = (/(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/in\/[\w%-]+\/?/i.exec(all) || [''])[0];
    const web = /(?:https?:\/\/)?(?:www\.)?\b[a-z0-9-]+\.(?:com|ca|io|net|org|me|design|art)(?:\/[\w/-]*)?/i.exec(lines.slice(0, 8).join(' ').replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '').replace(/\S*linkedin\S*/gi, ''));
    if (web) out.me.web = web[0];
    for (const l of lines.slice(0, 12).concat(lines.slice(-4))) { const m = new RegExp('([A-Z][A-Za-zÀ-ÿ.\'-]+(?: [A-Z][A-Za-zÀ-ÿ.\'-]+){0,2}),?\\s*\\(?' + PROV_RE.source + '\\)?').exec(l.replace(/^.*\b(?:in|à)\s+(?=[A-Z])/, '')); if (m) { out.me.city = m[1].trim(); const p = PROV.find(([c, n]) => c === m[2] || n === m[2] || ((m[2] === 'Québec' || m[2] === 'Quebec') && c === 'QC') || (m[2] === 'PEI' && c === 'PE') || (/^Newfoundland/.test(m[2]) && c === 'NL')); if (p) out.me.prov = p[0]; break; } }
    const first = lines.find((l) => l && !/[@\d]|linkedin|http|^(my name|i am|i came|curriculum|resume|cv)\b/i.test(l) && l.split(' ').length <= 5 && l.length < 45 && !HEADS.some(([, re]) => re.test(norm(l))));
    const named = /\b(?:my name is|je m’appelle|je m'appelle)\s+([A-ZÀ-Ý][\wÀ-ÿ'-]+(?:\s+[A-ZÀ-Ý][\wÀ-ÿ'-]+){0,3})/i.exec(all);
    if (named) out.me.name = named[1];
    else if (first && /^[A-Za-zÀ-ÿ]/.test(first)) { const nm = first.replace(/\s*[|,].*$/, ''); out.me.name = nm === nm.toUpperCase() || /(^|\s)[a-zà-ÿ]/.test(nm) ? nm.toLowerCase().replace(/(^|[\s'-])([a-zà-ÿ])/g, (m0, a, b) => a + b.toUpperCase()) : nm; }
    // sections
    let sec = 'top'; const buckets = { top: [] };
    const INLINE = [['tools', /^(software|tools|technical skills|technologies|tech stack|computer skills|logiciels|outils)\s*:\s*(.+)$/i], ['skills', /^(skills|core skills|key skills|competencies|compétences)\s*:\s*(.+)$/i], ['langs', /^(languages?|langues)\s*:\s*(.+)$/i], ['certs', /^(certifications?|certificates?|licen[cs]es?)\s*:\s*(.+)$/i]];
    lines.forEach((l) => {
      const il = INLINE.find(([, re]) => re.test(l)); if (il) { (buckets[il[0]] = buckets[il[0]] || []).push(...(il[0] === 'certs' ? listOf(il[1].exec(l)[2]) : [il[1].exec(l)[2]])); return; }
      const h = norm(l.replace(/[:：]$/, '')), short = l.length < 42 && !/[.]\s/.test(l);
      const hit = short && HEADS.find(([, re]) => re.test(h));
      if (hit) { sec = hit[0]; buckets[sec] = buckets[sec] || []; return; }
      (buckets[sec] = buckets[sec] || []).push(l);
    });
    const isBullet = (l) => /^[•\-*–·▪●►✓]\s*/.test(l);
    const clean = (l) => l.replace(/^[•\-*–·▪●►✓]\s*/, '').trim();
    // experience entries: a line with a date range starts an entry
    const entries = (ls, mk) => {
      const res = []; let cur = null, pending = [], gap = true;
      const headerish = (l) => !isBullet(l) && l.length < 95 && !/[.;]$/.test(l) && !/\d+%|\$\d|\b\d{2,}\b(?! ?[–-])/.test(l.replace(DATE_RE, ''));
      const ends = (t) => /[.!?]["”’)]?$/.test(t);
      ls.forEach((l) => {
        if (!l) { gap = true; return; }
        let d = DATE_RE.exec(l);
        if (!d && mk.single && !isBullet(l)) { const y1 = new RegExp('[,–—\\-(\\s]\\s*((?:' + MON_RE + '\\s*)?(?:19|20)\\d{2})\\)?$', 'i').exec(l); if (y1) d = [y1[0], y1[1], '']; }
        if (d && !isBullet(l)) {
          const rest = l.replace(d[0], '').replace(/\(\s*\)/g, '').replace(/[|,–—\-(\s]+$/g, '').replace(/^[|,–—\-\s]+/, '').trim();
          let head = pending.splice(0);
          if (!head.length && cur) { // header lines sat at the end of the previous entry
            while (cur.bullets.length && head.length < 2 && cur._hdr.length && cur._hdr[cur._hdr.length - 1] === cur.bullets.length - 1) { head.unshift(cur.bullets.pop()); cur._hdr.pop(); }
          }
          if (rest) head = [rest].concat(head);
          cur = mk(head, toMonth(d[1]), d[2] ? toMonth(d[2]) : ''); cur._hdr = []; res.push(cur); gap = false; return;
        }
        if (!cur || (gap && headerish(l) && pending.length < 3 && res.length && cur.bullets.length)) {
          if (!cur || gap || pending.length) { if (headerish(l)) { pending.push(l); return; } }
        }
        if (pending.length) { if (cur) pending.forEach((x) => cur.bullets.push(x)); pending = []; }
        if (!cur) return;
        const last = cur.bullets[cur.bullets.length - 1];
        // a wrapped line: no bullet mark, and the line before didn't end a sentence
        const lower = /^[a-zà-ÿ0-9(&]/.test(l), joiner = /[,&:\-–(]$|\b(and|or|of|the|to|by|for|in|with|a|an|at|from|on|et|de|des|du|la|le|les|pour)$/i.test(last || '');
        if (last !== undefined && !isBullet(l) && !ends(last) && (cur._marked ? lower : (lower || joiner || !/^[A-ZÀ-Ý][^,]{0,40}$/.test(l))) && !(/\s[|—]\s/.test(l) && !lower) && !(last.length < 50 && l.length < 70 && /^[A-ZÀ-Ý]/.test(l) && !joiner)) {
          const merged = last + ' ' + l; cur.bullets[cur.bullets.length - 1] = merged; gap = false;
          if (ends(merged) || merged.length > 170) cur._hdr = cur._hdr.filter((ix) => ix !== cur.bullets.length - 1);
          return;
        }
        if (isBullet(l)) cur._marked = true;
        cur.bullets.push(clean(l)); if (headerish(l)) cur._hdr.push(cur.bullets.length - 1); else cur._hdr = [];
        gap = false;
      });
      return res;
    };
    const splitHead = (head) => {
      head = head.map((h) => h.replace(/\(\s*$/, '').trim());
      let parts = head.join(' | ').split(/\s*(?:\||·|—|–| - | at | chez )\s*/).map((x) => x.trim()).filter(Boolean);
      if (parts.length === 2 && /,/.test(parts[1])) { const c = splitTop(parts[1], /,/); parts = [parts[0], c[0], c.slice(1).join(', ')]; }
      if (parts.length === 1 && splitTop(parts[0], /,/).length >= 3) {
        const c = splitTop(parts[0], /,/), placeLike = (x) => PROV_RE.test(x) || /^[A-ZÀ-Ý][\wÀ-ÿ.'-]*(?: [A-ZÀ-Ý][\wÀ-ÿ.'-]*){0,2}$/.test(x);
        let k = c.length; if (placeLike(c[k - 1])) { k--; if (k > 2 && placeLike(c[k - 1]) && c[k - 1].split(' ').length <= 2 && !/\b(inc|ltd|llc|corp|group|bank|university|college|hospital|company)\b/i.test(c[k - 1])) k--; }
        if (k < 2) k = 2;
        return [c.slice(0, k - 1).join(', '), c[k - 1], c.slice(k).join(', ')].filter((x, i) => i < 2 || x);
      }
      if (parts.length === 1) { const c = splitTop(parts[0], /,/); parts = c.length >= 4 ? [c[0], c[1], c.slice(2).join(', ')] : c.length === 3 && !PROV_RE.test(c[2]) && !/^[A-Z][a-z]+$/.test(c[2]) ? c : c.length === 3 ? [c[0], c[1], c[2]] : c; }
      return parts;
    };
    const jobs = entries(buckets.exp || [], (head, s, e) => {
      const p = splitHead(head), place = p.slice(1).find((x) => PROV_RE.test(x) || /^[A-ZÀ-Ý][\wÀ-ÿ .'-]+,\s*[A-ZÀ-Ý][\wÀ-ÿ .'-]+$/.test(x) || /^(remote|à distance|hybrid)$/i.test(x)) || (p.length >= 3 ? p[p.length - 1] : '');
      const rest = p.filter((x) => x !== place);
      return { title: rest[0] || '', org: rest[1] || '', place, start: s === 'now' ? '' : s, end: e === 'now' ? '' : e, now: e === 'now', context: '', bullets: [] };
    });
    const breaks = [];
    out.jobs = jobs.map((j) => { delete j._hdr; j.bullets = j.bullets.join('\n'); return j; }).filter((j) => { if (/^(career break|parental leave|family (care|leave)|caregiving|sabbatical|congé)/i.test(j.title)) { breaks.push(j.title + (j.start ? ', ' + [fmtMonth(j.start), j.now ? 'Present' : fmtMonth(j.end)].filter(Boolean).join(' – ') : '')); return false; } return true; });
    // education: group by degree words or years
    const DEG = /\b(bachelor|master|m\.?sc|b\.?sc|b\.?a\.?|m\.?a\.?|mba|ph\.?d|doctorate|diploma|certificate|associate|b\.?eng|m\.?eng|b\.?com|licence|maîtrise|baccalauréat|diplôme|dess|dec|degree)\b/i;
    let e = null;
    (buckets.edu || []).forEach((l0) => { let l = l0; const exp1 = new RegExp('\\b(expected|anticipated|prévu)\\s*((?:' + MON_RE + '\\s*)?(?:19|20)\\d{2})', 'i').exec(l); if (exp1) l = l.replace(exp1[0], '').replace(/[\s—–-]+$/, '');
      if (!l) return; const yr = (/(19|20)\d{2}(?!.*(19|20)\d{2})/.exec(l) || [])[0] || '';
      const txt = clean(l.replace(DATE_RE, '').replace(/(19|20)\d{2}/g, '')).replace(/[|,–—\-\s]+$/, '');
      if (/\b(WES|ICAS|IQAS|ICES|NNAS|comparative education|credential assessment|équivalen|assessed as|advisory report)/i.test(l)) { if (e) e.assess = clean(l); return; }
      if (DEG.test(l) || !e) { e = { degree: '', school: '', place: '', year: yr, assess: '' }; out.edu.push(e); }
      if (exp1) e.year = 'Expected ' + exp1[2];
      if (yr && !e.year) e.year = yr;
      const SCH = /univers|college|collège|institute|school|école|polytechn|academy|cégep|faculty|faculté/i;
      txt.split(/\s*(?:\||·|—|–| - |,)\s*/).filter(Boolean).forEach((part) => {
        if (!e.degree && DEG.test(part)) e.degree = part;
        else if (SCH.test(part)) e.school = e.school ? e.school + ', ' + part : part;
        else if (e.degree && !e.school) e.degree += ', ' + part;
        else if (e.school) e.place = e.place ? e.place + ', ' + part : part;
        else e.degree = part;
      });
    });
    const mkProj = (head, s, e2) => ({ name: splitHead(head)[0] || '', org: splitHead(head)[1] || '', dates: [s, e2].filter(Boolean).map((v) => v === 'now' ? 'Present' : fmtMonth(v)).join(' – '), bullets: [] }); mkProj.single = true;
    out.projects = entries(buckets.projects || [], mkProj).map((p) => { delete p._hdr; p.bullets = p.bullets.join('\n'); return p; });
    if (!out.projects.length && (buckets.projects || []).length) out.projects = [{ name: '', org: '', dates: '', bullets: (buckets.projects || []).map(clean).filter(Boolean).join('\n') }];
    // a list section: one item per line, or items separated by commas or dots across wrapped lines
    const listSec = (k) => { const ls = (buckets[k] || []).map((l) => clean(l.replace(/^[^:]{2,30}:\s*/, (m0) => /skills|tools|software|languages|platforms|frameworks|cloud|devops|databases|logiciels|outils/i.test(m0) ? '' : m0))).filter(Boolean); const all1 = ls.join(''), hasSep = /[·,|;•]/.test(all1), dots = /[·|•]/.test(all1); const joined = !hasSep ? ls.join('\n') : ls.reduce((acc, l) => !acc ? l : acc + (dots || /[·,|;•&]\s*$/.test(acc) || /^[a-z(&]/.test(l) ? ' ' : ', ') + l, '').replace(/\s+([·,|;])/g, '$1'); return listOf(joined.replace(/&\s+(?=[A-Z])/g, '& ')); };
    const PROG = /^(python|java|javascript|typescript|sql|c\+\+|c#|c|go|golang|rust|ruby|php|kotlin|swift|r|scala|html|css|bash|matlab|dart|perl|vba)$/i;
    if (buckets.langs && listSec('langs').some((x) => PROG.test(x.replace(/\s*\(.*$/, '')))) { buckets.tools = (buckets.tools || []).concat(buckets.langs.filter((l) => listOf(l).some((x) => PROG.test(x)))); buckets.langs = buckets.langs.filter((l) => !listOf(l).some((x) => PROG.test(x))); }
    out.skills = listSec('skills'); out.tools = listSec('tools'); out.certs = (buckets.certs || []).map(clean).filter(Boolean);
    out.langs = listSec('langs').map((x) => { const m = /^([A-Za-zÀ-ÿ]+)\s*[(:\-–]?\s*([A-Za-zÀ-ÿ ’']+)?\)?$/.exec(x); const lvl = m && m[2] ? m[2].trim() : ''; const L = /mother|native|maternelle|first language/i.test(lvl) ? 'Native' : /bilingual|fluent|courant|bilingue/i.test(lvl) ? 'Fluent' : /advanced|professional|avancé|professionnel/i.test(lvl) ? 'Professional' : /intermediate|interm|good|moyen/i.test(lvl) ? 'Intermediate' : /basic|beginner|débutant|notions|elementary/i.test(lvl) ? 'Basic' : ''; const FR = { francais: 'French', français: 'French', anglais: 'English', arabe: 'Arabic', espagnol: 'Spanish', allemand: 'German', italien: 'Italian', portugais: 'Portuguese', chinois: 'Chinese', mandarin: 'Mandarin', russe: 'Russian', persan: 'Persian', farsi: 'Farsi', creole: 'Creole', créole: 'Creole', wolof: 'Wolof' }; const nm0 = m ? m[1] : x; return { lang: FR[nm0.toLowerCase()] || cap(nm0), level: L }; }).filter((l) => l.lang.length < 25 && !PROG.test(l.lang));
    out.other = (buckets.other || []).map(clean).filter(Boolean).concat(breaks);
    out.summary = (buckets.summary || []).map(clean).join(' ').trim();
    // free notes with no headings: keep them, and let the dictionary step find tools and certificates
    if (!out.langs.length) { const sp = /\b(?:i speak|speak|languages?:|je parle)\s+([^.\n]+)/i.exec(all); if (sp) out.langs = sp[1].split(/,|\band\b|\bet\b/).map((x) => x.trim()).map((x) => { const m = /^([A-Z][a-zà-ÿ]+)\s*(?:\(([^)]+)\))?/.exec(x); return m ? { lang: m[1], level: m[2] && /interm/i.test(m[2]) ? 'Intermediate' : m[2] && /fluent/i.test(m[2]) ? 'Fluent' : m[2] && /native/i.test(m[2]) ? 'Native' : m[2] && /basic/i.test(m[2]) ? 'Basic' : '' } : null; }).filter(Boolean); }
    if (!jobs.length && !out.edu.length && !out.skills.length && !out.tools.length) out.notesOnly = true;
    return out;
  }
  function mergeParsed(p) {
    const n = { jobs: 0, edu: 0, projects: 0, skills: 0, tools: 0, certs: 0, langs: 0 };
    Object.keys(p.me).forEach((k) => { if (p.me[k] && !String(S.me[k] || '').trim()) S.me[k] = p.me[k]; });
    if (p.me.prov && !S.provSet) S.me.prov = p.me.prov;
    const addList = (key, arr, field) => { const have = listOf(S.own[key]).map((x) => x.toLowerCase()); const add = arr.filter((x) => have.indexOf(x.toLowerCase()) < 0); if (add.length) { S.own[key] = (S.own[key] ? S.own[key].replace(/\s*$/, '') + ', ' : '') + add.join(', '); n[field] = add.length; } };
    S.jobs = realJobs();
    p.jobs.forEach((j) => { if (!S.jobs.some((x) => norm(x.title) === norm(j.title) && norm(x.org) === norm(j.org))) { S.jobs.push(j); n.jobs++; } });
    if (!S.jobs.length) S.jobs = [blankJob()];
    S.edu = S.edu.filter((e) => e.degree.trim() || e.school.trim());
    p.edu.forEach((e) => { if (!S.edu.some((x) => norm(x.degree) === norm(e.degree) && norm(x.school) === norm(e.school))) { S.edu.push(e); n.edu++; } });
    if (!S.edu.length) S.edu = [blankEdu()];
    S.projects = S.projects.filter((x) => x.name.trim() || x.bullets.trim()); p.projects.forEach((x) => { S.projects.push(x); n.projects++; });
    const certs = p.certs.map((c) => { const m = /^(.*?)(?:,\s*([^,]*?[A-Za-z][^,]*?))?(?:,\s*((?:19|20)\d{2}))?$/.exec(c) || [c, c]; const name = (m[1] || c).trim(); if ((m[2] || m[3]) && !S.certs[name]) S.certs[name] = { issuer: (m[2] || '').trim(), year: m[3] || '' }; return name; });
    addList('skills', p.skills, 'skills'); addList('tools', p.tools, 'tools'); addList('certs', certs, 'certs');
    p.langs.forEach((l) => { if (!S.langs.some((x) => norm(x.lang) === norm(l.lang))) { S.langs = S.langs.filter((x) => x.lang.trim()); S.langs.push(l); n.langs++; } });
    if (p.other.length) S.other = (S.other ? S.other + '\n' : '') + p.other.join('\n');
    if (p.summary && !S.summary.trim()) { S.summary = p.summary; S.summaryTouched = true; }
    return n;
  }
  // Tools, certificates and areas from the job data that appear in the person's own text but aren't in their lists yet.
  function foundInText() {
    if (!DATA) return [];
    const have = new Set([...ownList('skills'), ...ownList('tools'), ...ownList('certs')].map((x) => norm(x)));
    const seen = new Map();
    DATA.roles.forEach((r) => [['tools', 'tools'], ['certs', 'certs'], ['spec', 'skills']].forEach(([cat, key]) => (r[cat] || []).forEach(([it]) => {
      if (seen.has(it) || have.has(norm(it)) || OFFICE.test(it) || it.length < 3) return;
      if (cat === 'spec' && it.split(' ').length === 1) return;
      if (inProfile(it)) seen.set(it, key);
    })));
    return [...seen.entries()].slice(0, 24);
  }

  // ---------- what goes on the resume
  const LEVELS = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'];
  const haveState = (cat, it) => S.have[cat + '|' + it] || (cat !== 'soft' && inProfile(it) ? 'yes' : '');
  const haveList = (cat) => (DATA ? merged(cat).map((x) => x.it).filter((it) => haveState(cat, it) === 'yes') : []);
  const competencies = () => uniq(ownList('skills').concat(haveList('spec'))).slice(0, 12);
  const toolsList = () => uniq(ownList('tools').concat(haveList('tools')));
  const certNames = () => uniq(ownList('certs').concat(haveList('certs')));
  function years() {
    const now = new Date(), nowN = now.getFullYear() * 12 + now.getMonth();
    const iv = S.jobs.map((j) => [toN(j.start), j.now ? nowN : toN(j.end)]).filter((x) => x[0] != null && x[1] != null && x[1] >= x[0]).sort((a, b) => a[0] - b[0]);
    let tot = 0, cur = null;
    iv.forEach(([a, b]) => { if (!cur || a > cur[1]) { if (cur) tot += cur[1] - cur[0] + 1; cur = [a, b]; } else cur[1] = Math.max(cur[1], b); });
    if (cur) tot += cur[1] - cur[0] + 1;
    return Math.floor(tot / 12);
  }
  function draftSummary() {
    const y = years(), t = roleTitle(), ind = S.target.industries.trim(), c = certNames(), comp = competencies().slice(0, 3), tl = toolsList().slice(0, 3);
    const parts = [];
    if (t) parts.push(cap(t) + (y ? ' with ' + y + '+ year' + (y > 1 ? 's' : '') + ' of experience' : '') + (ind ? ' in ' + ind : '') + '.');
    if (comp.length) parts.push('Strengths in ' + comp.join(', ').toLowerCase() + '.');
    if (tl.length) parts.push('Works with ' + tl.join(', ') + '.');
    if (c.length) parts.push(c.slice(0, 2).join(' and ') + '.');
    return parts.join(' ');
  }
  const resumeModel = () => ({
    name: S.me.name.trim(), headline: S.target.headline.trim() || (S.target.other.trim() || (S.target.roles[0] || '').replace(/(^|[\s/(])([a-z])/g, (m0, x1, x2) => x1 + x2.toUpperCase())),
    contact: [[S.me.city.trim(), S.me.city.trim() ? S.me.prov : ''].filter(Boolean).join(', '), S.me.phone.trim(), S.me.email.trim(), S.me.linkedin.trim(), S.me.web.trim()].filter(Boolean),
    summary: (S.summary || '').trim(), comps: competencies(),
    jobs: realJobs().map((j) => ({ title: j.title.trim(), org: j.org.trim(), place: j.place.trim(), dates: [fmtMonth(j.start), j.now ? 'Present' : fmtMonth(j.end)].filter(Boolean).join(' – '), context: j.context.trim(), bullets: bulletsOf(j.bullets) })),
    projects: S.projects.filter((p) => p.name.trim() || p.bullets.trim()).map((p) => ({ name: p.name.trim(), org: p.org.trim(), dates: p.dates.trim(), bullets: bulletsOf(p.bullets) })),
    edu: S.edu.filter((e) => e.degree.trim() || e.school.trim()).map((e) => ({ degree: e.degree.trim(), school: e.school.trim(), place: e.place.trim(), year: e.year.trim(), assess: e.assess.trim() })),
    certs: certNames().map((c) => { const d = S.certs[c] || {}; return [c, [d.issuer, d.year].filter((v) => v && v.trim()).join(', ')]; }),
    tools: toolsList(), langs: S.langs.filter((l) => l.lang.trim()).map((l) => l.lang.trim() + (l.level ? ' (' + l.level.toLowerCase() + ')' : '')),
    other: bulletsOf(S.other),
  });

  // ---------- render
  function render() {
    const st = S.step;
    root.innerHTML = `<ol class="rbsteps" aria-label="Steps">${STEPS.map((s, i) => `<li class="${i === st ? 'on' : i < st ? 'done' : ''}"><button type="button" data-go="${i}"${i > maxStep() ? ' disabled' : ''}><b>${i + 1}</b><span>${s}</span></button></li>`).join('')}</ol>
<div class="rbbody">${[stepStart, stepProfile, stepTarget, stepMarket, stepSummary, stepResume][st]()}</div>
<div class="rbnav">${st > 0 ? '<button type="button" class="btn ghost" data-go="' + (st - 1) + '">Back</button>' : '<span></span>'}${st < 5 ? '<button type="button" class="btn" id="rbNext">' + ['Next: check my profile', 'Next: target jobs', 'Next', 'Next', 'Edit my resume'][st] + '</button>' : '<button type="button" class="btn ghost" id="rbReset">Start over</button>'}</div>
<p class="err" id="rbErr" role="alert"></p>`;
    $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
    const nx = $('#rbNext'); if (nx) nx.addEventListener('click', () => { const e = check(st); if (e) { $('#rbErr').textContent = e; return; } go(st + 1); });
    const rs = $('#rbReset'); if (rs) rs.addEventListener('click', () => { if (window.confirm && !window.confirm('Clear everything you entered on this device?')) return; S = blank(); save(); render(); });
    [wireStart, wireProfile, wireTarget, wireMarket, wireSummary, wireResume][st]();
  }
  function maxStep() { let m = 0; for (let i = 0; i < 5; i++) { if (check(i)) break; m = i + 1; } return m; }
  function go(n) { if (n > maxStep()) { const e = check(maxStep()); if (e) { const el = $('#rbErr'); if (el) el.textContent = e; } return; } S.step = n; save(); render(); root.scrollIntoView({ block: 'start' }); track('tool_run', { mode: 'step_' + (n + 1) }); }
  function check(st) {
    if (st === 1) {
      if (!S.me.name.trim()) return 'Add your name in “Your profile”.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.me.email.trim())) return 'Add an email address employers can reach.';
      if (!S.me.city.trim()) return 'Add your city. City and province are enough; no street address.';
      if (!S.jobs.some((j) => j.title.trim() && j.org.trim())) return 'Add at least one job with a title and employer. Volunteer work and internships count.';
    }
    if (st === 2) { if (!S.target.roles.length && !S.target.other.trim()) return 'Choose at least one target job, or type the title you’re aiming for.'; }
    return '';
  }

  // Step 1: start
  function stepStart() {
    return `<h2>Start with what you have</h2><p class="src">Use one, two or all three. Everything is read here in your browser and saved only on this device.</p>
<div class="rbstart">
<div class="rbopt"><b>Upload your resume</b><p class="src">PDF, Word (.docx) or text, up to 5 MB.</p><label class="btn ghost rbfile">Choose a file<input type="file" id="rbFile" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label><p class="src" id="rbFileSt" aria-live="polite"></p></div>
<div class="rbopt wide"><b>Or paste it, or write about your work</b><p class="src">Jobs and dates, what you did and achieved, school, projects, tools, certificates, languages. Rough notes are fine.</p>
<textarea id="rbSrc" rows="9" placeholder="e.g. Brand Manager, Acme Pharma, Tehran, Mar 2018 – Jun 2023&#10;• Grew sales 25% in two years by…&#10;MSc Marketing, Telfer School of Management, 2025&#10;Tools: HubSpot, Canva, GA4 · PMP · English (fluent), Farsi (native)">${esc(S.src)}</textarea>
<p><button type="button" class="btn" id="rbRead">Read it into my profile</button></p></div>
<div class="rbopt"><b>Fill in the boxes yourself</b><p class="src">Start from empty boxes, or fix what we read.</p><button type="button" class="btn ghost" id="rbManual">Go to my profile</button></div>
</div>
<div id="rbReadOut" aria-live="polite"></div>
<p class="note">We read text with simple rules, not AI, so check every box on the next step. Nothing is added that isn’t in what you gave us.</p>`;
  }
  function wireStart() {
    const ta = $('#rbSrc'); ta.addEventListener('input', () => { S.src = ta.value; save(); });
    const doRead = (how) => {
      const txt = S.src.trim(); if (txt.length < 20) { $('#rbReadOut').innerHTML = '<p class="err">Paste or write a few lines first.</p>'; return; }
      const n = mergeParsed(parseResume(txt)); save();
      const bits = [[n.jobs, 'job'], [n.edu, 'education entry', 'education entries'], [n.projects, 'project'], [n.skills, 'skill'], [n.tools, 'tool'], [n.certs, 'certificate'], [n.langs, 'language']].filter((b) => b[0]).map(([c, s, p]) => c + ' ' + (c === 1 ? s : (p || s + 's')));
      track('tool_run', { mode: 'profile_read', result: how, choice: bits.length ? 'found_' + (n.jobs + n.edu) : 'found_none' });
      $('#rbReadOut').innerHTML = bits.length ? `<div class="flag ok"><span class="ic">✓</span><div><b class="lbl">Read into your profile</b><p>We found ${esc(bits.join(', '))}. Next, check each box: fix anything we read wrong and add what’s missing.</p><p><button type="button" class="btn" id="rbToProfile">Check my profile</button></p></div></div>`
        : `<div class="flag info"><span class="ic">i</span><div><b class="lbl">Saved as notes</b><p>We couldn’t find clear sections, so we kept your text as notes and will suggest tools and certificates from it. Fill in your jobs on the next step.</p><p><button type="button" class="btn" id="rbToProfile">Go to my profile</button></p></div></div>`;
      $('#rbToProfile').addEventListener('click', () => { S.step = 1; save(); render(); root.scrollIntoView({ block: 'start' }); });
    };
    $('#rbRead').addEventListener('click', () => doRead('pasted'));
    $('#rbManual').addEventListener('click', () => { S.step = 1; save(); render(); root.scrollIntoView({ block: 'start' }); track('tool_run', { mode: 'profile_manual' }); });
    $('#rbFile').addEventListener('change', async (e) => {
      const f = e.target.files[0], st = $('#rbFileSt'); if (!f) return; st.textContent = 'Reading ' + f.name + '…';
      try { const t = await readFile(f); if (t.length < 40) throw new Error('notext'); S.src = (S.src.trim() ? S.src.trim() + '\n\n' : '') + t; ta.value = S.src; save(); st.textContent = 'Read ' + f.name + '. Its text is in the box below.'; track('file_upload', { result: 'read', file_type: /pdf/i.test(f.name) ? 'pdf' : /docx/i.test(f.name) ? 'docx' : 'text' }); doRead('file'); }
      catch (err) { const m = err.message; st.textContent = m === 'olddoc' ? 'That’s an older Word file (.doc). Save it as .docx or PDF and try again.' : m === 'big' ? 'That file is over 5 MB.' : m === 'notext' ? 'We couldn’t find text in that file (a scanned image?). Paste the text instead.' : 'We couldn’t read that file. Try PDF or .docx, or paste the text.'; track('file_upload', { result: 'error' }); }
    });
  }

  // Step 2: profile
  function jobBox(j, i, kind) {
    const P = kind === 'proj', id = (s) => (P ? 'p' : 'j') + s + i;
    return `<fieldset class="rbjob"><legend>${P ? 'Project' : 'Job'} ${i + 1}</legend><div class="rbgrid">
${P ? field(id('t'), 'Project name', j.name) + field(id('o'), 'For whom (employer, client, school)', j.org, { opt: true }) + field(id('d'), 'Dates', j.dates, { opt: true, ph: 'e.g. 2024' })
    : field(id('t'), 'Job title', j.title, { ph: 'Your real title' }) + field(id('o'), 'Employer', j.org) + field(id('p'), 'City, country', j.place, { ph: 'e.g. Tehran, Iran' })
      + `<div class="rbf rbdates"><span>Dates</span><div><input id="${id('s')}" type="text" value="${esc(fmtMonth(j.start))}" placeholder="Mar 2018" aria-label="Start date"><span>to</span><input id="${id('e')}" type="text" value="${esc(fmtMonth(j.end))}" placeholder="Jun 2023" aria-label="End date"${j.now ? ' disabled' : ''}></div><label class="tick"><input type="checkbox" id="${id('n')}"${j.now ? ' checked' : ''}> I work here now</label></div>`
      + field(id('c'), 'One line about the employer', j.context, { wide: true, opt: true, ph: 'e.g. One of Iran’s largest pharma distributors, about 2,000 staff', hint: 'Helps a Canadian reader place an employer they don’t know. Only facts you can stand behind.' })}
${field(id('b'), 'What you did and achieved (one per line)', j.bullets, { wide: true, area: true, rows: 5, ph: 'Grew newsletter sign-ups 40% in six months by…' })}
<div class="rblint" id="${id('l')}" aria-live="polite"></div></div>
<p><button type="button" class="linkbtn" data-del="${kind}:${i}">Remove</button>${i > 0 ? ` · <button type="button" class="linkbtn" data-up="${kind}:${i}">Move up</button>` : ''}</p></fieldset>`;
  }
  function stepProfile() {
    const found = foundInText(), certs = certNames();
    return `<h2>Your profile</h2><p class="src">This is everything your resume can draw on. Check what we read, fix it, and add what’s missing. Canadian resumes leave out your photo, date of birth, marital status, nationality and SIN, so we don’t ask for them.</p>
${S.src.trim() ? `<details class="rbsrc"><summary>Show the text you gave us</summary><p class="src">For reference while you check the boxes. Copy anything we missed into the right box.</p><pre>${esc(S.src)}</pre></details>` : ''}
<h3>Contact</h3><div class="rbgrid">${field('rbName', 'Full name', S.me.name, { ac: 'name' })}${field('rbEmail', 'Email', S.me.email, { type: 'email', ac: 'email' })}${field('rbPhone', 'Phone', S.me.phone, { type: 'tel', ac: 'tel', opt: true })}${field('rbCity', 'City', S.me.city, { ac: 'address-level2', ph: 'Toronto' })}
<label class="rbf"><span>Province</span><select id="rbProv">${PROV.map(([c, n]) => `<option value="${c}"${S.me.prov === c ? ' selected' : ''}>${n}</option>`).join('')}</select><small>Used for licence rules in step 4.</small></label>
${field('rbLinkedin', 'LinkedIn profile', S.me.linkedin, { opt: true, ph: 'linkedin.com/in/yourname' })}${field('rbWeb', 'Portfolio or website', S.me.web, { opt: true })}</div>
<h3>Experience</h3><p class="src">Newest first. Work abroad, volunteer work and internships count. We check your lines as you type.</p>
${S.jobs.map((j, i) => jobBox(j, i, 'job')).join('')}<p><button type="button" class="btn ghost" data-add="job">Add a job</button></p>
<h3>Education</h3>${S.edu.map((e, i) => `<fieldset class="rbjob"><legend>Education ${i + 1}</legend><div class="rbgrid">${field('ed' + i, 'Degree or diploma', e.degree, { ph: 'e.g. MSc, Marketing' })}${field('es' + i, 'School', e.school)}${field('ep' + i, 'City, country', e.place, { opt: true })}${field('ey' + i, 'Year finished', e.year, { opt: true, im: 'numeric', ph: '2018' })}
${field('ea' + i, 'Credential assessment', e.assess, { wide: true, opt: true, ph: 'e.g. WES: assessed as equivalent to a Canadian master’s degree', hint: 'Only if you have one.' })}</div><p><button type="button" class="linkbtn" data-del="edu:${i}">Remove</button></p></fieldset>`).join('')}
<p><button type="button" class="btn ghost" data-add="edu">Add education</button></p>
<h3>Projects</h3><p class="src">Optional. Useful for career changers, recent graduates and portfolio work.</p>${S.projects.map((p, i) => jobBox(p, i, 'proj')).join('')}<p><button type="button" class="btn ghost" data-add="proj">Add a project</button></p>
<h3>Skills, tools and certificates</h3><p class="src">Separate items with commas. Only what you really have.</p>
<div class="rbgrid">${field('rbOwnSkills', 'Areas of experience and skills', S.own.skills, { wide: true, area: true, rows: 2, ph: 'e.g. brand strategy, market research, event planning' })}${field('rbOwnTools', 'Tools and software', S.own.tools, { wide: true, area: true, rows: 2, ph: 'e.g. HubSpot, Canva, Excel' })}${field('rbOwnCerts', 'Certificates and licences', S.own.certs, { wide: true, area: true, rows: 2, ph: 'e.g. PMP, Google Analytics Certification' })}</div>
${found.length ? `<div class="rbfound"><b>Found in your text</b><p class="src">These appear in what you wrote. Add the ones you really have.</p>${found.map(([it, key]) => `<button type="button" class="rbchipadd" data-found="${esc(key)}|${esc(it)}">+ ${esc(it)}</button>`).join('')}</div>` : ''}
${certs.length ? `<details class="rbmore"><summary>Certificate details (issuer, year)</summary>${certs.map((c, i) => { const d = S.certs[c] || {}; return `<div class="rbgrid rbcert"><b class="wide">${esc(c)}</b>${field('ci' + i, 'Issued by', d.issuer || '', { opt: true })}${field('cy' + i, 'Year', d.year || '', { opt: true, im: 'numeric' })}</div>`; }).join('')}</details>` : ''}
<h3>Languages</h3>${S.langs.map((l, i) => `<div class="rbgrid rblang">${field('ll' + i, 'Language', l.lang)}<label class="rbf"><span>Level</span><select id="lv${i}">${LEVELS.map((v) => `<option${l.level === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>${S.langs.length > 1 ? `<button type="button" class="linkbtn" data-del="lang:${i}">Remove</button>` : ''}</div>`).join('')}
<p><button type="button" class="btn ghost" data-add="lang">Add a language</button></p>
<h3>Volunteering, awards and other</h3>${field('rbOther', 'One per line', S.other, { wide: true, area: true, rows: 3, opt: true, ph: 'e.g. Volunteer mentor, ACCES Employment, 2025' })}
${profileCheck()}`;
  }
  function profileCheck() {
    const t = [], js = realJobs();
    if (js.some((j) => !j.start)) t.push('some jobs have no start date');
    if (js.some((j) => !bulletsOf(j.bullets).length)) t.push('some jobs have no lines about what you did');
    const bs = js.flatMap((j) => bulletsOf(j.bullets)), num = bs.filter((b) => /\d/.test(b)).length;
    if (bs.length >= 4 && num / bs.length < 0.3) t.push(num + ' of ' + bs.length + ' lines show a number');
    if (!S.edu.some((e) => e.degree.trim() || e.school.trim())) t.push('no education yet');
    const starts = js.map((j) => toN(j.start)).filter((v) => v != null), now = new Date().getFullYear() * 12;
    if (starts.length && (now - Math.min(...starts)) / 12 > 16) t.push('your experience goes back more than 15 years: Canadian resumes usually show the last 10 to 15 years in detail, with older roles in a line or left off');
    if (!listOf(S.own.skills).length && !listOf(S.own.tools).length) t.push('no skills or tools yet (you can also pick them in step 4)');
    return t.length ? `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Worth checking</b><p>${esc(cap(t.join('; ')))}.</p></div></div>` : '<div class="flag ok"><span class="ic">✓</span><div><b class="lbl">Profile looks complete</b><p>Next, pick the jobs you’re aiming for.</p></div></div>';
  }
  function lintBox(kind, i) {
    const o = kind === 'proj' ? S.projects[i] : S.jobs[i], out = document.getElementById((kind === 'proj' ? 'p' : 'j') + 'l' + i); if (!out || !o) return;
    const bs = bulletsOf(o.bullets); if (!bs.length) { out.innerHTML = ''; return; }
    const rows = bs.map((b, n) => [n, lintBullet(b)]).filter((x) => x[1].length), withNum = bs.filter((b) => /\d/.test(b)).length;
    out.innerHTML = (rows.length ? rows.slice(0, 5).map(([n, t]) => `<p><b>Line ${n + 1}:</b> ${esc(t.join(' '))}</p>`).join('') : '<p class="ok">These read well.</p>') + `<p class="src">${withNum} of ${bs.length} lines show a number. ${bs.length > 6 ? 'Five or six lines is plenty for one job; two for older roles.' : ''} Keep every figure true.</p>`;
  }
  function wireProfile() {
    bind('rbName', S.me, 'name'); bind('rbEmail', S.me, 'email'); bind('rbPhone', S.me, 'phone'); bind('rbCity', S.me, 'city'); bind('rbLinkedin', S.me, 'linkedin'); bind('rbWeb', S.me, 'web');
    const pv = $('#rbProv'); pv.addEventListener('change', () => { S.me.prov = pv.value; S.provSet = true; save(); });
    S.jobs.forEach((j, i) => {
      ['t:title', 'o:org', 'p:place', 's:start', 'e:end', 'c:context'].forEach((x) => { const [a, k] = x.split(':'); bind('j' + a + i, j, k); });
      bind('jb' + i, j, 'bullets', () => lintBox('job', i));
      const n = document.getElementById('jn' + i); n.addEventListener('change', () => { j.now = n.checked; document.getElementById('je' + i).disabled = n.checked; save(); });
      lintBox('job', i);
    });
    S.projects.forEach((p, i) => { bind('pt' + i, p, 'name'); bind('po' + i, p, 'org'); bind('pd' + i, p, 'dates'); bind('pb' + i, p, 'bullets', () => lintBox('proj', i)); lintBox('proj', i); });
    S.edu.forEach((e, i) => { bind('ed' + i, e, 'degree'); bind('es' + i, e, 'school'); bind('ep' + i, e, 'place'); bind('ey' + i, e, 'year'); bind('ea' + i, e, 'assess'); });
    certNames().forEach((c, i) => { S.certs[c] = S.certs[c] || { issuer: '', year: '' }; bind('ci' + i, S.certs[c], 'issuer'); bind('cy' + i, S.certs[c], 'year'); });
    S.langs.forEach((l, i) => { bind('ll' + i, l, 'lang'); const s = document.getElementById('lv' + i); s.addEventListener('change', () => { l.level = s.value; save(); }); });
    bind('rbOwnSkills', S.own, 'skills'); bind('rbOwnTools', S.own, 'tools'); bind('rbOwnCerts', S.own, 'certs'); bind('rbOther', S, 'other');
    const lists = { job: 'jobs', edu: 'edu', proj: 'projects', lang: 'langs' }, mk = { job: blankJob, edu: blankEdu, proj: blankProj, lang: () => ({ lang: '', level: 'Intermediate' }) };
    $$('[data-add]').forEach((b) => b.addEventListener('click', () => { S[lists[b.dataset.add]].push(mk[b.dataset.add]()); save(); render(); }));
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => { const [k, i] = b.dataset.del.split(':'); S[lists[k]].splice(+i, 1); if (k === 'job' && !S.jobs.length) S.jobs.push(blankJob()); save(); render(); }));
    $$('[data-up]').forEach((b) => b.addEventListener('click', () => { const [k, i0] = b.dataset.up.split(':'), a = S[lists[k]], i = +i0; [a[i - 1], a[i]] = [a[i], a[i - 1]]; save(); render(); }));
    $$('[data-found]').forEach((b) => b.addEventListener('click', () => { const [key, it] = b.dataset.found.split('|'); S.own[key] = (S.own[key].trim() ? S.own[key].replace(/[,\s]*$/, '') + ', ' : '') + it; save(); render(); track('tool_run', { mode: 'found_item_added' }); }));
  }

  // Step 3: targets, with recommendations from the profile
  const STOPW = new Set(['and', 'of', 'the', 'senior', 'junior', 'jr', 'sr', 'lead', 'head', 'i', 'ii', 'iii', 'chief', 'principal', 'assistant', 'associate', 'staff', '&', 'de', 'des', 'et', 'en', 'la', 'le', 'du', 'contract', 'temporary', 'part', 'time', 'full', 'intern', 'interim']);
  const toks = (t) => norm(t).replace(/[/,&()|-]+/g, ' ').split(' ').filter((w) => w && !STOPW.has(w));
  // How well one of the person's titles fits a job (its name or the titles people use for it): 1 = every word of that title is there.
  function titleFit(title, r) {
    const tt = new Set(toks(title)); if (!tt.size) return 0;
    return [r.n].concat((ALIASES[r.n] || '').split(',')).reduce((best, nm) => { const nt = norm(nm).replace(/[/,&()|-]+/g, ' ').split(' ').filter((w) => w && !/^(and|of|the|de|des|et|en|la|le|du|a|l)$/.test(w)); if (!nt.length) return best; const hit = nt.filter((w) => tt.has(w)).length; return Math.max(best, hit / nt.length * (hit >= 2 || nt.length === 1 ? 1 : 0.6)); }, 0);
  }
  const GENERIC = /^(first aid.*|cpr.*|whmis.*|workplace hazardous.*|.*class 5.*|emergency child care first aid and cpr|cloud|development|testing|strategy|marketing|communications|construction|leadership|analytical|troubleshooting|internet|networks|servers|accounting|advertising|e-commerce|spreadsheet|linkedin|social media|technical support|human resources|retail store|customs services|expedition|financial statements|contracts|invoices|correspondence|reports and records)$/i;
  function recommend() {
    if (!DATA) return [];
    const titles = realJobs().map((j) => j.title).filter(Boolean).concat(S.target.other ? [S.target.other] : []);
    return DATA.roles.map((r) => {
      let sc = 0; const why = [];
      let bestT = 0, bestTitle = '';
      titles.forEach((t, i) => { const f = titleFit(t, r) * (i === 0 ? 1 : 0.8); if (f > bestT) { bestT = f; bestTitle = t; } });
      if (bestT >= 0.5) { sc += Math.round(bestT * 60); why.push('your title “' + bestTitle + '”'); }
      let n = 0; const items = [];
      ['tools', 'certs', 'spec'].forEach((cat) => (r[cat] || []).forEach(([it, c]) => { if (OFFICE.test(it) || GENERIC.test(it)) return; if (inProfile(it)) { n += c / r.N; items.push(it); } }));
      if (items.length) { sc += Math.min(35, n * 35 + items.length * 3); why.push(items.length + ' of what its postings ask for (' + items.slice(0, 3).join(', ') + ')'); }
      return { r, sc, why };
    }).filter((x) => (x.why.length > 1 || /title/.test(x.why[0] || '') ? x.sc >= 14 : x.sc >= 22) && S.target.roles.indexOf(x.r.n) < 0).sort((a, b) => b.sc - a.sc).slice(0, 5);
  }
  function stepTarget() {
    const rec = recommend();
    return `<h2>The jobs you’re aiming for</h2><p class="src">Pick up to ${MAX_TARGETS} related jobs. We’ll show what their postings ask for, and what they share.</p>
${rec.length ? `<div class="rbrec"><b>Suggested from your profile</b>${rec.map((x) => `<button type="button" class="rbhit" data-add="${esc(x.r.n)}"${S.target.roles.length >= MAX_TARGETS ? ' disabled' : ''}><b>${esc(x.r.n)}</b><small>Matches ${esc(x.why.join(' and '))}</small><small>${x.r.N} postings</small></button>`).join('')}<p class="src">Suggestions compare your profile with ${DATA.roles.length} jobs we have posting data for. They’re a starting point, not advice.</p></div>` : ''}
<div class="rbgrid"><label class="rbf wide"><span>Or search job titles (English or French)</span><input id="rbFind" type="search" autocomplete="off" placeholder="e.g. marketing assistant, PSW, comptable"${S.target.roles.length >= MAX_TARGETS ? ' disabled' : ''}></label>
<div class="wide rbhits" id="rbHits" role="list"></div>
<div class="wide rbchips" id="rbChips">${chips()}</div>
${field('rbTitle', 'Job title for your resume', S.target.other, { wide: true, opt: true, ph: 'e.g. Marketing Coordinator', hint: 'The title you’ll apply for. If we don’t have your job, type it here.' })}
${field('rbHeadline', 'Headline under your name', S.target.headline, { opt: true, ph: 'e.g. Marketing Coordinator | Brand and Digital', hint: 'Leave blank to use the job title. Don’t claim a level you haven’t held.' })}
${field('rbInd', 'Industries you’ve worked in', S.target.industries, { opt: true, ph: 'e.g. pharmaceuticals, retail', hint: 'Used in your summary draft.' })}</div>`;
  }
  const chips = () => S.target.roles.map((n) => `<span class="rbchip">${esc(n)}<button type="button" data-rm="${esc(n)}" aria-label="Remove ${esc(n)}">×</button></span>`).join('');
  function addRole(n, how) { if (S.target.roles.length >= MAX_TARGETS || S.target.roles.indexOf(n) >= 0) return; S.target.roles.push(n); save(); track('tool_run', { mode: how, choice: n }); render(); const nf = $('#rbFind'); if (nf && !nf.disabled && how === 'role_chosen') nf.focus(); }
  function wireTarget() {
    const f = $('#rbFind'), hits = $('#rbHits');
    $$('.rbrec [data-add]').forEach((b) => b.addEventListener('click', () => addRole(b.dataset.add, 'role_recommended')));
    f.addEventListener('input', () => {
      const q = f.value, res = findRoles(q).filter((x) => S.target.roles.indexOf(x.r.n) < 0);
      hits.innerHTML = res.map((x) => `<button type="button" class="rbhit" role="listitem" data-pick="${esc(x.r.n)}"><b>${esc(x.r.n)}</b>${x.via ? `<small>matches “${esc(x.via)}”</small>` : ''}<small>${x.r.N} postings</small></button>`).join('')
        + (norm(q).length >= 2 && !res.length ? `<p class="src">We don’t have posting data for “${esc(q)}” yet. Try another word for it, pick the closest job, or type your title below.</p>` : '');
      $$('[data-pick]', hits).forEach((b) => b.addEventListener('click', () => addRole(b.dataset.pick, 'role_chosen')));
    });
    $$('[data-rm]').forEach((b) => b.addEventListener('click', () => { S.target.roles = S.target.roles.filter((n) => n !== b.dataset.rm); save(); render(); }));
    bind('rbTitle', S.target, 'other'); bind('rbHeadline', S.target, 'headline'); bind('rbInd', S.target, 'industries');
  }

  // Step 4: what employers ask for (merged across targets; items already in the profile are pre-ticked)
  const CATS = [['certs', 'Certificates, licences and courses', 'Only say yes if you hold it now. If you’re working on one, say “Learning”; it stays off your resume.'],
    ['tools', 'Tools and software', 'Say yes if you’ve used it at work or in a real project and could use it in your first week.'],
    ['spec', 'Areas of experience', 'Say yes if you’ve done real work in this area. These become your core competencies.'],
    ['soft', 'Personal qualities employers list', 'Don’t list these on your resume: show them with results in your experience lines.']];
  function merged(cat) {
    const rs = roles(), map = new Map();
    rs.forEach((r) => (r[cat] || []).forEach(([it, c]) => { if (!map.has(it)) map.set(it, []); map.get(it).push([r, c]); }));
    return [...map.entries()].map(([it, per]) => ({ it, per, inAll: per.length === rs.length, share: per.reduce((a, [r, c]) => a + c / r.N, 0) / rs.length }))
      .sort((a, b) => (b.per.length - a.per.length) || (b.share - a.share));
  }
  const countText = (per) => per.map(([r, c]) => `${c} of ${r.N}${roles().length > 1 ? ' ' + esc(r.n.toLowerCase()) : ''} postings`).join(' · ');
  function licencePanel() {
    const prov = S.me.prov, pname = (PROV.find((p) => p[0] === prov) || [, prov])[1];
    return roles().map((r) => {
      const L = r.lic && r.lic[prov];
      if (!L || !L.length) return '';
      return `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Regulated titles in ${esc(pname)}: ${esc(r.n.toLowerCase())}</b><p>Job Bank lists ${L.map(([t, body]) => `<b>${esc(t)}</b>${body ? ' (' + esc(body) + ')' : ''}`).join('; ')}. For some regulated titles a licence or certificate is compulsory before you can do the work or use the title; for others it’s voluntary. Check with that body before you apply, and don’t put a regulated title on your resume until you hold it.</p><p class="src">Source: <a href="https://www.jobbank.gc.ca/marketreport/requirements/${esc(r.occ)}/${esc(prov)}" rel="noopener">Job Bank, job requirements in ${esc(pname)}</a>. Province from your profile.</p></div></div>`;
    }).join('');
  }
  const reqLine = (label, arr, N) => arr && arr.length ? `<div><b>${label}</b><span>${arr.slice(0, 3).map(([it, c]) => esc(it) + ' <i>(' + c + ' of ' + N + ')</i>').join(' · ')}</span></div>` : '';
  function stepMarket() {
    const rs = roles();
    if (!rs.length) return `<h2>Your skills, tools and certificates</h2><p class="src">We don’t have posting data for “${esc(roleTitle())}” yet, so your resume uses what’s in your profile. Go back to add anything missing.</p>`;
    const m = DATA.meta, many = rs.length > 1, totalN = rs.reduce((a, r) => a + r.N, 0);
    const head = `<h2>What employers ask for${many ? ' across your ' + rs.length + ' targets' : ': ' + esc(rs[0].n.toLowerCase())}</h2>
<p class="src">From ${totalN} real postings that employers placed on <a href="https://www.jobbank.gc.ca/" rel="noopener">Job Bank</a>, Canada’s national job board: the newest ones when we counted on ${esc(m.collected)}. Each number shows how many of those postings asked for the item.${many ? ' Items your targets share come first.' : ''} <b>“In your profile”</b> means we found it in what you gave us; untick anything that isn’t right. Many large employers post only on their own sites, so treat this as one view of the market.</p>
${rs.filter((r) => r.N < 15).length ? '<p class="note">Small sample for ' + rs.filter((r) => r.N < 15).map((r) => esc(r.n.toLowerCase()) + ' (' + r.N + ' postings)').join(', ') + ', so those counts are rough.</p>' : ''}
${licencePanel()}
<div class="rbreq">${rs.map((r) => `${many ? `<p class="src" style="margin:6px 0 0"><b>${esc(r.n)}</b></p>` : ''}${reqLine('Education', r.edu, r.N)}${reqLine('Experience', r.exp, r.N)}${reqLine('Languages', r.lang, r.N)}`).join('')}</div>`;
    const row = (cat, x) => {
      const k = cat + '|' + x.it, v = haveState(cat, x.it), auto = !S.have[k] && v === 'yes';
      const choices = cat === 'soft' ? [['yes', 'I can show this'], ['no', 'Not really']] : cat === 'certs' ? [['yes', 'I have it'], ['learning', 'Learning'], ['no', 'No']] : [['yes', 'Yes'], ['no', 'No']];
      return `<div class="rbq"><div><b>${esc(x.it)}</b>${auto ? '<small class="rbin all">In your profile</small>' : ''}${many ? `<small class="rbin${x.inAll ? ' all' : ''}">${x.inAll ? 'In all your targets' : 'In ' + x.per.length + ' of ' + rs.length + ' targets'}</small>` : ''}<small>${countText(x.per)}</small><span class="rbbar" style="--w:${Math.round(x.share * 100)}%"></span></div><div class="rbyn" role="radiogroup" aria-label="${esc(x.it)}">${choices.map(([val, lab]) => `<button type="button" role="radio" aria-checked="${v === val}" data-k="${esc(k)}" data-v="${val}">${lab}</button>`).join('')}</div></div>`;
    };
    const blocks = CATS.map(([cat, label, help]) => {
      let items = merged(cat); if (!items.length) return '';
      if (cat === 'soft') return `<details class="rbcat rbmore"><summary>${label} (${items.length})</summary><p class="src">${help}</p>${items.map((x) => row(cat, x)).join('')}</details>`;
      const office = cat === 'tools' ? items.filter((x) => OFFICE.test(x.it)) : [];
      items = items.filter((x) => office.indexOf(x) < 0);
      return `<fieldset class="rbcat"><legend>${label}</legend><p class="src">${help}</p>${items.map((x) => row(cat, x)).join('') || '<p class="src">Postings for this job rarely name specific software.</p>'}${office.length ? `<details class="rbmore"><summary>Everyday office software (${office.length})</summary><p class="src">Listed in many postings for most jobs. Worth having, but it won’t set you apart.</p>${office.map((x) => row(cat, x)).join('')}</details>` : ''}</fieldset>`;
    }).join('');
    const tasks = rs.filter((r) => r.tasks && r.tasks.length).map((r) => `<details class="rbtasks"><summary>What ${esc(r.n.toLowerCase())} postings list as tasks</summary><p class="src">Did you do any of these? Go back to your profile and add a line about what <em>you</em> did and what changed because of it. Don’t copy a task you didn’t do.</p><ul>${r.tasks.slice(0, 12).map(([t, c]) => '<li>' + esc(t) + ' <i>(' + c + ' of ' + r.N + ')</i></li>').join('')}</ul></details>`).join('');
    return head + blocks + tasks + '<div id="rbGaps"></div>';
  }
  function gaps() {
    const g = $('#rbGaps'); if (!roles().length || !g) return;
    const miss = [];
    ['certs', 'tools'].forEach((cat) => merged(cat).forEach((x) => { const v = haveState(cat, x.it); if ((v === 'no' || v === 'learning') && x.share >= 0.25 && !OFFICE.test(x.it)) miss.push(x); }));
    miss.sort((a, b) => b.share - a.share);
    g.innerHTML = miss.length ? `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Worth learning, not claiming</b><p>Asked for in a quarter or more of postings, and you said you don’t have it yet: ${miss.slice(0, 6).map((x) => esc(x.it) + ' (' + countText(x.per) + ')').join('; ')}. We leave these off your resume.</p></div></div>` : '';
  }
  function wireMarket() {
    $$('.rbyn button').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k, cur = haveState(k.split('|')[0], k.slice(k.indexOf('|') + 1));
      S.have[k] = cur === b.dataset.v ? 'no' : b.dataset.v; save();
      $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-checked', S.have[k] === x.dataset.v));
      const tag = b.closest('.rbq').querySelector('.rbin.all'); if (tag && tag.textContent === 'In your profile') tag.remove();
      gaps();
    }));
    gaps();
  }

  // Step 5: summary
  function stepSummary() {
    if (!S.summaryTouched) S.summary = draftSummary();
    return `<h2>Professional summary</h2><p class="src">Three or four lines aimed at your target. ${S.summaryTouched ? 'This is your text.' : 'We drafted it only from your answers.'} Make it sound like you, and add your one or two strongest results.</p>
${field('rbSum', 'Summary', S.summary, { wide: true, area: true, rows: 5 })}<div class="rblint" id="rbSumLint"></div>
<p><button type="button" class="linkbtn" id="rbRedraft">Redraft from my answers</button></p>
<h3>Core competencies</h3><p class="src">${competencies().length ? esc(competencies().join(' · ')) : 'None yet. Add areas of experience in your profile, or say yes to some in step 4.'}</p>`;
  }
  function wireSummary() {
    const lint = () => { const s = S.summary.trim(), w = s ? s.split(/\s+/).length : 0, t = []; if (w > 90) t.push('Over 90 words: aim for three or four lines.'); if (/\bI\b/.test(s)) t.push('Summaries usually skip “I”.'); STOCK.forEach((x) => { if (new RegExp('\\b' + x + '\\b', 'i').test(s)) t.push('“' + x + '” is a stock phrase.'); }); $('#rbSumLint').innerHTML = t.length ? '<p>' + esc(t.join(' ')) + '</p>' : ''; };
    bind('rbSum', S, 'summary', () => { S.summaryTouched = true; save(); lint(); });
    $('#rbRedraft').addEventListener('click', () => { S.summary = draftSummary(); S.summaryTouched = false; save(); render(); });
    save(); lint();
  }

  // Step 6: editable resume and downloads
  function docHTML(m) {
    const sec = (t, body) => body ? `<h3>${t}</h3>${body}` : '';
    const entry = (a, b, c, d) => `<p class="jh"><span><b>${esc(a)}</b>${b ? ', ' + esc(b) : ''}${c ? ', ' + esc(c) : ''}</span><span class="dt">${esc(d)}</span></p>`;
    const ul = (arr) => arr.length ? `<ul>${arr.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
    return `<h1>${esc(m.name)}</h1>${m.headline ? `<p class="hl">${esc(m.headline)}</p>` : ''}<p class="ct">${m.contact.map(esc).join(' | ')}</p>
${sec('Professional Summary', m.summary ? `<p>${esc(m.summary)}</p>` : '')}
${sec('Core Competencies', m.comps.length ? `<p>${m.comps.map(esc).join(' · ')}</p>` : '')}
${sec('Professional Experience', m.jobs.map((j) => `<div class="job">${entry(j.title, j.org, j.place, j.dates)}${j.context ? `<p class="cx">${esc(j.context)}</p>` : ''}${ul(j.bullets)}</div>`).join(''))}
${sec('Projects', m.projects.map((p) => `<div class="job">${entry(p.name, p.org, '', p.dates)}${ul(p.bullets)}</div>`).join(''))}
${sec('Education', m.edu.map((e) => `${entry(e.degree, e.school, e.place, e.year)}${e.assess ? `<p class="cx">${esc(e.assess)}</p>` : ''}`).join(''))}
${sec('Certifications', m.certs.length ? ul(m.certs.map(([c, d]) => c + (d ? ', ' + d : ''))) : '')}
${sec('Technical Skills and Tools', m.tools.length ? `<p>${m.tools.map(esc).join(' · ')}</p>` : '')}
${sec('Languages', m.langs.length ? `<p>${m.langs.map(esc).join(' · ')}</p>` : '')}
${sec('Volunteering and Other', ul(m.other))}`;
  }
  const versionsUsed = () => { try { return JSON.parse(store(DLKEY) || '[]'); } catch (e) { return []; } };
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0); };
  const modelHash = () => hash(JSON.stringify(resumeModel()));
  const docEl = () => document.getElementById('rbDoc');
  const docKey = () => { const el = docEl(); return hash(el ? el.innerText : S.docHtml || ''); };
  function stepResume() {
    const mh = modelHash();
    if (!S.docHtml || (!S.docEdited && S.docBase !== mh)) { S.docHtml = docHTML(resumeModel()); S.docBase = mh; S.docEdited = false; }
    const stale = S.docEdited && S.docBase !== mh, signed = !!store('erToken'), left = Math.max(0, FREE_VERSIONS - versionsUsed().length);
    const note = signed ? 'Signed in: download as many versions as you like.' : left === FREE_VERSIONS ? 'Your first resume and your first edit are free. After that, keep editing free with a free account.' : left ? 'Your next new version is your free edit. After that, keep editing free with a free account.' : 'You’ve used your free resume and free edit. Add your name and email to keep editing, free.';
    return `<h2>Edit and download</h2><p class="src">Click anywhere on the resume to edit it, like a document. Your changes are saved on this device. Send Word to online forms and PDF when you email a person.</p>
${stale ? `<div class="flag info"><span class="ic">i</span><div><b class="lbl">Your profile changed</b><p>You edited this resume before changing your profile. <button type="button" class="linkbtn" id="rbRebuild">Rebuild it from my profile</button> (your edits here will be replaced).</p></div></div>` : ''}
<div class="rbactions"><button type="button" class="btn" id="rbDocx">Download Word (.docx)</button><button type="button" class="btn ghost" id="rbPdf">Save as PDF</button><button type="button" class="btn ghost" id="rbTxt">Plain text (.txt)</button>${S.docEdited && !stale ? '<button type="button" class="linkbtn" id="rbRebuild">Undo my edits</button>' : ''}</div>
<p class="src" id="rbQuota">${esc(note)}</p>
${regForm()}
<div class="rbtool" role="toolbar" aria-label="Formatting">
<label><span class="sr">Font</span><select id="rbFont" title="Font">${FONTS.map(([f]) => `<option${S.style.font === f ? ' selected' : ''}>${f}</option>`).join('')}</select></label>
<label><span class="sr">Size</span><select id="rbSize" title="Text size">${[10, 10.5, 11, 11.5, 12].map((z) => `<option value="${z}"${+S.style.size === z ? ' selected' : ''}>${z} pt</option>`).join('')}</select></label>
<span class="rbsw" role="group" aria-label="Name and heading colour">${ACCENTS.map(([c, n]) => `<button type="button" data-accent="${c}" title="${n}" aria-label="${n}" aria-pressed="${S.style.color === c}" style="background:${c}"></button>`).join('')}</span>
<span class="rbsep"></span>
<button type="button" data-cmd="bold" title="Bold (Ctrl+B)"><b>B</b></button><button type="button" data-cmd="italic" title="Italic (Ctrl+I)"><i>I</i></button><button type="button" data-cmd="underline" title="Underline (Ctrl+U)"><u>U</u></button>
<label class="rbcolor" title="Text colour for the selected words"><span>A</span><input type="color" id="rbFore" value="#1f3864"></label>
<button type="button" data-cmd="insertUnorderedList" title="Bullet list">• List</button>
<button type="button" data-cmd="undo" title="Undo">↶</button><button type="button" data-cmd="redo" title="Redo">↷</button>
</div>
<div class="rbdoc" id="rbDoc" contenteditable="true" spellcheck="true" lang="en-CA" aria-label="Your resume, editable" style="${docStyle()}">${S.docHtml}</div>
<p class="note">Check every line before you send it: it’s your resume, and only you know it’s all true. Want a second opinion? Run it through <a href="/tools/resume-check">the resume check</a>.</p>`;
  }
  const FONTS = [['Calibri', "Calibri, Carlito, 'Segoe UI', Arial, sans-serif"], ['Arial', 'Arial, Helvetica, sans-serif'], ['Helvetica', 'Helvetica, Arial, sans-serif'], ['Verdana', 'Verdana, Geneva, sans-serif'], ['Georgia', 'Georgia, serif'], ['Garamond', "Garamond, 'EB Garamond', Georgia, serif"], ['Times New Roman', "'Times New Roman', Times, serif"]];
  const ACCENTS = [['#111111', 'Black'], ['#1F3864', 'Navy'], ['#0F5257', 'Teal'], ['#1E5631', 'Green'], ['#7B1E2B', 'Burgundy'], ['#444444', 'Grey']];
  const docStyle = () => `--rbfont:${(FONTS.find((f) => f[0] === S.style.font) || FONTS[0])[1]};--rbsize:${S.style.size}pt;--rbaccent:${S.style.color}`;
  const regForm = () => ENDPOINT ? `<form id="rbReg" hidden novalidate><h3>Keep editing, free</h3><p>Add your name and email to download more versions. It’s free.</p>
<label for="rbRname">Name</label><input id="rbRname" autocomplete="name" required><label for="rbRemail">Email</label><input id="rbRemail" type="email" autocomplete="email" required>
<div class="hp" aria-hidden="true"><label for="rbWebsite">Leave this empty</label><input id="rbWebsite" tabindex="-1" autocomplete="off"></div>
<label class="tick"><input type="checkbox" id="rbNews"> Send me occasional EvenRole news (optional)</label>
<p class="src">We keep your name and email to give you more versions. Your resume itself stays in your browser. We only send news if you tick the box. See <a href="/privacy">privacy</a>.</p>
<p class="err" id="rbRerr" role="alert"></p><button class="btn" type="submit" id="rbGoReg">Create free account and download</button></form>` : '';
  let pending = null;
  const allowed = () => !ENDPOINT || !!store('erToken') || versionsUsed().indexOf(docKey()) >= 0 || versionsUsed().length < FREE_VERSIONS;
  function record() { const v = versionsUsed(), h = docKey(); if (v.indexOf(h) < 0) { v.push(h); store(DLKEY, JSON.stringify(v)); } return v.length; }
  function wireResume() {
    const el = docEl();
    el.addEventListener('input', () => { S.docHtml = el.innerHTML; S.docEdited = true; save(); });
    el.addEventListener('paste', (e) => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); });
    try { document.execCommand('styleWithCSS', false, true); } catch (e) {}
    const restyle = () => { el.setAttribute('style', docStyle()); save(); track('tool_run', { mode: 'style_changed', choice: S.style.font + ' ' + S.style.size }); };
    $('#rbFont').addEventListener('change', (e) => { S.style.font = e.target.value; restyle(); });
    $('#rbSize').addEventListener('change', (e) => { S.style.size = +e.target.value; restyle(); });
    $$('[data-accent]').forEach((b) => b.addEventListener('click', () => { S.style.color = b.dataset.accent; $$('[data-accent]').forEach((x) => x.setAttribute('aria-pressed', x === b)); restyle(); }));
    $$('.rbtool [data-cmd]').forEach((b) => { b.addEventListener('mousedown', (e) => e.preventDefault()); b.addEventListener('click', () => { el.focus(); document.execCommand(b.dataset.cmd, false, null); S.docHtml = el.innerHTML; S.docEdited = true; save(); }); });
    let sel = null; document.addEventListener('selectionchange', () => { const r = window.getSelection(); if (r.rangeCount && el.contains(r.anchorNode)) sel = r.getRangeAt(0).cloneRange(); });
    $('#rbFore').addEventListener('input', (e) => { if (!sel) return; const r = window.getSelection(); r.removeAllRanges(); r.addRange(sel); document.execCommand('foreColor', false, e.target.value); S.docHtml = el.innerHTML; S.docEdited = true; save(); });
    const rb = $('#rbRebuild'); if (rb) rb.addEventListener('click', () => { S.docHtml = ''; S.docEdited = false; save(); render(); });
    const runDl = (kind) => {
      if (!allowed()) { pending = kind; const f = $('#rbReg'); if (f) { f.hidden = false; $('#rbRname').focus(); } track('register_prompt'); return; }
      const n = record();
      if (kind === 'docx') downloadDocx(); else if (kind === 'txt') downloadTxt(); else printPdf();
      track('tool_result', { file_type: kind, result: 'version_' + n, mode: S.docEdited ? 'edited' : 'as_built' });
      $('#rbQuota').textContent = store('erToken') ? 'Signed in: download as many versions as you like.' : 'Downloaded. This version stays free to download again in any format.';
    };
    $('#rbDocx').addEventListener('click', () => runDl('docx'));
    $('#rbPdf').addEventListener('click', () => runDl('pdf'));
    $('#rbTxt').addEventListener('click', () => runDl('txt'));
    const f = $('#rbReg'); if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const err = $('#rbRerr'); err.textContent = '';
      const name = $('#rbRname').value.trim(), email = $('#rbRemail').value.trim();
      if (!name) { err.textContent = 'Please add your name.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Please check your email address.'; return; }
      $('#rbGoReg').disabled = true;
      fetch(ENDPOINT, { method: 'POST', body: new URLSearchParams({ action: 'register', name, email, updates: $('#rbNews').checked ? 'yes' : 'no', source: 'resume-builder', website: $('#rbWebsite').value }) }).then((r) => r.json()).then((j) => {
        $('#rbGoReg').disabled = false;
        if (!j || !j.ok) { err.textContent = (j && j.error) || 'That didn’t go through. Please try again.'; return; }
        store('erToken', j.token); track('sign_up', { mode: 'resume_builder_account', result: $('#rbNews').checked ? 'news_yes' : 'news_no' });
        f.hidden = true; if (pending) runDl(pending); pending = null;
      }).catch(() => { $('#rbGoReg').disabled = false; err.textContent = 'That didn’t go through. Please try again.'; });
    });
  }
  function printPdf() {
    const box = document.createElement('div'); box.id = 'rbPrint'; box.innerHTML = '<div class="rbdoc" style="' + docStyle() + '">' + docEl().innerHTML + '</div>'; document.body.appendChild(box);
    document.documentElement.classList.add('rbprint');
    const done = () => { document.documentElement.classList.remove('rbprint'); box.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(() => window.print(), 50); setTimeout(done, 60000);
  }
  const fileBase = () => (S.me.name.trim() || 'Resume').replace(/[^A-Za-zÀ-ÿ0-9 ]+/g, '').trim().replace(/\s+/g, ' ') + ' Resume';
  const save1 = (blob, ext) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileBase() + ext; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };

  // Read the edited document back into a simple structure: [{kind, runs:[{t,b,i,tab}]}]
  function docBlocks(el) {
    const out = [], txt = (n) => n.textContent.replace(/\s+/g, ' ');
    const hex = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || ''); return m ? [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, '0')).join('').toUpperCase() : /^#([0-9a-f]{6})$/i.test(c || '') ? c.slice(1).toUpperCase() : ''; };
    const runs = (node, st = {}) => { const r = []; node.childNodes.forEach((c) => { if (c.nodeType === 3) { if (c.textContent) r.push({ t: c.textContent.replace(/\s+/g, ' '), b: st.b, i: st.i, u: st.u, color: st.color }); } else if (c.nodeType === 1) { const tag = c.tagName, cs = c.style || {}; if (tag === 'BR') r.push({ t: ' ' }); else if (c.classList && c.classList.contains('dt')) r.push({ tab: true, t: txt(c).trim() }); else r.push(...runs(c, { b: st.b || tag === 'B' || tag === 'STRONG' || /bold|[6-9]00/.test(cs.fontWeight || ''), i: st.i || tag === 'I' || tag === 'EM' || cs.fontStyle === 'italic', u: st.u || tag === 'U' || /underline/.test(cs.textDecoration || cs.textDecorationLine || ''), color: hex(cs.color || c.getAttribute('color')) || st.color })); } }); return r; };
    const walk = (parent) => parent.childNodes.forEach((n) => {
      if (n.nodeType === 3) { if (n.textContent.trim()) out.push({ kind: 'p', runs: [{ t: n.textContent.trim() }] }); return; }
      if (n.nodeType !== 1) return; const tag = n.tagName, cls = n.className || '';
      if (tag === 'H1') out.push({ kind: 'name', runs: runs(n) });
      else if (tag === 'H2' || tag === 'H3') out.push({ kind: 'head', runs: runs(n).filter((r) => r.t.trim()) });
      else if (tag === 'UL' || tag === 'OL') n.querySelectorAll('li').forEach((li) => { if (li.textContent.trim()) out.push({ kind: 'li', runs: runs(li) }); });
      else if (tag === 'DIV' && !/rbdoc/.test(cls)) { if (n.querySelector('p,ul,h3,div')) walk(n); else if (n.textContent.trim()) out.push({ kind: 'p', runs: runs(n) }); }
      else if (n.textContent.trim()) out.push({ kind: /\bhl\b/.test(cls) ? 'hl' : /\bct\b/.test(cls) ? 'ct' : /\bjh\b/.test(cls) ? 'jh' : /\bcx\b/.test(cls) ? 'cx' : 'p', runs: runs(n) });
    });
    walk(el);
    return out.map((b) => ({ ...b, runs: b.runs.filter((r) => r.tab || r.t) }));
  }
  function documentXml(blocks) {
    const P = blocks.map((b) => {
      const base = Math.round(S.style.size * 2), acc = S.style.color.replace('#', '').toUpperCase();
      const rr = (o = {}) => b.runs.map((r) => (r.tab ? '<w:r><w:tab/></w:r>' : '') + run(r.t, { b: r.b || o.b, i: r.i || o.i, u: r.u, color: r.color || o.color, sz: o.sz })).join('');
      if (b.kind === 'name') return para(rr({ b: true, sz: Math.round(base * 1.75), color: acc }), { center: true, after: 40 });
      if (b.kind === 'hl') return para(rr({ sz: base + 2 }), { center: true, after: 40 });
      if (b.kind === 'ct') return para(rr({ sz: base - 2 }), { center: true, after: 120 });
      if (b.kind === 'head') return para(run(b.runs.map((r) => r.t).join('').toUpperCase(), { b: true, u: b.runs.length && b.runs.every((r) => r.u), i: b.runs.length && b.runs.every((r) => r.i), sz: base + 1, color: b.runs.find((r) => r.color) ? b.runs.find((r) => r.color).color : acc }), { style: 'ERHead' });
      if (b.kind === 'jh') return para(rr(), { tab: true, before: 80, after: 20 });
      if (b.kind === 'cx') return para(rr({ i: true, sz: base - 1 }), { after: 40 });
      if (b.kind === 'li') return para(run('•  ') + rr(), { ind: true, after: 40 });
      return para(rr(), { after: 60 });
    });
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${P.join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1008" w:right="1080" w:bottom="1008" w:left="1080" w:header="576" w:footer="576" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  }
  function blocksText(blocks) {
    return blocks.map((b) => { const t = b.runs.map((r) => (r.tab ? '    ' : '') + r.t).join('').trim(); return b.kind === 'head' ? '\n' + t.toUpperCase() : b.kind === 'li' ? '• ' + t : t; }).join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }
  function downloadTxt() { save1(new Blob([blocksText(docBlocks(docEl()))], { type: 'text/plain;charset=utf-8' }), '.txt'); }

  const CRC = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], central = []; let off = 0;
    const u16 = (v) => [v & 255, (v >>> 8) & 255], u32 = (v) => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    files.forEach(([name, text]) => {
      const nb = enc.encode(name), db = enc.encode(text), c = crc32(db);
      const head = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(db.length), u32(db.length), u16(nb.length), u16(0));
      parts.push(new Uint8Array(head), nb, db);
      central.push([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(db.length), u32(db.length), u16(nb.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off)), nb);
      off += head.length + nb.length + db.length;
    });
    let csize = 0; const cparts = [];
    central.forEach((x) => { const a = Array.isArray(x) ? new Uint8Array(x) : x; cparts.push(a); csize += a.length; });
    const end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(csize), u32(off), u16(0)));
    return new Blob(parts.concat(cparts, [end]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const run = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.u ? '<w:u w:val="single"/>' : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}${o.sz ? `<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>` : ''}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const para = (runs, o = {}) => `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ''}${o.tab ? '<w:tabs><w:tab w:val="right" w:pos="10080"/></w:tabs>' : ''}${o.after != null ? `<w:spacing w:before="${o.before || 0}" w:after="${o.after}"/>` : ''}${o.ind ? '<w:ind w:left="360" w:hanging="220"/>' : ''}${o.center ? '<w:jc w:val="center"/>' : ''}</w:pPr>${runs}</w:p>`;
  const stylesXml = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${x(S.style.font)}" w:hAnsi="${x(S.style.font)}" w:cs="${x(S.style.font)}" w:eastAsia="${x(S.style.font)}"/><w:sz w:val="${Math.round(S.style.size * 2)}"/><w:szCs w:val="${Math.round(S.style.size * 2)}"/><w:lang w:val="en-CA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="ERHead"><w:name w:val="Resume Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${S.style.color.replace('#', '')}"/></w:pBdr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/></w:rPr></w:style></w:styles>`;
  function downloadDocx() {
    const name = S.me.name.trim() || 'Resume';
    save1(zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['word/document.xml', documentXml(docBlocks(docEl()))],
      ['word/styles.xml', stylesXml()],
      ['docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(name + ' Resume')}</dc:title><dc:creator>${x(name)}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`],
    ]), '.docx');
  }
  // Compact file: strings live once in d.s; each list is a flat [stringIndex, count, …] array.
  function decode(d) { if (d.s) d.roles.forEach((r) => ['certs', 'tools', 'spec', 'soft', 'tasks', 'edu', 'exp', 'lang'].forEach((k) => { const a = r[k] || [], o = []; for (let i = 0; i < a.length; i += 2) o.push([d.s[a[i]], a[i + 1]]); r[k] = o; })); delete d.s; return d; }
  window.ER_RB_TEST = { findRoles: (q) => findRoles(q), setData: (d) => { DATA = decode(d); }, lintBullet, parseResume, documentXml, docBlocks, blocksText, docHTML, resumeModel: () => resumeModel(), zip, state: () => S, recommend: () => recommend(), loadText: (t, roles) => { S = blank(); S.src = t; mergeParsed(parseResume(t)); if (roles) S.target.roles = roles; return S; }, resumeModel2: () => resumeModel(), merged: (c) => merged(c), haveState: (c, i) => haveState(c, i) };

  root.innerHTML = '<p class="src">Loading…</p>';
  fetch(root.dataset.src || '/resume-builder-data.json').then((r) => r.json()).then((d) => { DATA = decode(d); render(); }).catch(() => { DATA = { roles: [], meta: {} }; render(); });
})();
