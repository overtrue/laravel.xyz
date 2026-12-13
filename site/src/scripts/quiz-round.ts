import { activeAccount, getDraft, pending, readValue, writeValue } from './activity';
import { synchronize, syncState } from './account-sync';
import { bestScore, keepBest, nextStop, type Stop } from './quiz-progress';
import { getLocale, localize } from '../lib/locale';
import { encodeDraft, passCount, points, questionCount, type Draft } from '../lib/quiz-score';
import { prepareCorrections } from './corrections';
import { isDone } from './learning';
import { learningStarts, starterTasks } from '../data/roadmap';
import { trackChallengeResult } from './learning-analytics';

const fresh = (attempt = 1):Draft => ({attempt,index:0, answers:[]});
const {t,href} = localize(getLocale(location.pathname));
for (const root of document.querySelectorAll<HTMLElement>('[data-quiz]')) {
  const id = root.dataset.quiz!, key = root.dataset.key!;
  const quizBase = root.dataset.quizBase || '/challenges/';
  const stops:Stop[] = JSON.parse(root.dataset.stops!);
  const find = <T extends HTMLElement = HTMLElement>(selector:string) => root.querySelector<T>(selector)!;
  const stages = [...root.querySelectorAll<HTMLElement>('[data-question]')];
  const result = find('[data-result-screen]'), warning = find('[data-save-warning]');
  let actor = activeAccount(), draft = getDraft(id) ?? fresh();
  const status = find('[data-round-sync]');
  const retry = find<HTMLButtonElement>('[data-round-retry]');
  let saveFailed = false;
  function showSync() {
    const offline = syncState() === 'offline';
    const waiting = actor && (syncState() === 'syncing' || pending(actor).has('round:'+id));
    const state = saveFailed ? 'error' : !actor ? 'guest' : offline ? 'offline' : waiting ? 'saving' : 'saved';
    const labels = {
      guest:draft.answers.length ? t('Saved in this browser','已保存到本机') : t('Saves in this browser','自动保存在本机'),
      error:t('Could not save progress','进度保存失败'),
      offline:t('Offline · saved locally','离线 · 已保存在本机'),
      saving:t('Syncing…','同步中…'),
      saved:t('Synced across devices','已同步到账号'),
    };
    status.hidden = false;
    status.dataset.state = state;
    status.querySelector('[role=status]')!.textContent = labels[state];
    retry.hidden = state !== 'offline' && state !== 'error';
    status.querySelector('a')!.hidden = !!actor || saveFailed;
  }
  retry.addEventListener('click',()=>{
    if (actor !== activeAccount()) { sync(); return; }
    if (saveFailed) remember();
    if (actor) void synchronize();
  });
  window.addEventListener('orbit:sync-status',showSync);
  const right = (index:number) => draft.answers[index] === Number(key[index]);
  const score = () => draft.answers.filter((_,i) => right(i)).length;
  function remember() {
    saveFailed = !writeValue('round:'+id,encodeDraft(draft));
    if (!saveFailed) window.dispatchEvent(new Event('orbit:round-progress'));
    showSync();
  }
  function shuffleOptions() {
    for (const field of root.querySelectorAll('fieldset')) {
      const labels = [...field.querySelectorAll('label')];
      for (let i=labels.length-1; i>0; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [labels[i],labels[j]] = [labels[j],labels[i]];
      }
      labels.forEach((label,index) => label.querySelector('input')!.setAttribute('aria-keyshortcuts',String(index+1)));
      field.append(...labels);
    }
  }
  function refreshRecord() {
    const best = bestScore(id,key);
    find('[data-personal-best]').textContent = best === null ? '—' : points(best) + ' / 100';
    if (draft.index !== questionCount) return;
    const link = find<HTMLAnchorElement>('[data-next-round]');
    link.hidden = score() < passCount;
    if (!link.hidden) {
      if (id === 'starter') {
        const task = starterTasks.find(slug=>!isDone(slug));
        const api = learningStarts[0].next;
        link.href = href(task ? '/learn/'+task+'/' : api.url);
        link.querySelector('span')!.textContent = task ? t('Continue the starter path','继续入门路线') : api[getLocale(location.pathname)];
        return;
      }
      const next = nextStop(stops,id);
      link.href = next ? href(quizBase+next.id+'/') : href(quizBase);
      link.querySelector('span')!.textContent = next ? t('Next round · ','下一关 · ') + next.title : t('View challenge trail','查看闯关全程');
    }
  }
  function render(focus = false) {
    const hits = score();
    find('[data-round-score]').textContent = String(points(hits));
    const finished = draft.index === stages.length;
    const needed = passCount-hits;
    const left = questionCount-draft.answers.length;
    find('[data-target]').textContent = needed <= 0 ? t('Pass mark reached','已达到通关分数') :
      needed > left ? t(hits+' correct · '+left+' left', '已答对 '+hits+' 题 · 还剩 '+left+' 题') :
      t(needed+' more correct to pass','再答对 '+needed+' 题即可过关');
    result.hidden = !finished;
    stages[draft.index]?.querySelectorAll<HTMLElement>('.answer-track i').forEach((bar,i)=>{
      bar.dataset.state = i < draft.answers.length ? (right(i) ? 'correct' : 'wrong') : i === draft.index ? 'active' : 'waiting';
    });
    for (const [i,stage] of stages.entries()) {
      const answered = i < draft.answers.length;
      const signal = root.querySelector<HTMLElement>('[data-signal="'+i+'"]');
      if (signal) signal.dataset.state = answered ? (right(i) ? 'correct' : 'wrong') : i === draft.index ? 'active' : 'waiting';
      stage.hidden = draft.index !== i;
      if (stage.hidden) continue;
      const hint = stage.querySelector('details');
      if (hint) { hint.hidden = answered; if (answered) hint.open = false; }
      const field = stage.querySelector('fieldset')!;
      field.disabled = answered;
      for (const radio of field.querySelectorAll('input')) {
        const value = Number(radio.value), label = radio.closest('label')!;
        radio.checked = answered && draft.answers[i] === value;
        const state = answered && value === Number(key[i]) ? 'correct' : radio.checked ? 'wrong' : '';
        label.dataset.choice = state;
        label.querySelector('small')!.textContent = state === 'correct' ? t('Correct','正确答案') : state === 'wrong' ? t('Your choice','你的选择') : '';
      }
      const submit = stage.querySelector<HTMLButtonElement>('[type=submit]')!;
      submit.hidden = answered; submit.disabled = true;
      const feedback = stage.querySelector<HTMLElement>('[data-explanation]')!;
      feedback.hidden = !answered;
      stage.querySelector<HTMLElement>('[data-advance]')!.hidden = !answered;
      if (answered) {
        feedback.dataset.correct = String(right(i));
        feedback.querySelector('h3')!.textContent = right(i) ? t('Correct · +'+points(1)+' points','答对了 · +'+points(1)+' 分') : t('Why this answer missed','错题解析');
      }
      if (focus) {
        (answered ? feedback.querySelector('h3') : stage.querySelector('h2'))!.focus({preventScroll:true});
        if (answered) stage.querySelector('[data-advance]')!.scrollIntoView({block:'nearest'});
        else stage.scrollIntoView({block:'start'});
      }
    }
    if (finished) {
      const passed = hits >= passCount;
      result.dataset.passed = String(passed);
      result.dataset.perfect = String(hits === questionCount);
      prepareCorrections(result,stages.filter((_,i)=>!right(i)),key);
      const heading = find('#result-title');
      heading.textContent = hits === questionCount ? t('A perfect round.','满分通关！') : passed ? t('Round cleared.','闯关成功！') : t('Let’s review.','先练练错题');
      const detail = t(hits+' of '+questionCount+' correct · '+points(hits)+'/100.', '答对 '+hits+' / '+questionCount+' 题，本轮 '+points(hits)+' 分。');
      find('[data-result-detail]').textContent = detail + (passed ? '' : t(' Get '+(passCount-hits)+' more right to clear this round.','再答对 '+(passCount-hits)+' 题即可过关。'));
      find('[data-review]').hidden = hits === questionCount;
      for (const item of result.querySelectorAll<HTMLElement>('[data-review-for]')) {
        item.hidden = item.dataset.reviewFor!.split(' ').every(n => right(Number(n)));
      }
      const recap = find<HTMLDetailsElement>('[data-round-review]');
      recap.open = false;
      recap.querySelector('ol')!.replaceChildren(...stages.map((stage, i) => {
        const item = document.createElement('li');
        item.dataset.correct = String(right(i));
        const title = document.createElement('strong');
        title.textContent = stage.querySelector('h2')!.textContent;
        item.append(title);
        const code = stage.querySelector('pre');
        if (code) item.append(code.cloneNode(true));
        const choice = (value:number) => stage.querySelector('input[value="'+value+'"] + span')!.textContent;
        if (!right(i)) {
          const missed = document.createElement('p');
          missed.textContent = t('You chose: ', '你的选择：') + choice(draft.answers[i]);
          item.append(missed);
        }
        const answer = document.createElement('b');
        answer.textContent = (right(i) ? t('✓ Correct: ', '✓ 答对了：') : t('Correct answer: ', '正确答案：')) + choice(Number(key[i]));
        item.append(answer, stage.querySelector('[data-explanation] p')!.cloneNode(true));
        return item;
      }));
      if (focus) {
        heading.focus({preventScroll:true});
        find('.quiz-board').scrollIntoView({block:'start'});
      }
    }
    refreshRecord();
  }
  async function saveRound() {
    if (draft.answers.length !== questionCount) return;
    const scope = actor, sheet = 'v1:' + draft.answers.join('');
    const saved = await keepBest(id,key,sheet).catch(() => false);
    if (scope === actor) { warning.hidden = saved; refreshRecord(); }
  }
  document.addEventListener('keydown',event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const stage = stages[draft.index];
    const target = event.target;
    if (!stage || !(target instanceof HTMLElement) || document.querySelector('dialog[open]')) return;
    if (target !== document.body && (!stage.contains(target) || !target.matches('h2,h3,input[type=radio]'))) return;
    const form = stage.querySelector('form')!;
    if (/^[123]$/.test(event.key) && draft.answers.length === draft.index) {
      const choice = form.querySelectorAll('input')[Number(event.key)-1];
      event.preventDefault();
      choice.focus();
      choice.click();
    } else if (event.key === 'Enter' && draft.answers.length > draft.index) {
      event.preventDefault();
      stage.querySelector<HTMLButtonElement>('[data-advance]')!.click();
    } else if (event.key === 'Enter' && form.querySelector('input:checked')) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  for (const [index,stage] of stages.entries()) {
    const form = stage.querySelector('form')!;
    const button = form.querySelector('button')!;
    form.addEventListener('change',() => {
      button.disabled = !form.querySelector('input:checked');
      if (!button.disabled && matchMedia('(max-width:680px)').matches && button.getBoundingClientRect().bottom > innerHeight) {
        button.scrollIntoView({block:'nearest'});
      }
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      if (actor !== activeAccount()) { sync(); return; }
      const choice = form.querySelector<HTMLInputElement>('input:checked');
      if (!choice || draft.index !== index || draft.answers.length !== index) return;
      draft.answers.push(Number(choice.value)); remember(); render(true);
      if (draft.answers.length === questionCount) {
        void saveRound();
        trackChallengeResult(score());
      }
    });
    stage.querySelector('[data-advance]')!.addEventListener('click',() => {
      if (actor !== activeAccount()) { sync(); return; }
      if (draft.index !== index || draft.answers.length !== index+1) return;
      draft.index++; remember(); render(true);
    });
  }
  find('[data-replay]').addEventListener('click',() => {
    if (actor !== activeAccount()) { sync(); return; }
    if (location.hash === '#corrections') history.replaceState(null,'',location.pathname+location.search);
    draft = fresh(draft.attempt+1); warning.hidden = true; shuffleOptions(); remember(); render(true);
  });
  function sync() {
    const next = activeAccount();
    const saved = getDraft(id);
    const changed = next !== actor;
    if (changed || (saved && encodeDraft(saved) !== encodeDraft(draft) && !saveFailed)) {
      actor = next;
      draft = saved ?? fresh();
      saveFailed = false;
      warning.hidden = true;
      shuffleOptions();
      render();
      void saveRound();
    } else refreshRecord();
    showSync();
  }
  if (actor && draft.answers.length && !readValue('round:'+id)) remember();
  shuffleOptions();
  find('[data-play]').hidden = false;
  render();
  showSync();
  void saveRound();
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',sync);
  window.addEventListener('orbit:activity',sync);
}
