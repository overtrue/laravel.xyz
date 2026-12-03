---
course: "go-page"
title: "Draw the shelf with React"
description: "Render the typed props and give a reader somewhere to land when a shelf is empty."
order: 2
minutes: 8
checkpoint: "I can open both a list with books and a page that explains an empty result."
keywords: ["Go","React","TSX","empty state","空状态"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"Official Go starter","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## Create the page component

Create `resources/js/pages/Shelf.tsx` in the starter. Its name must match `inertia.Render("Shelf", ...)`, including the capital S. Begin with a minimal display.

```tsx
type Book = { slug: string; title: string; topic: string };

export default function Shelf({ books }: { books: Book[]; topic: string }) {
    return <main>
        <h1>Reading Room</h1>
        {books.length ? <ul>{books.map(book => <li key={book.slug}>{book.title}</li>)}</ul>
            : <p>No books on this shelf yet.</p>}
    </main>;
}
```

## Look at both outcomes

Open `/shelf?topic=go` and count two titles. Change `go` to `music` in the address bar. You should see a heading and the empty message. The slug provides a stable list key even when filtering changes a book’s position.
