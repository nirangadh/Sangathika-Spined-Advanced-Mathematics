// සංගතික · Sangathika · SAM. © 2026 Niranga Dharmaratna. MIT licence, see LICENSE.
// Small helpers for every page. They read what this browser already remembers and
// mark it on the page: lessons whose check you finished, and the lesson you opened last.
// Nothing is sent anywhere.
(function(){
'use strict';
function get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
var SLUG = /^[a-z0-9-]+$/;

/* the lesson strip: a dot on each lesson whose core check is done */
var leaf = document.documentElement.getAttribute('data-leaf');
function mark(){
  if (!leaf) return;
  var s = get('sam-progress-' + leaf), done = (s && s.lessons) || {};
  document.querySelectorAll('.midrib li a').forEach(function(a){
    var slug = (a.getAttribute('href') || '').replace(/\/$/, '').split('/').pop();
    var li = a.parentNode;
    if (done[slug] && done[slug].done && !li.classList.contains('done')){
      li.classList.add('done');
      var label = a.getAttribute('aria-label') + ', check done';
      a.setAttribute('aria-label', label); a.title = label;
    }
  });
}
mark();
document.addEventListener('sam:progress', mark);

/* the tree page: a link back to the lesson opened last */
var c = document.querySelector('[data-continue]'), last = get('sam-last');
if (c && last && SLUG.test(last.leaf || '') && SLUG.test(last.slug || '')){
  c.href = last.leaf + '/' + last.slug + '/';
  var t = c.querySelector('[data-title]');
  if (t) t.textContent = String(last.title || '').slice(0, 80);
  c.hidden = false;
}

/* the tree picture, where it scrolls sideways: start at the trunk */
var sc = document.querySelector('figure.tree .scroller');
if (sc && sc.scrollWidth > sc.clientWidth) sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
})();
