---
course: "go-start"
title: "Create your Reading Room"
description: "Make a Laravel Go project and find the module name your imports will use."
order: 1
minutes: 8
checkpoint: "I can show the module declaration and find the database setting in my local environment file."
keywords: ["Go","CLI","setup","安装"]
sources: [{"label":"Installation","url":"https://laravel.com/go/docs/0.x/installation"},{"label":"Official Go starter","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## Make the project

Install the Laravel CLI using the official installation guide, then open a fresh terminal. Have Go 1.27 or later, a Node.js LTS release and Git available. Run these commands in a directory where you keep projects.

```sh
go version
laravel new reading-room --go
cd reading-room
head -n 3 go.mod
```

The directory is called `reading-room`. The first line of `go.mod` is `module app`. Later, when you make a shelf handler, its import will be `app/handlers/shelf`. The directory name can change without changing that import.

## Connect a local database

Open the generated `.env` and point `DATABASE_URL` at your own local PostgreSQL database. Run `laravel migrate` from the project root. The starter uses tables for services such as sessions even though we will keep our three sample books in Go. Keep the CLI-generated `APP_KEY` in the local file.

If you only have a browser today, try looking up a book in the [Reading Room demo](/go/#reading-desk). You can come back to the terminal steps later.
