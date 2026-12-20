---
course: "go-lookup"
title: "Find a book and report a miss"
description: "Use Go’s two return values to distinguish a real match from an empty struct."
order: 1
minutes: 6
checkpoint: "Find(\"quiet-code\") succeeds and Find(\"missing\") reports false."
keywords: ["Go","range","lookup","bool","查询"]
sources: [{"label":"Go range","url":"https://go.dev/tour/moretypes/16"},{"label":"Multiple results in Go","url":"https://go.dev/tour/basics/6"}]
---

## Return the answer and a signal

Add `Find` to the shelf package. `range` visits each book in order. The underscore discards the index because the slug, rather than the position, identifies a book.

```go
func Find(slug string) (Book, bool) {
    for _, book := range books {
        if book.Slug == slug {
            return book, true
        }
    }
    return Book{}, false
}
```

## Walk two lookups

Trace `quiet-code` through the loop. The second book matches, so the function returns immediately. Trace `missing`: the loop finishes, and the bool is `false`. A caller can use the same function from a web handler or a Go test without knowing anything about HTTP.

## Check the last book first

Create `handlers/shelf/find_test.go` and run `go test ./handlers/shelf -run TestFindLast`. Move the false return into the loop temporarily, leaving the final return in place. The first book still works, but the last one disappears because the search stops at the first mismatch. Undo the change and run it again.

```go
package shelf

import "testing"

func TestFindLast(t *testing.T) {
    last, ok := Find("field-guide")
    if !ok || last.Title != "Field Guide" {
        t.Fatalf("last book: %#v, found: %v", last, ok)
    }
    if _, ok := Find("missing"); ok {
        t.Fatal("unknown slug unexpectedly matched")
    }
}
```
