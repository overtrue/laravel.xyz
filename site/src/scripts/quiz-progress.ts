import { activeAccount, readValue, tabDraft, writeValue } from './activity';
import { getSavedChoice } from './learning';
import { itinerary, learningStarts } from '../data/roadmap';
import { correctCount, decodeDraft, encodeDraft, passCount, questionCount, type Draft } from '../lib/quiz-score';
import type { CourseId } from '../data/courses';

export type Stop = {id:string; key:string; title:string};
export const bestScore = (id:string, key:string) => correctCount(readValue('quiz:' + id), key);

export async function keepBest(id:string, key:string, sheet:string) {
  const actor = activeAccount();
  const hits = correctCount(sheet, key);
  function save() {
    if (actor !== activeAccount() || hits === null) return false;
    if (hits <= (bestScore(id, key) ?? -1)) return true;
    const saved = writeValue('quiz:' + id, sheet);
    if (saved) window.dispatchEvent(new Event('orbit:activity'));
    return saved;
  }
  return navigator.locks ? navigator.locks.request('orbit-quiz:' + (actor ?? 'guest') + ':' + id, save) : save();
}

export function nextStop(stops:Stop[], after?:string) {
  const choice = getSavedChoice();
  const preferred = choice ? itinerary(choice.track, choice.skill) : [];
  const core:CourseId[] = learningStarts.flatMap(start => [...start.courses]);
  const options = after && !core.some(id => id === after) ? stops.map(stop => stop.id) : core;
  const path = preferred.length && (!after || preferred.some(id => id === after)) ? preferred : options;
  const offset = path.findIndex(id => id === after) + 1;
  const order = new Set([...path.slice(offset), ...path.slice(0, offset), ...options]);
  for (const id of order) {
    const stop = stops.find(item => item.id === id);
    if (!stop || id === after) continue;
    if ((bestScore(id, stop.key) ?? -1) < passCount) return stop;
  }
}

export function getDraft(id:string) {
  const actor = activeAccount();
  if (!actor) return tabDraft(id,null);
  const saved = decodeDraft(readValue('round:'+id));
  if (saved) return saved;
  // Accounts created before round sync kept their progress in the current tab.
  const legacy = tabDraft(id,actor);
  if (legacy?.answers.length && legacy.index < questionCount) return legacy;
}

export function saveDraft(id:string, draft:Draft) {
  if (activeAccount()) return writeValue('round:'+id,encodeDraft(draft));
  try {
    sessionStorage.setItem('orbit-quiz:guest:v1:'+id,JSON.stringify(draft));
    return true;
  } catch { return false; }
}

export function pendingQuestion(id:string) {
  const draft = getDraft(id);
  return draft?.answers.length && draft.index < questionCount ? draft.index+1 : undefined;
}
