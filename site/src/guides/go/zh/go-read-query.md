---
course: "go-filter"
title: "从查询字符串取出主题"
description: "在 Laravel 请求上使用 Go 标准库的 URL API。"
order: 1
minutes: 5
checkpoint: "我能从示例网址里分别找出 /api/books 路径和 go 这个主题值。"
keywords: ["Go","net/http","query","查询参数"]
sources: [{"label":"HTTP 请求","url":"https://laravel.com/go/docs/0.x/requests"},{"label":"net/url","url":"https://pkg.go.dev/net/url"}]
---

## 读取网址

在 `Index` 中把参数命名为 `r`，暂时用下面的响应观察输入。`web.Request` 内嵌 Go 的 HTTP 请求，因此可以直接使用它的 URL。

```go
func Index(r *web.Request) *web.Response {
    return web.JSON(map[string]string{"topic": r.URL.Query().Get("topic")})
}
```

## 一次只改一处

依次请求 `/api/books?topic=go`、`/api/books?topic=design`、`/api/books`，同一个 `topic` 键下应分别出现 `go`、`design` 和空字符串。三次请求匹配的是同一条路由。下一课把这个诊断输出换回书单。
