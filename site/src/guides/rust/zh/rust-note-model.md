---
course: rust-records
title: 用带类型的列查询笔记
description: 声明 Note 模型，用 & 和 | 过滤，并用 task::try_join! 同时数两张表。
order: 2
checkpoint: "写一个把列和错误类型比较的过滤，确认在任何 SQL 运行之前构建就失败了。"
minutes: 12
keywords: [模型, 带类型的列, create, try_join, 查询]
sources:
  - { label: Models, url: 'https://laravel.com/rust/docs/0.x/models' }
  - { label: Concurrency and tasks, url: 'https://laravel.com/rust/docs/0.x/tasks' }
---

模型是带 `#[model]` 的结构体。每个字段是一列，关联字段除外，那是下一课的事。这个宏会派生 `Clone`、`Debug` 和 `Serialize`。它还会生成 `query`、`find`、`create`、`update` 和 `delete`，所以列不能用这些名字。表名默认是结构体的复数蛇形：`Note` 变成 `notes`。

`src/models/note.rs`：

```rust
use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Note {
    pub id: i64,
    pub user_id: i64,
    pub title: String,
    pub body: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
```

在 `src/models/mod.rs` 里用声明 `user` 的同样方式声明这个模块。其他模块需要 `Note` 时再重新导出。`i64` 的 id 由数据库分配，这和 `table.id()` 对得上。

## 编译器可以拒绝的过滤

`Note::title` 和 `Note::user_id` 是带类型的列。拿它们和错误的 Rust 类型比较，构建会失败。用 `&`、`|` 和 `!` 组合条件，而不是嵌套闭包：

```rust
let notes = Note::query()
    .filter(Note::user_id.eq(user_id) & Note::title.starts_with("Field"))
    .latest(Note::created_at)
    .limit(20)
    .get()
    .await?;
```

列上有 `eq`、`ne`、`lt`、`gt`、`is_in` 和 `is_null`。`String` 列也接受 `&str`。模型查询会选出每一列，因为还原一个模型需要它们。模型查询没有 `select`。只想要少数列的报表使用 `db::table` 或 `db::query!`，数据库指南里有说明。这一课停留在模型上。

换掉占位的列表页：

```rust
pub async fn index() -> laravel::Result<String> {
    let notes = Note::query().latest(Note::created_at).limit(20).get().await?;
    let lines: Vec<String> = notes.iter().map(|note| note.title.clone()).collect();
    Ok(lines.join("\n"))
}
```

空表返回空的响应体。这是一次成功的查询，不是 404。

## 在还没有表单时创建一行

表单在下一门课。在那之前，`create!` 插入一行并返回存好的模型，包括生成的 id 和时间戳。模型指南里，belongs-to 字段可以接受 `&user`。你还没有那个字段，所以用一个你知道存在的 id 直接设置 `user_id`：

```rust
use laravel::model::create;

let note = create!(Note {
    user_id: user_id,
    title: "Read the migration",
    body: "The table is in the binary.",
}).await?;
```

验证过的表单出现之后，删掉这条临时路由。以后不能让客户端提交 `user_id`。访问课里的填充结构体就是用来挡住这件事的。

## 两个计数不必等两次

任务指南说，优先用 `laravel::task`，而不是 `tokio::spawn`，因为这些助手会带上应用上下文和追踪 span。`task::try_join!` 一起运行这些 future，按顺序返回，或者在第一个错误处停下。传入 future 时不要自己 `.await`：

```rust
use laravel::db;
use laravel::task;

let (notes, users) = task::try_join!(
    db::table("notes").count(),
    db::table("users").count(),
)?;
```

它们共用一个线程，在等待 I/O 时交错执行。阻塞工作不属于这里。同一份指南让你把那种工作挪到 `task::spawn_blocking`。`task::background` 适合应该活过这次响应、但在关闭时仍要被等完的工作。它不是队列。能熬过重启的是队列那一课。
