---
course: blade-components
title: 用插槽显示提示内容
description: 写一次 Blade 组件，用它显示两条不同的提示。
order: 1
checkpoint: "只改第二条提示的内容，确认第一条不受影响。"
minutes: 5
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#anonymous-components' }
---

## 一个模板，两种消息

任务保存时需要提醒，列表为空时也需要提醒。两个地方可以共用一份 HTML。在 Laravel 项目的 `routes/web.php` 中添加路由，并创建 `resources/views/demo.blade.php`。

```php
Route::view('/demo', 'demo');
```

在 demo 视图里放入两条提示。

```blade
<x-notice>任务已保存。</x-notice>
<x-notice>暂时没有任务。</x-notice>
```

## 创建匿名组件

新建 `resources/views/components/notice.blade.php`。Blade 会在这个目录查找匿名组件。调用时写在开始和结束标签之间的内容，就是 `$slot`。

```blade
<aside role="status">
    {{ $slot }}
</aside>
```

运行 `php artisan serve`，打开 `/demo` 查看生成的 HTML。应该能看到两个独立的 `aside` 元素。若提示找不到组件，检查目录名 `components` 是否为复数，以及文件后缀是否为 `.blade.php`。

## 换成变量

把第二行换成 `<x-notice>{{ '茶 & 吐司' }}</x-notice>`。查看网页源代码，& 在 HTML 里经过了转义，页面上只显示一个 &。向插槽传入用户填写的文字时也要保留双花括号。
