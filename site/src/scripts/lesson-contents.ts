const contents = document.querySelector<HTMLElement>('.article-toc')!;
const panel = contents.querySelector('details');
const desktop = matchMedia('(min-width:801px)');
const sections = [...contents.querySelectorAll('a')].map(link => ({
  link, section:document.getElementById(decodeURIComponent(link.hash.slice(1)))
})).filter(item=>item.section);

function fitContents() {
  if (panel) panel.open = desktop.matches;
}
function highlight() {
  const threshold = Math.max(104, innerHeight * .19);
  const current = sections.findLast(item => item.section!.getBoundingClientRect().top <= threshold) ?? sections[0];
  const previous = contents.querySelector('[aria-current]');
  if (previous !== current?.link) {
    previous?.removeAttribute('aria-current');
    current?.link.setAttribute('aria-current','location');
    if (current && desktop.matches) {
      const nav = contents.querySelector('nav')!;
      const bounds = nav.getBoundingClientRect();
      const active = current.link.getBoundingClientRect();
      if (active.bottom > bounds.bottom) nav.scrollTop += active.bottom - bounds.bottom;
      if (active.top < bounds.top) nav.scrollTop -= bounds.top - active.top;
    }
  }
}
fitContents();
desktop.addEventListener('change',fitContents);
highlight();
window.addEventListener('pageshow',highlight);
window.addEventListener('resize',highlight);
window.addEventListener('scroll',highlight,{passive:true});
