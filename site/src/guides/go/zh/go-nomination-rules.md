---
course: "go-input"
title: "给荐书表单定规则"
description: "描述传入的 JSON，把规则直接绑定到对应的 Go 字段。"
order: 1
minutes: 7
checkpoint: "我的输入类型要求书名必填，长度最多 80。"
keywords: ["Go","validation","rule.Required","校验"]
sources: [{"label":"输入验证","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"HTTP 请求","url":"https://laravel.com/go/docs/0.x/requests"}]
---

## 为输入单独建模

读者只需提交一个书名。在 `shelf.go` 中为预览定义一个专门的输入类型，导入 `"go.laravel.com/validation"` 和 `"go.laravel.com/validation/rule"`。

```go
type Nomination struct {
    Title string `json:"title"`
}

func (f *Nomination) Rules() validation.Rules {
    return validation.For(f, rule.Field(&f.Title, rule.Required, rule.Max(80)))
}
```

## 选出边界样例

写下三个输入：`{}`、恰好 80 个英文字母的书名，以及 81 个字母的书名。第一个和最后一个应该失败。专门试一次边界值，才能发现「把恰好 80 个字母也拒掉了」这种错误。
