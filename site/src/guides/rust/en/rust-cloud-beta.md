---
course: rust-ship
title: Read the Cloud path and the beta limits
description: Put migrate in Cloud’s deploy commands, and leave the official guides this series did not turn into lessons.
order: 3
checkpoint: "Write down your Cloud build commands and deploy command, then name one guide you still have to read before calling Field Notes production-ready."
minutes: 12
keywords: [laravel cloud, packages, benchmarks, beta, queues]
sources:
  - { label: Deployment, url: 'https://laravel.com/rust/docs/0.x/deployment' }
  - { label: Packages, url: 'https://laravel.com/rust/docs/0.x/packages' }
  - { label: Introducing Laravel for Rust, url: 'https://laravel.com/blog/introducing-laravel-for-rust' }
  - { label: Laravel Rust and Laravel Cloud, url: 'https://laravel.com/blog/laravel-rust-and-laravel-cloud-for-every-framework' }
---

Laravel Cloud is the deployment guide’s managed path. Push to Git and Cloud builds the app, runs migrations, and rolls out the new version. The commands in the guide are:

```shell
# Build commands
cargo build --release
npm ci && npm run build

# Deploy commands
field-notes migrate --force
```

The guide writes `example-app migrate --force` because that is the binary name in their example. Yours is the `[package]` name, `field-notes`. Build commands compile. Deploy commands run once per deploy, however many instances you have. Do not put `migrate` in a per-instance boot script, and do not put it before `cargo build`.

Cloud runs the binary. You do not set `SERVER_HOST` or `SERVER_PORT`. Each environment gets an `APP_KEY`. For queues, enable the `sqs` feature and set `QUEUE_CONNECTION=cloud`. The guide says that is how you use Cloud’s managed queues. Broadcasting, if you add it later, uses Cloud’s managed Reverb instead of `reverb:start` in production. The scheduler is a toggle on the App cluster. Cloud then runs `schedule:run` every minute, including when the app has scaled to zero. This series never defines a schedule. Read the scheduling guide before you add one.

## The figures, with the method attached

The first lesson quoted the published comparison. It is worth reading again next to a deploy button. On Laravel Cloud, peak throughput is the busiest 10-second window with zero failed requests during a 20-minute ramp. Latency and memory are at a steady 50 requests per second. Wake time is the median restore from sleep across nine regions.

| | Laravel Rust | Laravel PHP |
| --- | --- | --- |
| Peak throughput | 1,774 req/s | 97 req/s |
| Median latency at 50 req/s | 62 ms | 78 ms |
| Memory at 50 req/s | 16 MB | 134 MB |
| Median wake from sleep | 154 ms | 712 ms |

Aaron Francis’s post on Laravel Rust and Laravel Cloud adds the compile cost: a cold build on Cloud takes a median of about three minutes, against 27 seconds for Laravel PHP. At a steady 50 requests per second the same post says Laravel Rust used about 4 percent CPU, against about 52 percent for Laravel PHP. This site did not re-run the benchmarks. Local compile times were discussed there without a number this lesson can quote, so it does not invent one.

Taylor Otwell’s introduction, dated 2026-12-01, calls the release the first beta. Releases before 1.0 may include breaking changes. Aaron Francis’s Cloud post says the plan is to call the framework stable after about six to eight weeks of feedback. That is a plan, not a date, and it is not a claim that Field Notes is production-stable today. The same post describes 1,774 requests per second against 97 as 18 times, on the same app and the same instance size.

## A package, only as far as the provider

If you later extract a reusable crate, the package guide’s first commands are `cargo new --lib` and `cargo add laravel-rust --no-default-features`. Default features would force Inertia and MiniJinja onto every app that depends on the crate, because Cargo unifies features. The documented dependency line uses `version = "0.1"` as the example. Match the `laravel-rust` version your Field Notes app already depends on. Beta versions move.

```toml
laravel-rust = { version = "0.1", default-features = false, features = ["database"] }
```

A service provider is a struct that implements `ServiceProvider`. The guide’s methods are `config`, `register`, and `boot`. An app opts in by passing the provider to `providers.add` where the application registers providers. This series stops at that shape. Routes, views, and migrations inside a package are the rest of the package guide, and copying them without a real crate would only repeat it.

## What this path left in the guides

These exist in the official docs. Field Notes does not build them, and the lessons do not invent their APIs:

- Social login, email verification, and password resets
- Broadcasting, Reverb, and Inertia live props
- Feature flags
- OpenTelemetry, beyond the introduction’s note that you can point the app at an OTLP endpoint
- Scheduling, beyond the cron line and the Cloud scheduler toggle
- A finished package with views, routes, and migrations

The framework is MIT licensed, the same license as Laravel PHP. Artisan Orbit wrote this series. It is not an official Laravel course. When a snippet in a lesson and the guide disagree, the guide for your installed version wins. The beta is allowed to break the lesson.
