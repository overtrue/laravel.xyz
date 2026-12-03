---
course: "go-lookup"
title: "Make “not found” observable"
description: "Inspect the status code a reader receives for an unknown permalink."
order: 3
minutes: 5
checkpoint: "A known slug returns 200 and the same route with an unknown slug returns 404."
keywords: ["Go","404","status","查无此书"]
sources: [{"label":"Routing","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"Testing","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## Compare the status lines

Use curl’s write-out option to display only the status. The two requests below enter the same handler.

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/books/quiet-code
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/books/missing
```

Expect `200` and `404`. Returning `web.JSON(Book{})` for the second request would instead send an apparently successful response with three empty strings.

## Try it from the desk

Open the [reading desk](/go/#reading-desk), select the missing book and send the request. Predict the status before you reveal it. Go back to your handler and point to the branch that explains the result.
