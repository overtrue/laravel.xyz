import type { Locale } from '../lib/locale';
import { rustCourses, rustStops, type RustCourseId } from './rust';

const l = (en: string, zh: string) => ({ en, zh });
type Copy = ReturnType<typeof l>;
type Question = { lesson: string; prompt: Copy; code?: string; hint?: Copy; choices: [Copy, Copy, Copy]; correct: 0 | 1 | 2; why: Copy };
type Round = [Question, Question, Question, Question];

export const rustQuizzes: Record<RustCourseId, Round> = {
  'rust-start': [
    { lesson: 'rust-beta', prompt: l('Laravel Rust is in its first beta. What should you expect from the API before 1.0?', 'Laravel Rust 处于首个测试版。1.0 之前，接口会怎样？'),
      hint: l('The installation guide opens with a warning about releases before 1.0.', '安装指南开头就警告了 1.0 之前的版本。'),
      choices: [l('It is a frozen port of Laravel PHP, so the method names cannot change', '它是 Laravel PHP 的冻结移植，方法名不会变'), l('Releases before 1.0 may include breaking changes to APIs and configuration', '1.0 之前的版本可能包含接口和配置的破坏性变更'), l('Only the queue API is allowed to change; routing is already stable', '只有队列接口还能改，路由已经稳定')], correct: 1,
      why: l('The official installation guide says releases before 1.0 may include breaking changes. The framework is also not a blind PHP port.', '官方安装指南写明，1.0 之前的版本可能包含破坏性变更。它也不是 PHP 的逐行移植。') },
    { lesson: 'rust-new-app', prompt: l('You want a Rust app and you want to skip the language prompt. Which command matches the install guide?', '你要创建一个 Rust 应用，并跳过语言提问。哪条命令符合安装指南？'),
      choices: [l('composer create-project laravel/laravel field-notes --rust', 'composer create-project laravel/laravel field-notes --rust'), l('laravel new field-notes --rust', 'laravel new field-notes --rust'), l('cargo new field-notes --bin laravel', 'cargo new field-notes --bin laravel')], correct: 1,
      why: l('laravel new creates the app. Pass --rust when you do not want the CLI to ask which language to use.', 'laravel new 负责创建应用。不想让 CLI 询问语言时，加上 --rust。') },
    { lesson: 'rust-new-app', prompt: l('The directory is field-notes. What do your Rust imports start with?', '目录名叫 field-notes。Rust 导入应该从哪里开始？'),
      code: 'use app::models::User;',
      choices: [l('app::, because the library name stays app', 'app::，因为库名保持为 app'), l('field_notes::, because Cargo rewrites the package name into the crate root', 'field_notes::，因为 Cargo 会把包名改成 crate 根'), l('laravel::models::, because models live in the framework crate', 'laravel::models::，因为模型在框架 crate 里')], correct: 0,
      why: l('The install guide says the library is always named app, whatever you call the project. Rename the package in Cargo.toml if you want a different binary name, and keep the [lib] name app.', '安装指南说明，无论项目叫什么，库名都是 app。可以改 Cargo.toml 里的包名，但 [lib] 名称要保持 app。') },
    { lesson: 'rust-beta', prompt: l('On Laravel Cloud, what did the published comparison say about a cold build?', '在 Laravel Cloud 上，已公布的对比怎么描述冷构建？'),
      hint: l('The same post that reports 1,774 requests per second also names the build-time cost.', '同一篇文章在给出每秒 1,774 个请求的同时，也写了构建时间的代价。'),
      choices: [l('Laravel Rust’s cold build took a median of about three minutes, against 27 seconds for Laravel PHP', 'Laravel Rust 的冷构建中位数约三分钟，Laravel PHP 是 27 秒'), l('Both stacks built in 27 seconds, and only request throughput differed', '两边都是 27 秒，差别只在请求吞吐'), l('Laravel Rust compiled in 154 milliseconds, the same figure as its wake time', 'Laravel Rust 在 154 毫秒内编译完成，和唤醒时间是同一个数字')], correct: 0,
      why: l('Aaron Francis’s launch post says a cold build on Cloud takes a median of about three minutes, against 27 seconds for Laravel PHP. The 154 millisecond figure is the median wake from sleep, not compile time.', 'Aaron Francis 的发布文写明，Cloud 上的冷构建中位数约三分钟，Laravel PHP 是 27 秒。154 毫秒是从休眠唤醒的中位数，不是编译时间。') },
  ],
  'rust-http': [
    { lesson: 'rust-routes', prompt: l('You define route.get("/notes", notes::index) in src/routes/api.rs. Which URL matches it?', '你在 src/routes/api.rs 里写了 route.get("/notes", notes::index)。哪个 URL 会匹配它？'),
      choices: [l('/notes, because API routes share the web prefix', '/notes，因为 API 路由和 Web 共用前缀'), l('/api/notes, because routes registered with api receive the /api prefix', '/api/notes，因为用 api 注册的路由会加上 /api 前缀'), l('/api/v1/notes, unless you delete the version segment from the handler name', '/api/v1/notes，除非从处理器名字里删掉版本段')], correct: 1,
      why: l('The routing guide says Laravel prefixes every URI in the api route file with /api. Change that with api_prefix if you want a different prefix.', '路由指南说明，api 路由文件里的每个 URI 都会加上 /api。想换前缀就用 api_prefix。') },
    { lesson: 'rust-routes', prompt: l('A handler is renamed. What still compiles when the old string URL is gone?', '处理器改名之后，旧的字符串 URL 没了，什么写法仍然能通过编译？'),
      code: 'redirect!(notes::show, &note)',
      choices: [l('A hardcoded "/notes/42" in the handler', '处理器里写死的 "/notes/42"'), l('redirect! and route! aimed at the handler function', '指向处理器函数的 redirect! 和 route!'), l('The route name stored in a PHP lang file', '写在 PHP 语言文件里的路由名')], correct: 1,
      why: l('route! and redirect! point at the handler. Renaming or removing that function is a compile error at every call site.', 'route! 和 redirect! 指向处理器。改名或删除后，每个调用处都会变成编译错误。') },
    { lesson: 'rust-handlers', prompt: l('A request hits /users/42 and no user has that id. What does route model binding do?', '请求打到 /users/42，但没有这个 id 的用户。路由模型绑定会怎样？'),
      choices: [l('It passes a default User with id 0 into the handler', '它会把 id 为 0 的默认 User 传进处理器'), l('It responds with 404 and does not run the handler body', '它返回 404，不执行处理器主体'), l('It returns 422 because the id failed validation', '它返回 422，因为 id 没通过验证')], correct: 1,
      why: l('The routing guide’s binding example says Laravel responds with a 404 page when no user has that id.', '路由指南的绑定示例写明，没有对应用户时 Laravel 返回 404 页面。') },
    { lesson: 'rust-middleware', prompt: l('Which group already gives a route sessions, encrypted cookies, and CSRF protection?', '哪一组路由已经带有会话、加密 cookie 和 CSRF 保护？'),
      choices: [l('Routes registered with web', '用 web 注册的路由'), l('Routes registered with api', '用 api 注册的路由'), l('Routes registered with routes, before you add middleware yourself', '用 routes 注册、且你还没自己加中间件的路由')], correct: 0,
      why: l('web routes run in the web middleware group. api routes are stateless. routes() adds neither the session group nor the CSRF check.', 'web 路由走 web 中间件组。api 路由是无状态的。routes() 既不加会话组，也不做 CSRF 检查。') },
  ],
  'rust-records': [
    { lesson: 'rust-notes-migration', prompt: l('A notes migration has already run in production. How do you remove a column you no longer want?', 'notes 迁移已经在生产环境跑过。你想去掉一列，应该怎么做？'),
      choices: [l('Add a down() function and run migrate:rollback', '加上 down()，再运行 migrate:rollback'), l('Edit the original create_notes migration and deploy it again', '改掉原来的 create_notes 迁移再部署一次'), l('Write a new forward migration that alters the table', '再写一个向前的迁移去修改表')], correct: 2,
      why: l('Migrations are forward-only. There is no down function or rollback command. A migration that already ran will not run again if you edit it.', '迁移只向前。没有 down 函数，也没有回滚命令。已经跑过的迁移再编辑也不会重跑。') },
    { lesson: 'rust-note-model', prompt: l('Which filter matches the typed column API?', '哪种过滤写法符合带类型的列接口？'),
      code: 'Note::query().filter(Note::title.starts_with("Field") & Note::user_id.eq(user.id))',
      choices: [l('The example above: & combines two typed comparisons', '上面的例子：用 & 组合两个带类型的比较'), l('Note::where("user_id", user.id).orWhere("title", "like", "Field%")', 'Note::where("user_id", user.id).orWhere("title", "like", "Field%")'), l('Note::query().filter("user_id = " + user.id)', 'Note::query().filter("user_id = " + user.id)')], correct: 0,
      why: l('Model filters use typed columns such as Note::user_id.eq(...). Combine them with &, |, and !. String where clauses are not the model API.', '模型过滤使用 Note::user_id.eq(...) 这样的带类型列。用 &、| 和 ! 组合。模型接口不是字符串 where。') },
    { lesson: 'rust-note-author', prompt: l('The index prints note.user.name for every row, and you never called with. What happens?', '列表要打印每条 note.user.name，但你没有调用 with。会发生什么？'),
      choices: [l('Laravel lazy-loads each author, one query per note', 'Laravel 会惰性加载每个作者，每条笔记一次查询'), l('The author is not loaded. Relationships are never lazy-loaded for you', '作者不会被加载。关联不会在背后惰性加载'), l('The query fails at compile time because name is a private field', '因为 name 是私有字段，查询在编译期失败')], correct: 1,
      why: l('The relationships guide says relationships are never lazy-loaded. Load them with with, or query them through note.user().', '关联指南写明，关联不会在背后惰性加载。用 with 加载，或通过 note.user() 查询。') },
    { lesson: 'rust-notes-migration', prompt: l('Where does a new migration file have to live so the starter app embeds it?', '新迁移文件要放在哪里，起步应用才会把它编进二进制？'),
      choices: [l('database/migrations/, directly in that directory', '直接放在 database/migrations/ 里'), l('database/migrations/notes/, a subdirectory named after the table', '放在 database/migrations/notes/，用表名做子目录'), l('src/models/migrations/, next to the model', '放在 src/models/migrations/，紧挨着模型')], correct: 0,
      why: l('The migrations! macro embeds every .rs file directly inside database/migrations. Subdirectories are not scanned.', 'migrations! 宏会嵌入 database/migrations 根目录下的每个 .rs 文件。子目录不会被扫描。') },
  ],
  'rust-access': [
    { lesson: 'rust-store-note', prompt: l('StoreNote has no anyone, authenticated, or authorize. What fails?', 'StoreNote 没有 anyone、authenticated 或 authorize。什么会失败？'),
      choices: [l('The handler still runs, and Laravel rejects the body at runtime', '处理器仍会运行，Laravel 在运行时拒绝请求体'), l('The code does not compile', '代码无法编译'), l('The request is stored, and extra fields are written too', '请求会被保存，多余字段也会写入')], correct: 1,
      why: l('Every request input type must declare who may submit it. Without anyone, authenticated, or authorize, it does not compile.', '每个从请求验证的类型都必须声明谁可以提交。没有 anyone、authenticated 或 authorize，就无法编译。') },
    { lesson: 'rust-store-note', prompt: l('StoreNote fills Note and only declares title and body. The client also sends user_id. What is stored?', 'StoreNote 填充 Note，只声明了 title 和 body。客户端还传了 user_id。会存下什么？'),
      code: 'create!(Note { user: &user, ..form })',
      choices: [l('The client’s user_id, because JSON keys override the struct', '客户端的 user_id，因为 JSON 键会覆盖结构体'), l('The author you set in the handler. The extra field is ignored', '你在处理器里设置的作者。多余字段被忽略'), l('Nothing. Unknown fields fail validation with 422', '什么都不存。未知字段会以 422 验证失败')], correct: 1,
      why: l('A fill struct lists the only columns the request may write. ..form copies those fields, and a submitted user_id is ignored. Set the author yourself.', '填充结构体列出请求可以写的列。..form 只复制这些字段，客户端提交的 user_id 会被忽略。作者要你自己设置。') },
    { lesson: 'rust-note-policy', prompt: l('UpdateNote uses Sometimes for title. A JSON PATCH omits title and sends body. What should the update do?', 'UpdateNote 的 title 用了 Sometimes。JSON PATCH 省略了 title，只发送 body。更新应该怎样？'),
      choices: [l('Clear the title, because an omitted field means null', '清空标题，因为省略的字段表示 null'), l('Keep the current title and write the submitted body', '保留当前标题，并写入提交的正文'), l('Reject the request, because title is required even when it is absent', '拒绝请求，因为 title 即使没出现也是必填')], correct: 1,
      why: l('Sometimes::Missing means the request left the field out, and ..input skips it. Sometimes::Present runs the rules and writes the value.', 'Sometimes::Missing 表示请求没带这个字段，..input 会跳过它。Sometimes::Present 会执行规则并写入值。') },
    { lesson: 'rust-sign-in', prompt: l('Why is the login password a Password rather than a String?', '为什么登录密码用 Password，而不是 String？'),
      choices: [l('So the plain-text password stays out of logs, and an over-long password fails on that field', '这样明文密码不会进日志，过长的密码会在这个字段上验证失败'), l('So the hash is serialized into the Inertia page for the browser to store', '这样哈希会序列化进 Inertia 页面，由浏览器保存'), l('So validation can skip the required rule', '这样验证可以跳过 required 规则')], correct: 0,
      why: l('The authentication guide types the field as laravel::hash::Password. It redacts the plain text in logs and fails validation when a password is too long to hash. PasswordHash, the stored form, does not implement Serialize.', '认证指南把该字段标成 laravel::hash::Password。它会在日志里隐去明文，密码长到无法哈希时验证失败。存进数据库的 PasswordHash 不实现 Serialize。') },
  ],
  'rust-pages': [
    { lesson: 'rust-inertia-notes', prompt: l('Which handler return matches the Inertia guide’s page render?', '哪种处理器返回值符合 Inertia 指南的页面渲染？'),
      choices: [l('inertia::render("Notes/Index", props! { notes })', 'inertia::render("Notes/Index", props! { notes })'), l('view("Notes/Index", props! { notes })', 'view("Notes/Index", props! { notes })'), l('Json(notes), with the React route declared in routes/api.php', 'Json(notes)，React 路由写在 routes/api.php')], correct: 0,
      why: l('Inertia handlers return inertia::render with the component name and props. The React file is resources/js/pages/Notes/Index.tsx. view() is the server-template function, not the Inertia one.', 'Inertia 处理器返回 inertia::render，带上组件名和 props。React 文件是 resources/js/pages/Notes/Index.tsx。view() 是服务端模板函数，不是 Inertia。') },
    { lesson: 'rust-inertia-notes', prompt: l('A Note model includes a secret you do not want in the page JSON. What does the Inertia guide tell you to do?', 'Note 模型里有一个不想出现在页面 JSON 中的秘密。Inertia 指南让你怎么做？'),
      choices: [l('Mark that field with #[serde(skip)]', '给该字段加上 #[serde(skip)]'), l('Rely on Inertia to drop every non-string field', '靠 Inertia 丢掉所有非字符串字段'), l('Render the page with route.view so props are skipped', '改用 route.view 渲染页面，这样就会跳过 props')], correct: 0,
      why: l('Every prop is visible to anyone inspecting the page. Mark private model fields with #[serde(skip)]. PasswordHash cannot be serialized at all unless you skip it.', '每个 prop 都能被查看页面的人看到。私有模型字段要标 #[serde(skip)]。PasswordHash 根本不能序列化，除非你跳过它。') },
    { lesson: 'rust-share-view', prompt: l('A share page is resources/views/notes/share.html. How do you render it?', '分享页是 resources/views/notes/share.html。你怎么渲染它？'),
      choices: [l('view("notes.share", data! { note => note })', 'view("notes.share", data! { note => note })'), l('view("notes/share.html", note)', 'view("notes/share.html", note)'), l('inertia::render("notes.share", data! { note })', 'inertia::render("notes.share", data! { note })')], correct: 0,
      why: l('View names use the path inside resources/views without .html, and dots for directories. Data is passed with data!. Output is HTML-escaped.', '视图名是 resources/views 下的路径，去掉 .html，目录用点号。数据用 data! 传入。输出会做 HTML 转义。') },
    { lesson: 'rust-defer-notes', prompt: l('The profile should paint the user immediately and load their notes afterward. Which prop wrapper is that?', '个人页要先画出用户，再加载他们的笔记。该用哪种 prop 包装？'),
      choices: [l('inertia::defer around the notes query', '用 inertia::defer 包住笔记查询'), l('task::background, then return an empty notes array', '用 task::background，然后返回空的笔记数组'), l('Json(notes) from an /api route that the page polls', '由 /api 路由返回 Json(notes)，页面再轮询')], correct: 0,
      why: l('inertia::defer omits the prop from the first response and fetches it after the page mounts. Capture owned values with async move because the callback cannot borrow the handler’s locals.', 'inertia::defer 不会把这个 prop 放进第一次响应，页面挂载后再取。回调不能借用处理器的局部变量，所以用 async move 捕获拥有的值。') },
  ],
  'rust-work': [
    { lesson: 'rust-queue-note', prompt: l('ProcessNote stores the Note model. What does the worker persist and reload?', 'ProcessNote 保存了 Note 模型。worker 会持久化并重新加载什么？'),
      code: 'ProcessNote { note }.dispatch().await?;',
      choices: [l('The whole struct, including unloaded relationships', '整个结构体，包括未加载的关联'), l('Only the primary key, then a fresh row before handle runs', '只存主键，handle 运行前再读出最新的一行'), l('The rendered HTML of the note, so the database is not needed later', '笔记的 HTML，这样之后就不需要数据库')], correct: 1,
      why: l('The queues guide says a model field serializes only its primary key. The worker reloads the row before handle. Relationships are not serialized.', '队列指南写明，模型字段只序列化主键。worker 在 handle 之前重新读取这一行。关联不会被序列化。') },
    { lesson: 'rust-queue-note', prompt: l('You dispatch ProcessNote inside the same database transaction that inserts the note. The transaction rolls back. What reaches the queue?', '你在插入笔记的同一数据库事务里分发 ProcessNote。事务回滚了。队列里会有什么？'),
      choices: [l('The job is discarded with the rollback', '任务会随回滚一起丢弃'), l('The job runs immediately on the sync connection', '任务会在 sync 连接上立刻运行'), l('The job is pushed before the insert, so the worker must tolerate a missing row', '任务会在插入之前入队，worker 必须容忍找不到行')], correct: 0,
      why: l('Dispatch inside a transaction waits for commit and is discarded on rollback, so a worker does not see a job whose row never landed.', '事务里的分发会等到提交，回滚时丢弃。worker 不会拿到一行从未写入的任务。') },
    { lesson: 'rust-welcome-flow', prompt: l('A welcome workflow hits run.sleep(3.days()). What keeps running while it waits?', '欢迎工作流执行到 run.sleep(3.days())。等待期间什么还在运行？'),
      choices: [l('A worker stays parked on that run for three days', '一个 worker 会为这次运行占住三天'), l('Nothing for that run. It suspends, and no worker is held during the sleep', '这次运行什么都不占。它会挂起，休眠期间不占用 worker'), l('An in-memory task::background future, which is lost on restart', '一个内存里的 task::background future，重启就丢了')], correct: 1,
      why: l('Workflows run on your queue workers. At a sleep they suspend, save their progress, and consume no worker until the next advance. A restart can resume them.', '工作流跑在队列 worker 上。遇到休眠就挂起并保存进度，下次推进之前不占用 worker。重启后可以继续。') },
    { lesson: 'rust-note-mail', prompt: l('The HTTP handler should not wait on the mail provider. Which call matches that?', 'HTTP 处理器不应该等待邮件服务商。哪种调用符合这一点？'),
      choices: [l('mail::to(&user).send(NoteShared::new(note)?).await?', 'mail::to(&user).send(NoteShared::new(note)?).await?'), l('mail::to(&user).queue(NoteShared::new(note)?).await?', 'mail::to(&user).queue(NoteShared::new(note)?).await?'), l('Returning the mailable from the note’s public show route', '在笔记的公开 show 路由里返回这个 mailable')], correct: 1,
      why: l('queue renders the message and pushes it onto the queue so the response is not waiting on the provider. send waits. Returning a mailable is the preview response, not delivery.', 'queue 会先渲染邮件再推进队列，响应就不必等待服务商。send 会等待。直接返回 mailable 是预览，不是投递。') },
  ],
  'rust-ship': [
    { lesson: 'rust-note-tests', prompt: l('What does this test actually boot?', '这个测试实际启动了什么？'),
      code: '#[laravel::test]\nasync fn guests_cannot_store_notes(app: Application) {\n    app.post("/notes").form([("title", "")]).await.assert_redirect();\n}',
      choices: [l('An isolated application and the HTTP stack, without binding a network port', '一个隔离的应用和 HTTP 栈，不占用网络端口'), l('A listening server on 127.0.0.1:8000 that the test must shut down', '一个监听 127.0.0.1:8000 的服务器，测试结束要关掉'), l('Only the Note struct, because Application skips middleware', '只有 Note 结构体，因为 Application 会跳过中间件')], correct: 0,
      why: l('#[laravel::test] with an Application argument sends the request through middleware, routing, and handlers without binding a port. Each test gets its own application.', '带 Application 参数的 #[laravel::test] 会让请求走过中间件、路由和处理器，但不占用端口。每个测试有自己的应用。') },
    { lesson: 'rust-release', prompt: l('Which production pair matches the deployment guide’s warning?', '哪一组生产配置符合部署指南的警告？'),
      choices: [l('APP_ENV=production and APP_DEBUG=false', 'APP_ENV=production 且 APP_DEBUG=false'), l('APP_ENV=local and APP_DEBUG=true, so Cloud can show stack traces to visitors', 'APP_ENV=local 且 APP_DEBUG=true，这样 Cloud 才能把堆栈显示给访客'), l('APP_DEBUG=true only on the health-check route', '只在健康检查路由上设置 APP_DEBUG=true')], correct: 0,
      why: l('With debug mode on, server errors render the error, its causes, the route, and the request for anyone to see. Set APP_DEBUG to false before you deploy.', '调试模式打开时，服务器错误会把错误、原因、路由和请求渲染给任何人看。部署前要把 APP_DEBUG 设为 false。') },
    { lesson: 'rust-cloud-beta', prompt: l('You are configuring a Laravel Cloud environment for this app. Where does the deployment guide put migrate?', '你在为这个应用配置 Laravel Cloud 环境。部署指南把 migrate 放在哪里？'),
      code: 'cargo build --release\nnpm ci && npm run build\nfield-notes migrate --force',
      choices: [l('In the build commands, before cargo build', '放在构建命令里，位于 cargo build 之前'), l('In the deploy commands, so Cloud runs it once per deploy', '放在部署命令里，这样 Cloud 每次部署只跑一次'), l('In a per-instance boot script, once on every replica', '放在每个实例的启动脚本里，每个副本都跑一次')], correct: 1,
      why: l('The deployment guide puts the frontend and cargo build in build commands, and example-app migrate --force in deploy commands. Cloud runs deploy commands once per deploy.', '部署指南把前端和 cargo build 放在构建命令，把 example-app migrate --force 放在部署命令。Cloud 每次部署只运行一次部署命令。') },
    { lesson: 'rust-cloud-beta', prompt: l('A reusable crate should depend on laravel-rust. What does the package guide require of its features?', '一个可复用的 crate 要依赖 laravel-rust。扩展包指南对 features 有什么要求？'),
      choices: [l('Leave default features on so Inertia is always present', '保持默认 features 打开，这样 Inertia 一定存在'), l('Disable default features, and enable only the ones the package uses', '关掉默认 features，只打开扩展包真正用到的'), l('Avoid laravel-rust and depend on axum alone', '不要依赖 laravel-rust，只依赖 axum')], correct: 1,
      why: l('Cargo unifies features across the graph. Default features in a package would force Inertia and MiniJinja onto every app that installs it. The documented example sets default-features = false.', 'Cargo 会在依赖图里合并 features。扩展包若打开默认 features，就会把 Inertia 和 MiniJinja 强加给每个安装它的应用。文档示例使用 default-features = false。') },
  ],
};

export function rustQuizKey(id: RustCourseId) {
  return rustQuizzes[id].map(question => question.correct).join('');
}

export function rustQuizStops(locale: Locale) {
  return rustCourses.map(({ id }) => ({ id, key: rustQuizKey(id), title: rustStops[id][locale] }));
}
