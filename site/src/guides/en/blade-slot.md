---
course: blade-components
title: Build a notice with a slot
description: Create a Blade component once and reuse it for two different messages.
order: 1
checkpoint: "Change the second message without editing the component. Check that the first one stays the same."
minutes: 5
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#anonymous-components' }
---

## Give the message a home

A task board needs a notice after a save and another when the list is empty. Both use the same markup. In your Laravel project, add this route to `routes/web.php` and create `resources/views/demo.blade.php`.

```php
Route::view('/demo', 'demo');
```

Put this markup in the demo view.

```blade
<x-notice>Task saved.</x-notice>
<x-notice>No tasks yet.</x-notice>
```

## Create the component

Create `resources/views/components/notice.blade.php`. Blade discovers anonymous components in this directory. The text between the opening and closing tags is available as `$slot`.

```blade
<aside role="status">
    {{ $slot }}
</aside>
```

Start your local server with `php artisan serve`. Open `/demo` and inspect the HTML. There should be two separate `aside` elements. If Laravel cannot find the component, check the plural `components` directory and the `.blade.php` suffix.

## Try a variable

Replace the second line of the demo with `<x-notice>{{ 'Tea & toast' }}</x-notice>`. View the page source. The ampersand is escaped in the HTML and appears as a single & in the browser. Keep the double braces when you insert user text into the slot.
