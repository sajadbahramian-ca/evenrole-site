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

  const blank = () => ({ step: 0, me: { name: '', city: '', prov: 'ON', phone: '', email: '', linkedin: '', web: '' },
    target: { roles: [], other: '', headline: '', where: '', remote: false, industries: '' },
    have: {}, own: { skills: '', tools: '', certs: '' },
    jobs: [{ title: '', org: '', place: '', start: '', end: '', now: false, context: '', bullets: '' }],
    edu: [{ degree: '', school: '', place: '', year: '', assess: '' }],
    certs: {}, langs: [{ lang: 'English', level: 'Fluent' }], summary: '', summaryTouched: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(store(KEY) || 'null') || {}); } catch (e) { S = blank(); }
  if (!Array.isArray(S.target.roles)) S.target.roles = S.target.role && S.target.role !== '_other' ? [S.target.role] : [];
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
  const STEPS = ['About you', 'Target job', 'What employers ask for', 'Experience', 'Education and languages', 'Summary', 'Your resume'];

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
  const fmtMonth = (v) => { const m = /^(\d{4})-(\d{2})$/.exec(v || ''); return m ? MON[+m[2] - 1] + ' ' + m[1] : (v || ''); };
  const toN = (v) => { const m = /^(\d{4})-(\d{2})$/.exec(v || ''); return m ? +m[1] * 12 + (+m[2] - 1) : null; };
  function years() {
    const now = new Date(), nowN = now.getFullYear() * 12 + now.getMonth();
    const iv = S.jobs.map((j) => [toN(j.start), j.now ? nowN : toN(j.end)]).filter((x) => x[0] != null && x[1] != null && x[1] >= x[0]).sort((a, b) => a[0] - b[0]);
    let tot = 0, cur = null;
    iv.forEach(([a, b]) => { if (!cur || a > cur[1]) { if (cur) tot += cur[1] - cur[0] + 1; cur = [a, b]; } else cur[1] = Math.max(cur[1], b); });
    if (cur) tot += cur[1] - cur[0] + 1;
    return Math.floor(tot / 12);
  }

  // ---------- what goes on the resume
  const haveList = (cat) => (DATA ? merged(cat).map((x) => x.it).filter((it) => S.have[cat + '|' + it] === 'yes') : []);
  const ownList = (k) => String(S.own[k] || '').split(/[,\n]+/).map((x) => x.trim()).filter(Boolean).map((x) => x.charAt(0).toUpperCase() + x.slice(1));
  const uniq = (a) => a.filter((x, i) => a.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
  const competencies = () => uniq(haveList('spec').concat(ownList('skills'))).slice(0, 12);
  const toolsList = () => uniq(haveList('tools').concat(ownList('tools')));
  const certNames = () => uniq(haveList('certs').concat(ownList('certs')));
  function draftSummary() {
    const y = years(), t = roleTitle(), ind = S.target.industries.trim(), c = certNames(), comp = competencies().slice(0, 3), tl = toolsList().slice(0, 3);
    const parts = [];
    if (t) parts.push((t.charAt(0).toUpperCase() + t.slice(1)) + (y ? ' with ' + y + '+ year' + (y > 1 ? 's' : '') + ' of experience' : '') + (ind ? ' in ' + ind : '') + '.');
    if (comp.length) parts.push('Strengths in ' + comp.join(', ').toLowerCase() + '.');
    if (tl.length) parts.push('Works with ' + tl.join(', ') + '.');
    if (c.length) parts.push(c.slice(0, 2).join(' and ') + '.');
    return parts.join(' ');
  }
  const resumeModel = () => ({
    name: S.me.name.trim(), headline: S.target.headline.trim() || roleTitle(),
    contact: [[S.me.city.trim(), S.me.city.trim() ? S.me.prov : ''].filter(Boolean).join(', '), S.me.phone.trim(), S.me.email.trim(), S.me.linkedin.trim(), S.me.web.trim()].filter(Boolean),
    summary: (S.summary || '').trim(), comps: competencies(),
    jobs: S.jobs.filter((j) => j.title.trim() || j.org.trim()).map((j) => ({ title: j.title.trim(), org: j.org.trim(), place: j.place.trim(), dates: [fmtMonth(j.start), j.now ? 'Present' : fmtMonth(j.end)].filter(Boolean).join(' – '), context: j.context.trim(), bullets: bulletsOf(j.bullets) })),
    edu: S.edu.filter((e) => e.degree.trim() || e.school.trim()).map((e) => ({ degree: e.degree.trim(), school: e.school.trim(), place: e.place.trim(), year: e.year.trim(), assess: e.assess.trim() })),
    certs: certNames().map((c) => { const d = S.certs[c] || {}; return [c, [d.issuer, d.year].filter((x) => x && x.trim()).join(', ')]; }),
    tools: toolsList(), langs: S.langs.filter((l) => l.lang.trim()).map((l) => l.lang.trim() + (l.level ? ' (' + l.level.toLowerCase() + ')' : '')),
  });

  // ---------- render
  function render() {
    const st = S.step;
    root.innerHTML = `<ol class="rbsteps" aria-label="Steps">${STEPS.map((s, i) => `<li class="${i === st ? 'on' : i < st ? 'done' : ''}"><button type="button" data-go="${i}"${i > maxStep() ? ' disabled' : ''}><b>${i + 1}</b><span>${s}</span></button></li>`).join('')}</ol>
<div class="rbbody">${[stepMe, stepTarget, stepMarket, stepJobs, stepEdu, stepSummary, stepResume][st]()}</div>
<div class="rbnav">${st > 0 ? '<button type="button" class="btn ghost" data-go="' + (st - 1) + '">Back</button>' : '<span></span>'}${st < 6 ? '<button type="button" class="btn" id="rbNext">' + (st === 5 ? 'See my resume' : 'Next') + '</button>' : '<button type="button" class="btn ghost" id="rbReset">Start over</button>'}</div>
<p class="err" id="rbErr" role="alert"></p>`;
    $$('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
    const nx = $('#rbNext'); if (nx) nx.addEventListener('click', () => { const e = check(st); if (e) { $('#rbErr').textContent = e; return; } go(st + 1); });
    const rs = $('#rbReset'); if (rs) rs.addEventListener('click', () => { if (window.confirm && !window.confirm('Clear everything you entered on this device?')) return; S = blank(); save(); render(); });
    [wireMe, wireTarget, wireMarket, wireJobs, wireEdu, wireSummary, wireResume][st]();
  }
  function maxStep() { let m = 0; for (let i = 0; i < 6; i++) { if (check(i)) break; m = i + 1; } return m; }
  function go(n) { if (n > maxStep()) return; S.step = n; save(); render(); root.scrollIntoView({ block: 'start' }); track('tool_run', { mode: 'step_' + (n + 1) }); }
  function check(st) {
    if (st === 0) { if (!S.me.name.trim()) return 'Add your name.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.me.email.trim())) return 'Add an email address employers can reach.'; if (!S.me.city.trim()) return 'Add your city. City and province are enough; no street address.'; }
    if (st === 1) { if (!S.target.roles.length && !S.target.other.trim()) return 'Choose at least one target job, or type the title you’re aiming for.'; }
    if (st === 3) { if (!S.jobs.some((j) => j.title.trim() && j.org.trim())) return 'Add at least one job with a title and employer. Volunteer work and internships count.'; }
    return '';
  }

  // Step 1
  function stepMe() {
    return `<h2>About you</h2><p class="src">This is your resume header. Canadian resumes leave out your photo, date of birth, marital status, nationality and SIN, so we don’t ask for them.</p>
<div class="rbgrid">${field('rbName', 'Full name', S.me.name, { ac: 'name' })}${field('rbEmail', 'Email', S.me.email, { type: 'email', ac: 'email' })}${field('rbPhone', 'Phone', S.me.phone, { type: 'tel', ac: 'tel', opt: true, ph: '416-555-0123' })}${field('rbCity', 'City', S.me.city, { ac: 'address-level2', ph: 'Toronto' })}
<label class="rbf"><span>Province</span><select id="rbProv">${PROV.map(([c, n]) => `<option value="${c}"${S.me.prov === c ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
${field('rbLinkedin', 'LinkedIn profile', S.me.linkedin, { opt: true, ph: 'linkedin.com/in/yourname' })}${field('rbWeb', 'Portfolio or website', S.me.web, { opt: true })}</div>
<p class="note">Saved only in this browser, on this device. Nothing you type here is sent to us.</p>`;
  }
  function wireMe() { bind('rbName', S.me, 'name'); bind('rbEmail', S.me, 'email'); bind('rbPhone', S.me, 'phone'); bind('rbCity', S.me, 'city'); bind('rbLinkedin', S.me, 'linkedin'); bind('rbWeb', S.me, 'web'); const p = $('#rbProv'); p.addEventListener('change', () => { S.me.prov = p.value; save(); }); }

  // Step 2
  function stepTarget() {
    return `<h2>The jobs you’re aiming for</h2><p class="src">Pick up to ${MAX_TARGETS} related jobs. We show what their postings ask for, and what they have in common. English or French titles both work.</p>
<div class="rbgrid"><label class="rbf wide"><span>Search job titles</span><input id="rbFind" type="search" autocomplete="off" placeholder="e.g. marketing assistant, PSW, comptable"${S.target.roles.length >= MAX_TARGETS ? ' disabled' : ''}><small id="rbFindHint">${DATA ? DATA.roles.length + ' jobs with real posting data.' : 'Loading the job list…'}</small></label>
<div class="wide rbhits" id="rbHits" role="list"></div>
<div class="wide rbchips" id="rbChips">${chips()}</div>
${field('rbOther', 'Job title for your resume', S.target.other, { wide: true, opt: true, ph: 'e.g. Marketing Coordinator', hint: 'Use the title you’ll apply for. If we don’t have your job, type it here and add your skills yourself in the next step.' })}
${field('rbHeadline', 'Headline under your name', S.target.headline, { opt: true, ph: 'e.g. Marketing Coordinator | Brand and Digital', hint: 'Leave blank to use the job title. Don’t claim a level you haven’t held.' })}
${field('rbWhere', 'Where you’re looking', S.target.where, { opt: true, ph: 'e.g. Toronto, Ottawa' })}
${field('rbInd', 'Industries you’ve worked in', S.target.industries, { opt: true, ph: 'e.g. pharmaceuticals, retail', hint: 'Used in your summary draft.' })}
<label class="tick wide"><input type="checkbox" id="rbRemote"${S.target.remote ? ' checked' : ''}> Open to remote work</label></div>`;
  }
  const chips = () => S.target.roles.map((n) => `<span class="rbchip">${esc(n)}<button type="button" data-rm="${esc(n)}" aria-label="Remove ${esc(n)}">×</button></span>`).join('');
  function wireTarget() {
    const f = $('#rbFind'), hits = $('#rbHits');
    const show = () => {
      const q = f.value, res = findRoles(q).filter((x) => S.target.roles.indexOf(x.r.n) < 0);
      hits.innerHTML = res.map((x) => `<button type="button" class="rbhit" role="listitem" data-add="${esc(x.r.n)}"><b>${esc(x.r.n)}</b>${x.via ? `<small>matches “${esc(x.via)}”</small>` : ''}<small>${x.r.N} postings</small></button>`).join('')
        + (norm(q).length >= 2 && !res.length ? `<p class="src">We don’t have posting data for “${esc(q)}” yet. Try another word for it, pick the closest job, or type your title below and add your skills yourself.</p>` : '');
      $$('[data-add]', hits).forEach((b) => b.addEventListener('click', () => {
        if (S.target.roles.length >= MAX_TARGETS) return;
        S.target.roles.push(b.dataset.add); save(); track('tool_run', { mode: 'role_chosen', choice: b.dataset.add });
        if (norm(q) && !findRoles(q).some((x) => x.sc >= 80 && x.r.n === b.dataset.add)) track('tool_run', { mode: 'role_search_alias' });
        render();
        const nf = $('#rbFind'); if (nf && !nf.disabled) nf.focus();
      }));
    };
    f.addEventListener('input', show);
    $$('[data-rm]').forEach((b) => b.addEventListener('click', () => { S.target.roles = S.target.roles.filter((n) => n !== b.dataset.rm); save(); render(); }));
    bind('rbOther', S.target, 'other'); bind('rbHeadline', S.target, 'headline'); bind('rbWhere', S.target, 'where'); bind('rbInd', S.target, 'industries'); bind('rbRemote', S.target, 'remote');
  }

  // Step 3
  const CATS = [['certs', 'Certificates, licences and courses', 'Only say yes if you hold it now. If you’re working on one, say “Learning”; it stays off your resume, and you can mention it in a cover letter.'],
    ['tools', 'Tools and software', 'Say yes if you’ve used it at work or in a real project and could use it in your first week.'],
    ['spec', 'Areas of experience', 'Say yes if you’ve done real work in this area. These become your core competencies.'],
    ['soft', 'Personal qualities employers list', 'Don’t list these on your resume: show them with results in your bullets. We use your answers only to suggest what to prove.']];
  // Merge the chosen jobs: for each item, which targets list it and how often.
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
      return `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Regulated titles in ${esc(pname)}: ${esc(r.n.toLowerCase())}</b><p>Job Bank lists ${L.map(([t, body]) => `<b>${esc(t)}</b>${body ? ' (' + esc(body) + ')' : ''}`).join('; ')}. For some regulated titles a licence or certificate is compulsory before you can do the work or use the title; for others it’s voluntary. Check with that body before you apply, and don’t put a regulated title on your resume until you hold it.</p><p class="src">Source: <a href="https://www.jobbank.gc.ca/marketreport/requirements/${esc(r.occ)}/${esc(prov)}" rel="noopener">Job Bank, job requirements in ${esc(pname)}</a>. Province from step 1.</p></div></div>`;
    }).join('');
  }
  function stepMarket() {
    const rs = roles();
    if (!rs.length) return `<h2>Your skills, tools and certificates</h2><p class="src">We don’t have posting data for “${esc(roleTitle())}” yet. Add what you have. Separate items with commas.</p>${ownFields()}`;
    const m = DATA.meta, many = rs.length > 1, totalN = rs.reduce((a, r) => a + r.N, 0);
    const head = `<h2>What employers ask for${many ? ' across your ' + rs.length + ' targets' : ': ' + esc(rs[0].n.toLowerCase())}</h2>
<p class="src">From ${totalN} real postings that employers placed on <a href="https://www.jobbank.gc.ca/" rel="noopener">Job Bank</a>, Canada’s national job board: the newest ones when we counted on ${esc(m.collected)}. Each number shows how many of those postings asked for the item.${many ? ' Items your targets share come first.' : ''} Many large employers post only on their own sites, so treat this as one view of the market, not the whole of it.</p>
${rs.filter((r) => r.N < 15).length ? '<p class="note">Small sample for ' + rs.filter((r) => r.N < 15).map((r) => esc(r.n.toLowerCase()) + ' (' + r.N + ' postings)').join(', ') + ', so those counts are rough.</p>' : ''}
${licencePanel()}
<div class="rbreq">${rs.map((r) => `${many ? `<p class="src" style="margin:6px 0 0"><b>${esc(r.n)}</b></p>` : ''}${reqLine('Education', r.edu, r.N)}${reqLine('Experience', r.exp, r.N)}${reqLine('Languages', r.lang, r.N)}`).join('')}</div>`;
    const row = (cat, x) => {
      const k = cat + '|' + x.it, v = S.have[k] || '';
      const choices = cat === 'soft' ? [['yes', 'I can show this'], ['no', 'Not really']] : cat === 'certs' ? [['yes', 'I have it'], ['learning', 'Learning'], ['no', 'No']] : [['yes', 'Yes'], ['no', 'No']];
      return `<div class="rbq"><div><b>${esc(x.it)}</b>${many ? `<small class="rbin${x.inAll ? " all" : ""}">${x.inAll ? 'In all your targets' : 'In ' + x.per.length + ' of ' + rs.length + ' targets'}</small>` : ''}<small>${countText(x.per)}</small><span class="rbbar" style="--w:${Math.round(x.share * 100)}%"></span></div><div class="rbyn" role="radiogroup" aria-label="${esc(x.it)}">${choices.map(([val, lab]) => `<button type="button" role="radio" aria-checked="${v === val}" data-k="${esc(k)}" data-v="${val}">${lab}</button>`).join('')}</div></div>`;
    };
    const blocks = CATS.map(([cat, label, help]) => {
      let items = merged(cat); if (!items.length) return '';
      if (cat === 'soft') return `<details class="rbcat rbmore"><summary>${label} (${items.length})</summary><p class="src">${help}</p>${items.map((x) => row(cat, x)).join('')}</details>`;
      const office = cat === 'tools' ? items.filter((x) => OFFICE.test(x.it)) : [];
      items = items.filter((x) => office.indexOf(x) < 0);
      return `<fieldset class="rbcat"><legend>${label}</legend><p class="src">${help}</p>${items.map((x) => row(cat, x)).join('') || '<p class="src">Postings for this job rarely name specific software.</p>'}${office.length ? `<details class="rbmore"><summary>Everyday office software (${office.length})</summary><p class="src">Listed in many postings for most jobs. Worth having, but it won’t set you apart.</p>${office.map((x) => row(cat, x)).join('')}</details>` : ''}</fieldset>`;
    }).join('');
    return head + blocks + `<h3>Anything else you have?</h3><p class="src">Add skills, tools or certificates you really have that aren’t listed. Separate items with commas.</p>${ownFields()}<div id="rbGaps"></div>`;
  }
  const reqLine = (label, arr, N) => arr && arr.length ? `<div><b>${label}</b><span>${arr.slice(0, 3).map(([it, c]) => esc(it) + ' <i>(' + c + ' of ' + N + ')</i>').join(' · ')}</span></div>` : '';
  const ownFields = () => `<div class="rbgrid">${field('rbOwnSkills', 'Areas of experience or skills', S.own.skills, { wide: true, opt: true, ph: 'e.g. brand strategy, market research, event planning' })}${field('rbOwnTools', 'Tools and software', S.own.tools, { wide: true, opt: true, ph: 'e.g. HubSpot, Canva, Excel' })}${field('rbOwnCerts', 'Certificates and licences', S.own.certs, { wide: true, opt: true, ph: 'e.g. PMP, Google Analytics Certification' })}</div>`;
  function gaps() {
    const g = $('#rbGaps'); if (!roles().length || !g) return;
    const miss = [];
    ['certs', 'tools'].forEach((cat) => merged(cat).forEach((x) => { const v = S.have[cat + '|' + x.it]; if ((v === 'no' || v === 'learning') && x.share >= 0.25 && !OFFICE.test(x.it)) miss.push(x); }));
    miss.sort((a, b) => b.share - a.share);
    g.innerHTML = miss.length ? `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Worth learning, not claiming</b><p>Asked for in a quarter or more of postings, and you said you don’t have it yet: ${miss.slice(0, 6).map((x) => esc(x.it) + ' (' + countText(x.per) + ')').join('; ')}. We leave these off your resume.</p></div></div>` : '';
  }
  function wireMarket() {
    $$('.rbyn button').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k; S.have[k] = S.have[k] === b.dataset.v ? '' : b.dataset.v; save();
      $$('button', b.parentNode).forEach((x) => x.setAttribute('aria-checked', S.have[k] === x.dataset.v)); gaps();
    }));
    bind('rbOwnSkills', S.own, 'skills'); bind('rbOwnTools', S.own, 'tools'); bind('rbOwnCerts', S.own, 'certs'); gaps();
  }

  // Step 4
  function stepJobs() {
    const soft = haveList('soft').map((it) => it.toLowerCase());
    const tasks = roles().filter((r) => r.tasks && r.tasks.length).map((r) => `<details class="rbtasks"><summary>What ${esc(r.n.toLowerCase())} postings list as tasks</summary><p class="src">Did you do any of these? Write what <em>you</em> did and what changed because of it. Don’t copy a task you didn’t do.</p><ul>${r.tasks.slice(0, 12).map(([t, c]) => '<li>' + esc(t) + ' <i>(' + c + ' of ' + r.N + ')</i></li>').join('')}</ul></details>`).join('');
    return `<h2>Your experience</h2><p class="src">Newest first. Include work abroad, volunteer work and internships. Write bullets in your own words, one per line; we check them as you type.</p>
${tasks}${soft.length ? `<p class="note">You said you can show: ${esc(soft.slice(0, 6).join(', '))}. Prove these with results in your bullets instead of listing them.</p>` : ''}
${S.jobs.map((j, i) => `<fieldset class="rbjob" data-i="${i}"><legend>Job ${i + 1}</legend><div class="rbgrid">
${field('jt' + i, 'Job title', j.title, { ph: 'Your real title' })}${field('jo' + i, 'Employer', j.org)}${field('jp' + i, 'City, country', j.place, { ph: 'e.g. Tehran, Iran' })}
<div class="rbf rbdates"><span>Dates</span><div><input id="js${i}" type="month" value="${esc(j.start)}" aria-label="Start month"><span>to</span><input id="je${i}" type="month" value="${esc(j.end)}" aria-label="End month"${j.now ? ' disabled' : ''}></div><label class="tick"><input type="checkbox" id="jn${i}"${j.now ? ' checked' : ''}> I work here now</label></div>
${field('jc' + i, 'One line about the employer', j.context, { wide: true, opt: true, ph: 'e.g. One of Iran’s largest pharma distributors, about 2,000 staff', hint: 'Helps a Canadian reader place an employer they don’t know. Only facts you can stand behind.' })}
${field('jb' + i, 'What you did and achieved (one per line)', j.bullets, { wide: true, area: true, rows: 5, ph: 'Grew newsletter sign-ups 40% in six months by…\nManaged a $250K annual event budget across…' })}
<div class="rblint" id="jl${i}" aria-live="polite"></div></div>
${S.jobs.length > 1 ? `<p><button type="button" class="linkbtn" data-del="${i}">Remove this job</button>${i > 0 ? ` · <button type="button" class="linkbtn" data-up="${i}">Move up</button>` : ''}</p>` : ''}</fieldset>`).join('')}
<p><button type="button" class="btn ghost" id="rbAddJob">Add another job</button></p>`;
  }
  function lintJob(i) {
    const out = document.getElementById('jl' + i); if (!out) return;
    const bs = bulletsOf(S.jobs[i].bullets);
    if (!bs.length) { out.innerHTML = ''; return; }
    const rows = bs.map((b, n) => [n, lintBullet(b)]).filter((x) => x[1].length);
    const withNum = bs.filter((b) => /\d/.test(b)).length;
    out.innerHTML = (rows.length ? rows.slice(0, 5).map(([n, t]) => `<p><b>Line ${n + 1}:</b> ${esc(t.join(' '))}</p>`).join('') : '<p class="ok">These read well.</p>') + `<p class="src">${withNum} of ${bs.length} lines show a number. ${bs.length > 6 ? 'Five or six lines is plenty for one job; two for older roles.' : ''} Keep every figure true.</p>`;
  }
  function wireJobs() {
    S.jobs.forEach((j, i) => {
      bind('jt' + i, j, 'title'); bind('jo' + i, j, 'org'); bind('jp' + i, j, 'place'); bind('js' + i, j, 'start'); bind('je' + i, j, 'end'); bind('jc' + i, j, 'context'); bind('jb' + i, j, 'bullets', () => lintJob(i));
      const n = document.getElementById('jn' + i); n.addEventListener('change', () => { j.now = n.checked; document.getElementById('je' + i).disabled = n.checked; save(); });
      lintJob(i);
    });
    $('#rbAddJob').addEventListener('click', () => { S.jobs.push({ title: '', org: '', place: '', start: '', end: '', now: false, context: '', bullets: '' }); save(); render(); });
    $$('[data-del]').forEach((b) => b.addEventListener('click', () => { S.jobs.splice(+b.dataset.del, 1); save(); render(); }));
    $$('[data-up]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.up; const t = S.jobs[i]; S.jobs[i] = S.jobs[i - 1]; S.jobs[i - 1] = t; save(); render(); }));
  }

  // Step 5
  const LEVELS = ['Native', 'Fluent', 'Professional', 'Intermediate', 'Basic'];
  function stepEdu() {
    const certs = certNames();
    return `<h2>Education, certifications and languages</h2>
${S.edu.map((e, i) => `<fieldset class="rbjob"><legend>Education ${i + 1}</legend><div class="rbgrid">${field('ed' + i, 'Degree or diploma', e.degree, { ph: 'e.g. MSc, Marketing' })}${field('es' + i, 'School', e.school)}${field('ep' + i, 'City, country', e.place, { opt: true })}${field('ey' + i, 'Year finished', e.year, { opt: true, im: 'numeric', ph: '2018' })}
${field('ea' + i, 'Credential assessment', e.assess, { wide: true, opt: true, ph: 'e.g. WES: assessed as equivalent to a Canadian master’s degree', hint: 'Only if you have one. It helps employers read foreign education.' })}</div>${S.edu.length > 1 ? `<p><button type="button" class="linkbtn" data-edel="${i}">Remove</button></p>` : ''}</fieldset>`).join('')}
<p><button type="button" class="btn ghost" id="rbAddEdu">Add education</button></p>
${certs.length ? `<h3>Certifications</h3><p class="src">From what you said you have. Add who issued it and the year, if you like.</p>${certs.map((c, i) => { const d = S.certs[c] || {}; return `<div class="rbgrid rbcert"><b class="wide">${esc(c)}</b>${field('ci' + i, 'Issued by', d.issuer || '', { opt: true })}${field('cy' + i, 'Year', d.year || '', { opt: true, im: 'numeric' })}</div>`; }).join('')}` : ''}
<h3>Languages</h3>${S.langs.map((l, i) => `<div class="rbgrid rblang">${field('ll' + i, 'Language', l.lang)}<label class="rbf"><span>Level</span><select id="lv${i}">${LEVELS.map((v) => `<option${l.level === v ? ' selected' : ''}>${v}</option>`).join('')}</select></label>${S.langs.length > 1 ? `<button type="button" class="linkbtn" data-ldel="${i}">Remove</button>` : ''}</div>`).join('')}
<p><button type="button" class="btn ghost" id="rbAddLang">Add a language</button></p>`;
  }
  function wireEdu() {
    S.edu.forEach((e, i) => { bind('ed' + i, e, 'degree'); bind('es' + i, e, 'school'); bind('ep' + i, e, 'place'); bind('ey' + i, e, 'year'); bind('ea' + i, e, 'assess'); });
    certNames().forEach((c, i) => { S.certs[c] = S.certs[c] || { issuer: '', year: '' }; bind('ci' + i, S.certs[c], 'issuer'); bind('cy' + i, S.certs[c], 'year'); });
    S.langs.forEach((l, i) => { bind('ll' + i, l, 'lang'); const s = document.getElementById('lv' + i); s.addEventListener('change', () => { l.level = s.value; save(); }); });
    $('#rbAddEdu').addEventListener('click', () => { S.edu.push({ degree: '', school: '', place: '', year: '', assess: '' }); save(); render(); });
    $('#rbAddLang').addEventListener('click', () => { S.langs.push({ lang: '', level: 'Intermediate' }); save(); render(); });
    $$('[data-edel]').forEach((b) => b.addEventListener('click', () => { S.edu.splice(+b.dataset.edel, 1); save(); render(); }));
    $$('[data-ldel]').forEach((b) => b.addEventListener('click', () => { S.langs.splice(+b.dataset.ldel, 1); save(); render(); }));
  }

  // Step 6
  function stepSummary() {
    if (!S.summaryTouched) S.summary = draftSummary();
    return `<h2>Professional summary</h2><p class="src">Three or four lines aimed at this job. We drafted it only from your answers. Make it sound like you, and add your one or two strongest results from your experience.</p>
${field('rbSum', 'Summary', S.summary, { wide: true, area: true, rows: 5 })}<div class="rblint" id="rbSumLint"></div>
<p><button type="button" class="linkbtn" id="rbRedraft">Redraft from my answers</button></p>
<h3>Core competencies</h3><p class="src">${competencies().length ? esc(competencies().join(' · ')) : 'None yet. Go back to “What employers ask for” and say yes to areas you have, or add your own.'}</p>`;
  }
  function wireSummary() {
    const lint = () => { const s = S.summary.trim(), w = s ? s.split(/\s+/).length : 0, t = []; if (w > 90) t.push('Over 90 words: aim for three or four lines.'); if (/\bI\b/.test(s)) t.push('Summaries usually skip “I”.'); STOCK.forEach((x) => { if (new RegExp('\\b' + x + '\\b', 'i').test(s)) t.push('“' + x + '” is a stock phrase.'); }); $('#rbSumLint').innerHTML = t.length ? '<p>' + esc(t.join(' ')) + '</p>' : ''; };
    bind('rbSum', S, 'summary', () => { S.summaryTouched = true; save(); lint(); });
    $('#rbRedraft').addEventListener('click', () => { S.summary = draftSummary(); S.summaryTouched = false; save(); render(); });
    save(); lint();
  }

  // Step 7: preview and export
  function docHTML(m) {
    const sec = (t, body) => body ? `<h3>${t}</h3>${body}` : '';
    return `<div class="rbdoc" id="rbDoc"><h1>${esc(m.name)}</h1>${m.headline ? `<p class="hl">${esc(m.headline)}</p>` : ''}<p class="ct">${m.contact.map(esc).join(' | ')}</p>
${sec('Professional Summary', m.summary ? `<p>${esc(m.summary)}</p>` : '')}
${sec('Core Competencies', m.comps.length ? `<p>${m.comps.map(esc).join(' · ')}</p>` : '')}
${sec('Professional Experience', m.jobs.map((j) => `<div class="job"><p class="jh"><span><b>${esc(j.title)}</b>${j.org ? ', ' + esc(j.org) : ''}${j.place ? ', ' + esc(j.place) : ''}</span><span>${esc(j.dates)}</span></p>${j.context ? `<p class="cx">${esc(j.context)}</p>` : ''}${j.bullets.length ? `<ul>${j.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>`).join(''))}
${sec('Education', m.edu.map((e) => `<p class="jh"><span><b>${esc(e.degree)}</b>${e.school ? ', ' + esc(e.school) : ''}${e.place ? ', ' + esc(e.place) : ''}</span><span>${esc(e.year)}</span></p>${e.assess ? `<p class="cx">${esc(e.assess)}</p>` : ''}`).join(''))}
${sec('Certifications', m.certs.length ? `<ul>${m.certs.map(([c, d]) => `<li>${esc(c)}${d ? ', ' + esc(d) : ''}</li>`).join('')}</ul>` : '')}
${sec('Technical Skills and Tools', m.tools.length ? `<p>${m.tools.map(esc).join(' · ')}</p>` : '')}
${sec('Languages', m.langs.length ? `<p>${m.langs.map(esc).join(' · ')}</p>` : '')}</div>`;
  }
  const versionsUsed = () => { try { return JSON.parse(store(DLKEY) || '[]'); } catch (e) { return []; } };
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h >>> 0); };
  function stepResume() {
    const m = resumeModel(), v = versionsUsed(), h = hash(JSON.stringify(m)), known = v.indexOf(h) >= 0, signed = !!store('erToken');
    const left = Math.max(0, FREE_VERSIONS - v.length);
    const note = signed ? 'Signed in: download as many versions as you like.' : known ? 'This version is already downloaded; download it again in either format, free.' : left === FREE_VERSIONS ? 'Your first resume and your first edit are free. After that, keep editing free with a free account.' : left ? 'This is your free edit. After this one, keep editing free with a free account.' : 'You’ve used your free resume and free edit. Add your name and email to keep editing, free.';
    const tips = [];
    if (!m.summary) tips.push('Add a summary (step 6).');
    if (m.jobs.some((j) => !j.dates)) tips.push('Some jobs have no dates.');
    if (m.jobs.some((j) => !j.bullets.length)) tips.push('Some jobs have no bullets.');
    if (!m.comps.length) tips.push('No core competencies yet (step 3).');
    return `<h2>Your resume</h2><p class="src">One column, plain headings, Canadian order: the layout applicant tracking systems read best. Send the Word file to online forms and the PDF when you email a person.</p>
${tips.length ? `<div class="flag warn"><span class="ic">!</span><div><b class="lbl">Before you send it</b><p>${esc(tips.join(' '))}</p></div></div>` : ''}
<div class="rbactions"><button type="button" class="btn" id="rbDocx">Download Word (.docx)</button><button type="button" class="btn ghost" id="rbPdf">Save as PDF</button></div>
<p class="src" id="rbQuota">${esc(note)}</p>
${regForm()}
${docHTML(m)}
<p class="note">Check every line before you send it: it’s your resume, and only you know it’s all true. Want a second opinion? Run it through ${'<a href="/tools/resume-check">the resume check</a>'}.</p>`;
  }
  const regForm = () => ENDPOINT ? `<form id="rbReg" hidden novalidate><h3>Keep editing, free</h3><p>Add your name and email to download more versions. It’s free.</p>
<label for="rbRname">Name</label><input id="rbRname" autocomplete="name" required><label for="rbRemail">Email</label><input id="rbRemail" type="email" autocomplete="email" required>
<div class="hp" aria-hidden="true"><label for="rbWebsite">Leave this empty</label><input id="rbWebsite" tabindex="-1" autocomplete="off"></div>
<label class="tick"><input type="checkbox" id="rbNews"> Send me occasional EvenRole news (optional)</label>
<p class="src">We keep your name and email to give you more versions. Your resume itself stays in your browser. We only send news if you tick the box. See <a href="/privacy">privacy</a>.</p>
<p class="err" id="rbRerr" role="alert"></p><button class="btn" type="submit" id="rbGoReg">Create free account and download</button></form>` : '';
  let pending = null;
  function allowed() {
    if (!ENDPOINT || store('erToken')) return true;
    const v = versionsUsed(), h = hash(JSON.stringify(resumeModel()));
    return v.indexOf(h) >= 0 || v.length < FREE_VERSIONS;
  }
  function record() { const v = versionsUsed(), h = hash(JSON.stringify(resumeModel())); if (v.indexOf(h) < 0) { v.push(h); store(DLKEY, JSON.stringify(v)); } return v.length; }
  function wireResume() {
    const run = (kind) => {
      if (!allowed()) { pending = kind; const f = $('#rbReg'); if (f) { f.hidden = false; $('#rbRname').focus(); } track('register_prompt'); return; }
      const n = record();
      if (kind === 'docx') downloadDocx(); else printPdf();
      track('tool_result', { file_type: kind, result: 'version_' + n });
      $('#rbQuota').textContent = store('erToken') ? 'Signed in: download as many versions as you like.' : 'Downloaded. Download this version again any time, free.';
    };
    $('#rbDocx').addEventListener('click', () => run('docx'));
    $('#rbPdf').addEventListener('click', () => run('pdf'));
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
        f.hidden = true; if (pending) run(pending); pending = null;
      }).catch(() => { $('#rbGoReg').disabled = false; err.textContent = 'That didn’t go through. Please try again.'; });
    });
  }
  function printPdf() {
    const box = document.createElement('div'); box.id = 'rbPrint'; box.innerHTML = docHTML(resumeModel()).replace('id="rbDoc"', ''); document.body.appendChild(box);
    document.documentElement.classList.add('rbprint');
    const done = () => { document.documentElement.classList.remove('rbprint'); box.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); setTimeout(() => window.print(), 50); setTimeout(done, 60000);
  }
  const fileBase = () => (S.me.name.trim() || 'Resume').replace(/[^A-Za-zÀ-ÿ0-9 ]+/g, '').trim().replace(/\s+/g, ' ') + ' Resume';

  // ---------- .docx writer (no library): store-only zip + WordprocessingML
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
  const run = (t, o = {}) => `<w:r><w:rPr>${o.b ? '<w:b/>' : ''}${o.i ? '<w:i/>' : ''}${o.sz ? `<w:sz w:val="${o.sz}"/>` : ''}${o.color ? `<w:color w:val="${o.color}"/>` : ''}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const para = (runs, o = {}) => `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ''}${o.tab ? '<w:tabs><w:tab w:val="right" w:pos="10080"/></w:tabs>' : ''}${o.after != null ? `<w:spacing w:before="${o.before || 0}" w:after="${o.after}"/>` : ''}${o.ind ? '<w:ind w:left="360" w:hanging="220"/>' : ''}${o.center ? '<w:jc w:val="center"/>' : ''}</w:pPr>${runs}</w:p>`;
  function documentXml(m) {
    const P = [];
    P.push(para(run(m.name, { b: true, sz: 36 }), { center: true, after: 40 }));
    if (m.headline) P.push(para(run(m.headline, { sz: 23 }), { center: true, after: 40 }));
    if (m.contact.length) P.push(para(run(m.contact.join(' | '), { sz: 19 }), { center: true, after: 120 }));
    const H = (t) => P.push(para(run(t.toUpperCase(), { b: true, sz: 22 }), { style: 'ERHead' }));
    const line = (t) => P.push(para(run(t), { after: 60 }));
    const bullet = (t) => P.push(para(run('•  ' + t), { ind: true, after: 40 }));
    if (m.summary) { H('Professional Summary'); line(m.summary); }
    if (m.comps.length) { H('Core Competencies'); line(m.comps.join(' · ')); }
    if (m.jobs.length) { H('Professional Experience'); m.jobs.forEach((j) => { P.push(para(run(j.title, { b: true }) + run([j.org, j.place].filter(Boolean).map((s) => ', ' + s).join('')) + (j.dates ? '<w:r><w:tab/></w:r>' + run(j.dates) : ''), { tab: true, before: 80, after: 20 })); if (j.context) P.push(para(run(j.context, { i: true, sz: 20 }), { after: 40 })); j.bullets.forEach(bullet); }); }
    if (m.edu.length) { H('Education'); m.edu.forEach((e) => { P.push(para(run(e.degree, { b: true }) + run([e.school, e.place].filter(Boolean).map((s) => ', ' + s).join('')) + (e.year ? '<w:r><w:tab/></w:r>' + run(e.year) : ''), { tab: true, after: 20 })); if (e.assess) P.push(para(run(e.assess, { i: true, sz: 20 }), { after: 40 })); }); }
    if (m.certs.length) { H('Certifications'); m.certs.forEach(([c, d]) => bullet(c + (d ? ', ' + d : ''))); }
    if (m.tools.length) { H('Technical Skills and Tools'); line(m.tools.join(' · ')); }
    if (m.langs.length) { H('Languages'); line(m.langs.join(' · ')); }
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${P.join('')}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1008" w:right="1080" w:bottom="1008" w:left="1080" w:header="576" w:footer="576" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  }
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="21"/><w:szCs w:val="21"/><w:lang w:val="en-CA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="60" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="ERHead"><w:name w:val="Resume Heading"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="444444"/></w:pBdr><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/></w:rPr></w:style></w:styles>`;
  function downloadDocx() {
    const m = resumeModel();
    const blob = zip([
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
      ['word/document.xml', documentXml(m)],
      ['word/styles.xml', STYLES],
      ['docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(m.name + ' Resume')}</dc:title><dc:creator>${x(m.name)}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`],
    ]);
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fileBase() + '.docx';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  // Compact file: strings live once in d.s; each list is a flat [stringIndex, count, …] array.
  function decode(d) { if (d.s) d.roles.forEach((r) => ['certs', 'tools', 'spec', 'soft', 'tasks', 'edu', 'exp', 'lang'].forEach((k) => { const a = r[k] || [], o = []; for (let i = 0; i < a.length; i += 2) o.push([d.s[a[i]], a[i + 1]]); r[k] = o; })); delete d.s; return d; }
  window.ER_RB_TEST = { findRoles: (q) => findRoles(q), setData: (d) => { DATA = decode(d); }, lintBullet, documentXml, resumeModel: () => resumeModel(), zip };

  root.innerHTML = '<p class="src">Loading…</p>';
  fetch(root.dataset.src || '/resume-builder-data.json').then((r) => r.json()).then((d) => { DATA = decode(d); render(); }).catch(() => { DATA = { roles: [], meta: {} }; render(); });
})();
