---
course: rest-api
title: "用接口新建任务"
description: "新增成功返回 201，输入不合格返回 422。"
order: 2
checkpoint: "创建任务时客户端提交的 done 不生效，空标题不会新增记录。"
minutes: 17
keywords: ["API","POST","201","validation","contract","新增","验证"]
sources:
  - { label: "验证", url: "https://laravel.com/framework/docs/13.x/validation" }
  - { label: "资源响应", url: "https://laravel.com/framework/docs/13.x/eloquent-resources#resource-responses" }
---

## 只保存通过验证的字段

在 `routes/api.php` 中将 POST 与 GET 放在一起，共用导入。保留任务清单里 `Task` 的 `$fillable = ['title']`。数据库负责生成 `done` 默认值，所以序列化前重新读取记录。

```php
Route::post('/v1/tasks', function (Request $request) {
    $data = $request->validate(['title' => ['bail', 'required', 'string', 'max:120']]);

    $task = Task::create($data);

    return (new TaskResource($task->refresh()))->response()->setStatusCode(201);
});
```

## 查看两类响应

启动 Artisan 后另开终端发请求。201 的内容位于 `data`，422 的错误位于 `errors.title`。

```bash
curl -i 'http://localhost:8000/api/v1/tasks' \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"title":"Record the API contract"}'

curl -i 'http://localhost:8000/api/v1/tasks' \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"title":""}'
```

## 练习与验收

给第一条请求增加 `"done":true`。新增任务仍为未完成，因为创建契约只接收标题。对比空标题请求前后的行数，应保持不变。完成归属校验和认证前，只在本地开放这个写接口。

## 返回 201 仍然可能哪里不对

提交 `{"title":"核对响应","done":true}`，记下响应里的 ID。在 Tinker 里运行 `App\Models\Task::findOrFail($id)->only(['title', 'done']);`，把 `$id` 换成刚才的数字。新任务应该仍未完成。SQLite 读出来可能是 0，资源类输出的是布尔值 false。

如果数据库里有正确的值，JSON 却少了字段，检查 `TaskResource::toArray()`。如果随后 GET 读到的值正确，第一次 POST 返回的值却不对，检查模型刷新的时机。数据库已经填好了默认值，内存里的模型还可能不知道。

标题为空时，可以[对照 HTML 表单提交的结果](/zh/tools/form-lab/)。本课接口成功时总是返回资源。实验室特意写了两条成功分支，方便你看清哪些行为是处理函数决定的。
