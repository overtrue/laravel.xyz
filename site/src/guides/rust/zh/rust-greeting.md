---
course: rust-start
title: 用处理器回应 /greeting
description: 在 web.rs 里注册一个闭包，再把它挪到 src/http/handlers，并用 route:list 找回这个文件。
order: 3
checkpoint: "改掉问候语，让 laravel dev 重新构建，并确认 /greeting 显示新文字。"
minutes: 10
keywords: [路由, 处理器, web.rs, route:list, 目录结构]
sources:
  - { label: Routing, url: 'https://laravel.com/rust/docs/0.x/routing' }
  - { label: Directory structure, url: 'https://laravel.com/rust/docs/0.x/structure' }
  - { label: The prelude, url: 'https://laravel.com/rust/docs/0.x/prelude' }
---

测试版的约定仍然有效：你今天抄下的路由签名，1.0 之前可能改变。这一课的契约是路由指南。

请求到达时，Laravel 用方法和 URI 匹配路由。最小的路由是一个闭包。在 `src/routes/web.rs` 已有的 `routes` 函数里加上：

```rust
use laravel::prelude::*;

pub fn routes(route: &mut Router) {
    route.get("/greeting", async || "Hello from Field Notes");
}
```

保留起步应用已经注册的路由。`web` 路由走 web 中间件组：会话、加密 cookie 和 CSRF 保护。写在这个文件里的路由不用你自己再加这组中间件。

`laravel dev` 会在 Rust 文件变化时重新构建。打开 `http://127.0.0.1:8000/greeting`。如果编译器让重建停下来，先读错误再刷新。构建成功时，CLI 不打印编译器输出。

## 把页面挪进处理器

路由文件里堆满闭包会很难读。路由指南的下一步是处理器：`src/http/handlers` 下的一个 async 函数。创建 `src/http/handlers/greeting.rs`：

```rust
use laravel::prelude::*;

pub async fn show() -> &'static str {
    "Hello from Field Notes"
}
```

在 `src/http/handlers/mod.rs` 里，用和其他处理器模块一样的方式声明它。如果那些行是 `pub mod`，你的也一样：

```rust
pub mod greeting;
```

让路由指向这个函数。路由文件保持为一份 URI 清单：

```rust
use crate::http::handlers::greeting;

pub fn routes(route: &mut Router) {
    route.get("/greeting", greeting::show);
}
```

处理器的参数是提取器。这一页不需要请求里的任何东西，所以参数列表是空的。后面的课会在这个位置加上 `User`、`Valid<StoreNote>` 和 `Auth<User>`。函数的返回值就是响应。这一页返回字符串就够了。

## 看见这条路由，以及目录的其余部分

在应用目录里：

```shell
laravel route:list
```

`-v` 会带上中间件。`--path=greeting` 把列表收成这个 URI。`--json` 打印 JSON。`--handler=greeting` 按处理器过滤。

目录结构指南是你接下来要加的东西的地图：

| 路径 | 本系列会放什么 |
| --- | --- |
| `src/routes/web.rs` | 浏览器路由，带会话和 CSRF |
| `src/routes/api.rs` | 无状态路由，前缀是 `/api` |
| `src/http/handlers/` | 每种资源一个模块 |
| `src/models/` | 起步应用的 `User`，然后是 `Note` |
| `database/migrations/` | 会编译进二进制的结构变更 |
| `resources/js/pages/` | Inertia 组件，例如 `Notes/Index.tsx` |
| `resources/views/` | Jinja 模板，包括邮件 |
| `tests/` | `#[laravel::test]` 函数 |
| `src/app.rs` | 路由、认证守卫和 `migrations!` |

`src/lib.rs` 声明模块。Rust 只编译你声明过的模块。新的 `jobs` 或 `policies` 目录如果没有 `mod` 行，里面的属性宏不会运行，编译器也不会警告。目录结构指南给出的形状是：`src/lib.rs` 里写 `pub mod jobs;`，再在 `src/jobs/mod.rs` 里写 `mod process_note;`。

Cargo 的产物在 `target/`，前端依赖在 `node_modules/`，构建出的资源在 `public/build/`，秘密在 `.env`。Git 已经忽略它们。不要为了“方便分享课时”把它们提交上去。
