---
course: rust-start
title: 用 laravel new --rust 创建 Field Notes
description: 安装 Laravel CLI，跳过语言提问直接选 Rust，再用数据库和健康检查把应用跑起来。
order: 2
checkpoint: "运行 laravel dev，打开欢迎页，并请求 /up。确认 laravel --version 以 Laravel CLI 开头。"
minutes: 12
keywords: [安装, laravel new, rust, sqlite, postgres, 健康检查]
sources:
  - { label: Installation, url: 'https://laravel.com/rust/docs/0.x/installation' }
  - { label: Directory structure, url: 'https://laravel.com/rust/docs/0.x/structure' }
---

Laravel Rust 仍是测试版，安装器和 crate 在 1.0 之前都可能变。下面的步骤是安装指南当前的约定。

你需要 Rust 1.99 或更新版本、Node.js（LTS）和 Git。如果还没有 Rust，指南使用 rustup：

```shell
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

在 Windows 上，从 rustup.rs 下载安装器。已经装过 Rust 时，用 `rustup update` 升到最新的 stable。

新应用的前端用 Node.js 构建。如果 `PATH` 里还没有 `node`，从 Node.js 网站安装 LTS。

## 安装 CLI，并确认跑的是哪一个 laravel

macOS 和 Linux：

```shell
curl -fsSL https://laravel.com/install.sh | sh
```

Windows 的 PowerShell：

```powershell
powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"
```

安装器把 `laravel` 放到 `~/.laravel/bin`，并把这个目录加进 `PATH`。先开一个新终端再用它。

Laravel Herd 和旧的 Composer 安装器也会提供 `laravel` 命令。你要的那个二进制，版本号以 `Laravel CLI` 开头：

```shell
laravel --version
```

如果打印的是另一个安装器，说明别的目录排在 `~/.laravel/bin` 前面。macOS 和 Linux 用 `which -a laravel` 列出全部匹配。Windows PowerShell 用 `Get-Command laravel -All`。把新安装器写进 shell 配置（`~/.zshrc` 或 `~/.bashrc`）的那行 `PATH`，移到 Herd 或 Composer 的条目下面；Windows 则把 `%USERPROFILE%\.laravel\bin` 移到用户 `Path` 里那些目录的上面。不再需要 Composer 安装器时，可以 `composer global remove laravel/installer`。新开终端，再查一次 `laravel --version`。

## 创建应用

`laravel new` 会问你用哪种语言。选 Rust，或者直接跳过提问：

```shell
laravel new field-notes --rust
cd field-notes
```

CLI 会创建 `.env`、安装前端依赖并编译应用，同时生成 `APP_KEY`。这个密钥用来加密 cookie 和会话，不要提交到 git。项目里的库名永远是 `app`，跟目录名无关，所以导入写成 `use app::models::User`。你可以改 `Cargo.toml` 里的 `[package]` 名称。`[lib]` 的名字保持 `app`。目录结构指南说，Laravel 和测试都靠这个名字找到你的代码。

新应用带有 Inertia、React、TypeScript、Tailwind 和 Vite Plus。页面那门课会用到这套前端。这一课只需要进程能启动。

## 接上数据库

新应用默认使用 PostgreSQL。指南建议开发和你计划上线的数据库保持同一种。新的 `.env` 类似这样：

```ini
DB_CONNECTION=postgres
DATABASE_URL=postgres://postgres@127.0.0.1/laravel
```

在本地建好这个库，或者让 `migrate` 提示你创建。如果还没装 PostgreSQL，指南点名的工具是 DBngin（macOS 和 Windows）和 Postgres.app（macOS）。

也可以用 SQLite。在 `Cargo.toml` 里把 `laravel-rust` 的 `database-postgres` feature 换成 `database-sqlite`，再把 `.env` 指到文件：

```ini
DB_CONNECTION=sqlite
DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc
```

`?mode=rwc` 让 SQLite 在第一次连接时创建文件。MySQL 是另一种文档里写明的换法：使用 `database-mysql` feature，并配上那台服务器的 `DATABASE_URL`。迁移用同一套 schema API 覆盖 PostgreSQL、MySQL、MariaDB 和 SQLite。

在应用目录里：

```shell
laravel migrate
```

这会创建起步应用自带的框架表，包括用户、会话和队列。

## 启动

```shell
laravel dev
```

它会同时启动应用、队列 worker 和 Vite Plus。打开 `http://127.0.0.1:8000`。Rust 或 `.env` 一改，进程会重新编译并重启；服务器回来后浏览器会刷新。Vite 运行时，前端修改会热更新。`resources/views/` 里的模板一改，页面会刷新。

`laravel route:list` 列出路由。`laravel list` 列出命令。CLI 会先编译，只有构建失败时才把编译器输出打出来。

起步应用在启动完成后用 `/up` 回应健康检查，状态码是 `200`。这条路由注册在 `src/app.rs`：

```rust
.with_routing(|routing, _| {
    routing
        .web(routes::web::routes)
        .api(routes::api::routes)
        .health("/up");
})
```

请求 `http://127.0.0.1:8000/up`，应当成功。以后真正部署之前，同一份指南要求 `APP_ENV` 为 `production`，`APP_DEBUG` 为 `false`。调试模式会把错误、原因、路由和请求渲染给任何一个打到服务器的人。只在你自己的机器上把调试留开。
