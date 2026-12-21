import { localize, type Locale } from '../lib/locale';

const profiles = [
  {
    name: 'Taylor Otwell', handle: 'taylorotwell', initials: 'TO',
    topic: { en: 'The framework', zh: '框架演进' },
    description: { en: 'Laravel’s creator. Follow the framework release notes to see how routing, queues, testing, and other core features evolve.', zh: 'Laravel 创始人。阅读发行说明，可以跟进路由、队列、测试等核心功能的变化。' },
    work: { en: 'Laravel release notes', zh: 'Laravel 发行说明' },
    url: 'https://laravel.com/framework/docs/13.x/releases',
  },
  {
    name: 'Jeffrey Way', handle: 'JeffreyWay', initials: 'JW',
    topic: { en: 'Learning by example', zh: '实战教学' },
    description: { en: 'The teacher behind Laracasts’ Laravel From Scratch series. His examples are a good way to see how the pieces of a first app fit together.', zh: 'Laracasts《Laravel From Scratch》系列的讲师。适合跟着视频把路由、认证和部署串进同一个项目。' },
    work: { en: 'Laravel From Scratch (2026)', zh: 'Laravel 从零入门（2026）' },
    url: 'https://laracasts.com/series/laravel-from-scratch-2026/',
  },
  {
    name: 'Caleb Porzio', handle: 'calebporzio', initials: 'CP',
    topic: { en: 'Livewire & Alpine', zh: 'Livewire 与 Alpine' },
    description: { en: 'Creator of Livewire and Alpine.js. Start with a small interactive component if most of your application already lives in Blade.', zh: 'Livewire 和 Alpine.js 的创建者。主要用 Blade 写页面时，可以先跟着快速入门做一个交互组件。' },
    work: { en: 'Livewire quickstart', zh: 'Livewire 快速入门' },
    url: 'https://livewire.laravel.com/docs/4.x/quickstart',
  },
  {
    name: 'Nuno Maduro', handle: 'nunomaduro', initials: 'NM',
    topic: { en: 'Testing & tooling', zh: '测试与工具链' },
    description: { en: 'Creator of Pest. Try writing one feature test for a route you maintain to get a feel for its syntax and assertions.', zh: 'Pest 的创建者。可以先挑项目中已有的一条路由，尝试用 Pest 写功能测试和断言。' },
    work: { en: 'Pest installation guide', zh: 'Pest 安装指南' },
    url: 'https://pestphp.com/docs/installation',
  },
  {
    name: 'Jess Archer', handle: 'jessarcher', initials: 'JA',
    topic: { en: 'Command-line design', zh: '命令行体验' },
    description: { en: 'The developer behind Laravel Prompts. Study its prompts and validation when you need an Artisan command that people can use without memorizing flags.', zh: 'Laravel Prompts 的创建者。想把需要记参数的 Artisan 命令做成交互流程，可以从输入提示和验证开始。' },
    work: { en: 'Laravel Prompts documentation', zh: 'Laravel Prompts 文档' },
    url: 'https://laravel.com/framework/docs/13.x/prompts',
  },
  {
    name: 'Freek Van der Herten', handle: 'freekmurze', initials: 'FV',
    topic: { en: 'Open source packages', zh: '开源扩展包' },
    description: { en: 'A Spatie package maintainer who writes about the trade-offs behind building and maintaining Laravel applications and libraries.', zh: 'Spatie 的扩展包维护者，常分享构建和维护应用、抽取可复用扩展包时的取舍。' },
    work: { en: 'Freek’s original articles', zh: 'Freek 的原创文章' },
    url: 'https://freek.dev/originals',
  },
  {
    name: 'Matt Stauffer', handle: 'mattstauffer', initials: 'MS',
    topic: { en: 'Books & reference', zh: '书籍与参考资料' },
    description: { en: 'Author of Laravel: Up & Running. Keep it nearby when you want to understand why a framework feature works the way it does. The third edition covers Laravel through 11.', zh: '《Laravel: Up & Running》作者。适合遇到问题时按主题回查框架机制，第三版涵盖到 Laravel 11。' },
    work: { en: 'Laravel: Up & Running', zh: 'Laravel: Up & Running' },
    url: 'https://laravelupandrunning.com/',
  },
  {
    name: 'Povilas Korop', handle: 'povilaskorop', initials: 'PK',
    topic: { en: 'Practical learning paths', zh: '实用学习路径' },
    description: { en: 'Founder of Laravel Daily. Use his roadmap to find a topic you want to practice next, whether that is Eloquent, testing, or deployment.', zh: 'Laravel Daily 创始人。可以按已有经验选一个主题继续练，比如 Eloquent、测试或部署。' },
    work: { en: 'Laravel Learning Roadmap', zh: 'Laravel 学习路线图' },
    url: 'https://laraveldaily.com/roadmap-learning-path',
  },
  {
    name: 'Jason McCreary', handle: 'jasonmccreary', initials: 'JM',
    topic: { en: 'Upgrades & scaffolding', zh: '版本升级与脚手架' },
    description: { en: 'Creator of Laravel Shift. His Blueprint project is a starting point for generating models, migrations, and controller code from a draft.', zh: 'Laravel Shift 的创建者。想从业务结构草稿生成模型、迁移和控制器时，可以先试 Blueprint。' },
    work: { en: 'Blueprint documentation', zh: 'Blueprint 文档' },
    url: 'https://blueprint.laravelshift.com/docs/installation/',
  },
  {
    name: 'Aaron Francis', handle: 'aarondfrancis', initials: 'AF',
    topic: { en: 'Databases & performance', zh: '数据库与性能' },
    description: { en: 'Writes and teaches about Laravel and databases. His SQLite course is a next step once you want to understand indexes and query plans.', zh: '常写 Laravel 和数据库，也制作数据库课程。做完任务清单后，可以用他的 SQLite 课程继续练索引与查询计划。' },
    work: { en: 'Database School · SQLite', zh: 'Database School · SQLite' },
    url: 'https://databaseschool.com/?banner=sqlite',
  },
  {
    name: 'Shruti Balasa', handle: 'shrutibalasa', initials: 'SB',
    topic: { en: 'Frontend & Laravel education', zh: '前端与 Laravel 教学' },
    description: { en: 'Teaches Laravel and frontend layout. Her CSS Grid lessons make a good follow-up if you’re turning a Blade template into a responsive interface.', zh: '教授 Laravel 与前端布局。用 Blade 写完页面后，可以跟她的 CSS Grid 课程练小屏幕上的响应式布局。' },
    work: { en: 'CSS Grids Simplified', zh: 'CSS Grid 实战课' },
    url: 'https://laracasts.com/series/css-grids-simplified',
    site: 'https://shrutibalasa.com/',
  },
  {
    name: 'overtrue', handle: 'overtrue', initials: 'OT',
    topic: { en: 'PHP integrations', zh: '国内业务集成' },
    description: { en: 'Maintainer of this site and open-source PHP packages. His Laravel WeChat integration is a starting point for projects that need WeChat’s APIs.', zh: '本站维护者，也维护多个 PHP 开源扩展包。需要在 Laravel 里接入微信接口时，可以从 Laravel WeChat 看起。' },
    work: { en: 'EasyWeChat for Laravel', zh: 'EasyWeChat for Laravel' },
    url: 'https://github.com/overtrue/laravel-wechat',
  },
] as const;

