---
course: "go-input"
title: "Return a preview to the reader"
description: "Let Laravel validate a request before you show the proposed title."
order: 2
minutes: 7
checkpoint: "I can preview First Light and the original catalogue still contains three books."
keywords: ["Go","POST","web.Fail","预览"]
sources: [{"label":"Validation","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"HTTP responses","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## Connect a POST handler

Import `"strings"` in `shelf.go`. Register `route.Post("/nominations/preview", shelf.Preview)` in the `API` function. The handler hands validation errors back to Laravel and returns the preview only on success.

```go
func Preview(r *web.Request) *web.Response {
    form, err := r.Validate[Nomination]()
    if err != nil {
        return web.Fail(err)
    }
    return web.JSON(map[string]string{"preview": strings.TrimSpace(form.Title)})
}
```

## Send a nomination

```sh
curl -s --json '{"title":"First Light"}' http://127.0.0.1:8000/api/nominations/preview
```

Look for `{"preview":"First Light"}`. Now GET `/api/books` again. Still seeing three titles is intentional: the reader is checking a draft. The handler never appends it to the catalogue.
