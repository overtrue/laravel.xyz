---
course: "go-ship"
title: "Test four topics with one table"
description: "Cover the full collection, both known topics and a topic with zero matches."
order: 1
minutes: 8
checkpoint: "The same test exercises the 3, 2, 1 and 0 result cases, including the empty slice contract."
keywords: ["Go","table-driven","unit test","表驱动"]
sources: [{"label":"Table-driven tests","url":"https://go.dev/wiki/TableDrivenTests"},{"label":"Testing","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## Turn examples into test data

Create `handlers/shelf/shelf_test.go` with `package shelf` and `import "testing"`. This table describes the four cases without starting an HTTP server.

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

## Watch it catch a regression

Run `go test ./handlers/shelf`. Temporarily change the expected Go count to `3` and rerun: the failure should name `go`. Restore `2`. Checking for nil as well as the length protects the empty-array behavior readers rely on. The [worked tests](/examples/reading-room/shelf_test.go) also exercise `Find`.
