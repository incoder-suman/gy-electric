/* GY ELECTRIC — boot flags (loaded in <head>, must stay tiny and synchronous)
   - .js            : JavaScript available
   - .is-preloading : show branded preloader (pages with data-preloader, first visit per session)
   - .is-entering   : page reached via an animated internal transition
   Safety: if scripts fail, every flag is cleared and content shown after 4s. */
(function (d) {
  var cl = d.documentElement.classList;
  cl.add('js');
  try {
    var s = window.sessionStorage;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && d.documentElement.hasAttribute('data-preloader') && !s.getItem('gy-visited')) cl.add('is-preloading');
    else if (!reduce && s.getItem('gy-transition')) cl.add('is-entering');
    s.removeItem('gy-transition');
  } catch (e) { /* storage blocked: skip preloader/transition */ }
  setTimeout(function () {
    cl.remove('is-entering', 'is-preloading');
    if (!cl.contains('anim-ready')) cl.add('no-anim');
  }, 4000);
})(document);
