---
course: "go-ship"
title: "在本地演练一次发布"
description: "构建前端和二进制，再验收真正的书架页面和接口响应。"
order: 3
minutes: 8
checkpoint: "我在构建后的应用中检查了 /up、筛选接口和书架页面。"
keywords: ["Go","build","assets","binary","发布"]
sources: [{"label":"部署","url":"https://laravel.com/go/docs/0.x/deployment"},{"label":"安装","url":"https://laravel.com/go/docs/0.x/installation"}]
---

## 两部分都要构建

在项目根目录按锁文件安装依赖，先构建资源，再编译 Go 可执行文件。先停止 `laravel dev`，避免它占用这次演练的端口。

```sh
npm ci
npm run build
go build -o reading-room .
./reading-room
```

让可执行文件能访问 `public/build` 和项目需要的运行时文件。在项目目录启动它，沿用本地环境配置和已执行迁移的开发库。

## 验收三个结果

在另一个终端先请求 `/up`，再请求 `/api/books?topic=go`，应分别得到 HTTP 200 和两本书。用浏览器访问 `/shelf?topic=design`，找到 *Small Hours*。三项分别覆盖服务启动、应用逻辑和构建后的前端。实际部署时，生产环境配置、密钥和迁移可对照官方部署文档。
