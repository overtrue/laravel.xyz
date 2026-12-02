---
course: rust-start
title: Laravel Rust is a beta, not a PHP port
description: Read what shipped on 1 December 2026, who the beta is for, and which official numbers are about speed rather than compile time.
order: 1
checkpoint: "Name one thing the compiler checks before production, and the official cold-build comparison with Laravel PHP."
minutes: 8
keywords: [laravel rust, beta, axum, tokio, benchmarks]
sources:
  - { label: Introducing Laravel Rust, url: 'https://laravel.com/blog/introducing-laravel-for-rust' }
  - { label: Laravel Rust, url: 'https://laravel.com/rust/' }
  - { label: Installation, url: 'https://laravel.com/rust/docs/0.x/installation' }
  - { label: Laravel Rust and Laravel Cloud, url: 'https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework' }
---

Laravel Rust is in beta. The installation guide says releases before 1.0 may include breaking changes to APIs and configuration. Treat every signature in this series as the 0.x contract you installed, and re-read the docs bundled with your `Cargo.lock` when a crate update lands.

This is not a line-by-line copy of Laravel PHP. Taylor Otwell’s launch post describes it as Laravel reimagined in idiomatic Rust, built on Axum and Tokio, async throughout. HTTP handlers, middleware, database queries, the HTTP client, Redis, queues, S3, SQS, and WebSockets are non-blocking. Blocking work such as bcrypt and local disk I/O is offloaded onto Tokio’s blocking thread pool.

The type system checks database columns, relationships, validated inputs, authorization, and secret values at compile time. The same post says the framework is near feature parity with Laravel PHP, and that the remaining gaps are planned to close over the following weeks. “Planned” is not a promise that today’s beta API is frozen.

## Who the lessons assume you are

You might already ship Laravel PHP and want the same shape of application in Rust. Or you might be new to Rust and unwilling to start by wiring a router, an ORM, and a queue together yourself. The official FAQ says knowing Rust helps, and also that the framework is written in idiomatic Rust following Laravel’s conventions. These lessons explain the Rust that shows up in the framework types. They do not try to be a Rust language course.

The project is **Field Notes**, a small shared notebook. You will create it in the next lesson, then add routes, a `notes` table, validation, a policy, an Inertia page, a queue job, a workflow, and a release checklist. Artisan Orbit wrote this path. It is not an official Laravel course, and it does not invent commands that the docs do not show.

## The numbers that were actually published

On Laravel Cloud, the same application was compared under a published method: peak throughput is the busiest 10-second window with zero failed requests during a 20-minute ramp; latency and memory are recorded at a steady 50 requests per second; wake time is the median restore from sleep across nine regions.

| | Laravel Rust | Laravel PHP |
| --- | --- | --- |
| Peak throughput | 1,774 req/s | 97 req/s |
| Median latency at 50 req/s | 62 ms | 78 ms |
| Memory at 50 req/s | 16 MB | 134 MB |
| Median wake from sleep | 154 ms | 712 ms |

Aaron Francis’s launch post adds the cost you will feel while learning: a cold build on Cloud takes a median of about three minutes, against 27 seconds for Laravel PHP. The same post says that at a steady 50 requests per second Laravel Rust used about 4 percent CPU, against 52 percent for Laravel PHP. This site did not re-run those benchmarks. If a later post changes the method or the figures, trust the post, not this table.

The framework is open source under the MIT license, the same license as Laravel PHP. You can deploy the compiled binary on your own servers, or on Laravel Cloud. The last course in this series walks through that choice and lists the official guides this path does not turn into lessons.
