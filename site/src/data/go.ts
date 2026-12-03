import type { IconName } from '../components/Icon.astro';

export const goLevels = [
  { id: 'start', en: { title: 'First steps' }, zh: { title: '从零开始' } },
  { id: 'build', en: { title: 'Build the shelf' }, zh: { title: '搭起书架' } },
  { id: 'finish', en: { title: 'Connect and ship' }, zh: { title: '联调与交付' } },
] as const;

export const goCourses = [
  { id: 'go-start', level: 'start', icon: 'terminal',
    en: { title: 'Open the Reading Room', short: 'First boot', description: 'Create a Laravel Go app and follow its first request from the browser into your editor.', prerequisites: 'Go 1.27 or later, Node.js LTS, Git, the Laravel CLI and a local PostgreSQL database.', outcome: 'A running starter with a working health check and a route you can locate in source.' },
    zh: { title: '让共读书架开门', short: '第一次启动', description: '创建 Laravel Go 应用，顺着浏览器的第一条请求找到它在编辑器里的位置。', prerequisites: 'Go 1.27 或更新版本、Node.js LTS、Git、Laravel CLI 和一个本地 PostgreSQL 数据库。', outcome: '启动项目，验证健康检查，并在源码中找到一个真实接口。' } },
  { id: 'go-catalog', level: 'start', icon: 'books',
    en: { title: 'Put three books on a shelf', short: 'The catalogue', description: 'Use a Go struct, a slice and one API route to publish a tiny catalogue.', prerequisites: 'A running starter. No Go experience needed.', outcome: 'GET /api/books returns three books with predictable JSON keys.' },
    zh: { title: '放上第一批书', short: '书目接口', description: '用 Go 结构体、切片和一条 API 路由，发布三本书的目录。', prerequisites: '已启动初始项目。从这门课开始学 Go 语法也可以。', outcome: '访问 /api/books，能看到三本书和约定好的 JSON 字段。' } },
  { id: 'go-lookup', level: 'build', icon: 'route',
    en: { title: 'Give each book an address', short: 'Book lookup', description: 'Turn a URL segment into a lookup and handle the book that is missing.', prerequisites: 'The Book struct and three sample books from the catalogue.', outcome: 'A book permalink returns either the right title or a genuine HTTP 404.' },
    zh: { title: '给每本书一个地址', short: '单本查询', description: '从网址取出书目标识，找到对应的书，也照顾没找到的情况。', prerequisites: '已建立 Book 结构体，并放入三本示例书。', outcome: '每本书都有固定地址；查不到的书会返回 HTTP 404。' } },
  { id: 'go-filter', level: 'build', icon: 'search',
    en: { title: 'Browse by topic', short: 'Topic filters', description: 'Let readers switch shelves with a query string and make empty results easy to consume.', prerequisites: 'A working books endpoint and a little familiarity with Go loops.', outcome: 'One endpoint serves the full shelf, a topic or an empty JSON list.' },
    zh: { title: '按主题逛书架', short: '主题筛选', description: '用查询参数切换主题，让读者和程序都能看懂空结果。', prerequisites: '已有书目接口，见过 Go 的 for 循环。', outcome: '同一个接口能返回完整书架、某个主题或一个空 JSON 数组。' } },
  { id: 'go-input', level: 'build', icon: 'shield',
    en: { title: 'Preview a reader nomination', short: 'Nomination desk', description: 'Accept a proposed title, validate it and show the reader what would be submitted.', prerequisites: 'Know how to register an API handler and send a JSON request.', outcome: 'A preview endpoint that explains invalid input and leaves the catalogue untouched.' },
    zh: { title: '开一个荐书预览台', short: '荐书验证', description: '接收读者输入的书名，校验后让对方预览提交内容。', prerequisites: '会注册 API 处理器，并发出 JSON 请求。', outcome: '有效书名能预览，输入有误能定位字段，书架上的书保持原样。' } },
  { id: 'go-page', level: 'finish', icon: 'layers',
    en: { title: 'Open a shelf in the browser', short: 'The reading page', description: 'Send the same Go catalogue to an Inertia page and make the filter shareable.', prerequisites: 'The topic filter, a running frontend and basic JSX familiarity.', outcome: 'A React shelf with a bookmarkable topic and a readable empty state.' },
    zh: { title: '把书架做成网页', short: '书架页面', description: '让 Inertia 页面用上同一份 Go 书目，并把主题筛选做成可分享的链接。', prerequisites: '已完成主题筛选，能启动前端，见过基础 JSX。', outcome: '得到一个 React 书架页面，可以收藏筛选结果，也能看懂空书架。' } },
  { id: 'go-ship', level: 'finish', icon: 'deploy',
    en: { title: 'Test it, then pack it', short: 'Release rehearsal', description: 'Test the catalogue and its public routes, then rehearse serving the production build.', prerequisites: 'The finished shelf and a local PostgreSQL user that can create test databases.', outcome: 'Repeatable Go tests, built frontend assets and a binary you can smoke-test locally.' },
    zh: { title: '测试、打包，试跑', short: '交付演练', description: '分别测试书目逻辑和公开接口，再在本地演练运行生产构建。', prerequisites: '已完成书架功能，本地 PostgreSQL 用户有创建测试库的权限。', outcome: '拿到可重复运行的测试、构建好的前端资源，以及能在本地验收的二进制。' } },
] as const satisfies ReadonlyArray<{
  id: string; level: typeof goLevels[number]['id']; icon: IconName;
  en: CourseCopy; zh: CourseCopy;
}>;

type CourseCopy = { title: string; short: string; description: string; prerequisites: string; outcome: string };
export type GoCourseId = typeof goCourses[number]['id'];
export const goDocs = 'https://laravel.com/go/docs/0.x';
