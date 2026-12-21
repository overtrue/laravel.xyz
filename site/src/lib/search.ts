import { labs } from '../data/labs';
import { categories, getResources, getTools, sections } from '../data/catalog';
import { getCourses, getGuides } from './site';
import { getSeriesCourses, seriesNames, seriesStops, seriesTitles } from './series';
import { localize, type Locale } from './locale';
import { getFeaturedPeople, getInterests } from '../data/people';
import { coursePath } from '../data/courses';
import { quizStops, quizPath } from '../data/quizzes';
import { getEcosystem, getOpenSourceProjects } from '../data/ecosystem';

export async function searchEntries(locale: Locale) {
  const { t, href } = localize(locale);
  const guides = (await getGuides(locale)).map(({ id, data }) => ({
    title: data.title, description: data.description, href: href(`/learn/${id}/`), type: t('Free lesson', '免费课时'), keywords: [...data.keywords, labs.find(lab=>lab.lesson===id)?.[locale] ?? ''].join(' '),
  }));
  const courses = (await getCourses(locale)).map(({ id, title, description, outcome }) => ({
    title, description, href: href(coursePath(id)), type: t('Free course', '免费课程'), keywords: outcome,
  }));
  const seriesEntries = (await Promise.all(seriesNames.map(async series => {
    const name = seriesTitles[series];
    const entries = await getSeriesCourses(series, locale);
    return [
      ...entries.map(course => ({ title: course.title, description: course.description, href: href(`/${series}/${course.id}/`), type: name + t(' course', ' 课程'), keywords: name + ' ' + course.outcome })),
      ...entries.flatMap(course => course.lessons.map(({ id, data }) => ({
        title: data.title, description: data.description, href: href(`/${series}/learn/${id}/`), type: name + t(' lesson', ' 课时'), keywords: name + ' ' + data.keywords.join(' '),
      }))),
      ...seriesStops(series, locale).map(stop => ({ title: name + t(' challenge · ', ' 闯关 · ') + stop.title, description: t('Four scenarios with explanations', '四道实战题，附答案解析'), href: href(`/${series}/challenges/${stop.id}/`), type: t('Quiz', '测验'), keywords: series + ' quiz beta 闯关' })),
    ];
  }))).flat();
  const workbench = getTools(locale).map(({ id, title, description, keywords }) => ({
    title, description, href: href(`/tools/${id}/`), type: t('Tool', '工具'), keywords,
  }));
  const interests = getInterests(locale);
  const people = getFeaturedPeople(locale).map(({ id, name, handle, description, topic, work, practice }) => ({
    title: name, description, href: `${href('/stars/')}#${id}`, type: t('Person', '人物'), keywords: `${handle} ${topic} ${work} ${interests[practice.interest]} ${practice.title} ${practice.task}`,
  }));
  const ecosystemPath = href('/ecosystem/');
  const ecosystemType = t('Ecosystem guide', '生态选型');
  const ecosystem = getEcosystem(locale).flatMap(({ title, resources }) => resources.map(({ id, name, description }) => ({
    title: name, description, href: `${ecosystemPath}#${id}`, type: ecosystemType, keywords: title,
  })));
  const projects = getOpenSourceProjects(locale).map(({ id, name, description, topic, entry }) => ({
    title: name, description, href: `${ecosystemPath}#${id}`, type: t('Open-source project', '开源项目'), keywords: `${topic} ${entry}`,
  }));
  const links = [...new Map([
    ...getResources('resources', locale), ...getResources('packages', locale),
    ...getResources('jobs', locale), ...getResources('stars', locale),
  ].map((resource) => [resource.href, resource])).values()];

  return [
    { title:t('Course challenges','课程闯关'), description:t('Test your skills and review your scores','自测知识点，复习错题，查看战绩'), href:href('/challenges/'), type:t('Quiz','测验'), keywords:'quiz test challenges exam points 闯关 测试 成绩 积分' },
    ...quizStops(locale).map(stop => ({title:t('Challenge · ','闯关 · ')+stop.title, description:t('Four scenarios with explanations','四道实战题，附答案解析'), href:href(quizPath(stop.id)), type:t('Quiz','测验'), keywords:'quiz test practice checkpoint 闯关 测试 练习'})),
    { title:'Laravel Rust', description:t('A beta series that builds Field Notes, separate from the PHP courses','一套独立于 PHP 课程的测试版系列，项目是 Field Notes'), href:href('/rust/'), type:t('Laravel Rust','Laravel Rust'), keywords:'rust axum tokio beta field notes 测试版 笔记' },
    { title:t('Laravel Rust challenges','Laravel Rust 闯关'), description:t('Four questions for each Rust course','每门 Rust 课四道题'), href:href('/rust/challenges/'), type:t('Quiz','测验'), keywords:'rust quiz beta 闯关 测试' },
    { title: 'Laravel Go', description: t('Build Reading Room in seven free courses', '用七门免费课程搭一个共读书架'), href: href('/go/'), type: t('Learning path','学习路线'), keywords: 'Go Golang Reading Room 书架 入门 测试版' },
    { title: t('Laravel Go challenges','Laravel Go 闯关'), description: t('Four questions for each Reading Room course','共读书架每门课四道题'), href: href('/go/challenges/'), type: t('Quiz','测验'), keywords: 'Go quiz beta 闯关 测验' },
    { title: t('Free learning roadmap', '免费学习路线图'), description: t('Choose a learning path or browse all six course levels', '选择学习路线或浏览全部六个课程阶段'), href: href('/courses/'), type: t('Directory', '目录'), keywords: t('free courses learning atlas lessons training roadmap tasks', '免费 课程 学习 路线图 任务') },
    { title: t('My Orbit', '我的小宇宙'), description: t('Resume a lesson and revisit saved items and challenge stamps', '继续学习，查看收藏与挑战印章'), href: href('/orbit/'), type: t('Personal collection', '个人收藏'), keywords: 'bookmarks progress stamps 收藏 印章 进度' },
    { title: t('Laravel ecosystem', 'Laravel 生态选型'), description: t('Compare tools and browse open-source examples', '按需求选择工具，查阅开源示例'), href: ecosystemPath, type: ecosystemType, keywords: t('stack open source libraries projects', '技术栈 开源 项目') },
    workbench[0], { title: t('Documentation', '文档导航'), description: t('Find the docs for your version of Laravel', '按 Laravel 版本选择文档'), href: href('/docs/'), type: t('Directory', '目录'), keywords: 'docs install PHP 12 13 版本 文档 安装' },
    { title: t('Bookshelf and external courses', '社区书架与外部课程'), description: t('Preview books and browse courses from the community', '翻看书架，查阅社区课程'), href: href('/reading/'), type: t('Directory', '目录'), keywords: 'books bookshelf reading ebooks 书籍 书架 电子书' },
    workbench[1], { title: t('Package directory', '扩展包目录'), description: t('Find packages by use case', '查看常用扩展包'), href: href('/packages/'), type: t('Directory', '目录'), keywords: 'Composer packages constraints Illuminate 版本约束 扩展包' },
    { title: t('Account and sync','账号与跨设备同步'), description: t('Sign in with a passkey or recover an account','用通行密钥登录，或找回账号'), href: href('/orbit/') + '#account', type: t('Account','账号'), keywords: 'login sign in register passkey recovery sync 登录 注册 恢复 同步' },
    ...(['resources','jobs','sites','stars'] as const).map(id=>({
      title: sections[id][locale][0], description:sections[id][locale][1], href:href('/'+id+'/'),
      type:t('Directory','目录'), keywords:{ resources:'排错 资源 troubleshoot 405 302 422 N+1 offset Redis', jobs:'portfolio 求职 jobs hiring', sites:'community 社区 Markdown 提问', stars:'community people 社区人物 自检' }[id],
    })),
    ...courses, ...guides, ...seriesEntries, ...workbench.slice(2), ...people, ...ecosystem, ...projects,
    ...links.map(({ title, description, href, key, category, keywords, detail }) => ({ title, description, href, key, type: categories[category][locale], keywords: `${keywords ?? ''} ${detail ?? ''}` })),
  ];
}

export async function searchResponse(locale: Locale) {
  return Response.json((await searchEntries(locale)).map(({title, description, href, type, keywords}) => ({title, description, href, type, keywords})));
}
