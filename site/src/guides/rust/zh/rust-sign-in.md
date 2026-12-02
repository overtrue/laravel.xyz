---
course: rust-access
title: 用 Password 字段登录
description: 注册用户，用 Auth::attempt 登录，再把他们送回原本要打开的页面。
order: 2
checkpoint: "注册、退出，然后在未登录时打开 /notes。登录成功后，你应该落到刚才请求的笔记 URL。"
minutes: 12
keywords: [认证, Password, attempt, Redirect::intended, 会话]
sources:
  - { label: Authentication, url: 'https://laravel.com/rust/docs/0.x/authentication' }
  - { label: Hashing, url: 'https://laravel.com/rust/docs/0.x/hashing' }
  - { label: Inertia forms, url: 'https://laravel.com/rust/docs/0.x/inertia' }
---

起步应用已经有 `User` 模型和会话守卫。这一课补上认证指南里的两个处理器：一个创建用户，一个核对密码。社交登录、邮箱验证和密码重置是各自的指南。Field Notes 不实现它们。

`Password` 是 `laravel::hash::Password`，不是 `String`。认证指南把登录字段标成这个类型，明文就不会进日志，长到无法哈希的密码也会在这个字段上验证失败。存在 `User` 上的是 `PasswordHash`。它不实现 `Serialize`。起步应用用 `#[serde(skip)]` 跳过它，所以后面的 Inertia 页面可以接收 `User` 而不泄漏哈希。不要为了“在页面里看见密码”去掉这个跳过。

## 创建账号

赋给 `PasswordHash` 列的密码，`create!` 会替你哈希。明文不会进数据库。PostgreSQL 和 SQLite 的邮箱比较区分大小写，所以 `#[transform(lowercase)]` 要跑在 `unique(User::email)` 之前。

```rust
use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::model::create;
use laravel::prelude::*;

use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct SignUp {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn sign_up(
    auth: Auth<User>,
    Valid(form): Valid<SignUp>,
) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    auth.login(&user).await?;

    Ok(redirect!(notes::index))
}
```

这里用 `#[validate(anyone)]` 是对的。访客本来就该提交这个表单。`confirmed` 期望有 `password_confirmation` 字段。`login` 把用户放进会话。它也接受 `.remember(true)`。

`show_sign_up` 和下面的登录页是同一形状。`#[laravel::auth::page]` 只标在登录处理器上，所以注册页就是普通的 Inertia 渲染，组件名是 `auth/SignUp`。

## 核对密码

```rust
#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, email)]
    email: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn login(auth: Auth<User>, form: Valid<Login>) -> laravel::Result<Redirect> {
    auth.attempt(&form.email, &form.password).remember(form.remember).await?;

    Ok(Redirect::intended(notes::index, ()))
}
```

`attempt` 找到用户、核对密码、重新生成会话 id，并把用户存进会话。对不上是 `email` 上的验证错误：浏览器回到表单，JSON 客户端得到 422。指南里的文案是 “These credentials do not match our records.”。

`Redirect::intended` 把访客送回 `Authenticate` 拦截 `GET` 时记下的 URL。回退目标是 `notes::index`。用 `#[laravel::auth::page(login)]` 标出登录处理器，访客才有页面可去。没有这个页面时，访客得到 401。

`RedirectIfAuthenticated` 会把已登录用户挡在登录表单之外，送到标了 `#[laravel::auth::page(home)]` 的页面；如果你没标，就送到 `/`。登录路由放在这个中间件里，不要放进 `Authenticate`：

```rust
use laravel::auth::RedirectIfAuthenticated;

route.middleware(RedirectIfAuthenticated).group(|route| {
    route.get("/login", auth::show_login);
    route.post("/login", auth::login);
    route.get("/sign-up", auth::show_sign_up);
    route.post("/sign-up", auth::sign_up);
});
```

Inertia 页面是 `resources/js/pages/auth/Login.tsx`。表单指南里的 `<Form>` 提交的是普通请求。页面课会讲 props。这个表单只要提交结构体列出的字段：

```tsx
import { Form } from "@inertiajs/react";

export default function Login() {
    return (
        <Form action="/login" method="post">
            {({ errors, processing }) => (
                <>
                    <input type="email" name="email" />
                    {errors.email && <p>{errors.email}</p>}
                    <input type="password" name="password" />
                    <input type="checkbox" name="remember" value="1" />
                    <button type="submit" disabled={processing}>Sign in</button>
                </>
            )}
        </Form>
    );
}
```

记住登录的用户会得到一个加密 cookie，有效期 400 天。会话过期后，下次访问会再次登录。

在别人能打开这个表单之前，把 `login` 换成认证指南里带节流的处理器。它使用 `ValidRequest<Login>`、`Limit::per_minute(5)`，并且只在 `attempt` 失败时调用 `rate_limit::hit`。指南的意思是，攻击者不该每分钟试几千次密码。照抄那个处理器，不要自己发明计数器。

`auth.logout().await?` 会清掉会话、重新生成会话 id 和 CSRF 令牌，并让所有设备上的记住登录 cookie 失效。把它放在 `Authenticate` 后面的 `POST /logout` 上。
