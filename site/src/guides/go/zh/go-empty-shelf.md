---
course: "go-filter"
title: "让空书架也能正常使用"
description: "分清「查到了零本书」和「这本书不存在」。"
order: 3
minutes: 5
checkpoint: "未知主题返回 HTTP 200 和 JSON 数组 []。"
keywords: ["Go","empty","JSON","null","空数组"]
sources: [{"label":"encoding/json","url":"https://pkg.go.dev/encoding/json"},{"label":"HTTP 响应","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## 查一个没有书的主题

```sh
curl -i 'http://127.0.0.1:8000/api/books?topic=music'
```

书目集合存在，只是没有匹配项，因此状态是 `200`，响应体是 `[]`。再看 `/api/books/missing`，访问不存在的单本书时状态为 `404`。

## 保持响应形状一致

在 Go 中，`var matches []Book` 初始是 nil 切片，经 `encoding/json` 编码后得到 `null`。使用 `matches := []Book{}` 初始化，即使一次也没有追加，它仍会编码为数组。以后页面就能放心读取 `books.length`。
