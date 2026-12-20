---
course: "go-lookup"
title: "找到一本书，也能表达落空"
description: "用 Go 的双返回值区分真正命中和空结构体。"
order: 1
minutes: 6
checkpoint: "Find(\"quiet-code\") 能命中，Find(\"missing\") 会返回 false。"
keywords: ["Go","range","lookup","bool","查询"]
sources: [{"label":"Go 的 range","url":"https://go.dev/tour/moretypes/16"},{"label":"Go 的多返回值","url":"https://go.dev/tour/basics/6"}]
---

## 返回结果，也返回信号

把 `Find` 加进书架包。`range` 会按顺序遍历每本书。下划线丢弃下标，因为我们用 slug 标识一本书。

```go
func Find(slug string) (Book, bool) {
    for _, book := range books {
        if book.Slug == slug {
            return book, true
        }
    }
    return Book{}, false
}
```

## 走两遍循环

先试着跟踪 `quiet-code`。第二本书命中，函数立即返回。再跟踪 `missing`，循环走到最后，布尔值为 `false`。以后处理器和 Go 测试都能调用同一个查询函数，无需让它了解 HTTP。

## 为什么偏要先找最后一本？

新建 `handlers/shelf/find_test.go` 并执行 `go test ./handlers/shelf -run TestFindLast`。试着在循环内的 if 之后也写一句 `return Book{}, false`，保留原来的末尾返回。第一本依旧能找到，但遇到第一个不匹配就退出，最后一本消失了。撤销改动后再跑一次。

```go
package shelf

import "testing"

func TestFindLast(t *testing.T) {
    last, ok := Find("field-guide")
    if !ok || last.Title != "Field Guide" {
        t.Fatalf("last book: %#v, found: %v", last, ok)
    }
    if _, ok := Find("missing"); ok {
        t.Fatal("unknown slug unexpectedly matched")
    }
}
```
