---
course: "go-ship"
title: "用一张表测试四个主题"
description: "覆盖完整书目、两个已知主题，以及一条零结果查询。"
order: 1
minutes: 8
checkpoint: "同一个测试覆盖 3、2、1、0 条结果，也验证空切片约定。"
keywords: ["Go","table-driven","unit test","表驱动"]
sources: [{"label":"Go 表驱动测试","url":"https://go.dev/wiki/TableDrivenTests"},{"label":"测试","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## 把例子写成测试数据

创建 `handlers/shelf/shelf_test.go`，声明 `package shelf` 并导入 `"testing"`。下面这张表不需要启动 HTTP 服务就能验证四种情况。

```go
func TestByTopic(t *testing.T) {
    for _, tc := range []struct{ topic string; want int }{
        {"", 3}, {"go", 2}, {"design", 1}, {"music", 0},
    } {
        got := ByTopic(tc.topic)
        if got == nil || len(got) != tc.want {
            t.Errorf("topic %q: got %#v, want %d books", tc.topic, got, tc.want)
        }
    }
}
```

## 看它抓住一个错误

运行 `go test ./handlers/shelf`。临时把 Go 主题预期本数改为 `3` 再运行，应看到点名 `go` 的错误。验证后改回 `2`。同时检查 nil 和长度，才能守住空结果必须为数组的约定。[完整测试](/examples/reading-room/shelf_test.go)还覆盖了 `Find`。
