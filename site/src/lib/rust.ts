import { getCollection, type CollectionEntry } from 'astro:content';
import { rustCourses, type RustCourseId } from '../data/rust';
import type { Locale } from './locale';

export type RustGuide = CollectionEntry<'rustGuides'> | CollectionEntry<'rustGuidesZh'>;

export async function getRustGuides(locale: Locale): Promise<RustGuide[]> {
  const guides = await getCollection(locale === 'zh' ? 'rustGuidesZh' : 'rustGuides');
  return guides.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export async function getRustCourses(locale: Locale) {
  const guides = await getRustGuides(locale);
  return rustCourses.map(({ id, level, ...copy }) => ({
    id, level, ...copy[locale], lessons: guides.filter(({ data }) => data.course === id),
  }));
}

export async function getRustGuidePages(locale: Locale) {
  return (await getRustCourses(locale)).flatMap(({ id, level, title, lessons }) => {
    const steps = lessons.map(guide => ({ id: guide.id, title: guide.data.title }));
    return lessons.map(guide => ({ guide, course: { id: id as RustCourseId, level, title }, steps }));
  });
}
