---
course: rust-start
title: Laravel Rust 是测试版，不是 PHP 的逐行移植
description: 读 2026 年 12 月 1 日发布了什么、测试版写给谁，以及哪些官方数字说的是速度、哪些说的是编译时间。
order: 1
checkpoint: "说出一项编译器会在上线前检查的事情，以及官方给出的冷构建和 Laravel PHP 的对比。"
minutes: 8
keywords: [laravel rust, 测试版, axum, tokio, 基准]
sources:
  - { label: Introducing Laravel Rust, url: 'https://laravel.com/blog/introducing-laravel-for-rust' }
  - { label: Laravel Rust, url: 'https://laravel.com/rust/' }
  - { label: Installation, url: 'https://laravel.com/rust/docs/0.x/installation' }
  - { label: Laravel Rust and Laravel Cloud, url: 'https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework' }
---

Laravel Rust 处于测试版。安装指南写明，1.0 之前的版本可能包含接口和配置的破坏性变更。本系列里的每个签名，都按你安装到的 0.x 约定来读。crate 升级之后，以你 `Cargo.lock` 里附带的文档为准。

它不是 Laravel PHP 的逐行复制。Taylor Otwell 的发布文把它描述成用惯用 Rust 重新设计的 Laravel，基于 Axum 和 Tokio，整条栈都是异步的。HTTP 处理器、中间件、数据库查询、HTTP 客户端、Redis、队列、S3、SQS 和 WebSockets 都不会阻塞。bcrypt 和本地磁盘这类阻塞工作，会放到 Tokio 的阻塞线程池上。

类型系统会在编译期检查数据库列、关联、验证后的输入、授权和秘密值。同一篇发布文说，框架已经接近 Laravel PHP 的功能对等，剩下的缺口计划在随后几周补上。“计划”不等于今天的测试版接口已经冻结。

## 这些课默认你是谁

你可能已经在交付 Laravel PHP，想在 Rust 里保持同样的应用形状。也可能刚接触 Rust，不想一上来自己把路由器、ORM 和队列拼到一起。官方 FAQ 说，懂 Rust 会有帮助，同时框架按 Laravel 的约定写成惯用 Rust。这些课只解释框架类型里出现的那一点 Rust，不代替一门 Rust 语言课。

项目叫 **Field Notes**，一个很小的共享笔记本。下一课创建它，然后加上路由、`notes` 表、验证、策略、Inertia 页面、队列任务、工作流和发布清单。这条路线由 Artisan Orbit 编写，不是 Laravel 官方课程，也不会编造文档里没有的命令。

## 真正公布过的数字

Laravel Cloud 上对同一个应用做了对比，测量方法也公布了：峰值吞吐是 20 分钟爬坡里、失败请求为零的最忙 10 秒窗口；延迟和内存记在稳定的每秒 50 个请求；唤醒时间是九个区域从休眠恢复的中位数。

| | Laravel Rust | Laravel PHP |
| --- | --- | --- |
| 峰值吞吐 | 1,774 req/s | 97 req/s |
| 50 req/s 时的延迟中位数 | 62 ms | 78 ms |
| 50 req/s 时的内存 | 16 MB | 134 MB |
| 从休眠唤醒的中位数 | 154 ms | 712 ms |

Aaron Francis 的发布文补上了学习时你会感觉到的代价：Cloud 上的冷构建中位数大约三分钟，Laravel PHP 是 27 秒。同一篇文章还说，在稳定的每秒 50 个请求下，Laravel Rust 大约用 4% 的 CPU，Laravel PHP 大约是 52%。本站没有重跑这些基准。如果以后的文章改了方法或数字，以那篇文章为准，不要以这张表为准。

框架以 MIT 许可证开源，和 Laravel PHP 一样。编译出的二进制可以放在你自己的服务器上，也可以放到 Laravel Cloud。本系列最后一门课会走这个选择，并列出这条路线没有展开成课时的官方指南。
