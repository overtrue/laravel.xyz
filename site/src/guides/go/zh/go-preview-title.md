---
course: "go-input"
title: "把预览结果交还给读者"
description: "先交给 Laravel 验证，再展示读者想推荐的书名。"
order: 2
minutes: 7
checkpoint: "我能预览 First Light，重新读取书目时仍然只有三本书。"
keywords: ["Go","POST","web.Fail","预览"]
sources: [{"label":"输入验证","url":"https://laravel.com/go/docs/0.x/validation"},{"label":"HTTP 响应","url":"https://laravel.com/go/docs/0.x/responses"}]
---

## 接入 POST 处理器

在 `shelf.go` 导入 `"strings"`，在 `API` 函数里注册 `route.Post("/nominations/preview", shelf.Preview)`。验证出错时把错误交回框架，成功后才返回预览。

```go
func Preview(r *web.Request) *web.Response {
    form, err := r.Validate[Nomination]()
    if err != nil {
        return web.Fail(err)
    }
    return web.JSON(map[string]string{"preview": strings.TrimSpace(form.Title)})
}
```

## 试着荐一本书

```sh
curl -s --json '{"title":"First Light"}' http://127.0.0.1:8000/api/nominations/preview
```

预期得到 `{"preview":"First Light"}`。现在重新请求 `/api/books`，仍应只有三本书。这是给读者核对的草稿，处理器没有把它追加到书目中。

## 不用手数 80 个字符

在本地服务启动后，用下列命令发送两次请求。每次只多一个 ASCII 字符。先看状态码，再读响应体。预期依次是 200 和 422。如果都是 404，先检查 API 路由前缀。如果都是 200，检查处理函数是否使用了带 Rules 的 Nomination 类型。

```sh
for length in 80 81; do
    title=$(printf '%*s' "$length" '' | tr ' ' A)
    curl -sS -w '\nHTTP %{http_code}\n' --json "{\"title\":\"$title\"}" \
        http://127.0.0.1:8000/api/nominations/preview
done
```
