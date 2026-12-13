const contents = document.querySelector<HTMLElement>('.article-toc')!;
const panel = contents.querySelector('details')!;
const summary = panel.querySelector('summary')!;
const caption = summary.querySelector('span')!;
const position = summary.querySelector('small')!;
const title = caption.textContent;
const desktop = matchMedia('(min-width:801px)');
const sections = [...contents.querySelectorAll('a')].map(link => ({
  link, section:document.getElementById(decodeURIComponent(link.hash.slice(1)))
})).filter(item=>item.section);

function fitContents() {
  panel.open = desktop.matches;
  caption.textContent = desktop.matches ? title : contents.querySelector('[aria-current]')?.textContent ?? title;
}
function highlight() {
  const threshold = Math.max(104, innerHeight * .19);
  const current = sections.findLast(item => item.section!.getBoundingClientRect().top <= threshold) ?? sections[0];
  const previous = contents.querySelector('[aria-current]');
  if (previous !== current?.link) {
    previous?.removeAttribute('aria-current');
    current?.link.setAttribute('aria-current','location');
    if (current) {
      position.hidden = false;
      position.textContent = (sections.indexOf(current)+1)+' / '+sections.length;
      if (!desktop.matches) caption.textContent = current.link.textContent;
    }
    if (current && desktop.matches) {
      const nav = contents.querySelector('nav')!;
      const bounds = nav.getBoundingClientRect();
      const active = current.link.getBoundingClientRect();
      if (active.bottom > bounds.bottom) nav.scrollTop += active.bottom - bounds.bottom;
      if (active.top < bounds.top) nav.scrollTop -= bounds.top - active.top;
    }
  }
}
panel.addEventListener('click',event=>{
  if (!desktop.matches && event.target instanceof Element && event.target.closest('a')) panel.open = false;
});
panel.addEventListener('keydown',event=>{
  if (event.key==='Escape' && panel.open) { panel.open=false; summary.focus(); }
});
document.addEventListener('pointerdown',event=>{
  if (!desktop.matches && event.target instanceof Node && !panel.contains(event.target)) panel.open = false;
});
fitContents();
desktop.addEventListener('change',fitContents);
highlight();
window.addEventListener('pageshow',highlight);
window.addEventListener('resize',highlight);
window.addEventListener('scroll',highlight,{passive:true});