export const featuredHandles = new Set<string>(profiles.map(({ handle }) => handle.toLowerCase()));

export function getInterests(locale: Locale) {
  const { t } = localize(locale);
  return {
    start: t('First project','第一个项目'),
    view: t('Forms & layout','表单与布局'),
    quality: t('Tests & SQL','测试与 SQL'),
    tools: t('Tools & packages','工具与扩展包'),
  };
}

// Our exercises are independent of the linked authors and their curricula.
function practiceNotes(locale: Locale) {
  const { t } = localize(locale);
  return {
    taylorotwell: ['start','/docs/#version-desk',t('Match the project to its manual','把项目和文档版本对上'),
      t('A teammate sends you a Laravel 13 example. Your terminal prints 12.4.0. Find the routing page for the installed major before following the example.', '同事发来一个 Laravel 13 示例，你的终端却显示 12.4.0。先按已安装的主版本找到路由文档，再试示例。'),
      t('Your reference should say 12.x. Use the upgrade guide separately to plan a move to 13.', '参考页应显示 12.x。需要迁移到 13 时，再单独看升级指南。')],
    JeffreyWay: ['start','/learn/laravel-request-lab/#request-debugger',t('Rebuild one request from memory','合上教程，还原一次请求'),
      t('Trace a GET request for two units priced at 399 cents each. Predict the total. Now change only the path, then only the quantity key.', '单价 399 分，GET 请求购买两件。先算总价，然后分别只改路径、只改数量参数名。'),
      t('Look for 798 cents, a 404 for the wrong path and a 422 for a missing required key on the correct path.', '应依次得到 798 分、路径不匹配时的 404，以及路径正确但缺少必填参数时的 422。')],
    povilaskorop: ['start','/learn/first-project/#try-it',t('Choose your next lesson by evidence','用一个小测试决定下一课'),
      t('Try the empty, open and completed lists. Explain which part of the Blade template changes in each case before looking at the code.', '切换空清单、未完成和已完成三种状态。先不看代码，说说每次是模板的哪一部分变了。'),
      t('If you can point to the empty branch and the per-row condition, move on to form validation. Otherwise rebuild the template first.', '能指出空列表分支和每行的状态条件，就继续学表单验证。否则先复写一次模板。')],
    calebporzio: ['view','/tools/form-lab/',t('Decide what needs to be live','判断哪些部分需要实时交互'),
      t('Sketch a task editor with a character counter. Mark the actions that need a server response. Test a title one character over the limit.', '给待办编辑器加一个字数提示，圈出必须等服务器响应的操作。用超出上限一个字符的标题测试。'),
      t('Counting can stay in the browser. The server must still reject 121 characters even when the counter is absent.', '计数可以留在浏览器里。即使没有计数器，服务器仍要拒绝 121 个字符的标题。')],
    shrutibalasa: ['view','/learn/blade-attributes/#try-it',t('Stress-test a small component','给小组件做一次窄屏测试'),
      t('Render a notice in a narrow column. Add a long unbroken filename. Try overflow-wrap: anywhere on its text and switch the notice tone.', '把提示组件放进窄列，塞入一串没有空格的长文件名。给文字加上 overflow-wrap: anywhere，再切换提示类型。'),
      t('At 320 px the filename should wrap, the action should stay reachable, and changing tone should keep the base class.', '在 320 像素宽度下文件名能换行、操作仍可点击，切换类型后基础类名还在。')],
    mattstauffer: ['view','/learn/form-validation/#try-it',t('Trace a validation message','追踪一条验证错误'),
      t('Use the book to locate validation and session concepts. Draw the path from an empty POST to the Blade field that displays the error.', '从书里定位验证与会话两个概念，画出从空白 POST 到 Blade 字段显示错误的路径。'),
      t('The error survives a redirect via the session. A fresh JSON request returns errors in the response body instead.', '跳转后的页面通过会话读到错误。换成请求 JSON 时，错误直接出现在响应体里。')],
    nunomaduro: ['quality','/learn/feature-tests/#try-it',t('Find a test that passes twice','抓住重复写入的漏测'),
      t('Imagine a form that saves two identical rows. Choose an assertion that can still pass, then add one that exposes the second row.', '假设表单写入了两条相同记录。先找一条仍能通过的断言，再加一条能抓住第二次写入的断言。'),
      t('Existence proves at least one row matches. In an empty test database, also require exactly one row after submission.', '存在性断言只能证明至少有一条匹配。在空测试库里还要断言提交后总共只有一条。')],
    aarondfrancis: ['quality','/learn/explain-composite-index/',t('Check speed without losing rows','优化查询时先核对结果'),
      t('Write down the 25 returned IDs in order. Add the proposed index and compare the plan and ordered IDs on the same data.', '按顺序记下查询返回的 25 个 ID。添加候选索引，用同一份数据对比查询计划和 ID 顺序。'),
      t('A different plan is useful evidence only after both ID lists agree. Measure runtime separately on a representative dataset.', '两份 ID 列表一致后再讨论计划变化。用有代表性的数据另测耗时。')],
    freekmurze: ['quality','/learn/queue-retries/',t('Replay one reminder','重放同一条提醒'),
      t('Before extracting a queue helper, write its promise in one sentence. Run the same reminder twice and inspect the saved time after each run.', '抽取队列工具前，先用一句话写下它应保证的行为。同一提醒执行两次，每次都查看保存的时间。'),
      t('The first timestamp must survive. That check covers the local write, not delivery by an external mail service.', '首次提醒时间必须保留。这个检查只覆盖本地写入，无法证明外部邮件只送达了一次。')],
    jessarcher: ['tools','/tools/validation/#try-it',t('Design an optional prompt','设计一个可跳过的提问'),
      t('A CLI asks for a due date. Specify what pressing Enter sends to a shared validator. Try omitting the key, then explicitly passing null.', '命令行让用户输入截止日期。先约定直接回车时传什么，再对比省略键和显式传 null。'),
      t('The date rule skips a missing key. Add nullable to accept null. A CLI must map its own input because HTTP middleware does not run there.', 'date 会跳过缺失的键，允许 null 要加 nullable。命令行没有 HTTP 中间件，需要自己约定输入转换。')],
    jasonmccreary: ['tools','/tools/artisan/#try-it',t('Review generated code before running it','执行前检查生成的文件'),
      t('Start with a draft for a Task with a title. Compare a generated model, a pending migration and the actual columns after migrate.', '从含标题的 Task 草稿开始，对照生成的模型、待执行迁移和执行后的数据表列。'),
      t('A generated class is not proof of a column. Demonstrate the missing-column error, then repair it with a second migration.', '仅生成类无法证明表里有对应字段。复现缺列错误，再用第二条迁移补上。')],
    overtrue: ['tools','/tools/env-check/#try-it',t('Trace an integration setting','追踪接入配置的生效时机'),
      t('Use the sample app name as a stand-in for a provider setting. Change it, rebuild the cache and compare a new process with an existing worker. Keep real credentials out.', '用示例应用名代替服务商配置。修改文件、重建缓存，对照新进程和常驻队列进程。不要输入真实凭据。'),
      t('A new process should see Nova first. Restart the worker to make its in-memory configuration match.', '新进程应先看到 Nova。重启队列进程后，两处配置才一致。')],
  } as const satisfies Record<typeof profiles[number]['handle'],readonly [keyof ReturnType<typeof getInterests>,string,string,string,string]>;
}

export function getFeaturedPeople(locale: Locale) {
  const notes = practiceNotes(locale);
  return profiles.map((profile) => {
    const { name, handle, initials, topic, description, work, url } = profile;
    const [interest, path, title, task, check] = notes[handle];
    return {
      practice: {interest, path, title, task, check},
      id: handle.toLowerCase(), name, handle, initials, topic: topic[locale],
      description: description[locale], work: work[locale], url,
      site: 'site' in profile ? profile.site : undefined,
    };
  });
}
