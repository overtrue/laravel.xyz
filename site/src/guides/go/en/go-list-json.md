---
course: "go-catalog"
title: "Publish the catalogue as JSON"
description: "Connect a handler to the API router and read its output without a frontend."
order: 3
minutes: 7
checkpoint: "My /api/books response begins with an array and contains the three sample titles."
keywords: ["Go","handler","web.JSON","书单"]
sources: [{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"HTTP responses","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## Write the handler

Add `"go.laravel.com/web"` to the imports at the top of `shelf.go`. This first version of `Index` needs no input from the request.

```go
func Index(*web.Request) *web.Response {
    return web.JSON(books)
}
```

In `routes/api.go`, add `"app/handlers/shelf"` to the import block. Inside the existing `API` function add `route.Get("/books", shelf.Index)`. Leave the version route in place.

## Read what you served

With the dev server running, call `curl -s http://127.0.0.1:8000/api/books`. Check the first character (`[`), the three titles and the lowercase `slug` key. If you see a 404, compare the public path against `laravel route:list` before changing the handler.
