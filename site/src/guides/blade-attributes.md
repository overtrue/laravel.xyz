---
course: blade-components
title: 合并 CSS 类与 HTML 属性
description: 为组件保留基础样式，让使用它的页面按需传入紧凑间距和元素 ID。
order: 3
checkpoint: "检查最终的 aside，确认它有一个 id、一个 class 属性和三个预期的类名。"
minutes: 6
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#component-attributes' }
---

## 透传其余属性

调用方可能要链接到某一条提示，也可能想把它放到窄栏里。保留上一课的 `@props`，替换 `resources/views/components/notice.blade.php` 中的起始标签。

```blade
<aside role="status" {{ $attributes->class([
    'notice',
    'warning' => $tone === 'warning',
]) }}>
```

组件已经取走 `tone`，其余的 `id`、`class` 等属性会留在属性包中。这个方法会保留基础类，表达式为真时才会添加条件类。

## 检查渲染结果

把 demo 视图替换成下面的示例，刷新 `/demo`。

```blade
<style>
    .notice { padding: 24px; background: #def5e9; }
    .warning { background: #ffe6be; }
    .compact { padding: 8px; }
</style>
<x-notice tone="warning" id="title-error" class="compact">
    请填写标题。
</x-notice>
```

检查元素，应该能找到 `id="title-error"` 和 `notice warning compact` 三个类。去掉 `compact`，观察内边距变大。再去掉 `tone`，背景应变成绿色。

## 自己动手改一次

再调用一次组件，传入不同的 ID。试试通过锚点跳到第二条提示。如果跳到了第一条，先检查页面上是否有重复的 ID。
