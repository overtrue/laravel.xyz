type Copy = { en: string; zh: string };
type Question = { lesson: string; prompt: Copy; code?: string; hint?: Copy; choices: [Copy, Copy, Copy]; correct: 0 | 1 | 2; why: Copy };
export type Round = [Question, Question, Question, Question];

export const questionCount = 4;
export const passCount = 3;
export const points = (correct:number) => correct * (100 / questionCount);

// A sheet uses the authored question and option positions, independent of display order or language.
export function correctCount(sheet:unknown, key:string): number | null {
  if (typeof sheet !== 'string' || !/^v1:[012]{4}$/.test(sheet) || key.length !== questionCount) return null;
  return [...key].filter((answer, index) => sheet[index + 3] === answer).length;
}
