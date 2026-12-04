/* EvenRole site events for Google Tag Manager / GA4.
   Sends what people do (clicks, tool use, sign-ups, how far they scroll), never what they type,
   paste or upload: no names, emails, pasted links, resume or posting text. Every push carries the
   same keys so values never leak from one event into the next. */
(function () {
  var w = window, d = document;
  w.dataLayer = w.dataLayer || [];
  var KEYS = ['tool', 'mode', 'result', 'file_type', 'link_text', 'link_url', 'link_area', 'percent', 'seconds', 'choice'];
  function clip(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 80); }
  function track(name, p) {
    var o = { event: name, page_type: w.ER_PAGE_TYPE || '' };
    p = p || {};
    KEYS.forEach(function (k) { o[k] = p[k] == null || p[k] === '' ? undefined : clip(p[k], k === 'link_url' ? 120 : 80); });
    try { w.dataLayer.push(o); } catch (e) {}
  }
  w.erTrack = track;

  // ---- Clicks on links and buttons, classified by where they are and where they go.
  function area(el) {
    if (el.closest('header')) return 'menu';
    if (el.closest('footer')) return 'footer';
    if (el.closest('.toolpick')) return 'tool_picker';
    if (el.closest('.cta, .ctabox, [class*="cta"]')) return 'cta_box';
    if (el.closest('#out, [id^="out"]')) return 'results';
    if (el.closest('main')) return 'content';
    return 'page';
  }
  function cleanUrl(href) {
    try {
      var u = new URL(href, location.href);
      if (u.protocol === 'mailto:') return 'mailto';
      if (u.protocol === 'tel:') return 'tel';
      return (u.host === location.host ? '' : u.host) + u.pathname + (u.hash && u.host === location.host ? u.hash : '');
    } catch (e) { return ''; }
  }
  d.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a[href], button');
    if (!el) return;
    var text = clip(el.getAttribute('aria-label') || el.innerText || el.textContent, 60);
    if (el.tagName === 'A') {
      var href = el.getAttribute('href') || '', url = cleanUrl(href), ext = /^https?:/i.test(href) && el.host && el.host !== location.host;
      var base = { link_text: text, link_url: url, link_area: area(el) };
      if (/^\/waitlist|^\/join/.test(url)) return track('cta_click', base);
      if (/^mailto/.test(url)) return track('contact_click', base);
      if (ext) { base.result = /source/i.test(text) || el.closest('.src, .srclist, .official, .note') ? 'source' : 'outbound'; return track('outbound_click', base); }
      return track('nav_click', base);
    }
    // Buttons: tool runs are tracked by the tools themselves; here we count the rest.
    if (el.closest('.toolpick')) return; // tool_open below
    if (/^(go|goLink|goResume|goLetter|goReg)$/.test(el.id)) return;
    track('button_click', { link_text: text, link_area: area(el) });
  }, true);

  // ---- Free tools hub: which tool people open.
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.toolpick [role=tab]');
    if (b) track('tool_open', { tool: b.id.replace(/^tb-/, ''), link_area: 'tool_picker' });
  });
  // ---- Job market tool: the options people pick (fixed lists, nothing typed).
  d.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !/^jm(Field|Prov|City)$/.test(t.id)) return;
    var o = t.options && t.options[t.selectedIndex];
    track('tool_run', { tool: 'job_market', mode: t.id.slice(2).toLowerCase(), choice: o ? o.text : '' });
  });

  // ---- Scroll depth: 25, 50, 75 and 90% of the page, once each.
  var marks = [25, 50, 75, 90], hit = {};
  function onScroll() {
    var h = d.documentElement, max = h.scrollHeight - innerHeight;
    if (max < 200) return;
    var pc = Math.round((scrollY / max) * 100);
    marks.forEach(function (m) { if (pc >= m && !hit[m]) { hit[m] = 1; track('scroll_depth', { percent: m }); } });
  }
  addEventListener('scroll', function () { clearTimeout(onScroll.t); onScroll.t = setTimeout(onScroll, 150); }, { passive: true });

  // ---- Reading time on guides and content pages: 30 s, 60 s, 2 min, 5 min of visible time.
  var seen = 0, last = Date.now(), steps = [30, 60, 120, 300], done = {};
  setInterval(function () {
    var now = Date.now();
    if (d.visibilityState === 'visible') seen += (now - last) / 1000;
    last = now;
    steps.forEach(function (s) { if (seen >= s && !done[s]) { done[s] = 1; track('time_on_page', { seconds: s }); } });
  }, 5000);
})();
