---
course: "go-filter"
title: "构造筛选后的切片"
description: "挑出符合条件的书，保留原始书目。"
order: 2
minutes: 7
checkpoint: "Go 主题书架按原顺序列出 Quiet Code 和 Field Guide。"
keywords: ["Go","append","topic","筛选"]
sources: [{"label":"Go 切片","url":"https://go.dev/tour/moretypes/7"},{"label":"Go 的 range","url":"https://go.dev/tour/moretypes/16"}]
---

## 收集合适的书

把 `ByTopic` 放在 `Find` 旁边。从一个空切片开始，把符合条件的书逐本追加进去。主题为空，表示读者想逛整个书架。

```go
func ByTopic(topic string) []Book {
    matches := []Book{}
    for _, book := range books {
        if topic == "" || book.Topic == topic {
            matches = append(matches, book)
        }
    }
    return matches
}
```

## 接回接口

把 `Index` 中原有的诊断输出替换为 `return web.JSON(ByTopic(r.URL.Query().Get("topic")))`。请求 `?topic=go`，应依次看到 *Quiet Code* 和 *Field Guide*。再去掉查询参数，*Small Hours* 应重新出现。每次请求都有自己的结果切片。

## 数量正确，原书架却变了？

新建 `handlers/shelf/order_test.go`，执行 `go test ./handlers/shelf -run TestShelfOrder`。先核对顺序，再读取完整书架。试着把起始值换成 `matches := books[:0]`。数量依旧正确，但 append 会覆盖共享底层数组里的书。验证后改回 `[]Book{}`。

```go
package shelf

import "testing"

func TestShelfOrder(t *testing.T) {
    got := ByTopic("go")
    if len(got) != 2 || got[0].Slug != "quiet-code" || got[1].Slug != "field-guide" {
        t.Fatalf("go shelf: %#v", got)
    }
    all := ByTopic("")
    if len(all) != 3 || all[0].Slug != "small-hours" {
        t.Fatalf("catalogue changed: %#v", all)
    }
}
```
