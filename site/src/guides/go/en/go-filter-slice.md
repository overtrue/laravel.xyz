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
