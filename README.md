# Artisan Orbit / Laravel 小宇宙

独立的 Laravel 学习站，默认英文，中文位于 `/zh/`。新版在 `site/`，使用 Astro 生成静态页面。仓库根目录保留了原站的 Nuxt 应用与目录数据，旧站开发仍可使用 `yarn install` 和 `yarn dev`。

课程和闯关主要面向刚接触 Laravel 的新手，以及已经会写页面和表单、想练习 API 和测试的开发者。部署、队列等专题可按需选学。

## 本地开发

使用 Node.js 22.23.4 或更新版本。

```bash
cd site
npm ci
npm run dev
npm run check
npm run build
```

课程阶段和大纲位于 `site/src/data/courses.ts`。英文课时位于 `site/src/guides/en/`，中文课时位于 `site/src/guides/`。译文使用相同的文件名、`course` 和 `order`。精选资料和工具位于 `site/src/data/catalog.ts`，人物推荐位于 `site/src/data/people.ts`。

设计变量位于 `site/src/styles/base.css`。暖白底色、细分栏线和深色直角按钮参考 Laravel 官网。本站自托管 Instrument Sans 与 IBM Plex Mono，请求流程使用原创交互矢量图。 [Laravel 官网](https://laravel.com/)

课程闯关位于 `/challenges/`。双语题库在 `site/src/data/quizzes.ts`，每门课四题，答对三题过关。成绩按题目和选项的原始位置核算，修改已发布题目的顺序或正确选项时要更新答卷版本。完整站点启动后，在 `site/` 运行 `npm run test:quizzes` 验证答题、重试和成绩保留。

## Cloudflare

在个人 Cloudflare 账户中使用 `npm run deploy` 发布站点和账号 API。Wrangler 有多个可用账户时，通过 `CLOUDFLARE_ACCOUNT_ID` 选择部署账户。默认构建使用 `workers.dev` 预览、页面标记 `noindex`，广告关闭。

使用 `npm run deploy:production` 发布 `laravel.xyz`。使用 `npm run deploy:www` 发布 `www.laravel.xyz` 到主域名的永久重定向。两个 Worker 路由沿用已有的代理 DNS 记录。

## 账号与赞助

公开页面由静态资源提供。可选账号使用通行密钥，Worker 处理登录，D1 保存账号、会话和学习进度。正式站和预览站各有独立的 D1 数据库和通行密钥域。首次注册会导入本机游客记录，退出登录后可继续使用原来的游客记录。赞助链接直达 [overtrue 的 GitHub Sponsors](https://github.com/sponsors/overtrue)。

在 `site/` 运行 `npm run dev:accounts`，用 `http://localhost:4379` 测试完整站点。另开终端运行 `npm run test:accounts`，测试会用本机 Chrome 的虚拟认证器验证跨设备同步，并删除测试账号。使用 Chromium 时可设置 `ORBIT_CHROME_CHANNEL=chromium`。部署脚本会先应用所属环境的 D1 迁移。

## 新手学习漏斗

正式站在打开未完成课时时发送 `lesson_start`，主动标记完成时发送 `lesson_complete`。中英文共用课程和课时 ID，同一标签页刷新或切换语言只计一次。课程闯关交完最后一题时发送 `challenge_result`，每次完整重试都记录当次的 `score`（0–100）和 `result`（`passed` 或 `failed`）。

报表统计最近 28 天。在 Google API Explorer 中填入本站的数字资源 ID（`properties/数字`），将模板粘入请求正文并执行。`activeUsers` 是到达该步的人数，`funnelStepAbandonmentRate` 是其中未到下一步的比例。选做的课程闯关单独统计。 [报表模板](reports/beginner-funnel.json) · [打开 Google API Explorer](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1alpha/properties/runFunnelReport?apix=true#try-it)

也可以在 GA4 的「探索 → 漏斗探索」保存同一视图。先将 `learning_path` 和 `lesson_id` 注册为事件范围的自定义维度，再按下表添加步骤，使用封闭漏斗，允许步骤间有其他事件。 [GA4 漏斗说明](https://support.google.com/analytics/answer/9327974?hl=zh-Hans)

| 步骤 | 学习路线 | 课时 | 事件顺序 |
| --- | --- | --- | --- |
| 1–2 · 第一条路由 | `web/beginner` | `laravel-request-lab` | `lesson_start` → `lesson_complete` |
| 3–4 · Blade 任务清单 | `web/beginner` | `first-project` | `lesson_start` → `lesson_complete` |
| 5–6 · 用表单保存任务 | `web/beginner` | `form-validation` | `lesson_start` → `lesson_complete` |
| 7 · 进入 API 进阶 | `api/builder` | `api-resource-pagination` | `lesson_start` |

## 实验完成和续学

在 GA4「探索 → 自由形式」中，把「内容组」放到行、「事件名称」放到列、「事件数」放到值。筛选以 `lab/` 开头的内容组。实验汇总行形如 `lab/stock`，步骤行形如 `lab/stock/string_units`。使用[内置内容组](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)即可查看，无需等待自定义维度生效。各事件只发送固定编号，不包含学习者输入的文本或代码。

| 事件 | 如何解读 |
| --- | --- |
| `lab_start` | 第一次操作实验。初始演示、刷新、重置和恢复进度不计入 |
| `lab_step` | 首次达成这个目标，允许任意顺序 |
| `lab_retry` | 连续三次提交或切换条件都没达成新目标，标记清单里第一个未完成目标 |
| `lab_hint` | 主动展开实验示例时的第一个未完成目标。也可以先看示例再操作 |
| `lab_complete` | 达成全部目标。与手动标记课时完成分开计算 |
| `lab_next_lesson` | 同一标签页内，最近完成实验后的 30 分钟内，下一次打开的不同未完成课时是实验推荐课或当时路线的下一课。用来源实验分组，目标课时是 `next_lesson_id` |

优先看新手的 `laravel-request-lab`（数量预览）、`route`（路由排错）、`first-project`（Blade 清单）和 `form-validation`（表单）。其他实验包括 `stock`、`composer`、`queries`、`assertions`、`pages`、`form-lab`，以及用课时名标识的两项 API 和三项 Blade 组件练习。库存与事务用 `reserve`、`commit`，Go 筛选与 Rust 笔记用 `shelf`、`patch`，工具页用 `artisan`、`validation`、`schedule`、`env-check`。资源页的排错练习和扩展包兼容性实验分别用 `diagnosis` 和 `constraints`，学习路径为 `directory`。对比每个实验的完成数 / 开始数、续学数 / 完成数，再结合各步达成数、反复尝试和查看示例的位置排查。练习中的预期错误也可以是成功目标。重试只是排查线索，不代表已经放弃。

也可以在 [GA4 Data API Explorer](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport?apix=true#try-it) 使用本站数字资源 ID 和[近 28 天报表模板](reports/lab-progress.json)，把返回的 JSON 保存为 `response.json`，在仓库根目录执行 `node reports/lab-summary.mjs < response.json`。第一张表按续学率排序，第二张按重复尝试数排序。只计有事件的行。模板还保留各行用户数供核对。

这些比例按同一时间范围内的事件数估算，同一标签页按实验、事件和步骤去重。中英文共用编号。换标签页、跨统计周期或拦截统计都会影响结果，人数少时请同时看分母。分母为零或分子超过分母时显示「—」。如需按所选路线而非实验分组，再注册 `learning_path`、`lab_id`、`lab_step` 和 `next_lesson_id` 为事件级自定义维度。

## AdSense

正式站提供 `ads.txt` 和首页验证标签。每篇教程最多展示一个广告。常规教程的 `ADSENSE_GUIDE_SLOT` 位于参考文档后。请求实验课用 `ADSENSE_REQUEST_LAB_SLOT`，在 1024px 及以上的屏幕上放在右侧目录下方，窄屏放回文末。两个单元的 ID 在 `site/.env.production` 中。站点通过审核并配置适用地区的认证 CMP 后，在 `site/` 下运行 `ADSENSE_ENABLED=true npm run deploy:production` 开启投放。 [站点验证](https://support.google.com/adsense/answer/7584263) · [展示广告单元](https://support.google.com/adsense/answer/9274025) · [认证 CMP](https://support.google.com/adsense/answer/13554116)
