---
course: "go-lookup"
title: "从网址取出书目标识"
description: "把路径参数接到刚写好的书目查询函数。"
order: 2
minutes: 7
checkpoint: "我只改网址最后一段，就能查到另一本书。"
keywords: ["Go","PathValue","slug","路由参数"]
sources: [{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"HTTP 响应","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## 捕获路径中的一段

在 `routes/api.go` 的 `API` 内注册 `route.Get("/books/{slug}", shelf.Show)`。在 `shelf.go` 中导入 `"net/http"`，写下处理器。`PathValue` 中的名称必须与路由花括号里的名称一致。

```go
func Show(r *web.Request) *web.Response {
    book, found := Find(r.PathValue("slug"))
    if !found {
        return web.Abort(http.StatusNotFound)
    }
    return web.JSON(book)
}
```

## 对照两个地址

先访问 `/api/books/quiet-code`，然后访问 `/api/books/small-hours`，观察 `title` 和 `topic` 如何一起变化。每条路径只代表一本书，所以响应从 `{` 开始，和返回 `[` 的列表接口有所区别。
