import type { LearningContext } from '../lib/learning-context';
import { getLocale } from '../lib/locale';
import { passCount, points } from '../lib/quiz-score';
import { getSavedChoice } from './learning';

type LessonEvent = 'lesson_start' | 'lesson_complete';
type LearningEvent = LessonEvent | 'challenge_result';
type Parameters = Record<string, string | number>;
declare global {
  interface Window { gtag?: (command: 'event', event: LearningEvent, params: Parameters) => void }
}

const seen = new Set<string>();
const lastPhpPath = 'orbit:analytics:last-php-path';

function send(event: LearningEvent, extra: Parameters = {}) {
  if (typeof window.gtag !== 'function') return;
  const context = document.querySelector<HTMLElement>('[data-learning-context]')?.dataset.learningContext;
  if (!context) return;
  const { series, courseId, lessonId, defaultPath, positions }: LearningContext = JSON.parse(context);
  const choice = series === 'php' ? getSavedChoice() : null;
  let path = choice ? choice.track + '/' + choice.skill : defaultPath;
  if (!choice && !lessonId && series === 'php') {
    try { path = sessionStorage.getItem(lastPhpPath) ?? path; } catch { /* Tab storage is optional. */ }
  }
  if (!Object.hasOwn(positions, path)) path = 'course';
  const params: Parameters = { series, course_id: courseId, learning_path: path, site_locale: getLocale(location.pathname), ...extra };
  if (lessonId) {
    params.lesson_id = lessonId;
    params.path_step = positions[path]!;
    const key = ['orbit:analytics', event, path, courseId, lessonId].join(':');
    try {
      if (series === 'php') sessionStorage.setItem(lastPhpPath, path);
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch { /* In-memory deduplication still works on this page. */ }
    if (seen.has(key)) return;
    seen.add(key);
  }
  try { window.gtag('event', event, params); } catch { /* Learning also works when the tag is blocked. */ }
}

export function trackLesson(event: LessonEvent) { send(event); }

export function trackChallengeResult(correct: number) {
  send('challenge_result', { result: correct >= passCount ? 'passed' : 'failed', score: points(correct) });
}
