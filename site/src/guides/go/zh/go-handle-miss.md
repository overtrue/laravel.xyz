---
course: "go-lookup"
title: "让调用方看见「查无此书」"
description: "检查访问不存在的书目地址时真正收到的 HTTP 状态码。"
order: 3
minutes: 5
checkpoint: "访问已知 slug 得到 200，把同一条路由换成未知 slug 得到 404。"
keywords: ["Go","404","status","查无此书"]
sources: [{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"},{"label":"测试","url":"https://laravel.com/go/docs/0.x/testing"}]
---

## 对照状态行

用 curl 的输出格式选项只看状态码。下面两次请求会进入同一个处理器。

```sh
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/books/quiet-code
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8000/api/books/missing
```

预期分别是 `200` 和 `404`。如果第二次直接返回 `web.JSON(Book{})`，客户端会看到一个貌似成功的响应，里面却是三个空字符串。

## 在演示台试试

打开[书架演示台](/zh/go/#reading-desk)，选择缺失的书，先猜状态，再发送请求。回到处理器里，找出产生这个结果的分支。
