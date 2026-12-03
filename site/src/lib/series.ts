import { getCollection, type CollectionEntry } from 'astro:content';
import { goCourses, goLevels, type GoCourseId } from '../data/go';
import { goQuizzes } from '../data/go-quizzes';
import { rustCourses, rustLevels, rustStops, type RustCourseId } from '../data/rust';
import { rustQuizzes } from '../data/rust-quizzes';
import type { Locale } from './locale';
import { getRustCourses } from './rust';

export const seriesNames = ['rust', 'go'] as const;
export type Series = typeof seriesNames[number];
export type SeriesCourseId = GoCourseId | RustCourseId;
export const seriesTitles = { rust: 'Laravel Rust', go: 'Laravel Go' };
export const projects = { rust: 'Field Notes', go: 'Reading Room' };

type GoGuide = CollectionEntry<'goGuides'> | CollectionEntry<'goGuidesZh'>;

export async function getGoGuides(locale: Locale): Promise<GoGuide[]> {
  const guides = await getCollection(locale === 'zh' ? 'goGuidesZh' : 'goGuides');
  return guides.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export async function getSeriesCourses(series: Series, locale: Locale) {
  if (series === 'rust') return getRustCourses(locale);
  const guides = await getGoGuides(locale);
  return goCourses.map(({ id, level, ...copy }) => ({
    id, level, ...copy[locale], lessons: guides.filter(guide => guide.data.course === id),
  }));
}

export async function getSeriesChapters(series: Series, locale: Locale) {
  return (await getSeriesCourses(series, locale)).flatMap(({ id, title, level, lessons }) => {
    const steps = lessons.map(guide => ({ id: guide.id, title: guide.data.title }));
    return lessons.map(guide => ({ guide, course: { id, title, level }, steps }));
  });
}

export function seriesLevel(series: Series, level: string, locale: Locale) {
  return (series === 'rust' ? rustLevels : goLevels).find(item => item.id === level)![locale].title;
}

const isGo = (id: SeriesCourseId): id is GoCourseId => id in goQuizzes;
export const seriesQuestions = (id: SeriesCourseId) => isGo(id) ? goQuizzes[id] : rustQuizzes[id];
export const seriesKey = (id: SeriesCourseId) => seriesQuestions(id).map(question => question.correct).join('');

export function seriesStops(series: Series, locale: Locale) {
  return series === 'go'
    ? goCourses.map(course => ({ id: course.id, key: seriesKey(course.id), title: course[locale].short, icon: course.icon }))
    : rustCourses.map(({ id }) => ({ id, key: seriesKey(id), title: rustStops[id][locale], icon: rustStops[id].icon }));
}
