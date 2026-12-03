---
course: "go-lookup"
title: "Read a slug from a URL"
description: "Connect a path parameter to your catalogue lookup."
order: 2
minutes: 7
checkpoint: "Changing only the last segment of an existing book URL changes the book in the response."
keywords: ["Go","PathValue","slug","路由参数"]
sources: [{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"HTTP responses","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## Capture the segment

Register `route.Get("/books/{slug}", shelf.Show)` inside `API` in `routes/api.go`. In `shelf.go` add `"net/http"` to the imports and write the handler. The name inside `PathValue` must match the braces in the route.

```go
func Show(r *web.Request) *web.Response {
    book, found := Find(r.PathValue("slug"))
    if !found {
        return web.Abort(http.StatusNotFound)
    }
    return web.JSON(book)
}
```

## Compare two addresses

Request `/api/books/quiet-code`, then `/api/books/small-hours`. Read the `title` and `topic` in each response. They should change together. These paths identify individual books, so the response starts with `{` instead of the list’s `[`.
