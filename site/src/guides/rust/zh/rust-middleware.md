---
course: rust-http
title: 用中间件区分会话路由和访客门槛
description: 看 web 分组已经做了什么，再把笔记本放进 Authenticate，而不必自己写这个中间件。
order: 3
checkpoint: "以访客身份请求 Authenticate 分组里的路由，记下你是被重定向，还是得到 401。"
minutes: 9
keywords: [中间件, Authenticate, CSRF, 会话, web 分组]
sources:
  - { label: Middleware, url: 'https://laravel.com/rust/docs/0.x/middleware' }
  - { label: Routing, url: 'https://laravel.com/rust/docs/0.x/routing' }
  - { label: Authentication, url: 'https://laravel.com/rust/docs/0.x/authentication' }
---

中间件包在处理器外面。Field Notes 的浏览器保护大多来自已经存在的分组。只有访客不该通过的地方，才加上 `Authenticate`。

用 `web` 注册的路由已经跑在 web 中间件组里。这一组提供会话、加密 cookie 和 CSRF 保护。从你自己的源站提交的表单，可以带上这一组期望的令牌。测试指南提到，测试客户端会把请求标成同源，所以测试里 CSRF 会放行。从别的网站向 `/notes` 发帖的人，不该拿到这个放行。学会这一点，不需要你重写 CSRF。把路由放进 `web` 文件，分组就已经在了。

用 `api` 注册的路由没有这一组。它们是无状态的，URI 以 `/api` 开头。调用 `/api/notes` 的 JSON 客户端不会带上会话 cookie，除非你有意这样设计。Field Notes 把笔记本放在 `web` 路由上。等你需要无状态调用者时，再做 API 版本。

`routes()` 是第三个开关。这些路由没有会话，没有 CSRF 检查，也没有前缀。路由指南里的 webhook 示例自己挂中间件：

```rust
route.middleware(verify_stripe_signature).group(|route| {
    route.post("/webhooks/stripe", webhooks::stripe);
});
```

等你真的要校验某个服务商的签名时，这个函数由你来写。本系列不编造一个 Stripe 校验器。

## 访客门槛

`Authenticate` 是框架自带的中间件。中间件指南里是这样：

```rust
use laravel::auth::Authenticate;

route.middleware(Authenticate).group(|route| {
    route.get("/notes", notes::index);
});
```

一旦你用 `#[laravel::auth::page(login)]` 标出登录处理器，访客打到这条路由就会被重定向到登录页。期望 JSON 的请求则得到 401。两种结果都来自认证指南对 `Authenticate` 的说明。登录页还没写好时，重定向目标就是起步应用在缺少这个页面时的行为。这一课要核对的是状态码或重定向，不是一份做完的表单。

多个中间件可以共用一条路由。指南按你列出的顺序执行：

```rust
use laravel::auth::{Authenticate, RequireVerifiedEmail};

route.get("/billing", billing::show).middleware((Authenticate, RequireVerifiedEmail));
```

`RequireVerifiedEmail` 属于验证指南。Field Notes 先不打开它。元组放在这里，是为了让你看见认证和邮箱验证是两道不同的墙。

直接写在路由上的中间件，会加在分组之外。`laravel route:list -v --path=notes` 能看到这一叠。确认 web 分组在，是因为路由写在 `web.rs`；确认 `Authenticate` 在，是因为你加上了它。只放进 `api.rs` 的路由，不该意外带上会话组。
