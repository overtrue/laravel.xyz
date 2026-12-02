---
course: rust-pages
title: 把一条笔记分享成 HTML
description: 用 view 和 data! 渲染 resources/views/notes/share.html，并让用户写的 HTML 保持转义。
order: 2
checkpoint: "在笔记正文里放一个 <script> 标签，再打开分享 URL。页面应该把标签显示成文字。"
minutes: 9
keywords: [视图, jinja, 转义, data 宏, html]
sources:
  - { label: Views, url: 'https://laravel.com/rust/docs/0.x/views' }
  - { label: Directory structure, url: 'https://laravel.com/rust/docs/0.x/structure' }
---

新应用里，给人用的屏幕优先用 Inertia。视图仍然负责返回 HTML，包括邮件，以及一份不依赖 React 包的页面。Field Notes 只用一个：单条笔记的分享页。

创建 `resources/views/notes/share.html`。视图名是 `resources/views` 里面的路径，去掉 `.html`，目录用点号。`view("notes.share", ...)` 就是这个文件。`view("notes/share.html", note)` 不是文档里的调用。

```html
<!doctype html>
<html lang="en">
<body>
    <h1>{{ note.title }}</h1>
    <p>{{ note.body }}</p>
    <p>{{ note.user.name }}</p>
</body>
</html>
```

```rust
use laravel::prelude::*;
use laravel::view::View;

use crate::models::Note;

pub async fn share(mut note: Note) -> laravel::Result<View> {
    note.load(Note::user).await?;

    Ok(view("notes.share", data! { note }))
}
```

`data!` 用局部变量自己的名字传递。`name => value` 用来改名。视图指南里的嵌套例子是 `view("admin.profile", data! { name => "Taylor" })`。如果希望带上会话，把处理器注册在 `web.rs` 的 `GET /notes/{note}/share`。如果这个页面不该要 cookie，用 `routes()`。Field Notes 把它留在 `web` 上，这样你已经熟悉的绑定和加载仍然适用。它不放在 `Authenticate` 后面。分享链接是给非作者的人看的。

Jinja 会转义每个值。正文里的 `<script>` 会显示成文字。这就是本课检查点要看的行为。`Html::raw` 和 `with_html` 可以让你自己生成的标记不再转义，例如 `markdown` crate 已经转义过的 Markdown。视图指南的警告就是规则：不要把不可信的笔记正文传给 `Html::raw`。

`resources/views/` 下的文件变化时，`laravel dev` 会重新加载浏览器。改模板里的错字不必重新编译 Rust。

邮件视图在同一棵树里，位于 `resources/views/mail/`。下一门课会有一个叫 `NoteShared` 的 mailable，对应 `resources/views/mail/note-shared.html`。你刚写的分享页是同一套模板，只是目标从收件箱换成了浏览器。
