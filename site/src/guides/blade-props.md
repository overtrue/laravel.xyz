---
course: blade-components
title: 给提示框加上标题和类型
description: 用具名插槽设置标题，用属性区分成功和提醒。
order: 2
checkpoint: "省略一处的 tone，确认显示默认标签。再给另一处传入变量。"
minutes: 7
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#data-properties-attributes' }
---

## 分开处理内容和配置

正文继续放在默认插槽。标题可能带格式，可以使用具名插槽。消息类型只需要一个简单的属性。把 `resources/views/components/notice.blade.php` 改成下面的内容。

```blade
@props(['tone' => 'success'])

<aside role="status">
    <strong>{{ $heading ?? '更新' }}</strong>
    <small>{{ $tone === 'warning' ? '请检查' : '已保存' }}</small>
    <p>{{ $slot }}</p>
</aside>
```

## 传入固定值和变量

在 `demo.blade.php` 里试试下面两种调用。第一处使用两个默认值，第二处提供了标题，并通过冒号把 PHP 表达式的值传给组件。

```blade
<x-notice>已添加任务。</x-notice>

@php
    $state = 'warning';
@endphp
<x-notice :tone="$state">
    <x-slot:heading>缺少标题</x-slot:heading>
    请给任务起个名字。
</x-notice>
```

## 找出一个常见错误

去掉 `:tone` 的冒号再刷新。这时传入的是字面文本 `$state`，和 `warning` 比较时会失败。加回冒号，或直接传固定字符串 `tone="warning"`。布尔值也有同样的差异，`:dismissible="false"` 传入布尔值，而 `dismissible="false"` 传入非空字符串。
