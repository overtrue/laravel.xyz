---
course: "go-catalog"
title: "用 Go 描述一本书"
description: "选出读者可见的字段，给它们约定稳定的 JSON 名称。"
order: 1
minutes: 6
checkpoint: "我能解释为什么 Go 代码里写 Title，接口却返回 title。"
keywords: ["Go","struct","JSON","结构体"]
sources: [{"label":"Go 结构体","url":"https://go.dev/tour/moretypes/2"},{"label":"encoding/json","url":"https://pkg.go.dev/encoding/json"}]
---

## 建一个小包

新建 `handlers/shelf/shelf.go`，第一行写 `package shelf`，再加入下面的类型。slug 是用在网址里的短标识。书名可以修改，原来的链接仍然有效。

```go
type Book struct {
    Slug  string `json:"slug"`
    Title string `json:"title"`
    Topic string `json:"topic"`
}
```

字段以大写字母开头，包外的代码和 JSON 编码器才能读取。反引号中的标签决定对外使用的字段名。

## 猜猜响应长什么样

试着把 `Book{Slug: "quiet-code", Title: "Quiet Code", Topic: "go"}` 手写成 JSON，里面应该有 `"title":"Quiet Code"`。去掉标签，默认键名会变成 Go 导出的字段名。实验后把标签加回去。
