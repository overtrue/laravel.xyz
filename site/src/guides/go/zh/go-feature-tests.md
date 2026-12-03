---
course: "go-ship"
title: "穿过真实路由做功能测试"
description: "用一次应用级测试验证路由、JSON 校验和 Inertia 如何协作。"
order: 2
minutes: 9
checkpoint: "我的功能测试覆盖有效请求、无效请求，还有一个 Inertia 页面。"
keywords: ["Go","laraveltest","PostgreSQL","feature","功能测试"]
sources: [{"label":"测试","url":"https://laravel.com/go/docs/0.x/testing"},{"label":"Go 官方初始项目","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## 给测试单独一套数据库

初始项目的 `tests.New(t)` 会启用 `laraveltest.RefreshDatabase`。将 `DATABASE_URL` 指向本地 PostgreSQL 数据库，Laravel 会在它旁边借用带编号的测试副本，例如 `reading_room` 对应 `reading_room_test_1`。本地数据库用户需要有建库权限。执行测试时使用这条本地连接。

## 验证对外行为

把[完整功能测试](/examples/reading-room/reading_room_test.go)存到 `tests/feature/reading_room_test.go`。下面是其中三条断言。

```go
client.GetJSON("/api/books/quiet-code").AssertOK().AssertJSONPath("title", "Quiet Code")
client.GetJSON("/api/books/missing").AssertNotFound()
client.Get("/shelf?topic=go").AssertOK().AssertInertia("Shelf").AssertProp("topic", "go")
```

在选好本地数据库连接的终端里运行 `go test -count=1 ./tests/feature`。如果查询函数的单元测试通过，但查一本已知的书却得到 404，检查 API 注册和前缀。单元测试直接调用 `Find`，不会经过路由。
