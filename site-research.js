// site-research.jsx — what a research article's page does beyond being read.
//
// The page is static (scripts/gen-site-pages.js) and complete without this:
// its contents list, figures and tables are all in the HTML. This keeps the
// contents within reach as the reader moves down a long page, and lets the
// bars draw themselves as they arrive.
//   - from 1280px, a rail beside the text lists the sections and marks the one
//     being read; below that, a slim bar names it and links back to the
//     contents. Both appear once the contents list has scrolled away;
//   - with reduced motion, or without IntersectionObserver, bars are simply
//     there.
//
// Plain JavaScript (no JSX, no dependencies), loaded async.

(function () {
  function init() {
    var toc = document.querySelector('nav.art-toc');
    var body = document.querySelector('.art-body');
    if (!toc || !body) return;
    var links = Array.prototype.slice.call(toc.querySelectorAll('li a'));
    var heads = links.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    if (!links.length || heads.some(function (h) {
      return !h;
    })) return;
    toc.id = toc.id || 'contents';
    var rail = document.createElement('nav');
    rail.className = 'art-rail';
    rail.setAttribute('aria-label', 'Contents, beside the text');
    var title = document.createElement('p');
    title.textContent = 'On this page';
    var list = document.createElement('ol');
    var railLinks = links.map(function (a) {
      var li = document.createElement('li');
      var b = document.createElement('a');
      b.href = a.getAttribute('href');
      b.textContent = a.textContent;
      li.appendChild(b);
      list.appendChild(li);
      return b;
    });
    rail.appendChild(title);
    rail.appendChild(list);
    var bar = document.createElement('div');
    bar.className = 'art-bar';
    var name = document.createElement('span');
    var back = document.createElement('a');
    back.href = '#' + toc.id;
    back.textContent = 'Contents';
    bar.appendChild(name);
    bar.appendChild(back);
    body.appendChild(rail);
    body.appendChild(bar);
    var at = -1;
    var queued = false;
    function update() {
      queued = false;
      var on = toc.getBoundingClientRect().bottom < 0 && body.getBoundingClientRect().bottom > 420;
      rail.classList.toggle('is-on', on);
      bar.classList.toggle('is-on', on);
      var now = -1;
      for (var i = 0; i < heads.length; i++) if (heads[i].getBoundingClientRect().top < 140) now = i;
      if (now === at) return;
      if (at >= 0) railLinks[at].removeAttribute('aria-current');
      at = now;
      if (at >= 0) railLinks[at].setAttribute('aria-current', 'true');
      name.textContent = at >= 0 ? links[at].textContent : '';
    }
    function queue() {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    }
    addEventListener('scroll', queue, {
      passive: true
    });
    addEventListener('resize', queue);
    update();
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.remove('is-armed');
        io.unobserve(en.target);
      });
    }, {
      threshold: 0.15
    });
    Array.prototype.forEach.call(document.querySelectorAll('.fig[data-fig]'), function (f) {
      if (!f.querySelector('.fig-bar') || f.getBoundingClientRect().top < innerHeight) return;
      f.classList.add('is-armed');
      io.observe(f);
    });
    // Printing shows every bar, reached or not.
    addEventListener('beforeprint', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.is-armed'), function (f) {
        f.classList.remove('is-armed');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);else init();
})();
