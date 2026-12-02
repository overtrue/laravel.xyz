import type { IconName } from '../components/Icon.astro';

export const rustLevels = [
  { id: 'orient', en: { title: 'Start here', description: 'See what the beta is, create an app, and answer your first request.' }, zh: { title: '从这里开始', description: '弄清测试版是什么，创建应用，并回应第一个请求。' } },
  { id: 'requests', en: { title: 'Requests and access', description: 'Route work into handlers, then decide which input and which person may change a note.' }, zh: { title: '请求与访问', description: '把请求交给处理器，再决定什么样的输入、哪一个人可以改笔记。' } },
  { id: 'data', en: { title: 'The notebook', description: 'Store Field Notes in a migration, a typed model, and an eager-loaded author.' }, zh: { title: '笔记本', description: '用迁移、带类型的模型和预加载的作者把 Field Notes 存进数据库。' } },
  { id: 'interface', en: { title: 'Pages', description: 'Show the notebook in Inertia, and keep a plain HTML page for one note.' }, zh: { title: '页面', description: '用 Inertia 展示笔记本，并给单条笔记留一份纯 HTML。' } },
  { id: 'background', en: { title: 'Work that waits', description: 'Queue a job, sleep inside a workflow, and send mail without blocking the response.' }, zh: { title: '可以等待的工作', description: '把任务放进队列，在工作流里休眠，发邮件时不挡住响应。' } },
  { id: 'production', en: { title: 'Prove and ship', description: 'Test the stack, build a release binary, and read the beta’s real limits.' }, zh: { title: '验证并发布', description: '测试整条请求栈，构建发布二进制，并读懂测试版的真实边界。' } },
] as const;

type RustLevel = typeof rustLevels[number]['id'];
type CourseCopy = { title: string; description: string; prerequisites: string; outcome: string };

