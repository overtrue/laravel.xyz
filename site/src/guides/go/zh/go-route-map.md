---
course: "go-start"
title: "从网址读回路由"
description: "找出初始项目在哪里加上 /api，推断自己写的接口地址。"
order: 3
minutes: 5
checkpoint: "我能找到版本处理器，也能说出 API 路由 /books 的完整地址。"
keywords: ["Go","route:list","API","路由"]
sources: [{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"目录结构","url":"https://laravel.com/go/docs/0.x/structure"}]
---

## 对照外部地址

在项目根目录运行 `laravel route:list`，找到版本接口。打开 `routes/api.go`，在 `API` 函数里找到这条注册语句。

```go
route.Get("/version", version)
```

文件里写 `/version`，浏览器访问 `/api/version`。Laravel 把整组路由挂在 `/api` 下，所以稍后在同一个函数中注册 `/books`，公开地址就是 `/api/books`。

## 顺着处理器往下看

找到下方的 `version` 函数。它要返回 `*web.Response`，这里由 `web.JSON` 生成响应。再看 `routes/web.go`，欢迎页在 `/`。记下两个文件的位置，书架接口和展示网页会分别用到它们。
