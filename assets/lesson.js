// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// Shared behaviour for every lesson page. All teaching text is already in the HTML:
// this script only reveals, hides, checks and remembers. Progress is kept in this
// browser only, under one key per leaf, and is never sent anywhere.
// Stored under sam-progress-<leaf>: one entry per challenge, keyed by the lesson's slug and the
// challenge's place on the page ("span/1"), and "lessons", which holds for each lesson the check
// answers given and whether its core check is done. Nothing is keyed by a lesson's number,
// so renumbering a leaf never moves a learner's progress onto another lesson.
(function(){
'use strict';

/* ---------- storage, guarded: private windows and blocked storage simply forget ---------- */
var leaf = document.documentElement.getAttribute('data-leaf') || 'site';
var KEY = 'sam-progress-' + leaf;
function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
function save(s){ try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

/* ---------- this lesson's record ---------- */
var state = load();
var slug = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).pop() || 'lesson';
var lessons = state.lessons || (state.lessons = {});
var rec = lessons[slug] || (lessons[slug] = { a: {} });
if (!rec.a) rec.a = {};
var h1 = document.querySelector('h1');
/* the tree page's Continue link names the numbered lesson opened last; a fruit, at
   <leaf>/applications/<slug>/, is not a numbered lesson, so it leaves that link alone */
var isFruit = location.pathname.split('/').indexOf('applications') >= 0;
if (!isFruit) try { localStorage.setItem('sam-last', JSON.stringify({ leaf: leaf, slug: slug, title: h1 ? h1.textContent.trim() : '' })); } catch (e) {}

/* check questions carry data-check="1" to "6" and sit at the end of the layer they test.
   The tally in #check counts them across the page. The core check is done when every
   check question outside a closed-by-default layer (details.deeper) has an answer. */
var checks = Array.prototype.slice.call(document.querySelectorAll('.q[data-check]'));
var tallyEl = document.querySelector('[data-check-score]');
function tally(){
  var answered = 0, right = 0, core = 0, coreDone = 0;
  checks.forEach(function(q){
    var r = rec.a[q.getAttribute('data-check')], isCore = !q.closest('details.deeper');
    if (isCore) core++;
    if (r){ answered++; if (r[1]) right++; if (isCore) coreDone++; }
  });
  if (tallyEl) tallyEl.textContent = answered
    ? (answered + ' of ' + checks.length + ' check questions answered, ' + right + ' right on the first try.')
    : (tallyEl.getAttribute('data-empty') || '');
  if (core && coreDone === core && !rec.done){
    rec.done = true; save(state);
    try { document.dispatchEvent(new Event('sam:progress')); } catch (e) {}
  }
}

/* ---------- theme toggle ---------- */
var tb = document.getElementById('themeBtn'), root = document.documentElement;
function cur(){ var t = root.getAttribute('data-theme'); if (t) return t; return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
function paint(){ if (!tb) return; var d = cur() === 'dark'; tb.textContent = d ? 'Light' : 'Dark'; tb.setAttribute('aria-pressed', d ? 'true' : 'false'); }
if (tb){ tb.addEventListener('click', function(){ var n = cur() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-theme', n); try { localStorage.setItem('sam-theme', n); } catch (e) {} paint(); }); paint(); }

/* ---------- choice questions ----------
   <div class="q"> ... <div class="opts"><button class="opt" data-correct> ... </div><p class="fb" hidden>explanation</p></div>
   Groups (warm-up, sorting plate, quiz) are any element with data-group; its score line is [data-score] inside it. */
function verdict(ok, group){
  var labels = (group && group.getAttribute('data-labels') || 'Right.|Not quite.').split('|');
  return '<b class="' + (ok ? 'r' : 'w') + '">' + (ok ? labels[0] : labels[1]) + '</b> ';
}
document.querySelectorAll('[data-group]').forEach(function(group){
  var qs = group.querySelectorAll('.q'), first = [];
  var scoreEl = group.querySelector('[data-score]');
  function score(){
    if (!scoreEl) return;
    var answered = first.filter(function(x){ return x !== undefined; }).length;
    var right = first.filter(function(x){ return x === true; }).length;
    scoreEl.textContent = answered ? (answered + ' of ' + qs.length + ' answered, ' + right + ' right on the first try.') : scoreEl.getAttribute('data-empty') || '';
  }
  qs.forEach(function(q, i){
    var fb = q.querySelector('.fb'), body = fb ? fb.innerHTML : '';
    var opts = Array.prototype.slice.call(q.querySelectorAll('.opt')), n = q.getAttribute('data-check');
    function show(b){
      var ok = b.hasAttribute('data-correct');
      opts.forEach(function(x){ x.classList.remove('right', 'wrong'); });
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok && group.hasAttribute('data-show-right')){ var r = q.querySelector('.opt[data-correct]'); if (r) r.classList.add('right'); }
      if (fb){ fb.innerHTML = verdict(ok, group) + body; fb.hidden = false; }
      return ok;
    }
    opts.forEach(function(b, k){
      b.type = 'button';
      b.addEventListener('click', function(){
        var ok = show(b);
        if (first[i] === undefined) first[i] = ok;
        if (n){ rec.a[n] = [k, rec.a[n] ? rec.a[n][1] : ok]; save(state); tally(); }
        score();
      });
    });
    /* a check answer given on an earlier visit is shown again */
    if (n && rec.a[n] && opts[rec.a[n][0]]){ show(opts[rec.a[n][0]]); first[i] = rec.a[n][1]; }
  });
  var reset = group.querySelector('[data-reset]');
  if (reset) reset.addEventListener('click', function(){
    first = [];
    qs.forEach(function(q){ var n = q.getAttribute('data-check'); if (n) delete rec.a[n]; });
    save(state); tally();
    qs.forEach(function(q){ q.querySelectorAll('.opt').forEach(function(x){ x.classList.remove('right', 'wrong'); }); var fb = q.querySelector('.fb'); if (fb) fb.hidden = true; });
    score();
  });
  score();
});

tally();

/* ---------- depth on demand ----------
   <details class="deeper"> holds a commentary layer. A link or an address that points
   inside a closed one opens it first. One button opens them all and remembers the choice. */
var deepers = Array.prototype.slice.call(document.querySelectorAll('details.deeper'));
function openFor(id){
  var t = id && document.getElementById(id), opened = false;
  for (var el = t; el; el = el.parentElement){
    if (el.tagName === 'DETAILS' && el.classList.contains('deeper') && !el.open){ el.open = true; opened = true; }
  }
  if (opened) t.scrollIntoView();
}
/* a link made before a leaf was renumbered: plate-2-3 on the lesson that is now number 3 means that lesson's third plate */
function renumbered(id){
  var m = /^(plate|challenge)-\d+-(\d+)$/.exec(id);
  if (!m || document.getElementById(id)) return id;
  var el = document.querySelector('[id^="' + m[1] + '-"][id$="-' + m[2] + '"]');
  return el ? el.id : id;
}
function fromHash(){
  try {
    var id = decodeURIComponent(location.hash.slice(1)), now = renumbered(id);
    if (now !== id){ location.replace('#' + now); return; }
    openFor(id);
  } catch (e) {}
}
window.addEventListener('hashchange', fromHash);
document.addEventListener('click', function(e){
  var a = e.target.closest && e.target.closest('a[href^="#"]');
  if (a) openFor(a.getAttribute('href').slice(1));
});
var allBtn = document.querySelector('[data-open-layers]');
function paintAll(){
  if (!allBtn) return;
  var open = deepers.length > 0 && deepers.every(function(d){ return d.open; });
  allBtn.setAttribute('aria-pressed', String(open));
  allBtn.textContent = open ? (allBtn.getAttribute('data-on') || 'Close the deeper layers') : (allBtn.getAttribute('data-off') || 'Open every layer');
}
if (allBtn){
  allBtn.setAttribute('data-off', allBtn.textContent);
  allBtn.hidden = deepers.length === 0;
  allBtn.addEventListener('click', function(){
    var open = allBtn.getAttribute('aria-pressed') !== 'true';
    deepers.forEach(function(d){ d.open = open; });
    try { if (open) localStorage.setItem('sam-layers', 'open'); else localStorage.removeItem('sam-layers'); } catch (e) {}
    paintAll();
  });
}
deepers.forEach(function(d){ d.addEventListener('toggle', paintAll); });
try { if (localStorage.getItem('sam-layers') === 'open') deepers.forEach(function(d){ d.open = true; }); } catch (e) {}
fromHash(); paintAll();

/* ---------- reveal toggles: a button with data-reveal="selector" swaps .hid and .ans inside the target ---------- */
document.querySelectorAll('[data-reveal]').forEach(function(btn){
  var on = btn.getAttribute('data-on') || 'Hide', off = btn.textContent;
  btn.addEventListener('click', function(){
    var show = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(show)); btn.textContent = show ? on : off;
    document.querySelectorAll(btn.getAttribute('data-reveal')).forEach(function(el){
      var h = el.querySelector('.hid'), a = el.querySelector('.ans');
      if (h) h.hidden = show; if (a) a.hidden = !show;
    });
  });
});

/* ---------- challenges ----------
   <article class="challenge" id="challenge-N-K" data-level="seed|branch|canopy" data-answer="12" data-mode="number|set|ordered|text">
   number compares the first number, set compares every number in any order, ordered compares every
   number in its place (coordinates), text accepts any committed answer.
   A form.commit, three details.hint, a details.solution[hidden] and p.result[hidden].
   Hints open in order; the solution appears only after an answer is committed. */
document.querySelectorAll('.challenge').forEach(function(ch){
  var id = slug + '/' + ch.id.replace(/^challenge-\d+-/, ''), st = state[id] || (state[id] = { hints: 0, committed: false, solved: false });
  var hints = Array.prototype.slice.call(ch.querySelectorAll('details.hint'));
  var count = ch.querySelector('.hint-count'), sol = ch.querySelector('details.solution');
  var form = ch.querySelector('form.commit'), res = ch.querySelector('.result');
  var input = form && form.querySelector('input, textarea');
  function paintHints(){
    hints.forEach(function(h, i){ h.hidden = i > st.hints; if (i < st.hints) h.open = h.open || false; });
    if (count) count.textContent = 'Hints used: ' + st.hints + ' of ' + hints.length;
  }
  hints.forEach(function(h, i){
    h.addEventListener('toggle', function(){
      if (h.open && i + 1 > st.hints){ st.hints = i + 1; save(state); paintHints(); }
    });
  });
  function nums(s){ return (String(s).replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number); }
  function check(v){
    var mode = ch.getAttribute('data-mode') || 'text', ans = ch.getAttribute('data-answer');
    if (mode === 'text' || ans === null) return null;
    var got = nums(v), want = nums(ans), tol = parseFloat(ch.getAttribute('data-tolerance') || '0.01');
    if (mode === 'number') return got.length > 0 && Math.abs(got[0] - want[0]) <= tol;
    if (mode === 'ordered'){
      return got.length === want.length && got.every(function(g, i){ return Math.abs(g - want[i]) <= tol; });
    }
    if (mode === 'set'){
      if (got.length !== want.length) return false;
      got.sort(function(a, b){ return a - b; }); want.sort(function(a, b){ return a - b; });
      return got.every(function(g, i){ return Math.abs(g - want[i]) <= tol; });
    }
    return null;
  }
  function showResult(ok){
    if (!res) return;
    res.hidden = false;
    if (ok === true){ res.className = 'result ok'; res.textContent = 'That matches. Read the solution to check your route as well as your answer.'; }
    else if (ok === false){ res.className = 'result no'; res.textContent = 'That does not match. You can try again, open a hint, or read the solution and find where the routes part.'; }
    else { res.className = 'result done'; res.textContent = 'Committed. Now compare your reasoning with the solution.'; }
  }
  if (form) form.addEventListener('submit', function(e){
    e.preventDefault();
    var v = input ? input.value.trim() : '';
    if (!v){ if (input) input.focus(); return; }
    var ok = check(v);
    st.committed = true; if (ok === true) st.solved = true; save(state);
    showResult(ok);
    if (sol) sol.hidden = false;
  });
  if (sol) sol.hidden = !st.committed;   /* a commit made on an earlier visit keeps the solution open */
  paintHints();
});
save(state);
})();