export const rustCourses = [
  { id: 'rust-start', level: 'orient',
    en: { title: 'Your first Laravel Rust app', description: 'Learn what the beta promises, create Field Notes with laravel new --rust, and answer /greeting from a handler.', prerequisites: 'A browser is enough for the orientation. The install lesson needs Rust 1.99 or newer, Node.js LTS, and Git.', outcome: 'A local Field Notes app that boots with laravel dev and answers one route from src/http/handlers.' },
    zh: { title: '第一个 Laravel Rust 应用', description: '弄清测试版承诺了什么，用 laravel new --rust 创建 Field Notes，再让处理器回应 /greeting。', prerequisites: '导读只需浏览器。安装那一课需要 Rust 1.99 或更新版本、Node.js LTS 和 Git。', outcome: '本地能用 laravel dev 启动 Field Notes，并由 src/http/handlers 回应一条路由。' },
  },
  { id: 'rust-http', level: 'requests',
    en: { title: 'Routes, handlers, and middleware', description: 'Register web and API routes, bind a user from the URL, and keep sessions and guests in the right middleware.', prerequisites: 'The Field Notes app from the first course, running with laravel dev.', outcome: 'A short route file, a handler module, and an Authenticate group you can point at later note routes.' },
    zh: { title: '路由、处理器与中间件', description: '注册 Web 和 API 路由，从 URL 绑定用户，并把会话和访客放进对应的中间件。', prerequisites: '完成第一门课的 Field Notes，并能用 laravel dev 运行。', outcome: '路由文件保持简短，处理器单独成模块，并用 Authenticate 分组守住稍后的笔记路由。' },
  },
  { id: 'rust-records', level: 'data',
    en: { title: 'Notes, models, and authors', description: 'Add a notes migration, query it with typed columns, and load each note’s author without a hidden query.', prerequisites: 'Field Notes from the first course, with a database laravel migrate can reach.', outcome: 'A notes table compiled into the binary, a Note model, and an author relationship that only loads when you ask.' },
    zh: { title: '笔记、模型与作者', description: '加上 notes 迁移，用带类型的列查询，并在不偷偷查库的前提下加载作者。', prerequisites: '沿用第一门课的 Field Notes，数据库要能被 laravel migrate 连上。', outcome: 'notes 表编译进二进制，Note 模型就位，作者关联只在你要求时加载。' },
  },
  { id: 'rust-access', level: 'requests',
    en: { title: 'Validation, sign-in, and policies', description: 'Accept a note only through a fill struct, sign in with Auth, and let the author alone update it.', prerequisites: 'The Note model and a web route group. You do not need a finished Inertia page yet.', outcome: 'A validated create and partial update, a login handler, and a NotePolicy that checks the author.' },
    zh: { title: '验证、登录与策略', description: '只通过填充结构体接收笔记，用 Auth 登录，并只允许作者更新。', prerequisites: '已有 Note 模型和 Web 路由分组。这一课还不需要做完 Inertia 页面。', outcome: '带验证的创建和部分更新、登录处理器，以及检查作者的 NotePolicy。' },
  },
  { id: 'rust-pages', level: 'interface',
    en: { title: 'Inertia pages and server views', description: 'Render the notebook in React with Inertia, defer a slow list, and keep one Jinja page for a plain HTML copy.', prerequisites: 'Notes that can be queried. New apps already include Inertia, React, TypeScript, Tailwind, and Vite.', outcome: 'An Inertia index, a deferred list on a profile, and a server-rendered share page.' },
    zh: { title: 'Inertia 页面与服务端视图', description: '用 Inertia 和 React 渲染笔记本，延后加载较慢的列表，并用 Jinja 留一份纯 HTML。', prerequisites: '笔记已经能查出来。新应用自带 Inertia、React、TypeScript、Tailwind 和 Vite。', outcome: 'Inertia 列表、个人页上的延后列表，以及服务端渲染的分享页。' },
  },
  { id: 'rust-work', level: 'background',
    en: { title: 'Queues, workflows, and mail', description: 'Process a note on the queue, welcome a new author over three days, and send mail plus a notification.', prerequisites: 'A note the author can create, and laravel dev so a queue worker is already running.', outcome: 'A retried job, a durable workflow that sleeps without holding a worker, and a queued mailable.' },
    zh: { title: '队列、工作流与邮件', description: '在队列里处理笔记，用三天时间欢迎新作者，并发送邮件和通知。', prerequisites: '作者已经能创建笔记。laravel dev 会一并启动队列 worker。', outcome: '可重试的任务、休眠时不占用 worker 的持久工作流，以及进入队列的邮件。' },
  },
  { id: 'rust-ship', level: 'production',
    en: { title: 'Tests, packages, and the beta deploy', description: 'Exercise the HTTP stack in parallel tests, sketch a package provider, and ship a release build with the published limits in view.', prerequisites: 'The note routes from the earlier courses. A paid host is optional; the release lesson runs locally.', outcome: 'A feature test, a package-shaped provider, a release checklist, and a sourced reading of the official benchmarks.' },
    zh: { title: '测试、扩展包与测试版部署', description: '用可并行的测试走通 HTTP 栈，搭一个扩展包的服务提供者骨架，并按已公布的限制做发布构建。', prerequisites: '前面课程里的笔记路由。发布练习在本地完成，不必先购买主机。', outcome: '一条功能测试、扩展包形态的服务提供者、发布清单，以及带出处的官方基准阅读。' },
  },
] as const satisfies readonly { id: string; level: RustLevel; en: CourseCopy; zh: CourseCopy }[];

export type RustCourseId = typeof rustCourses[number]['id'];

export const rustStops = {
  'rust-start': { en: 'First binary', zh: '第一个二进制', icon: 'terminal' },
  'rust-http': { en: 'Routing', zh: '路由', icon: 'route' },
  'rust-records': { en: 'Notes', zh: '笔记数据', icon: 'db' },
  'rust-access': { en: 'Access', zh: '验证与权限', icon: 'shield' },
  'rust-pages': { en: 'Pages', zh: '页面', icon: 'layers' },
  'rust-work': { en: 'Background', zh: '后台工作', icon: 'flow' },
  'rust-ship': { en: 'Ship', zh: '发布', icon: 'deploy' },
} as const satisfies Record<RustCourseId, { en: string; zh: string; icon: IconName }>;

export function rustCoursePath(id: RustCourseId) {
  return `/rust/${id}/`;
}

export function rustLessonPath(id: string) {
  return `/rust/learn/${id}/`;
}

export function rustQuizPath(id: RustCourseId) {
  return `/rust/challenges/${id}/`;
}

export const rustDocs = 'https://laravel.com/rust/docs/0.x';
