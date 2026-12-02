---
course: rust-work
title: 用三天欢迎一位作者
description: 启动一个工作流：发邮件，休眠三天且不占用 worker，然后再数笔记。
order: 2
checkpoint: "启动工作流，确认休眠期间 worker 是空闲的，并且重启 laravel dev 之后这次运行还在。"
minutes: 11
keywords: [工作流, 休眠, 步骤, 队列 worker, 表]
sources:
  - { label: Workflows, url: 'https://laravel.com/rust/docs/0.x/workflows' }
  - { label: Migrations, url: 'https://laravel.com/rust/docs/0.x/migrations' }
---

任务跑一次就结束。欢迎信要等三天，再看这个人有没有写过东西，这是工作流。Laravel 把它跑在你已经有的队列 worker 上。遇到 `run.sleep`，这次运行会挂起，worker 做完当前任务，没有人空等这段时间。重启之后可以继续。`task::background` 做不到。

起步应用不会创建工作流表。加一个迁移，文件体只有这个宏，然后 `laravel migrate`：

```rust
laravel::workflow::tables!();
```

文件仍然必须直接放在 `database/migrations/`。这个宏会创建工作流指南列出的五张表。默认存储是 `database`。测试会换成 `memory`。不要在生产环境设置 `WORKFLOW_STORE=memory`。进程退出时，那种存储会忘掉每一次运行。

worker 必须使用支持延迟任务的连接。指南点名的是 `database`、`redis` 和 `sqs`。`laravel dev` 用的是 `.env` 里已有的 `QUEUE_CONNECTION`。如果休眠永不继续，先检查这个连接，再改工作流。

## 一次运行

```rust
use laravel::db;
use laravel::mail;
use laravel::queue::Queueable;
use laravel::time::ToSpan;
use laravel::workflow::{Run, workflow};

use crate::mail::NoteShared;
use crate::models::{Note, User};

#[derive(Queueable)]
pub struct WelcomeAuthor {
    pub user_id: i64,
}

#[workflow(name = "notes.welcome")]
impl WelcomeAuthor {
    async fn handle(self, run: &Run) -> laravel::Result<()> {
        run.step("send welcome", async {
            let user = User::query().find_or_fail(self.user_id).await?;
            let note = Note::query()
                .filter(Note::user_id.eq(self.user_id))
                .latest(Note::created_at)
                .first()
                .await?;

            if let Some(note) = note {
                mail::to(&user).queue(NoteShared::new(note)?).await?;
            }

            Ok(())
        })
        .await?;

        run.sleep(3.days()).await?;

        let count = run
            .step("count notes", async {
                Note::query().filter(Note::user_id.eq(self.user_id)).count().await
            })
            .await?;

        if count == 0 {
            run.step("send tips", async {
                let _users = db::table("users").count().await?;
                Ok(())
            })
            .await?;
        }

        Ok(())
    }
}
```

`NoteShared` 在下一课。那个文件出现之前，欢迎步骤可以先只做计数，或者先注释掉邮件调用。不要为了让这个文件今天能编译，再发明第二套邮件接口。

`run.step` 把 future 跑一次，并把结果存在这个名字下。之后的推进会重放存好的结果，不再跑这个 future。工作流指南说，只能在已记录的步骤里对会变化的数据做分支。计数放在步骤里就是这个原因。休眠不是步骤。它会挂起这次运行。

`#[workflow(name = "notes.welcome")]` 是稳定的标识。不给名字就改结构体名，已经在途的运行会变成孤儿。在 `src/lib.rs` 里声明 `pub mod workflows;`，和声明 `jobs` 一样。

在账号创建、`auth.login` 之后启动它：

```rust
WelcomeAuthor { user_id: user.id }.start().await?;
```

`start` 会持久化这次运行，把第一次推进放进队列，并返回 `RunId`。结构体存的是 `user_id`，不是 `User`。工作流指南建议，行可能在休眠期间变化时优先存 id。模型字段也只会序列化主键，并在每次推进时重新加载，这和任务的规则相同，但指南对这种情况仍然让你优先用 id。

`3.days()` 来自 `laravel::time::ToSpan`，指南里的 `run.sleep(3.days())` 依赖的就是它。检查点在本地完成：启动一次运行，看 worker 取走第一步，再看休眠等待时它空出来。重启 `laravel dev`。这次运行应该还在计划中，因为它在工作流表里，不在进程里。
