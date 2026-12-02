---
course: rust-work
title: 把笔记放进队列，而不是等待服务商
description: 写一个 NoteShared 邮件，从处理器里 queue 它，并用同样的方式发一条短通知。
order: 3
checkpoint: "在 MAIL_MAILER=log 时分享一条笔记，并在 laravel dev 的日志里找到主题，浏览器不应等待网络调用。"
minutes: 11
keywords: [邮件, 通知, 队列, mailable, log 邮件器]
sources:
  - { label: Mail, url: 'https://laravel.com/rust/docs/0.x/mail' }
  - { label: Notifications, url: 'https://laravel.com/rust/docs/0.x/notifications' }
---

默认邮件器是 `log`。新应用会把发件人、收件人、主题和纯文本正文写进日志，不会联系服务商。分享路径跑通之前保持这样。Resend 是指南里通往真实收件箱的短路径：设置 `MAIL_MAILER=resend` 和 `RESEND_API_KEY`。框架没有自带 SMTP 传输。自定义传输是邮件指南里单独的一节，本系列不写它。

## 邮件

在 `src/mail/note_shared.rs` 上派生 `Mailable`，并声明 `pub mod mail;`，再在 `src/mail/mod.rs` 里声明这个文件。视图名是结构体的短横线形式：`resources/views/mail/note-shared.html`。

```rust
use laravel::mail::Mailable;
use laravel::prelude::*;

use crate::models::Note;

#[derive(Mailable)]
#[mail(subject = "A Field Note was shared")]
pub struct NoteShared {
    pub note: Note,
    pub url: String,
}

impl NoteShared {
    pub fn new(note: Note) -> laravel::Result<Self> {
        let url = route!(notes::share, &note)?;

        Ok(Self { note, url })
    }
}
```

视图按名字读取每个字段，每个字段都必须实现 `Serialize`。`Note` 已经实现了。模板里用 `{{ note.title }}` 和 `{{ url }}`。它继承邮件指南示例所用的框架布局：

```html
{% extends "mail.base" %}
{% import "laravel::mail.components" as mail %}

{% block content %}
    <h1>{{ note.title }}</h1>
    {{ mail.button("Read the note", url) }}
{% endblock %}
```

`#[derive(Mailable)]` 还会从这份 HTML 生成纯文本部分。从路由返回这个 mailable 会实现 `IntoResponse`，这是指南里的预览方式。把这条路由放在你稍后会删掉的地方，不要放在公开的分享 URL 上：

```rust
pub async fn preview(note: Note) -> laravel::Result<NoteShared> {
    NoteShared::new(note)
}
```

## 放进队列

`queue` 会立刻渲染并验证邮件，然后推进队列。HTTP 响应不会等待服务商。worker 会重试短暂的失败。`send` 会等待服务商。在已经有重试的命令或任务里用 `send`。不要在刚保存笔记的请求里用它。

```rust
use laravel::mail;

mail::to(&user).queue(NoteShared::new(note)?).await?;
```

`mail::to(&user)` 是邮件指南对用户模型使用的调用。在这行之前先加载用户。上一课的欢迎工作流可以在 `NoteShared` 存在之后调用同一个函数。

## 一条通知，一个频道

通知描述一次事件，并为每个频道构造消息。Field Notes 只实现邮件。短信和 Slack 留在它们自己的指南里。

`User` 需要 `ReceivesMail`。频道方法返回 `None` 时，会跳过这个频道且不报错。

```rust
use laravel::mail::Address;
use laravel::notification::ReceivesMail;

impl ReceivesMail for User {
    fn mail_address(&self) -> Option<Address> {
        Some(Address::new(&self.email).with_name(&self.name))
    }
}
```

```rust
use laravel::mail::Mailable;
use laravel::notification;

use crate::mail::NoteShared;
use crate::models::{Note, User};

pub struct NoteSharedNotice {
    pub note: Note,
    pub url: String,
}

#[notification]
impl NoteSharedNotice {
    fn mail(&self, _user: &User) -> impl Mailable {
        NoteShared {
            note: self.note.clone(),
            url: self.url.clone(),
        }
    }
}
```

`fn mail` 返回的是 mailable，不是 `Result`。在处理器里用 `route!` 生成 URL，那里可以使用 `?`，再把字符串存在通知上。`#[model]` 会派生 `Clone`，所以笔记可以复制进 mailable。

分享邮件本身优先用 `mail::to(&user).queue(...)`。等一个事件以后要长出第二个频道时，再保留通知这种形状。用 queue，处理器就仍然不必等待：

```rust
use laravel::notification;

let url = route!(notes::share, &note)?;

notification::to(&user)
    .queue(NoteSharedNotice { note: note.clone(), url })
    .await?;
```

通知上的 `send` 会等待每个服务商。通知指南让 HTTP 处理器使用 queue。声明模块。目录结构指南里常见的文件是 `src/notifications.rs`，并在 `src/lib.rs` 写 `pub mod notifications;`。
