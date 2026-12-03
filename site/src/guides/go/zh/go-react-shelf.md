---
course: "go-page"
title: "用 React 展开书架"
description: "把带类型的 props 渲染出来，也为暂时没书的主题留一句提示。"
order: 2
minutes: 8
checkpoint: "我能打开有书的列表，也能看到解释空结果的页面。"
keywords: ["Go","React","TSX","empty state","空状态"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"Go 官方初始项目","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## 创建页面组件

在初始项目中新建 `resources/js/pages/Shelf.tsx`。文件名要和 `inertia.Render("Shelf", ...)` 一致，注意大写 S。先把展示部分写出来。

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

## 看两种结果

打开 `/shelf?topic=go`，应有两个书名。把地址栏中的 `go` 改成 `music`，应看到标题和空状态提示。这里用 slug 作列表键；筛选改变了书的位置，它的键仍然稳定。
