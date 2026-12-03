---
course: "go-start"
title: "看应用回应第一条请求"
description: "分别观察健康检查和应用代码返回的内容。"
order: 2
minutes: 5
checkpoint: "我分别看到了 /up 的成功状态和另一个接口返回的框架版本。"
keywords: ["Go","health","HTTP","启动"]
sources: [{"label":"安装","url":"https://laravel.com/go/docs/0.x/installation"},{"label":"路由","url":"https://laravel.com/go/docs/0.x/routing"}]
---

## 打开两个终端

第一个终端运行 `laravel dev`，保持它开着。这个命令会启动应用、队列进程和前端开发服务。等应用就绪，在第二个终端发两次请求。

```sh
curl -i http://127.0.0.1:8000/up
curl -s http://127.0.0.1:8000/api/version
```

访问 `/up` 时看 HTTP 状态行。访问 `/api/version` 时看 JSON 响应体，找到 `laravel` 字段。版本号取决于你实际安装的版本。

## 找到两个响应的出处

在 `bootstrap/app.go` 中找 `Health: "/up"`，再去 `routes/api.go` 找处理 `/version` 的函数。前一次探测说明应用能接住请求，后一次还验证了 API 路由已经注册。
