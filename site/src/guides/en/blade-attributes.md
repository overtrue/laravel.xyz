---
course: blade-components
title: Merge CSS classes and HTML attributes
description: Keep the component’s default styling while letting a page add compact spacing and an ID.
order: 3
checkpoint: "Inspect the final aside. It should have one id, one class attribute and all three expected class names."
minutes: 6
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#component-attributes' }
---

## Forward the remaining attributes

A caller may want to link to the notice or fit it into a narrow column. Update the opening tag in `resources/views/components/notice.blade.php`. Keep the `@props` declaration from the previous lesson.

```blade
<aside role="status" {{ $attributes->class([
    'notice',
    'warning' => $tone === 'warning',
]) }}>
```

The component consumes `tone`. The remaining attributes, including `id` and `class`, are available in the attribute bag. The helper keeps the base class and adds the conditional class only when its expression is true.

## Verify the result

Replace the demo view with this example and refresh `/demo`.

```blade
<style>
    .notice { padding: 24px; background: #def5e9; }
    .warning { background: #ffe6be; }
    .compact { padding: 8px; }
</style>
<x-notice tone="warning" id="title-error" class="compact">
    Enter a title.
</x-notice>
```

Inspect the element. You should see `id="title-error"` and the classes `notice warning compact`. Remove `compact` and check the larger padding. Remove `tone` and check that the background turns green.

## Make the exercise your own

Add a second call with a different ID. Try linking to it with an anchor. If the browser jumps to the wrong notice, look for duplicate IDs before changing the component.
