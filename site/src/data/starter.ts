import type { Round } from '../lib/quiz-score';

const l = (en:string, zh:string) => ({en,zh});

export const starterTitle = l('Your first Laravel app','第一个 Laravel 应用');
export const starterRound:Round = [
  {
    lesson:'laravel-request-lab',
    prompt:l('One notebook costs 399 cents. What does this request return?','一本笔记本 399 美分，这次请求会返回什么？'),
    code:'GET /lab/estimate?units=3',
    choices:[l('399 cents','399 美分'),l('1,197 cents','1,197 美分'),l('A missing quantity error','提示缺少数量')],
    correct:1,
    hint:l('Look for the quantity after the question mark.','问号后面的 units 是购买数量。'),
    why:l('The route reads units=3 and multiplies 3 by 399. The JSON response contains total_cents: 1197.','路由读到了 units=3，计算 3 × 399。响应中的 total_cents 就是 1197。'),
  },
  {
    lesson:'laravel-request-lab',
    prompt:l('The route requires units. What changes when we leave it out?','路由要求填写 units，去掉它后会怎样？'),
    code:'GET /lab/estimate\nAccept: application/json',
    choices:[l('422 with an error for units','422，指出 units 有误'),l('404 because the route disappeared','404，找不到路由'),l('200 with a price of zero','200，总价为零')],
    correct:0,
    hint:l('The part before the question mark still matches.','问号前面的路径仍然匹配。'),
    why:l('Laravel finds the route. Its validation rule rejects the missing quantity, so this JSON request gets a 422 response.','Laravel 找到了路由。数量没填，验证没有通过，所以这个 JSON 请求收到 422 响应。'),
  },
  {
    lesson:'first-project',
    prompt:l('The task list is empty. Which part of this Blade template will appear?','任务清单为空时，Blade 会显示哪一段？'),
    code:'@forelse ($tasks as $task)\n  {{ $task->title }}\n@empty\n  No tasks yet.\n@endforelse',
    choices:[l('A blank task title','空白的任务标题'),l('The text $tasks','文字 $tasks'),l('No tasks yet.','No tasks yet.')],
    correct:2,
    hint:l('Read the line below @empty.','看看 @empty 下面的那一行。'),
    why:l('With no tasks to loop over, Blade renders the @empty branch once. Add a task and its title takes the place of that message.','没有任务可供循环时，Blade 会显示一次 @empty 里的提示。添加任务后，标题就会替代这条提示。'),
  },
  {
    lesson:'form-validation',
    prompt:l('A title contains only spaces. What should the form do?','如果任务标题只填了几个空格，表单应该怎么处理？'),
    code:"'title' => ['required', 'string', 'max:120']",
    choices:[l('Add an untitled task','新增无标题任务'),l('Show a title error and leave the list unchanged','提示填写标题，清单保持不变'),l('Use the word title as the task name','把 title 当作任务名')],
    correct:1,
    hint:l('After trimming spaces, is there any text left?','去掉两边的空格后，还剩文字吗？'),
    why:l('The default middleware trims the spaces. The required rule fails before a task can be saved. Type a title and submit again.','默认中间件会去掉两端的空格。空标题无法通过 required 验证，任务不会写入。补上标题再提交即可。'),
  },
];

export const starterKey = starterRound.map(q=>q.correct).join('');
export const starterLink = { url:'/challenges/starter/', ...l('Try the starter challenge','挑战入门关') };
