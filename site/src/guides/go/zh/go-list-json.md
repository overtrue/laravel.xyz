---
course: "go-catalog"
title: "把书目发布为 JSON"
description: "把处理器接到 API 路由上，直接读取它的输出。"
order: 3
minutes: 7
checkpoint: "我的 /api/books 返回一个数组，里面有三本样书的书名。"
keywords: ["Go","handler","web.JSON","书单"]
sources: [{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"HTTP 响应","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## 编写处理器

在 `shelf.go` 顶部导入 `"go.laravel.com/web"`。这一版 `Index` 不需要从请求中取任何值。

```go
func Index(*web.Request) *web.Response {
    return web.JSON(books)
}
```

打开 `routes/api.go`，在导入区加入 `"app/handlers/shelf"`，在现有 `API` 函数里加入 `route.Get("/books", shelf.Index)`。保留原来的版本路由。

## 看看发布的结果

开发服务运行时执行 `curl -s http://127.0.0.1:8000/api/books`。看看首字符是不是 `[`，三本书是否齐全，`slug` 是否小写。若收到 404，先用 `laravel route:list` 核对外部路径。
