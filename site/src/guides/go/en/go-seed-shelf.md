---
course: "go-catalog"
title: "Stock the first shelf"
description: "Build a small ordered collection that every exercise can use."
order: 2
minutes: 5
checkpoint: "I can identify the two Go books and predict their order in the collection."
keywords: ["Go","slice","catalogue","切片"]
sources: [{"label":"Go slices","url":"https://go.dev/tour/moretypes/7"},{"label":"Official Go starter","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## Add the catalogue

Put this slice below `Book`, in the same package. The entries are invented for the exercises, so you can reproduce the results exactly.

```go
var books = []Book{
    {Slug: "small-hours", Title: "Small Hours", Topic: "design"},
    {Slug: "quiet-code", Title: "Quiet Code", Topic: "go"},
    {Slug: "field-guide", Title: "Field Guide", Topic: "go"},
}
```

`[]Book` holds an ordered sequence. Here the first result is *Small Hours*, even though it comes last alphabetically. Two books share the `go` topic but their slugs are different.

## Check your package

Run `go test ./handlers/shelf` in the project root. At this point Go can report `[no test files]` after successfully compiling. We add assertions later. The catalogue is sample data shared by requests; our handlers will only read it.

## What if two URLs point to the same book?

Save this as `handlers/shelf/slug_test.go`. Run `go test ./handlers/shelf -run TestUniqueSlugs`. Give the third book the second book’s slug and run it again. Both books still appear in a list, but a lookup by slug cannot distinguish them. Restore the original slug before continuing.

```go
package shelf

import "testing"

func TestUniqueSlugs(t *testing.T) {
    seen := map[string]string{}
    for _, book := range books {
        if previous, ok := seen[book.Slug]; ok {
            t.Fatalf("%s and %s share %q", previous, book.Title, book.Slug)
        }
        seen[book.Slug] = book.Title
    }
}
```
