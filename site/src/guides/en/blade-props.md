---
course: blade-components
title: Give a notice a title and a tone
description: Use a named slot for a heading and a prop to distinguish success from a warning.
order: 2
checkpoint: "Omit tone from one call. Confirm it shows the default label, then pass a variable to the other call."
minutes: 7
keywords: [Blade, components, notice, slot, props, attributes, 组件, 插槽]
sources:
  - { label: Blade components, url: 'https://laravel.com/php/docs/13.x/blade#data-properties-attributes' }
---

## Separate content from settings

Keep the body in the default slot. Give the heading a named slot so it can contain markup. A short setting like the message tone works well as a prop. Replace the contents of `components/notice.blade.php` under `resources/views`.

```blade
@props(['tone' => 'success'])

<aside role="status">
    <strong>{{ $heading ?? 'Update' }}</strong>
    <small>{{ $tone === 'warning' ? 'Check' : 'Saved' }}</small>
    <p>{{ $slot }}</p>
</aside>
```

## Pass a literal and a variable

In `demo.blade.php`, try these two calls. The first uses both defaults. The second supplies a heading and evaluates a PHP expression using the leading colon.

```blade
<x-notice>Task added.</x-notice>

@php
    $state = 'warning';
@endphp
<x-notice :tone="$state">
    <x-slot:heading>Missing title</x-slot:heading>
    Give your task a name.
</x-notice>
```

## Catch a common mistake

Remove the colon from `:tone` and refresh. The value is now the literal text `$state`, so the comparison with `warning` fails. Restore the colon or use `tone="warning"` for a fixed string. The same distinction matters for booleans. For example, `:dismissible="false"` passes a boolean, whereas `dismissible="false"` passes a nonempty string.
