---
course: rust-work
title: 在响应之后处理笔记
description: 分发一个只保存笔记主键的任务，并让回滚的事务把它丢掉。
order: 1
checkpoint: "创建一条笔记，再让插入回滚。laravel dev 的 worker 不应该为这一行运行 ProcessNote。"
minutes: 12
keywords: [队列, 任务, 主键, 事务, tries]
sources:
  - { label: Queues, url: 'https://laravel.com/rust/docs/0.x/queues' }
  - { label: Directory structure, url: 'https://laravel.com/rust/docs/0.x/structure' }
  - { label: Development, url: 'https://laravel.com/rust/docs/0.x/development' }
---

后台这门课仍然是 0.x。如果任务属性挪了位置，以你所安装 crate 的队列指南为准。

`task::background` 会随进程一起消失。队列任务会被写下来，由 worker 取走，重启之后也一样。`laravel dev` 已经在服务器和 Vite 旁边启动了这个 worker。保存 `src/` 下的文件会重建并重启两者。在服务器上，你要自己运行 `queue:work`。发布课会给出这条命令。

## 任务

创建 `src/jobs/process_note.rs`，再按目录结构指南声明模块。未声明的文件会被 Rust 静默跳过，`#[job]` 宏不会运行：

```rust
// src/lib.rs
pub mod jobs;
```

```rust
// src/jobs/mod.rs
mod process_note;

pub use process_note::ProcessNote;
```

```rust
use laravel::queue::{Queueable, job};

use crate::models::Note;

#[derive(Queueable)]
pub struct ProcessNote {
    pub note: Note,
}

#[job(tries = 3)]
impl ProcessNote {
    async fn handle(self) -> laravel::Result<()> {
        self.note.load(Note::user).await?;

        // 这一行是数据库里现在的数据，不是你分发时手里的结构体。

        Ok(())
    }
}
```

分发时保存的是主键，不是你手里的结构体，也不是它的关联。`handle` 之前，worker 会重新读出这一行。如果行已经不在，worker 会删掉任务，不运行 `handle`。队列指南会以 info 记下这件事，并写出缺失的模型。关联不会被序列化，所以 `handle` 自己加载 `Note::user`。

默认只尝试一次。`tries = 3` 是文档里的选项，用来让出错或 panic 的任务再跑。退避和超时是同一属性上的其他选项。等你真的见到指南表格里的某一种失败，再打开它们。

在创建笔记的处理器里：

```rust
ProcessNote { note }.dispatch().await?;
```

`handle` 没有 HTTP 请求，也没有会话。它有一个新的应用上下文，所以 `config` 和 URL 生成仍然可用。不要把数据库连接或打开的文件放进结构体。队列指南把字段限制为普通数据或模型。

## 回滚不能入队

在 `db::transaction` 里分发会等到提交。回滚会丢掉任务。worker 就看不到一条从未写入的笔记：

```rust
use laravel::db;

db::transaction(async |_tx| {
    let note = create!(Note {
        user: &user,
        title: &form.title,
        body: &form.body,
    })
    .await?;

    ProcessNote { note }.dispatch().await?;

    Ok::<_, laravel::Error>(())
})
.await?;
```

事务里面，`dispatch` 立刻返回任务 id，提交之后才推进队列。如果提交之后入队失败，数据库变更会留下，`db::transaction` 返回这个错误。队列指南说，这时重试分发，而不是重跑事务。`dispatch_sync` 正好相反：它立刻运行 `handle`，哪怕事务还开着，所以它能看见未提交的行。不要为了“更安全”在这个闭包里用它。

检查点更好观察的做法是：在 `dispatch` 之后、闭包结束之前返回一个错误。事务回滚，笔记不在，worker 也没有对应的 `ProcessNote`。你提交成功的笔记，应该在 worker 运行 `handle` 时出现在 `laravel dev` 的输出里。
