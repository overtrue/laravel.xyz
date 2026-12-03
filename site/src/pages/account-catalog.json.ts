import type { APIRoute } from 'astro';
import { challengeIds } from '../data/challenges';
import { tracks, skills } from '../data/roadmap';
import { searchEntries } from '../lib/search';
import { getGuides } from '../lib/site';
import { getGoGuides, seriesStops } from '../lib/series';
import { getRustGuides } from '../lib/rust';
import { courses } from '../data/courses';
import { rustCourses } from '../data/rust';
import { quizKey } from '../data/quizzes';
import { rustQuizKey } from '../data/rust-quizzes';

export const GET: APIRoute = async () => Response.json({
  lessons: [...(await getGuides('en')).map(guide => guide.id), ...(await getRustGuides('en')).map(guide => guide.id), ...(await getGoGuides('en')).map(guide => guide.id)],
  bookmarks: [...new Set((await searchEntries('en')).map(entry => 'key' in entry ? entry.key : entry.href))],
  stamps: challengeIds,
  quizzes: Object.fromEntries([...courses.map(({id}) => [id, quizKey(id)]), ...rustCourses.map(({id}) => [id, rustQuizKey(id)]), ...seriesStops('go', 'en').map(({id, key}) => [id, key])]),
  routes: Object.keys(tracks).flatMap(track => Object.keys(skills).map(skill => track + '/' + skill)),
});
