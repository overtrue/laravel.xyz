---
course: "go-page"
title: "Make a filtered shelf shareable"
description: "Send a reader’s topic choice through the URL so a friend can open the same shelf."
order: 3
minutes: 6
checkpoint: "Submitting the filter changes the URL, and refreshing preserves the displayed titles."
keywords: ["Go","GET","React","share","分享"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"HTTP requests","url":"https://laravel.com/go/docs/0.x/requests"}]
---

## Give the browser a form

Destructure `topic` alongside `books` in the page component. Insert a GET form after the heading. `name="topic"` matches the query key the Go handler reads.

```tsx
<form action="/shelf" method="get">
    <label>Topic <select name="topic" defaultValue={topic}>
        <option value="">All topics</option>
        <option value="go">Go</option>
        <option value="design">Design</option>
    </select></label>
    <button>Browse shelf</button>
</form>
```

## Share the result

Choose **Design** and submit. Copy the resulting `/shelf?topic=design` into a fresh tab. *Small Hours* should appear without any previous visit. Compare your page with the [complete component](/examples/reading-room/Shelf.tsx) if the dropdown and results disagree.
