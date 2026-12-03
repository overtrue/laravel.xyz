---
course: "go-start"
title: "创建你的共读书架"
description: "创建 Laravel Go 项目，找到应用内部导入包时用的模块名。"
order: 1
minutes: 8
checkpoint: "我能找到模块声明，以及本地环境文件里的数据库配置项。"
keywords: ["Go","CLI","setup","安装"]
sources: [{"label":"安装","url":"https://laravel.com/go/docs/0.x/installation"},{"label":"Go 官方初始项目","url":"https://github.com/laravel/go/tree/v0.1.1"}]
---

## 创建项目

按官方安装文档装好 Laravel CLI，重新打开终端。准备好 Go 1.27 或更新版本、Node.js LTS 和 Git，在平时放项目的目录运行以下命令。

```sh
go version
laravel new reading-room --go
cd reading-room
head -n 3 go.mod
```

项目目录叫 `reading-room`，而 `go.mod` 第一行写的是 `module app`。稍后创建书架处理器时，导入路径是 `app/handlers/shelf`。将来就算给项目目录改名，这条导入也能继续用。

## 连上本地数据库

打开生成的 `.env`，把 `DATABASE_URL` 指向自己的本地 PostgreSQL 数据库，然后在项目根目录执行 `laravel migrate`。练习里的三本书存在 Go 代码中，初始项目的会话等服务仍会用到数据库。CLI 生成的 `APP_KEY` 保存在本地环境文件即可。

手头只有浏览器，也可以先去[书架演示台](/zh/go/#reading-desk)查一本书，之后再补终端操作。
