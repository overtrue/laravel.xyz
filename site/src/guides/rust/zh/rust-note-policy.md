---
course: rust-access
title: 只允许作者修改笔记
description: NotePolicy 比较 user.id 和 note.user_id，Sometimes 会留下 PATCH 没发送的字段。
order: 3
checkpoint: "换成另一个账号，PATCH 一条不属于你的笔记。响应应该是 403，标题不应改变。"
minutes: 11
keywords: [授权, 策略, Sometimes, update, "403"]
sources:
  - { label: Authorization, url: 'https://laravel.com/rust/docs/0.x/authorization' }
  - { label: Models, url: 'https://laravel.com/rust/docs/0.x/models' }
  - { label: Validation, url: 'https://laravel.com/rust/docs/0.x/validation' }
---

认证说明你是谁。授权说明这个人可以做什么。Laravel 把第二个决定放在策略里。你把方法本身传给 `authorize`，所以拼错的能力或错误的模型类型会在编译期失败。

策略可以放在模型旁边，也可以放在 `src/policies/note.rs`。如果用目录，在 `src/lib.rs` 里写 `pub mod policies;`，并从 `src/policies/mod.rs` 重新导出 `NotePolicy`。漏掉 `mod` 行，文件会被静默跳过。目录结构指南把这一点写得很明确。

```rust
use laravel::auth::policy;

use crate::models::{Note, User};

pub struct NotePolicy;

#[policy]
impl NotePolicy {
    pub fn update(user: &User, note: &Note) -> bool {
        user.id == note.user_id
    }

    pub fn delete(user: &User, note: &Note) -> bool {
        user.id == note.user_id
    }
}
```

`user_id` 是你留在 `Note` 上的那一列。返回 `false` 会以 403 拒绝，默认文案是 “This action is unauthorized.”。如果你不想暴露这一行是否存在，指南给出的是 `Access::deny_as_not_found()`，响应变成 404。Field Notes 用默认的 403，这样检查点一目了然。

不是能力的辅助函数放进另一个没有 `#[policy]` 的 `impl`。带这个属性的块里，每个函数都会变成一项能力。

## 写入之前先调用

```rust
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::Sometimes;

use crate::models::{Note, User};
use crate::policies::note::NotePolicy;

#[laravel::input(fills = Note)]
#[validate(authenticated)]
pub struct UpdateNote {
    #[validate(required, max_length(120))]
    pub title: Sometimes<String>,

    #[validate(required)]
    pub body: Sometimes<String>,
}

pub async fn update(
    user: Authenticated<User>,
    mut note: Note,
    Valid(input): Valid<UpdateNote>,
) -> laravel::Result<Redirect> {
    user.authorize(NotePolicy::update, &note).await?;

    update!(note { ..input }).await?;

    Ok(redirect!(notes::show, &note))
}
```

策略不允许时，`authorize` 返回错误，`?` 会停掉处理器。页面只需要藏起按钮时，用 `can`，它返回 `bool`。授权指南把这个标记渲染成 prop。等列表变成 Inertia 页面后，你可以同样做。

在 `Authenticate` 分组里注册 `PATCH /notes/{note}`。参数名 `{note}` 对应 `Note`。

## 省略不是 null

`Option` 字段在请求没带它时会写成 `NULL`。HTML 表单会提交每个控件，所以空白输入符合这一点。JSON `PATCH`，或者只提交改过字段的 Inertia 表单，会省略其余字段。如果把它们写成 `Option`，那些列会被清空。

`Sometimes` 把两种情况分开。缺失的标题解码为 `Sometimes::Missing`。`..input` 会跳过它，当前标题保持不变。提交了的标题解码为 `Sometimes::Present`，规则会执行，`update!` 会写入这个值。缺失的 `Sometimes` 字段会跳过验证规则，所以 `required` 的意思是“客户端发送了就不能为空”，不是“这个键必须出现”。

发送 `{"body": "Revised"}`，标题应该不动。发送 `{"title": ""}`，标题应该验证失败。不要给 `StoreNote` 加 `Sometimes`。模型指南说，创建表单应该要求那些始终需要的字段。`create!` 会跳过缺失的 `Sometimes` 字段，退回到数据库默认值。

`update!` 只写有变化的列，再加上 `updated_at`。如果什么都没变，它会跳过这次查询。await 之后，内存里的 `note` 已经是新值。

## 一次只改一个条件

用两位用户和同一条初始笔记做三次独立测试。每次请求后重新从数据库读取这条记录。只看页面上的旧标题，无法判断写入是否发生。

1. Lin 提交合法的 `{"body":"Revised"}`。确认返回 403，再检查正文仍是 Original。
2. 换成作者 Ada，发送相同内容。正文应更新，标题仍为 Draft。若标题被清空，检查更新结构中的 Sometimes。
3. 仍用 Ada，发送 `{"title":""}`。检查 title 的验证错误，确认没有写入。若用 Lin 同时提交非法内容，即使请求失败，也无法证明策略被执行。
