---
course: "go-input"
title: "读懂验证失败的响应"
description: "从 JSON 响应中找出出错字段，修正后再提交。"
order: 3
minutes: 6
checkpoint: "我能在 422 响应里找到 errors.title，并让下一次请求成功。"
keywords: ["Go","422","JSON","错误反馈"]
sources: [{"label":"输入验证","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"测试","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## 故意不填书名

```sh
curl -i --json '{}' http://127.0.0.1:8000/api/nominations/preview
```

`curl --json` 发送 JSON，同时表明期望收到 JSON。读出状态 `422`，在 `errors` 对象里找到 `title`。页面可以把这个字段的第一条提示显示在输入框旁。提示文字会随应用语言改变。

## 修正后重试

把命令中的请求体换成 `{"title":"First Light"}`，此时应看到 `200` 和 `preview` 字段。给失败场景写测试时，检查状态码和字段名即可；如果写死一句英文文案，切换语言后测试就可能失败。
