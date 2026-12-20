---
course: "go-catalog"
title: "放上三本样书"
description: "建立一个顺序固定的小书目，后续练习都能复用。"
order: 2
minutes: 5
checkpoint: "我能指出两本 Go 主题的书，并说出它们在书架中的顺序。"
keywords: ["Go","slice","catalogue","切片"]
sources: [{"label":"Go 切片","url":"https://go.dev/tour/moretypes/7"},{"label":"Go 官方初始项目","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## 放入书目

在同一个包中，把这个切片放在 `Book` 下方。书名是为练习虚构的，方便你重现每个结果。

```go
var books = []Book{
    {Slug: "small-hours", Title: "Small Hours", Topic: "design"},
    {Slug: "quiet-code", Title: "Quiet Code", Topic: "go"},
    {Slug: "field-guide", Title: "Field Guide", Topic: "go"},
}
```

`[]Book` 保存有顺序的一组书。第一本是 *Small Hours*，这个顺序与书名的字母排序无关。两本书同属 `go` 主题，slug 却各不相同。

## 检查包能否编译

在项目根目录运行 `go test ./handlers/shelf`。此时成功编译后可能显示 `[no test files]`，断言会在后面加入。这份样例书目由不同请求共享，后续处理器都只读取它。

## 两本书用了同一个网址怎么办？

保存到 `handlers/shelf/slug_test.go`，运行 `go test ./handlers/shelf -run TestUniqueSlugs`。把第三本书的 slug 改成第二本的，再跑一次。列表仍然有三本书，按网址却无法区分后两本。继续前记得恢复原来的 slug。

```go
package shelf

import "testing"

func TestUniqueSlugs(t *testing.T) {
    seen := map[string]string{}
    for _, book := range books {
        if previous, ok := seen[book.Slug]; ok {
            t.Fatalf("%s and %s share %q", previous, book.Title, book.Slug)
        }
        seen[book.Slug] = book.Title
    }
}
```
