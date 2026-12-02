---
course: rust-http
title: 把页面放进处理器，并绑定用户
description: 给 Field Notes 一个处理器模块，再让 /users/{user} 读出一行，或者返回 404。
order: 2
checkpoint: "分别请求一个真实用户 id 和一个不存在的 id。只有不存在的那个应该是 404。"
minutes: 10
keywords: [处理器, 路由模型绑定, User, "404", 提取器]
sources:
  - { label: Routing, url: 'https://laravel.com/rust/docs/0.x/routing' }
  - { label: Models, url: 'https://laravel.com/rust/docs/0.x/models' }
  - { label: Directory structure, url: 'https://laravel.com/rust/docs/0.x/structure' }
---

测试版的处理器风格就是路由指南里的那种：路由文件点出一个函数，函数放在 `src/http/handlers`。Field Notes 的笔记也会这样。这一课用起步应用已经有的 `User` 模型，因为笔记模型还不存在。等 `Note` 成为模型之后，绑定方式相同。

创建 `src/http/handlers/users.rs`，并在 `src/http/handlers/mod.rs` 里和其他模块一样写上 `pub mod users;`。

```rust
use laravel::prelude::*;

use crate::models::User;

pub async fn show(user: User) -> String {
    user.name
}
```

在 `src/routes/web.rs` 里注册：

```rust
use crate::http::handlers::users;

route.get("/users/{user}", users::show);
```

参数名是结构体名的蛇形：`User` 对应 `{user}`，`BlogPost` 对应 `{blog_post}`。请求 `/users/1` 会读出那一行并传进来。如果没有这个 id，Laravel 返回 404，不再执行处理器的其余部分。这是记录缺失，不是验证错误。表单结构体拒绝请求体时，你才会遇到 422。

只有在 `migrate` 没有给你一个能打开的用户时，才需要自己放进一行。认证指南的注册路径使用 `create!`，它会替你哈希 `Password`。在登录那一课之前，用一段随后就删掉的闭包插入一行就够了，或者等你试登录表单时再创建用户。不要编造一个 tinker 命令。本系列跟随的文档没有给出 REPL。

## 处理器可以索取什么

参数就是提取器。后面的课要读请求体时，顺序有讲究：`Valid<T>` 必须是最后一个参数，因为它会消耗请求体。模型参数不会，所以单独的 `show(user: User)` 没问题。

返回 `user.name` 会把名字当作响应体。把整个 `User` 当成 JSON 返回，对 JSON 响应来说也能编译，但模型指南提醒过序列化：`PasswordHash` 不实现 `Serialize`，除非字段标了 `#[serde(skip)]`，否则 `#[model]` 会拒绝它。起步应用的用户可以加载。把它整个倒进页面并不自动安全。页面那门课只返回屏幕需要的字段。

## 一个不假装表已经存在的笔记处理器

加上 `src/http/handlers/notes.rs`，列表页说实话：

```rust
pub async fn index() -> &'static str {
    "Field Notes has no table yet."
}
```

```rust
route.get("/notes", notes::index);
```

在模型那门课之前，先不要加 `{note}`。绑定到一个还不是模型的类型，不会走 `User` 的例子。本系列也不会为了凑出来再发明第二种绑定语法。

`laravel route:list --path=users` 应该能看到 `users::show`。`laravel route:list --path=notes` 应该能看到 `notes::index`。请求一个你知道存在的用户 id，再请求一个你知道不存在的。记下状态码。不存在的那个就是路由指南说的 404。
