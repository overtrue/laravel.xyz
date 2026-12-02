---
course: rust-records
title: 只有你要求时才加载作者
description: 加上 belongs_to 和 has_many，再用 .with 加载。没读过的关联会报错，而不是偷偷再查一次。
order: 3
checkpoint: "用 .with(Note::user) 列出笔记。再打开一条没有 .with 的笔记，记下点名缺失加载的 panic。"
minutes: 11
keywords: [关联, belongs_to, has_many, 预加载, N+1]
sources:
  - { label: Model relationships, url: 'https://laravel.com/rust/docs/0.x/model-relationships' }
  - { label: Models, url: 'https://laravel.com/rust/docs/0.x/models' }
---

关联是带属性的字段，不是一个你调用之后就指望查询已经发生的方法。关联永远不会懒加载。字段没被加载就去读它，会得到一个点名缺少 `.with` 的错误。这就是模型关联指南的全部用意：N+1 查询不能藏在循环里。

把作者加在 `user_id` 列旁边。关联指南两者都保留：整数是外键，`#[belongs_to]` 本身不是列。按约定，Laravel 会在关联字段名后加 `_id`，所以 `user` 读的是 `user_id`。

```rust
use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::User;

#[model]
pub struct Note {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub body: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}
```

在起步应用的 `User` 上，把反向关联加在已有字段旁边。不要换掉整个结构体。用户表和会话守卫已经依赖它。

```rust
use laravel::model::HasMany;

use crate::models::Note;

// 写在已有的 User 结构体里面
#[has_many]
pub notes: HasMany<Note>,
```

`HasMany` 表示一个用户有多条笔记。`BelongsTo` 表示一条笔记属于一个用户。属性会生成查询方法。这一对关联不用你手写 SQL 连接。

## 在同一次查询计划里要作者

```rust
let notes = Note::query()
    .with(Note::user)
    .latest(Note::created_at)
    .limit(20)
    .get()
    .await?;

for note in &notes {
    println!("{} by {}", note.title, note.user.name);
}
```

`.with(Note::user)` 加载这个关联。已加载的 `BelongsTo<User>` 会解引用成 `User`，所以 `note.user.name` 就是作者名。要加载多个关联时传入元组：指南在同时要 `Post::user` 和 `Post::comments` 时使用 `.with((Post::user, Post::comments))`。

没有 `.with` 就去读 `note.user.name`，会 panic。关联指南的消息直接写出修复方式：

```text
Note::user isn't loaded; add `.with(Note::user)` to the query
```

不会在背后为每一行再查一次。`is_loaded()` 和 `try_loaded()` 是文档给出的、读取之前先看一眼的方法。

另一个方向是同一件事。id 必须存在时，指南用的是 `find_or_fail`：

```rust
let user = User::query()
    .with(User::notes)
    .find_or_fail(user_id)
    .await?;

let titles: Vec<&str> = user.notes.iter().map(|note| note.title.as_str()).collect();
```

已加载的 `HasMany<Note>` 会解引用成这些笔记。路由模型绑定加载的是模型，不是它的关联。处理器 `show(mut note: Note)` 如果要读 `note.user`，仍然要先 `note.load(Note::user).await?`。如果你只需要某个用户 id 的笔记，过滤 `Note::user_id` 就行，不必先加载用户再加载集合。下一门课的策略会比较 `user.id` 和 `note.user_id`，所以这一列要留在结构体上。

创建笔记时可以用引用设置关联，模型指南里的 `create!` 就是这样：

```rust
let note = create!(Note {
    title: "Loaded on purpose",
    body: "The author came from .with.",
    user: &user,
}).await?;
```

这仍然只该出现在临时路由上。下一门课会用验证过的表单替换它，作者来自已登录的账号，而不是请求体。
