---
course: "go-ship"
title: "Test through the real router"
description: "Check how routes, JSON validation and Inertia work together."
order: 2
minutes: 9
checkpoint: "My feature tests cover both valid and invalid requests and one rendered Inertia page."
keywords: ["Go","laraveltest","PostgreSQL","feature","功能测试"]
sources: [{"label":"Testing","url":"https://laravel.com/go/docs/0.x/testing"},{"label":"Official Go starter","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## Use a separate test database

The starter’s `tests.New(t)` enables `laraveltest.RefreshDatabase`. Point `DATABASE_URL` at a local PostgreSQL database. Laravel borrows a numbered test copy beside it, such as `reading_room_test_1` for `reading_room`. The local database user needs permission to create these copies. Use this local connection for the test command.

## Assert the public contract

Save the [complete feature test](/examples/reading-room/reading_room_test.go) under `tests/feature/reading_room_test.go`. These are three of its checks.

```go
client.GetJSON("/api/books/quiet-code").AssertOK().AssertJSONPath("title", "Quiet Code")
client.GetJSON("/api/books/missing").AssertNotFound()
client.Get("/shelf?topic=go").AssertOK().AssertInertia("Shelf").AssertProp("topic", "go")
```

Run `go test -count=1 ./tests/feature` with that local connection selected. If a lookup unit test passes but this test returns 404 for a known book, check the API registration and its prefix. A unit test can call `Find` without passing through the router.
