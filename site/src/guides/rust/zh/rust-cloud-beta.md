---
course: rust-ship
title: 读懂 Cloud 路径和测试版的边界
description: 把 migrate 放进 Cloud 的部署命令，并留下本系列没有写成课的官方指南。
order: 3
checkpoint: "写下你的 Cloud 构建命令和部署命令，并说出在把 Field Notes 称为可以上生产之前，还要读的一份指南。"
minutes: 12
keywords: [laravel cloud, 扩展包, 基准, 测试版, 队列]
sources:
  - { label: Deployment, url: 'https://laravel.com/rust/docs/0.x/deployment' }
  - { label: Packages, url: 'https://laravel.com/rust/docs/0.x/packages' }
  - { label: Introducing Laravel for Rust, url: 'https://laravel.com/blog/introducing-laravel-for-rust' }
  - { label: Laravel Rust and Laravel Cloud, url: 'https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework' }
---

Laravel Cloud 是部署指南里的托管路径。推送到 Git 之后，Cloud 会构建应用、运行迁移，并推出新版本。指南里的命令是：

```shell
# Build commands
cargo build --release
npm ci && npm run build

# Deploy commands
field-notes migrate --force
```

指南写成 `example-app migrate --force`，是因为示例里的二进制叫这个。你的二进制是 `[package]` 名，也就是 `field-notes`。构建命令负责编译。部署命令每次部署只跑一次，不管你有多少个实例。不要把 `migrate` 放进每个实例的启动脚本，也不要把它放在 `cargo build` 之前。

Cloud 运行这个二进制。你不用设置 `SERVER_HOST` 或 `SERVER_PORT`。每个环境会拿到一个 `APP_KEY`。队列要打开 `sqs` feature，并设置 `QUEUE_CONNECTION=cloud`。指南说，这就是使用 Cloud 托管队列的方式。如果以后加广播，生产环境用 Cloud 托管的 Reverb，而不是 `reverb:start`。调度器是应用集群上的一个开关。打开之后，Cloud 每分钟运行 `schedule:run`，即使应用已经缩到零。本系列没有定义计划任务。添加之前先读调度指南。

## 数字，连同测量方法

第一课引用过已经公布的对比。放在部署按钮旁边，值得再读一次。在 Laravel Cloud 上，峰值吞吐是 20 分钟爬坡里、没有失败请求的最忙 10 秒。延迟和内存是在稳定的每秒 50 个请求下记录的。唤醒时间是九个区域里从休眠恢复的中位数。

| | Laravel Rust | Laravel PHP |
| --- | --- | --- |
| 峰值吞吐 | 1,774 请求/秒 | 97 请求/秒 |
| 每秒 50 个请求时的延迟中位数 | 62 毫秒 | 78 毫秒 |
| 每秒 50 个请求时的内存 | 16 MB | 134 MB |
| 从休眠唤醒的中位数 | 154 毫秒 | 712 毫秒 |

Aaron Francis 关于 Laravel Rust 与 Laravel Cloud 的文章补上了编译成本：Cloud 上的冷构建中位数约三分钟，Laravel PHP 是 27 秒。同一篇文章说，在稳定的每秒 50 个请求下，Laravel Rust 大约使用 4% 的 CPU，Laravel PHP 大约是 52%。本站没有重跑这些基准。文中讨论了本地编译时间，但没有给出本课可以引用的数字，所以这里不编一个。

Taylor Otwell 在 2026-12-01 的介绍把这次发布称为首个测试版。1.0 之前的版本可能包含破坏性变更。Aaron Francis 的 Cloud 文章说，计划是在大约六到八周的反馈之后把它称为稳定版。这是计划，不是日期，也不是说 Field Notes 今天已经可以稳定地用于生产。同一篇文章把每秒 1,774 个请求对比 97 个，称为在相同应用、相同实例规格上的 18 倍。

## 扩展包，只写到服务提供者

如果以后要抽出一个可复用的 crate，扩展包指南的头两条命令是 `cargo new --lib` 和 `cargo add laravel-rust --no-default-features`。默认 features 会把 Inertia 和 MiniJinja 强加给每一个依赖这个 crate 的应用，因为 Cargo 会合并 features。文档里的依赖行用 `version = "0.1"` 作为示例。请改成你的 Field Notes 应用已经依赖的那个 `laravel-rust` 版本。测试版的版本会变。

```toml
laravel-rust = { version = "0.1", default-features = false, features = ["database"] }
```

服务提供者是实现了 `ServiceProvider` 的结构体。指南里的方法是 `config`、`register` 和 `boot`。应用在注册提供者的地方把这个类型传给 `providers.add`。本系列停在这个形状。扩展包里的路由、视图和迁移是指南的其余部分。没有一个真实 crate 就照抄它们，只是在重复文档。

## 这条路径留在指南里的内容

这些都在官方文档里。Field Notes 没有实现它们，课文也没有编造它们的接口：

- 社交登录、邮箱验证和密码重置
- 广播、Reverb，以及 Inertia 的 live props
- 功能开关
- OpenTelemetry，除了介绍文章里提到可以把应用指向一个 OTLP 端点
- 计划任务，除了那一行 cron 和 Cloud 的调度器开关
- 带视图、路由和迁移的完整扩展包

框架使用 MIT 许可证，和 Laravel PHP 相同。这条系列是 Artisan Orbit 写的。它不是 Laravel 官方课程。课文里的片段和指南不一致时，以你所安装版本的指南为准。测试版允许把课文打破。
