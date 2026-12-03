---
course: "go-input"
title: "Read a validation error"
description: "Locate the field error in a JSON response and correct the request."
order: 3
minutes: 6
checkpoint: "I can show errors.title on a 422 response and make the next request succeed."
keywords: ["Go","422","JSON","错误反馈"]
sources: [{"label":"Validation","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"Testing","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## Leave out the title

```sh
curl -i --json '{}' http://127.0.0.1:8000/api/nominations/preview
```

`curl --json` sends JSON and asks for JSON back. Read the status (`422`) and find `title` inside the `errors` object. A frontend can attach that field’s first message to the title input. The message wording can change with the application language.

## Correct the request

Repeat the command with `{"title":"First Light"}`. Expect `200` and the `preview` key. When writing a test for the failure, assert the status and field name; requiring one particular English sentence would tie the test to the current translation.
