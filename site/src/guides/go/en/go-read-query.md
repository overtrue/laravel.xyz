---
course: "go-filter"
title: "Read a topic from the query string"
description: "Use the standard Go URL API on a Laravel request."
order: 1
minutes: 5
checkpoint: "I can distinguish the path /api/books from the topic query value go."
keywords: ["Go","net/http","query","查询参数"]
sources: [{"label":"HTTP requests","url":"https://laravel.com/go/docs/0.x/requests"},{"label":"net/url","url":"https://pkg.go.dev/net/url"}]
---

## Inspect the URL

In `Index`, temporarily name the parameter `r` and replace the response with this diagnostic. `web.Request` embeds Go’s HTTP request, which gives us access to its URL.

```go
func Index(r *web.Request) *web.Response {
    return web.JSON(map[string]string{"topic": r.URL.Query().Get("topic")})
}
```

## Change one part at a time

Request `/api/books?topic=go`, `/api/books?topic=design` and `/api/books`. Expect `go`, `design` and an empty string under the same `topic` key. All three requests matched the same route. In the next lesson, replace this diagnostic so readers receive books again.
