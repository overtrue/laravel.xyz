import { getLocale,localize } from '../lib/locale';
import { passCount,questionCount } from '../lib/quiz-score';

const {t,href} = localize(getLocale(location.pathname));
const goals = document.querySelector<HTMLElement>('#milestones')!;
const badges = [...goals.querySelectorAll<HTMLButtonElement>('[data-goal]')];
let selected:HTMLButtonElement | undefined;

function selectGoal(current:HTMLButtonElement) {
  for (const badge of badges) badge.setAttribute('aria-pressed',String(current===badge));
  const earned = current.hasAttribute('data-earned');
  const study = current.dataset.goal==='lesson' || current.dataset.goal==='three';
  goals.querySelector('[data-goal-info]')!.textContent = (earned ? current.dataset.success : current.dataset.target)!;
  const link = goals.querySelector<HTMLAnchorElement>('[data-goal-link]')!;
  if (earned) {
    link.href = study ? '#course-progress' : '#quiz-record';
    link.querySelector('span')!.textContent = study ? t('My lessons','查看已学课时') : t('My scores','查看闯关战绩');
  } else {
    link.href = study ? document.querySelector<HTMLAnchorElement>('[data-resume-link]')!.href : href('/challenges/');
    link.querySelector('span')!.textContent = study ? t('Continue learning','继续学习') : t('Pick a challenge','选择关卡');
  }
}
for (const badge of badges) badge.addEventListener('click',()=>{ selected=badge; selectGoal(badge); });

export function showMilestones(lessons:number,bestHits:number) {
  const progress = [[lessons,1],[lessons,3],[bestHits,passCount],[bestHits,questionCount]];
  badges.forEach((badge,i)=>{
    const [value,target] = progress[i];
    badge.toggleAttribute('data-earned',value >= target);
    badge.querySelector('small')!.textContent = value >= target ? t('✓ Earned','✓ 已获得') : value+' / '+target;
  });
  const earned = badges.filter(b=>b.hasAttribute('data-earned')).length;
  goals.querySelector('[data-earned-count]')!.textContent = earned+' / '+badges.length;
  selectGoal(selected ?? badges.find(b=>!b.hasAttribute('data-earned')) ?? badges.at(-1)!);
  goals.hidden = false;
}
