---
course: rust-pages
title: 先画出用户，再加载笔记
description: 用 inertia::defer 包住较慢的笔记查询，并在客户端用 Deferred 读取。
order: 3
checkpoint: "打开个人页。用户名应先出现，笔记列表后出现，中间能看见 fallback。"
minutes: 10
keywords: [inertia, defer, Deferred, async move, optional]
sources:
  - { label: Inertia, url: 'https://laravel.com/rust/docs/0.x/inertia' }
---

列表页在页面的第一批字节之前就加载了二十条笔记。个人页如果还要加载这个人写过的每一条笔记，名字就会被这次查询拖住。`inertia::defer` 不把这个 prop 放进第一次响应，页面挂载后再去取。

```rust
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::{Note, User};

pub async fn show(user: User) -> Page {
    let user_id = user.id;

    inertia::render("Users/Show", props! {
        user,
        notes => inertia::defer(async move || {
            Note::query()
                .filter(Note::user_id.eq(user_id))
                .latest(Note::created_at)
                .get()
                .await
        }),
    })
}
```

回调在处理器返回之后才运行，所以不能借用处理器的局部变量。`async move` 拿走 `user_id` 的所有权。Inertia 指南在查询文章之前复制 id，原因相同。不要捕获 `&user` 还指望它继续活着。

在 web 路由上注册 `GET /users/{user}`。HTTP 课已经绑定过 `User`。这个处理器替换那一课返回字符串的写法。

```tsx
import { Deferred } from "@inertiajs/react";

type User = { id: number; name: string };
type Note = { id: number; title: string };

export default function Show({ user, notes }: { user: User; notes?: Note[] }) {
    return (
        <>
            <h1>{user.name}</h1>
            <Deferred data="notes" fallback={<p>Loading notes…</p>}>
                <ul>
                    {notes?.map((note) => (
                        <li key={note.id}>{note.title}</li>
                    ))}
                </ul>
            </Deferred>
        </>
    );
}
```

`data="notes"` 对应 prop 的键。同一页上的延后 prop 会一起取，除非你用 `.group(...)` 分组。`.rescue()` 让一个失败的 prop 不挡住其他 prop。两者都在延后 prop 那一节。Field Notes 现在还不需要第二组。

`inertia::optional` 是指南里的另一种时机：只有部分重载点名要它时才发送，例如 `router.reload({ only: ['notes'] })`。筛选条件要刷新列表、但第一次绘制不必延后时，用它。第一次绘制完全不该等待时，用 defer。

`task::background` 不是替代品。任务指南用它做响应结束之后、仍留在这个进程里的工作。重启会丢掉它，浏览器也收不到第二个 prop。工作必须在没人看页面时也做完，那是队列。下一门课就是这个。
