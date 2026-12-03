---
course: "go-ship"
title: "Rehearse a release locally"
description: "Build the frontend and binary, then check an actual shelf page and API response."
order: 3
minutes: 8
checkpoint: "I have checked /up, a filtered API response and the rendered shelf on the built app."
keywords: ["Go","build","assets","binary","发布"]
sources: [{"label":"Deployment","url":"https://laravel.com/go/docs/0.x/deployment"},{"label":"Installation","url":"https://laravel.com/go/docs/0.x/installation"}]
---

## Build both halves

From the project root, use the checked-in lockfile and build the assets before compiling the Go executable. Stop `laravel dev` first so the production rehearsal can use the same port.

```sh
npm ci
npm run build
go build -o reading-room .
./reading-room
```

Keep `public/build` and the project’s runtime files available to the executable. Run it from the project directory with your local environment and migrated development database.

## Run a three-part smoke check

In another terminal request `/up`, then `/api/books?topic=go`. Expect HTTP 200 and two books respectively. Open `/shelf?topic=design` in a browser and find *Small Hours*. Together these exercise server startup, your application logic and the built frontend. For a real deployment, use the official guide for production settings, keys and migrations.
