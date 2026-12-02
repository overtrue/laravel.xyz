---
course: rust-records
title: 把 notes 表的迁移编译进二进制
description: 生成一个只向前的迁移，用 schema builder 创建 notes，再用 laravel migrate 跑起来。
order: 1
checkpoint: "migrate 之后，说清文件放在哪里，以及为什么以后再改它，不会改变已经跑过它的数据库。"
minutes: 11
keywords: [迁移, schema builder, notes, sqlite, postgres]
sources:
  - { label: Migrations, url: 'https://laravel.com/rust/docs/0.x/migrations' }
  - { label: Schema builder, url: 'https://laravel.com/rust/docs/0.x/schema' }
---

这个测试版里的迁移是 Rust 文件，不是二进制里的第二种语言。它们会编译进应用，所以部署后的服务器不带源码也能跑 `migrate`。没有 `down` 方法，也没有回滚命令。用删列来回滚，是生产数据消失的常见方式，所以变更要写成新的向前迁移。

在 Field Notes 目录里：

```shell
laravel make:migration create_notes_table
```

`make:migration` 会从 `create_notes_table` 这样的名字推断出一张新表，并在 `database/migrations/` 里写一个以当前 UTC 时间开头的文件。起步应用注册的就是这个目录：

```rust
.with_migrations(laravel::db::migrations!("database/migrations"))
```

这个宏会嵌入该目录根下的每一个 `.rs` 文件。子目录不会被扫描。新文件要和起步应用的迁移放在一起，不要放进 `database/migrations/notes/`。

`build.rs` 已经让 Cargo 监视这个目录。修改已有迁移会自己触发重新编译。新增文件依赖那一行 `build.rs`。除非同时改 `src/app.rs` 和 `build.rs`，否则不要挪动这个文件夹。

## notes 表

打开生成的文件，让 `migrate` 创建这张表。下面的类型属于 schema builder，PostgreSQL、MySQL、MariaDB 和 SQLite 会各自得到适合自己的 SQL：

```rust
use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("notes", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("title").length(120);
            table.text("body");
            table.timestamps();
        })
        .await
}
```

`table.id()` 是模型指南期望的整数主键，对应 `i64`。`foreign_id("user_id").constrained()` 指向 `users`。`cascade_on_delete()` 会在用户行删除时带走这个用户的笔记。`string` 加上 `length(120)` 对应你稍后要验证的标题。`text` 放正文。`timestamps()` 加上 `created_at` 和 `updated_at`。

在 PostgreSQL 和 SQLite 上，`&mut AnyTransaction` 把迁移本身和 `migrations` 表里的记录包在同一个事务里。失败会回滚。MySQL 和 MariaDB 在 `CREATE TABLE` 这类 DDL 上会隐式提交，所以失败的迁移可能留下已经执行的语句。在这两种引擎上，一个文件只做一张表的变更。

运行：

```shell
laravel migrate
```

如果数据库还不存在，`migrate` 会提议创建它。命令按不带 `.rs` 的文件名记录。这个文件在共享数据库上跑过之后，不要再编辑或改名。编辑不会再次运行。改名会再跑一次。本地开发、还没有别人拿到这次迁移时，可以改文件并用 `migrate:fresh` 重建。这个命令会毁掉本地数据库。不要把它指向你还需要保留的库。

以后加列是一个新文件，例如 `add_pinned_to_notes_table`，用 `tx.schema().alter("notes", ...)`。后悔了要删列，同样是一个新文件。不是你设计的框架表，比如队列或工作流的存储，可以用一行宏创建（`laravel::queue::tables!()`、`laravel::workflow::tables!()`）。notes 表是你的，所以它保持为 schema builder 调用，而不是框架宏。
