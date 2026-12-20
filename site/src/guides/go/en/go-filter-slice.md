---
course: "go-filter"
title: "Build a filtered slice"
description: "Select books without changing the shared catalogue."
order: 2
minutes: 7
checkpoint: "The Go shelf contains Quiet Code and Field Guide, in their original order."
keywords: ["Go","append","topic","筛选"]
sources: [{"label":"Go slices","url":"https://go.dev/tour/moretypes/7"},{"label":"Go range","url":"https://go.dev/tour/moretypes/16"}]
---

## Collect matches

Add `ByTopic` next to `Find`. Begin with an empty slice and append the books that qualify. An empty topic is the reader’s request to browse everything.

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

## Wire it into the endpoint

Replace the diagnostic in `Index` with `return web.JSON(ByTopic(r.URL.Query().Get("topic")))`. Request `?topic=go` and look for *Quiet Code* followed by *Field Guide*. Then remove the query string: *Small Hours* should reappear. Each request builds its own result slice.

## Catch a change that a count misses

Create `handlers/shelf/order_test.go` and run `go test ./handlers/shelf -run TestShelfOrder`. It checks the order and then asks for all books again. As a deliberate mistake, start with `matches := books[:0]`. The length still looks right but append now overwrites the shared backing array. Restore `[]Book{}` afterward.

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
