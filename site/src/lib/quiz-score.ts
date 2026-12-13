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

// The index distinguishes reading feedback from moving on to the next question.
export type Draft = { attempt:number; index:number; answers:number[] };

export function decodeDraft(raw:unknown):Draft | undefined {
  if (typeof raw !== 'string') return;
  const match = /^v1:([1-9]\d{0,9}):([0-4]):([012]{0,4})$/.exec(raw);
  if (!match) return;
  const index = Number(match[2]), answers = [...match[3]].map(Number);
  if (answers.length === index || answers.length === index+1) return {attempt:Number(match[1]),index,answers};
}

export function encodeDraft({attempt,index,answers}:Draft) {
  return 'v1:'+attempt+':'+index+':'+answers.join('');
}

// Earlier attempts and delayed edits from another device cannot roll a round back.
export function advances(next:Draft, previous?:Draft) {
  if (!previous || previous.attempt !== next.attempt) return !previous || next.attempt > previous.attempt;
  return next.index + next.answers.length > previous.index + previous.answers.length;
}
