import type { LearningContext } from '../lib/learning-context';
import { getLocale, withoutLocale } from '../lib/locale';
import { passCount, points } from '../lib/quiz-score';
import { getSavedChoice } from './learning';

type LessonEvent = 'lesson_start' | 'lesson_complete';
type LabEvent = 'lab_start' | 'lab_step' | 'lab_retry' | 'lab_hint' | 'lab_complete' | 'lab_next_lesson';
type LearningEvent = LessonEvent | 'challenge_result' | LabEvent;
type Parameters = Record<string, string | number>;
declare global {
  interface Window { gtag?: (command: 'event', event: LearningEvent, params: Parameters) => void }
}

const seen = new Set<string>();
const lastPhpPath = 'orbit:analytics:last-php-path';

function learningParams(): Parameters {
  const context = document.querySelector<HTMLElement>('[data-learning-context]')?.dataset.learningContext;
  if (!context) return { series:'php', learning_path:document.querySelector('[data-directory-lab]') ? 'directory' : 'tool', site_locale:getLocale(location.pathname) };
  const { series, courseId, lessonId, defaultPath, positions }: LearningContext = JSON.parse(context);
  const choice = series === 'php' ? getSavedChoice() : null;
  let path = choice ? choice.track + '/' + choice.skill : defaultPath;
  if (!choice && !lessonId && series === 'php') {
    try { path = sessionStorage.getItem(lastPhpPath) ?? path; } catch { /* Tab storage is optional. */ }
  }
  if (!Object.hasOwn(positions, path)) path = 'course';
  const params: Parameters = { series, course_id: courseId, learning_path: path, site_locale: getLocale(location.pathname) };
  if (lessonId) {
    params.lesson_id = lessonId;
    params.path_step = positions[path]!;
  }
  return params;
}

function send(event: LearningEvent, params: Parameters, key?:string) {
  if (typeof window.gtag !== 'function') return;
  if (key) {
    if (seen.has(key)) return;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key,'1');
    } catch { /* Page-level deduplication still works without storage. */ }
    seen.add(key);
  }
  try { window.gtag('event', event, params); } catch { /* A blocked tag must not interrupt practice. */ }
}

const pending = 'orbit:analytics:completed-lab';

export function trackLab(event: Exclude<LabEvent,'lab_next_lesson'>, id:string, step?:string) {
  if (typeof window.gtag !== 'function') return;
  // The built-in content group also works without GA4 custom dimensions.
  const params = { ...learningParams(), lab_id:id, content_group:step ? 'lab/'+id+'/'+step : 'lab/'+id };
  const key = ['orbit:analytics',event,id,step].join(':');
  send(event, step ? {...params, lab_step:step} : params, key);
  if (event !== 'lab_complete') return;
  // Only credit a destination the learner was actually offered on this page.
  const targets = [...document.querySelectorAll<HTMLAnchorElement>(
    '.article-paging:not([hidden]) [data-paging-next], [data-lab-next]'
  )].map(link=>withoutLocale(link.pathname)).filter(path=>/^\/(?:go\/|rust\/)?learn\//.test(path));
  try {
    sessionStorage.setItem(pending,JSON.stringify({params,targets,at:Date.now()}));
  } catch { /* No cross-page attribution without tab storage. */ }
}

export function trackLesson(event: LessonEvent) {
  if (typeof window.gtag !== 'function') return;
  const params = learningParams();
  const { series, learning_path, course_id, lesson_id } = params;
  if (!lesson_id) return;
  try {
    if (series==='php') sessionStorage.setItem(lastPhpPath,String(learning_path));
    if (event==='lesson_start') {
      const previous = JSON.parse(sessionStorage.getItem(pending) ?? 'null');
      if (previous && previous.params.lesson_id !== lesson_id) {
        sessionStorage.removeItem(pending);
        if (Date.now()-previous.at < 30*60_000 && previous.targets.includes(withoutLocale(location.pathname))) {
          send('lab_next_lesson', {...previous.params, next_lesson_id:lesson_id},
            'orbit:analytics:next:'+previous.params.lab_id);
        }
      }
    }
  } catch { /* A missing source should not suppress the lesson event. */ }
  send(event,params,['orbit:analytics',event,learning_path,course_id,lesson_id].join(':'));
}

export function trackChallengeResult(correct: number) {
  send('challenge_result', { ...learningParams(), result: correct >= passCount ? 'passed' : 'failed', score: points(correct) });
}
