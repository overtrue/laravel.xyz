import { getLocale,localize } from '../lib/locale';
const {t} = localize(getLocale(location.pathname));

// Work on a separate set of buttons. Practice never submits a graded answer.
export function prepareCorrections(result:HTMLElement, missed:HTMLElement[], key:string) {
  const panel = result.querySelector<HTMLDetailsElement>('[data-corrections]')!;
  const area = panel.querySelector<HTMLElement>('[data-missed]')!;
  const count = panel.querySelector<HTMLElement>('[data-practice-count]')!;
  panel.hidden = !missed.length;
  panel.open = false;
  area.replaceChildren();
  if (!missed.length) return;
  function show(index:number) {
    const stage = missed[index];
    const title = document.createElement('h3');
    title.textContent = stage.querySelector('h2')!.textContent;
    title.tabIndex = -1;
    area.replaceChildren(title);
    const code = stage.querySelector('pre');
    if (code) area.append(code.cloneNode(true));
    const status = document.createElement('p');
    status.role = 'status';
    count.textContent = index+' / '+missed.length;
    for (const label of stage.querySelectorAll('label')) {
      const pick = document.createElement('button');
      pick.type = 'button';
      pick.value = label.querySelector('input')!.value;
      pick.textContent = label.querySelector('span')!.textContent;
      pick.addEventListener('click',()=>{
        const correct = pick.value === key[Number(stage.dataset.question)];
        pick.dataset.right = String(correct);
        pick.textContent = (correct ? '✓ ' : '× ')+pick.textContent;
        pick.disabled = true;
        if (!correct) {
          status.textContent = t('Try another answer.','再想想，换个选项试试。');
          area.querySelector<HTMLButtonElement>('button:enabled')?.focus();
          return;
        }
        for (const option of area.querySelectorAll('button')) option.disabled = true;
        const done = index+1 === missed.length;
        count.textContent = (index+1)+' / '+missed.length;
        status.textContent = (done ? t('All fixed! ','错题全部订正！') : t('Correct! ','答对了！')) + stage.querySelector('[data-explanation] p')!.textContent;
        const next = document.createElement('button');
        next.type = 'button';
        next.dataset.more = '';
        next.textContent = done ? t('Back to results','返回成绩') : t('Next missed question','下一道错题');
        next.addEventListener('click',()=>{
          if (!done) { show(index+1); return; }
          panel.open = false;
          panel.querySelector('summary')!.focus();
        });
        area.append(next);
        next.focus();
      });
      area.append(pick);
    }
    area.append(status);
    if (index) title.focus();
  }
  show(0);
  if (location.hash === '#corrections') {
    panel.open = true;
    panel.scrollIntoView({block:'start'});
  }
}
