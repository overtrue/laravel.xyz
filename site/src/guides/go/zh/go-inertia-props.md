---
course: "go-page"
title: "把书目交给 Inertia"
description: "返回一个页面名，把已有的筛选结果交给它。"
order: 1
minutes: 6
checkpoint: "我的 Web 路由指向 Shelf 组件，并传入 books 和 topic。"
keywords: ["Go","Inertia","props","页面"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"}]
---

## 把路由放进 Web 组

在 `routes/web.go` 导入 `"app/handlers/shelf"`，在 `Web` 中注册 `route.Get("/shelf", shelf.Page)`。公开地址就是 `/shelf`。在书架包里导入 `"go.laravel.com/inertia"`，加上这个处理器。

```go
func Page(r *web.Request) *web.Response {
    topic := r.URL.Query().Get("topic")
    return inertia.Render("Shelf", inertia.Props{"books": ByTopic(topic), "topic": topic})
}
```

## 对照页面约定

试着预测 `/shelf?topic=design` 的两个 props：`topic` 为 `design`，`books` 只有 *Small Hours*。现在接口和页面共用 `ByTopic`。下一课补上 `Shelf` 组件，浏览器就能展示这份数据。
