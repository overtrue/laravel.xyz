import { belongsToRoute, itinerary, primaryPathFor, skills, tracks, type Skill, type Track } from '../data/roadmap';
import type { CourseId } from '../data/courses';
import type { Series } from './series';

type Curriculum = readonly { id: string; lessons: readonly {id: string}[] }[];
export type LearningContext = ReturnType<typeof learningContext>;

// Render only the routes that actually contain this lesson or course challenge.
export function learningContext(series: 'php' | Series, courses: Curriculum, courseId: string, lessonId?: string) {
  const byId = new Map(courses.map(course => [course.id, course.lessons]));
  const positions: Record<string, number | null> = {};
  function add(path: string, lessons: readonly {id: string}[]) {
    if (!lessonId) { positions[path] = null; return; }
    const index = lessons.findIndex(lesson => lesson.id === lessonId);
    if (index >= 0) positions[path] = index + 1;
  }

  add('course', byId.get(courseId) ?? []);
  let defaultPath: string = series;
  if (courseId === 'starter') {
    defaultPath = 'web/beginner';
    positions[defaultPath] = null;
  } else if (series === 'php') {
    const primary = lessonId && primaryPathFor(courseId as CourseId, lessonId);
    defaultPath = primary ? primary.track + '/' + primary.skill : 'course';
    for (const track of Object.keys(tracks) as Track[]) {
      for (const skill of Object.keys(skills) as Skill[]) {
        const route = itinerary(track, skill);
        if (!route.some(id => id === courseId)) continue;
        const lessons = route.flatMap(id => byId.get(id)!).filter(lesson => belongsToRoute(track, skill, lesson.id));
        add(track + '/' + skill, lessons);
      }
    }
  } else {
    add(series, courses.flatMap(course => course.lessons));
  }
  return { series, courseId, lessonId, defaultPath, positions };
}
