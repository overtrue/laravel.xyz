---
course: rust-ship
title: 构建发布版，并说清服务器需要什么
description: 编译二进制、构建前端，并在别人能看见错误页之前把 APP_DEBUG 设为 false。
order: 2
checkpoint: "在应用目录运行发布二进制，并让 /up 返回 200。那个环境里的 APP_DEBUG 是 false。"
minutes: 10
keywords: [部署, 发布, APP_DEBUG, migrate --force, queue:work]
sources:
  - { label: Deployment, url: 'https://laravel.com/rust/docs/0.x/deployment' }
---

部署指南的生产构建是两条命令，在 Field Notes 目录里执行：

```shell
cargo build --release
npm run build
```

Cargo 把二进制写到 `target/release/`。名字是 `[package]` 的名字，所以这个项目是 `target/release/field-notes`。指南示例写成 `example-app`，是因为他们的包名是这个。发布构建比 `laravel dev` 的重建更久，运行更快。部署发布二进制。

Inertia 的服务端渲染是可选的。如果使用它，指南让你改跑 `npm run build:ssr`，并设置 `INERTIA_SSR=true`。Field Notes 不打开这个开关也能工作。

## 要拷贝什么

二进制里有 Rust 代码和迁移。进程运行时仍会读取旁边的目录：

- `public/`，包括 `npm run build` 写进 `public/build/` 的文件
- `resources/views/`，包括邮件模板和 Inertia 的根视图
- `storage/`，应用会往这里写
- `bootstrap/ssr/`，只有在你构建了服务端渲染时才需要

从包含这些文件夹的目录启动二进制。如果进程管理器从别处启动它，把 `APP_BASE_PATH` 设为应用目录。本地的 `storage/` 只属于一台机器，很多主机每次部署都会清掉它。指南让你把上传放在 Laravel Cloud 对象存储或兼容 S3 的磁盘上。不要把服务器上的 `storage/` 当成记录系统。

## 环境

至少要有：

```ini
APP_ENV=production
APP_DEBUG=false
APP_KEY=base64:...
APP_URL=https://example.com
DATABASE_URL=postgres://app:secret@db.internal/field_notes
```

生产环境的 `APP_KEY` 要和你笔记本上的不同。用 `./field-notes key:generate --show` 生成。在 Laravel Cloud 上，每个环境会拿到自己的密钥。

`APP_DEBUG=true` 会把错误、原因、路由和请求渲染给任何一个能触发服务器错误的人。在二进制可以被访问之前设为 `false`。部署指南把这写成警告，不是风格偏好。

不带参数运行二进制就会对外服务。应用启动后 `/up` 返回 200。把负载均衡指到这里。如果你已经占用了 `/up`，路由指南说明了如何改这条路径。

生产环境的迁移会要求确认。部署脚本加上 `--force`，并且只让一台机器运行：

```shell
./field-notes migrate --force
```

队列 worker 是第二个进程。它运行的是编译进去的代码，所以每次部署都要重启它，就像重启服务器一样：

```shell
./field-notes queue:work
```

如果以后加了计划任务，需要一行 cron。指南的写法是每分钟在应用目录运行一次 `./example-app schedule:run`。Field Notes 现在没有计划任务。工作流的休眠是延迟的队列任务，不是 cron。下一课是 Cloud 路径，那一行 cron 会变成一个开关。
