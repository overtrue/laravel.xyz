---
course: "go-catalog"
title: "Describe one book in Go"
description: "Choose the fields readers can see and give each a stable JSON name."
order: 1
minutes: 6
checkpoint: "I can explain why Go code uses Title while the API returns title."
keywords: ["Go","struct","JSON","结构体"]
sources: [{"label":"Go structs","url":"https://go.dev/tour/moretypes/2"},{"label":"encoding/json","url":"https://pkg.go.dev/encoding/json"}]
---

## Make a small package

Create `handlers/shelf/shelf.go`. Begin it with `package shelf`, then add the type below. The slug is a short identifier for URLs. A title can change while a permalink stays the same.

```go
type Book struct {
    Slug  string `json:"slug"`
    Title string `json:"title"`
    Topic string `json:"topic"`
}
```

The capital letters make these fields visible outside the package, including to the JSON encoder. The tags inside backticks control their public spelling.

## Predict the response

On paper, encode `Book{Slug: "quiet-code", Title: "Quiet Code", Topic: "go"}`. The result should contain `"title":"Quiet Code"`. Remove a tag and the default key becomes the exported Go field name. Restore the tag before continuing.
