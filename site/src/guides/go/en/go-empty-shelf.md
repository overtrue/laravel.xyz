---
course: "go-filter"
title: "Keep an empty shelf usable"
description: "Tell an empty search result apart from a missing book."
order: 3
minutes: 5
checkpoint: "An unknown topic returns HTTP 200 and the JSON array []."
keywords: ["Go","empty","JSON","null","空数组"]
sources: [{"label":"encoding/json","url":"https://pkg.go.dev/encoding/json"},{"label":"HTTP responses","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## Ask for an unused topic

```sh
curl -i 'http://127.0.0.1:8000/api/books?topic=music'
```

The books collection exists. It simply has no matches, so the status is `200` and the body is `[]`. Compare this with `/api/books/missing`, whose status is `404`.

## Keep the shape stable

In Go, `var matches []Book` starts as a nil slice. With `encoding/json` it encodes to `null`. The initialized `matches := []Book{}` stays an array even when nothing is appended. Keep that initialization so a future page can safely read `books.length`.
