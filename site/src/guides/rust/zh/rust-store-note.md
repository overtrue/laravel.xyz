---
course: rust-access
title: 笔记只能从验证过的表单进来
description: StoreNote 必须声明谁可以提交，create! 会忽略结构体没有列出的字段。
order: 1
checkpoint: "POST 一个超过 120 个字符的标题，并额外带上 user_id。标题被拒绝；存下来的作者是当前登录用户。"
minutes: 12
keywords: [验证, laravel::input, fills, create, Valid]
sources:
  - { label: Validation, url: 'https://laravel.com/rust/docs/0.x/validation' }
  - { label: Models, url: 'https://laravel.com/rust/docs/0.x/models' }
---

访问这门课仍然是 0.x。如果某条规则或属性不再能编译，对照你所安装 crate 的验证指南，而不是 PHP Laravel。

验证指南的规则很硬：每个输入结构体都要有 `#[validate(anyone)]`、`#[validate(authenticated)]`，或者一个 `authorize` 方法。三者都没有，结构体无法编译。Field Notes 不是公开的剪贴板，所以保存笔记需要已登录用户。

`#[laravel::input(fills = Note)]` 把 `StoreNote` 标成可以进入新 `Note` 的唯一数据。然后 `create!` 会忽略结构体没有声明的东西。客户端即使提交了 `user_id`，也不能自己选作者。

```rust
use laravel::prelude::*;
use laravel::validation::validate;

use crate::models::Note;

#[laravel::input(fills = Note)]
#[validate(authenticated)]
pub struct StoreNote {
    #[validate(required, max_length(120))]
    pub title: String,

    #[validate(required)]
    pub body: String,
}
```

`Valid<StoreNote>` 读取并验证请求体。它必须是处理器的最后一个参数。`Authenticated<User>` 是通过了 `#[validate(authenticated)]` 的用户。在 web 路由上，访客会被重定向到登录页。JSON 客户端得到 401。规则失败时，浏览器会被重定向回去并带上错误，JSON 则返回 422。

```rust
use laravel::auth::Authenticated;
use laravel::model::create;
use laravel::validation::Valid;

use crate::models::{Note, User};

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreNote>,
) -> laravel::Result<Redirect> {
    let note = create!(Note {
        user: &user,
        ..form
    }).await?;

    Ok(redirect!(notes::show, &note))
}
```

`..form` 用验证过的结构体填上 `title` 和 `body`。`user: &user` 用来自会话的用户设置关联，这是模型指南给 belongs-to 赋值的方式。请求体里多出来的 `user_id` 没有地方可去。

在 `web.rs` 里、HTTP 课的 `Authenticate` 分组中注册 `POST /notes`。结构体的 `authenticated` 检查和中间件是一致的。两者都留着，JSON 客户端和浏览器会各自按预期失败。

`#[validate(anyone)]` 是文档里的另一种选择。只把它用在访客本来就该提交的表单上，比如下一课的登录。它不是笔记的临时捷径。

你会反复用到的规则：`required`、`email`、`max_length`、`min`、`confirmed`。一个字段可以列多条。完整清单在验证指南。如果你记得 PHP Laravel 里的某条规则，但那一页没有，不要猜它的 Rust 名字。
