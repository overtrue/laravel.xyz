---
course: "go-input"
title: "Set the rules for a nomination"
description: "Describe the incoming JSON and attach rules to the exact Go field that needs them."
order: 1
minutes: 7
checkpoint: "My input type declares a required title with a maximum length of 80."
keywords: ["Go","validation","rule.Required","校验"]
sources: [{"label":"Validation","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"HTTP requests","url":"https://laravel.com/go/docs/0.x/requests"}]
---

## Model the input

A reader proposes a title. Our preview only needs one input field, so give it its own type in `shelf.go`. Add imports for `"go.laravel.com/validation"` and `"go.laravel.com/validation/rule"`.

```go
type Nomination struct {
    Title string `json:"title"`
}

func (f *Nomination) Rules() validation.Rules {
    return validation.For(f, rule.Field(&f.Title, rule.Required, rule.Max(80)))
}
```

## Choose the boundary cases

Write down three payloads: `{}`, a title of exactly 80 ASCII letters and one of 81. The first and last should fail. Testing the boundary catches the easy mistake of rejecting a title that is exactly the allowed length.
