/* PHY 101 — site behaviour */
(function () {
  'use strict';
  var root = document.documentElement.dataset.depth === '1' ? '../' : '';
  var KEY = 'phy101.progress.v1';

  /* ---------- progress store ---------- */
  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function write(o) {
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
  }
  var prog = read();

  function lectureTotal() {
    return (window.PHY && window.PHY.lectures) ? window.PHY.lectures.length : 13;
  }
  function doneCount() {
    return Object.keys(prog).filter(function (k) { return prog[k]; }).length;
  }

  function paintProgress() {
    var total = lectureTotal(), done = doneCount();
    var fill = document.getElementById('overallFill');
    var cnt = document.getElementById('doneCount');
    var txt = document.getElementById('overallTxt');
    if (cnt) cnt.textContent = done;
    if (fill) fill.style.width = (total ? (100 * done / total) : 0) + '%';
    if (txt) {
      if (!done) txt.textContent = 'Nothing marked yet. Tick a lecture when you have been through it.';
      else if (done === total) txt.textContent = 'All ' + total + ' lectures marked done. That is the whole course.';
      else txt.textContent = done + ' of ' + total + ' done — ' + (total - done) + ' to go.';
    }
    document.querySelectorAll('.lcard').forEach(function (c) {
      var id = c.dataset.lec;
      c.classList.toggle('done', !!prog[id]);
      var f = c.querySelector('.lcard-bar .fill');
      if (f) f.style.width = prog[id] ? '100%' : '0';
    });
    document.querySelectorAll('.done-toggle').forEach(function (b) {
      var on = !!prog[b.dataset.lec];
      b.classList.toggle('on', on);
      b.textContent = on ? '✓ Done — tap to undo' : 'Mark as done';
      var lp = document.querySelector('.lec-progress');
      if (lp && lp.dataset.for === b.dataset.lec) {
        lp.querySelector('.fill').style.width = on ? '100%' : '0';
        lp.querySelector('.lec-progress-txt').textContent = on ? 'done' : 'not started';
      }
    });
    var cont = document.getElementById('continueBtn');
    if (cont && window.PHY) {
      var next = window.PHY.lectures.filter(function (l) { return !prog[l.id]; })[0];
      if (next) {
        cont.href = root + 'lecture/' + next.id + '.html';
        cont.textContent = (done ? 'Continue: ' : 'Start with ') + next.lab + ' · ' + next.t;
      } else if (done) {
        cont.textContent = 'All lectures done';
      }
    }
  }

  /* ---------- katex ---------- */
  function renderTex() {
    if (!window.katex) return;
    document.querySelectorAll('[data-tex]').forEach(function (el) {
      if (el.dataset.done) return;
      try {
        window.katex.render(el.dataset.tex, el, {
          displayMode: el.classList.contains('tex-display'),
          throwOnError: false,
          strict: false
        });
        el.dataset.done = '1';
      } catch (e) {}
    });
    document.querySelectorAll('.prose p').forEach(function (p) {
      if (p.dataset.texdone) return;
      if (p.innerHTML.indexOf('$') === -1) return;
      p.innerHTML = p.innerHTML.replace(/\$([^$]+)\$/g, function (m, tex) {
        try {
          return window.katex.renderToString(tex.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'),
            { throwOnError: false, strict: false });
        } catch (e) { return m; }
      });
      p.dataset.texdone = '1';
    });
  }

  /* ---------- delegated interactions ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;

    var doneBtn = t.closest('.done-toggle');
    if (doneBtn) {
      var id = doneBtn.dataset.lec;
      if (prog[id]) delete prog[id]; else prog[id] = Date.now();
      write(prog); paintProgress();
      return;
    }

    var rev = t.closest('.reveal');
    if (rev) {
      var card = rev.closest('.qcard');
      var ans = card.querySelector('.qcard-a');
      var open = ans.hidden === false;
      ans.hidden = open;
      rev.setAttribute('aria-expanded', String(!open));
      rev.textContent = open ? 'Show answer' : 'Hide answer';
      return;
    }

    var flash = t.closest('.flash');
    if (flash) { flash.classList.toggle('flipped'); return; }

    var chip = t.closest('.chip');
    if (chip) {
      var bar = chip.parentElement;
      bar.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      var f = chip.dataset.f;
      bar.dataset.active = f;
      if (bar.id === 'formulaFilter' || bar.id === 'cardFilter') {
        document.querySelectorAll('.fgroup').forEach(function (g) {
          g.classList.toggle('hide', f !== 'all' && g.dataset.course !== f);
        });
      }
      if (bar.id === 'searchFilter') { runSearch(); }
      return;
    }

    var sb = t.closest('.searchbtn');
    if (sb) { location.href = sb.dataset.goto; return; }

    var img = t.closest('.slide-fig img');
    if (img) { openLb(img.src); return; }
    if (t.classList.contains('lb')) { t.classList.remove('on'); }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var lb = document.querySelector('.lb');
      if (lb) lb.classList.remove('on');
    }
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
      var q = document.getElementById('q');
      if (q) { e.preventDefault(); q.focus(); }
    }
  });

  function openLb(src) {
    var lb = document.querySelector('.lb');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lb';
      lb.innerHTML = '<img alt="Slide, full size">';
      document.body.appendChild(lb);
    }
    lb.querySelector('img').src = src;
    lb.classList.add('on');
  }

  /* ---------- slide filter ---------- */
  var sf = document.getElementById('slideFilter');
  if (sf) {
    sf.addEventListener('input', function () {
      var q = sf.value.trim().toLowerCase();
      document.querySelectorAll('#slideList .slide').forEach(function (s) {
        s.classList.toggle('hide', q && s.textContent.toLowerCase().indexOf(q) === -1);
      });
    });
  }

  /* ---------- search ---------- */
  var qEl = document.getElementById('q');
  function norm(s) {
    return (s || '').toLowerCase()
      .replace(/[\u2010-\u2015]/g, '-')
      .replace(/[^\w\u00c0-\u024f\u0370-\u03ff\u2200-\u22ff\u00b0-\u00ff\s-]/g, ' ');
  }
  function terms(q) {
    return norm(q).split(/\s+/).filter(function (w) { return w.length > 1; });
  }
  function snip(text, ts) {
    var lower = text.toLowerCase(), at = -1;
    for (var i = 0; i < ts.length; i++) {
      var k = lower.indexOf(ts[i]);
      if (k !== -1 && (at === -1 || k < at)) at = k;
    }
    if (at === -1) at = 0;
    var start = Math.max(0, at - 90);
    var s = text.slice(start, start + 260).replace(/\s+/g, ' ');
    return (start > 0 ? '… ' : '') + s + '…';
  }
  function hl(s, ts) {
    var out = s.replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; });
    ts.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  function runSearch() {
    if (!qEl || !window.PHY) return;
    var box = document.getElementById('results');
    var hint = document.getElementById('hint');
    var q = qEl.value.trim();
    var filterBar = document.getElementById('searchFilter');
    var f = filterBar ? (filterBar.dataset.active || 'all') : 'all';
    if (!q) {
      box.innerHTML = '';
      if (hint) hint.hidden = false;
      return;
    }
    if (hint) hint.hidden = true;
    var ts = terms(q);
    if (!ts.length) { box.innerHTML = '<p class="empty">Type at least two letters.</p>'; return; }

    var byLec = {};
    window.PHY.lectures.forEach(function (l) { byLec[l.id] = l; });

    var slides = [], formulas = [], questions = [];
    window.PHY.slides.forEach(function (s) {
      var lec = byLec[s.l]; if (!lec) return;
      if (f !== 'all' && lec.c !== f) return;
      var low = s.t.toLowerCase(), score = 0, ok = true;
      for (var i = 0; i < ts.length; i++) {
        var c = low.split(ts[i]).length - 1;
        if (!c) { ok = false; break; }
        score += c * 3;
      }
      if (!ok) return;
      if (low.indexOf(q.toLowerCase()) !== -1) score += 12;
      var title = lec.t.toLowerCase();
      ts.forEach(function (t) { if (title.indexOf(t) !== -1) score += 14; });
      slides.push({ s: s, lec: lec, score: score });
    });
    window.PHY.formulas.forEach(function (fm) {
      var lec = byLec[fm.l]; if (!lec) return;
      if (f !== 'all' && lec.c !== f) return;
      var hay = (fm.n + ' ' + fm.x).toLowerCase();
      if (ts.every(function (t) { return hay.indexOf(t) !== -1; })) formulas.push({ fm: fm, lec: lec });
    });
    window.PHY.questions.forEach(function (qq) {
      var lec = byLec[qq.l]; if (!lec) return;
      if (f !== 'all' && lec.c !== f) return;
      var hay = (qq.q + ' ' + qq.a).toLowerCase();
      if (ts.every(function (t) { return hay.indexOf(t) !== -1; })) questions.push({ q: qq, lec: lec });
    });

    slides.sort(function (a, b) { return b.score - a.score; });
    var html = '';
    var total = slides.length + formulas.length + questions.length;
    html += '<p class="count">' + total + ' result' + (total === 1 ? '' : 's') + ' for “' + q.replace(/[<>&]/g, '') + '”</p>';
    if (!total) {
      html += '<p class="empty">Nothing matched. Try a shorter word, or check the spelling — the search covers the exact text of the slides.</p>';
      box.innerHTML = html; return;
    }
    if (formulas.length) {
      html += '<div class="rgroup"><p class="rgroup-h">Formulas</p>';
      formulas.slice(0, 8).forEach(function (r) {
        html += '<a class="rhit" href="' + root + 'lecture/' + r.lec.id + '.html#p' + r.fm.p + '">' +
          '<div class="rhit-top"><b>' + esc(r.lec.t) + '</b><span>· ' + r.lec.lab + '</span><span>· slide p.' + (r.fm.p || '') + '</span></div>' +
          '<p class="rhit-snip">' + hl(r.fm.n, ts) + '</p></a>';
      });
      html += '</div>';
    }
    if (questions.length) {
      html += '<div class="rgroup"><p class="rgroup-h">Questions</p>';
      questions.slice(0, 6).forEach(function (r) {
        html += '<a class="rhit" href="' + root + 'lecture/' + r.lec.id + '.html#questions">' +
          '<div class="rhit-top"><b>' + esc(r.lec.t) + '</b><span>· ' + r.lec.lab + '</span></div>' +
          '<p class="rhit-snip">' + hl(r.q.q.slice(0, 220), ts) + '</p></a>';
      });
      html += '</div>';
    }
    if (slides.length) {
      html += '<div class="rgroup"><p class="rgroup-h">Slides</p>';
      slides.slice(0, 40).forEach(function (r) {
        html += '<a class="rhit" href="' + root + 'lecture/' + r.lec.id + '.html#p' + r.s.p + '">' +
          '<div class="rhit-top"><b>' + esc(r.lec.t) + '</b><span>· ' + r.lec.lab + '</span><span>· slide p.' + r.s.p + '</span></div>' +
          '<p class="rhit-snip">' + hl(snip(r.s.t, ts), ts) + '</p></a>';
      });
      html += '</div>';
    }
    box.innerHTML = html;
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }); }

  if (qEl) {
    var t;
    qEl.addEventListener('input', function () { clearTimeout(t); t = setTimeout(runSearch, 90); });
    var params = new URLSearchParams(location.search);
    if (params.get('q')) { qEl.value = params.get('q'); }
    runSearch();
  }

  /* ---------- deep link to a slide ---------- */
  function focusSlide() {
    var h = location.hash;
    if (!/^#p\d+$/.test(h)) return;
    var el = document.querySelector(h);
    if (!el) return;
    el.classList.add('hit');
    el.scrollIntoView({ block: 'center' });
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    renderTex(); paintProgress(); focusSlide();
    var lp = document.querySelector('.lec-progress');
    if (lp) { /* marker so paintProgress can find it */ }
  });
  if (document.readyState !== 'loading') { renderTex(); paintProgress(); focusSlide(); }

  /* ---------- service worker ---------- */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(root + 'sw.js', { scope: root || './' }).catch(function () {});
    });
  }
})();
