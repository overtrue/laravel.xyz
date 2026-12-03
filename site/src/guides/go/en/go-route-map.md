---
course: "go-start"
title: "Read a route from outside in"
description: "Find where the starter adds /api so you can predict your own endpoint addresses."
order: 3
minutes: 5
checkpoint: "I can point to the version handler and predict the public URL of an API route named /books."
keywords: ["Go","route:list","API","路由"]
sources: [{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"Directory structure","url":"https://laravel.com/go/docs/0.x/structure"}]
---

## Match the public path

Run `laravel route:list` in the project root. Find the version route in the output. In `routes/api.go`, look for the registration inside `API`.

```go
route.Get("/version", version)
```

The route file spells it `/version`; the public path is `/api/version`. Laravel mounts this route group under `/api`. A new `/books` registration in the same function will therefore answer `/api/books`.

## Trace the handler

Read `version` below the route registration. It returns `*web.Response`; `web.JSON` supplies that response. Compare it with `routes/web.go`, which serves the welcome page at `/`. Keep both files handy: the shelf API and the shelf page will belong to different groups.
