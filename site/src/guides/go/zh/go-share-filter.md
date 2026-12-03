---
course: "go-page"
title: "让筛选后的书架可以分享"
description: "把主题选择放进网址，让别人点开也能看到同一排书。"
order: 3
minutes: 6
checkpoint: "提交筛选后网址会变化，刷新仍能看到同样的书。"
keywords: ["Go","GET","React","share","分享"]
sources: [{"label":"Inertia","url":"https://laravel.com/go/docs/0.x/inertia"},{"label":"HTTP 请求","url":"https://laravel.com/go/docs/0.x/requests"}]
---

## 把选择交给浏览器

在组件参数中和 `books` 一起解构出 `topic`，然后在标题下方加入 GET 表单。`name="topic"` 和 Go 处理器读取的查询键一致。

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

## 把结果分享出去

选择 **Design**，提交后把 `/shelf?topic=design` 复制到新标签页。即使从没访问过书架，也会看到 *Small Hours*。如果下拉框与结果对不上，可以对照[完整的页面组件](/examples/reading-room/Shelf.tsx)。
