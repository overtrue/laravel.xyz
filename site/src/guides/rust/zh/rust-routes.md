---
course: rust-http
title: 在 web.rs 和 api.rs 里映射 URL
description: 选择 web 或 api 路由文件，用处理器函数生成链接，并把前缀和中间件放进同一组。
order: 1
checkpoint: "在 web.rs 和 api.rs 里各加一条 GET /notes。用 route:list 确认同时出现 /notes 和 /api/notes。"
minutes: 11
keywords: [路由, api 前缀, route 宏, 重定向, 中间件分组]
sources:
  - { label: Routing, url: 'https://laravel.com/rust/docs/0.x/routing' }
  - { label: Middleware, url: 'https://laravel.com/rust/docs/0.x/middleware' }
---

这门课仍然站在 0.x 测试版上。如果某个宏的名字不再能编译，去看和你安装的 crate 匹配的路由指南。

`src/app.rs` 注册了你最常用的两个文件：

```rust
.with_routing(|routing, _| {
    routing
        .web(routes::web::routes)
        .api(routes::api::routes);
})
```

`web` 带上会话组。`api` 是无状态的，并且给每个 URI 加上 `/api`，所以 `src/routes/api.rs` 里的 `route.get("/notes", notes::index)` 回应的是 `/api/notes`。需要 `/api/v1` 时用 `api_prefix` 改掉这个前缀：

```rust
routing.api(routes::api::routes).api_prefix("/api/v1");
```

第三种注册是 `routes`。它既不加会话，也不加 CSRF，也没有前缀。签名过的 webhook 这类路由用它，中间件由你自己挂上。Field Notes 现在还不需要这个文件。

## 动词、参数，以及能编译的链接

路由器有 `get`、`post`、`put`、`patch`、`delete` 和 `options`。`GET` 路由也会回应 `HEAD`。`on` 接受一组方法。`any` 回应每一种方法。

把笔记本的浏览器路由加在问候语旁边。处理器在下一课才写；这一步可以先指向你即将写的函数，或者在文件出现之前暂时用闭包。路由指南里的形状是：

```rust
use crate::http::handlers::notes;

pub fn routes(route: &mut Router) {
    route.get("/notes", notes::index);
    route.get("/notes/{note}", notes::show);
    route.post("/notes", notes::store);
}
```

`{note}` 是路由参数。对 `Note` 模型来说，Laravel 会把这一段绑定到模型。模型要到数据那门课才声明。在那之前，不要加 `{note}`，除非处理器接受的是别的东西，比如 `Params<i64>`。找不到模型是 404，不是 422。验证是另一种失败，它属于输入结构体。

链接指向处理器，而不是一条你希望以后还对得上的字符串：

```rust
let url = route!(notes::show, &note)?;
let response = redirect!(notes::show, &note);
```

两个宏都在 prelude 里。改路径不会留下过期的字符串；删掉处理器时，每一处 `route!` 和 `redirect!` 都会变成编译错误。没有处理器的重定向路由和视图路由是例外：那些要用 URI 来链接。`route.redirect("/here", "/there")` 是 302。`permanent_redirect` 是 301。

自己没有数据的页面可以省掉处理器。`route.view("/about", "about")` 渲染视图。`route.inertia("/pricing", "Pricing")` 渲染 Inertia 组件。Field Notes 会用真正的处理器，因为笔记本有数据。

## 前缀和中间件分组

`Authenticate` 是文档里的中间件，会把访客送到登录页（对期望 JSON 的请求则返回 401）。你现在还没有登录页。这个分组仍然值得先登记，这样后面的访问课有地方挂笔记的修改路由：

```rust
use laravel::auth::Authenticate;

route.prefix("/notes").middleware(Authenticate).group(|route| {
    route.get("/", notes::index);
    route.post("/", notes::store);
});
```

分组上的中间件会包住里面的每条路由。元组按顺序跑多个：`middleware((Authenticate, RequireVerifiedEmail))`。本系列的 Field Notes 不要求已验证邮箱。等你需要那道墙时，验证指南在那里。

看结果：

```shell
laravel route:list --path=notes -v
```

你应该能指出哪些路由带会话组，哪些如果复制进 `api.rs` 会落在 `/api` 下面，哪些站在 `Authenticate` 后面。
