import { trackLab } from './learning-analytics';

// Progress belongs to the current tab. Only fixed goal IDs from the lesson
// markup enter analytics, never a title, command, URL parameter or snippet.
export function labProgress(panel:HTMLElement) {
  const id = panel.dataset.experiment!;
  const steps = [...panel.querySelectorAll<HTMLElement>('[data-step-code]')];
  const recap = panel.querySelector<HTMLElement>('[data-lab-recap]')!;
  const key = 'orbit:experiment:'+id;
  let misses = 0;
  const pending = () => steps.find(step=>!step.hasAttribute('data-done'));
  function restore() {
    try {
      const saved = sessionStorage.getItem(key)?.split(',');
      for (const step of steps) {
        if (saved?.includes(step.dataset.stepCode!)) step.setAttribute('data-done','');
      }
    } catch { /* Keep working in memory. */ }
    recap.hidden = Boolean(pending());
    if (!recap.hidden) panel.removeAttribute('data-stuck');
  }
  restore();
  window.addEventListener('pageshow',restore);
  panel.hidden = false;
  const exercise = panel.closest('#try-it, [data-lesson-lab], [data-studio]');
  exercise?.addEventListener('input',()=>{
    if (pending()) trackLab('lab_start',id);
  },{once:true});
  function attempt(code?:string) {
    if (!pending()) return;
    trackLab('lab_start',id);
    const step = steps.find(item=>item.dataset.stepCode===code);
    if (!step || step.hasAttribute('data-done')) {
      if (++misses===3) {
        panel.setAttribute('data-stuck','');
        trackLab('lab_retry',id,pending()!.dataset.stepCode);
      }
      return;
    }
    misses = 0;
    panel.removeAttribute('data-stuck');
    step.setAttribute('data-done','');
    try {
      sessionStorage.setItem(key,steps.filter(item=>item.hasAttribute('data-done')).map(item=>item.dataset.stepCode).join(','));
    } catch { /* No storage needed for feedback. */ }
    trackLab('lab_step',id,step.dataset.stepCode);
    if (!pending()) {
      recap.hidden = false;
      trackLab('lab_complete',id);
    }
  }
  function hint() {
    const step = pending();
    if (step) trackLab('lab_hint',id,step.dataset.stepCode);
  }
  return { attempt, hint };
}
