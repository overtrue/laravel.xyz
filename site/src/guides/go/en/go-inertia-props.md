---
course: "go-page"
title: "Hand the shelf to Inertia"
description: "Return a page name and the same books you already serve as JSON."
order: 1
minutes: 6
checkpoint: "My web route points to the Shelf component and passes both books and topic."
keywords: ["Go","Inertia","props","页面"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"}]
---

## Put the route in the web group

In `routes/web.go`, import `"app/handlers/shelf"` and register `route.Get("/shelf", shelf.Page)` inside `Web`. The public address is `/shelf`. In the shelf package import `"go.laravel.com/inertia"` and add this handler.

```go
func Page(r *web.Request) *web.Response {
    topic := r.URL.Query().Get("topic")
    return inertia.Render("Shelf", inertia.Props{"books": ByTopic(topic), "topic": topic})
}
```

## Check the contract

For `/shelf?topic=design`, predict the two props: `topic` is `design`, and `books` contains *Small Hours*. Both the API and this page now use `ByTopic`. The next lesson adds the `Shelf` component that the browser needs to display these props.
