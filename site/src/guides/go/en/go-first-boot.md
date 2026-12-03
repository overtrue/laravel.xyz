---
course: "go-start"
title: "See the app answer"
description: "Separate a health check from a response that comes from your application code."
order: 2
minutes: 5
checkpoint: "I have seen a successful /up status and the framework version in a different response."
keywords: ["Go","health","HTTP","启动"]
sources: [{"label":"Installation","url":"https://laravel.com/go/docs/0.x/installation"},{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"}]
---

## Use two terminals

Keep `laravel dev` running in the first terminal. It starts the application, the queue worker and the frontend dev server. Wait for the app to be ready. In the second terminal ask for two different things.

```sh
curl -i http://127.0.0.1:8000/up
curl -s http://127.0.0.1:8000/api/version
```

For `/up`, read the HTTP status line. For `/api/version`, read the JSON body and look for the `laravel` key. Its value depends on your installed version.

## Locate the two answers

Find `Health: "/up"` in `bootstrap/app.go`. Then open `routes/api.go` and find the function used by `/version`. A successful health probe tells you the app can answer a request. The version route also shows your API route registration works.
