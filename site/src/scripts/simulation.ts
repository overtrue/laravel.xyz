import { localize, getLocale } from '../lib/locale';
import { labProgress } from './lab-progress';

const { t } = localize(getLocale(location.pathname));

function mount(root:HTMLElement) {
  const id = root.dataset.sim!;
  const progress = labProgress(root.querySelector<HTMLElement>('[data-experiment]')!);
  const consolePanel = root.querySelector<HTMLElement>('[data-console]')!;
  const readout = root.querySelector<HTMLElement>('.readout')!;
  const cells = readout.querySelectorAll('dd');
  const field = (name:string)=>root.querySelector<HTMLInputElement | HTMLSelectElement>('[name="'+name+'"]')!;
  const button = (name:string)=>root.querySelector<HTMLButtonElement>('[data-action="'+name+'"]')!;
  const yes = t('Yes','有'), no = t('No','无');
  function show(values:(string | number)[], code:string, reason:string) {
    values.forEach((value,i)=>cells[i].textContent=String(value));
    readout.querySelector('code')!.textContent=code;
    readout.querySelector('p')!.textContent=reason;
  }

  let stock = 5;
  let open = false, queued = 0, worked = 0;
  let table = false, pending = true, column = false;
  let file = 'Orbit', cache = file, worker = file;

  function run(action:string):string | undefined {
    const initial = action==='reset';
    if (initial || action==='preview') {
      if (id==='patch' || id==='shelf' || id==='validation') {
        const sample = id==='patch' ? ['—','Draft','Original'] : id==='shelf' ? ['3','—','—'] : ['—','—','—'];
        const label = root.querySelector('[data-action]')!.textContent;
        show(sample,'',t('Predict the result, then press “'+label+'”.','先猜猜结果，再点「'+label+'」。'));
        return;
      }
    }
    switch(id) {
      case 'reserve': {
        if (initial) {
          stock = 5;
          show([stock,'—','—'],'WHERE sku = ? AND available >= ?',t('Try four copies twice.','连续两次各订四本。'));
          return;
        }
        const sku = field('sku').value;
        const qty = Number(field('qty').value);
        if (!qty) {
          show([stock,'—','throw'],'InvalidArgumentException',t('The guard stops a zero request before SQL. The stock stays put.','数量检查在执行 SQL 前就拒绝了零，库存不变。'));
          return 'guard';
        }
        const found = sku==='BOOK';
        const ok = found && stock>=qty;
        const before = stock;
        if (ok) stock-=qty;
        show([stock,Number(ok),String(ok)],"reserveDemo('"+sku+"', "+qty+')', !found
          ? t('That SKU does not exist. No row matched. Try BOOK.','货号不存在，没有匹配行。换成 BOOK。')
          : (before+' ≥ '+qty+' → '+ok+'. ')+(ok
            ? t('One row changed. Try ordering the same amount again.','一行已更新。再订同样的数量试试。')
            : t('The update checked the current count and left it untouched.','更新核对了当前库存，数量不足，没有扣减。')));
        if (found && qty===4 && before===5) return 'win';
        if (found && qty===4 && before===1) return 'lose';
        return;
      }
      case 'commit': {
        if (initial) { open=false; queued=worked=0; }
        if (action==='open') open=true;
        if (action==='commit') { open=false; queued++; }
        if (action==='rollback') open=false;
        const processed = action==='work' && queued>0;
        if (processed) { queued--; worked++; }
        button('open').disabled=open;
        button('commit').disabled=button('rollback').disabled=!open;
        const trace:Record<string,string[]> = {
          reset:['jobs = 0',t('Start a transaction. Can a worker pick up the job yet?','先开始事务。此时能拿到任务吗？')],
          open:['BEGIN → Task::create → dispatch()->afterCommit()',t('The job is waiting for commit. Run the worker or roll back.','任务在等事务提交。试试处理一次，或者回滚。')],
          commit:['COMMIT → INSERT INTO jobs',t('The task is saved. Run the worker to record its reminder.','待办已保存。再运行队列进程写入提醒。')],
          rollback:['ROLLBACK',t('The unsaved task and its dispatch callback are both gone. Previously committed jobs are unaffected.','未提交的待办和入队回调一起被丢弃，不影响之前已提交的任务。')],
          work:['queue:work database --once',processed
            ? t('One committed job ran. Its task still exists.','执行了一条已提交的任务，对应待办仍在。')
            : t('No committed job is waiting. A worker cannot process a pending callback.','没有已提交的任务可取，队列进程无法处理仍在等待的回调。')],
        };
        const [code,reason] = trace[action];
        show([queued+worked,queued,worked],code+(open?' · TX OPEN':''),reason);
        if (processed) return 'worked';
        if (action==='commit') return 'queued';
        if (action==='rollback') return 'rollback';
        return;
      }
      case 'shelf': {
        const books = [
          {slug:'small-hours',title:'Small Hours',topic:'design'},
          {slug:'quiet-code',title:'Quiet Code',topic:'go'},
          {slug:'field-guide',title:'Field Guide',topic:'go'},
        ];
        const topic=field('topic').value;
        const matches=books.filter(book=>!topic || book.topic===topic);
        const nil=matches.length===0 && field('slice').value==='nil';
        const url='GET /api/books'+(topic?'?topic='+topic:'');
        show([books.length,matches.length,nil?'null':'array'],url+' → 200\n'+JSON.stringify(nil?null:matches),nil
          ? t('No append ran. A nil slice encodes as null. Try starting with []Book{}.','没有执行 append。nil 切片被编码成 null，换成 []Book{} 试试。')
          : matches.length
            ? t('The source order survives. Try music to see what happens without a single append.','保留了原始顺序。换成 music，看看一次 append 都不执行会怎样。')
            : t('No books match, but the collection exists. An empty array keeps the response iterable.','没有匹配的书，但集合存在，前端仍可以遍历空数组。'));
        if (topic==='go') return 'match';
        if (!matches.length) return nil?'nil':'empty';
        return;
      }
      case 'patch': {
        const owner = field('actor').value==='Ada', edit = field('edit').value;
        const body=edit==='body', blank=edit==='blank';
        const saved = owner && !blank;
        const payload = body?{body:'Revised'}:{title:blank?'':'Trip'};
        show([blank?'required':owner?'allow':'403',saved && !body?'Trip':'Draft',saved && body?'Revised':'Original'],
          field('actor').value+' → PATCH /notes/7\n'+JSON.stringify(payload),
          blank ? t('An empty title is present. Validation stops this request before the policy runs.','空标题也算提交了字段。验证失败，还没进入策略判断。')
            : !owner ? t('Lin passed validation but does not own note 7. Try this same edit as Ada.','Lin 通过验证，却不是笔记 7 的作者。换成 Ada 重试。')
            : body ? t('Sometimes::Missing skips title, so Draft survives. Now send a blank title.','Sometimes::Missing 跳过标题，保留 Draft。再提交空标题。')
            : t('Only the supplied title changed. Try sending just the body.','仅提交的标题发生变化。再试试只改正文。'));
        if (blank) return 'blank';
        if (!owner) return 'forbidden';
        if (body) return 'missing';
        return;
      }
      case 'artisan': {
        if (initial) { table=column=false; pending=true; }
        if (action==='column') { column=true; pending=true; }
        if (action==='migrate' && pending) { table=true; pending=false; }
        const hasTitle = column && !pending;
        button('column').disabled=column;
        button('column').textContent = table && !hasTitle ? t('New migration for title','新建迁移补 title') : t('Add title to migration','在迁移中加 title');
        button('migrate').disabled=!pending;
        const saving=action==='save';
        const trace=saving ? "INSERT INTO tasks (title) VALUES ('Read')" : action==='column'
          ? (table?'Schema::table':'Schema::create')+"('tasks', …) → $table->string('title');"
          : 'php artisan migrate:status';
        show([pending?'Pending':'Ran',table?yes:no,hasTitle?yes:no],trace,
          saving && !table ? t('No such table. The generated migration is still pending. Run migrate.','找不到表。生成的迁移仍在等待执行，先运行 migrate。')
          : saving && hasTitle ? t('One row saved. Both the table and column now exist.','保存了一行。现在表和列都存在了。')
          : saving ? t('Unknown column title. Editing a migration marked Ran will not rerun it. Add a new one.','找不到 title 列。改已执行的文件不会让它重新运行，请新建迁移。')
          : pending ? t('The file is ready. Run migrate to apply it to the sample database.','文件已就绪，执行 migrate 才会更新示例库。')
          : t('Inspect the columns with php artisan db:table tasks. Try saving now.','用 php artisan db:table tasks 查看列。现在试着保存。'));
        if (saving && table) return hasTitle?'fixed':'missing';
        return;
      }
      case 'validation': {
        const rules=field('rules').value, raw=field('date').value;
        const absent=raw==='missing', spaces=raw==='spaces';
        const failed = rules.startsWith('required') && (absent || spaces) ? 'required'
          : (spaces && !rules.startsWith('nullable')) || raw==='2026-02-29' ? 'date':'';
        show([absent?'—':spaces?'"   "':raw,absent?'—':spaces?'null':raw,failed||'pass'],
          "due_at → "+rules,failed==='required' ? t('Required needs a value even if the key is absent.','required 要求有值，即使没传键也会失败。')
          : absent ? t('No key, so date was skipped. Try sending spaces instead.','没有这个键，跳过 date。改成传空格试试。')
          : spaces ? failed ? t('Trim and conversion produced null. Try nullable|date.','去除空格并转换后得到 null，试试 nullable|date。')
          : t('Nullable skips the date check for null. Try a date that does not exist.','nullable 让 null 跳过日期检查。再试一个不存在的日期。')
          : failed ? t('2026 has no February 29. Nullable only skips null.','2026 年没有 2 月 29 日，nullable 只跳过 null。') : t('2028 is a leap year. This date is valid.','2028 年是闰年，这个日期有效。'));
        if (absent && !failed) return 'absent';
        if (spaces && failed==='date') return 'invalid';
        if (spaces && !failed) return 'nullable';
        return;
      }
      case 'env-check': {
        if (initial) file=cache=worker='Orbit';
        if (action==='edit') file='Nova';
        if (action==='cache') cache=file;
        if (action==='restart') worker=cache;
        button('edit').disabled=file==='Nova';
        show([file,cache,worker],"config('app.name')",file!==cache
          ? t('Even a new process sees Orbit. Rebuild the configuration cache before restarting.','连新进程读到的都是 Orbit。先重建配置缓存，再重启。')
          : cache!==worker ? t('New requests see Nova. The running worker still holds Orbit in memory.','新进程读到 Nova。常驻进程内存里还是 Orbit。')
          : worker==='Nova' ? t('The replacement worker booted with the rebuilt cache.','新启动的队列进程读取了重建后的缓存。')
          : t('Rename the app in the example file first.','先修改示例文件里的应用名。'));
        if (action==='edit') return 'stale';
        if (action==='cache' && cache==='Nova') return 'fresh';
        if (action==='restart' && worker==='Nova') return 'restart';
        return;
      }
      case 'schedule': return schedule(action);
    }
  }

  function schedule(action:string) {
    const input=field('utc') as HTMLInputElement;
    const option=(name:string)=>document.querySelector<HTMLInputElement>('[data-tool] [name="'+name+'"]')!.value;
    const zone=option('timezone'), frequency=option('frequency');
    const target=option('run-time'), day=Number(option('day'));
    let stamp=input.valueAsNumber;
    if (!input.value || !input.validity.valid || !document.querySelector('#cron-result')?.textContent) {
      show(['—','—','—'],'',t('Enter a valid UTC minute and check the generator above.','填写有效 UTC 时间，并核对上方的生成设置。'));
      return;
    }
    const clock = new Intl.DateTimeFormat('en-GB',{
      timeZone:zone, year:'numeric', month:'2-digit', day:'2-digit',
      hour:'2-digit', minute:'2-digit', hourCycle:'h23',
    });
    function localTime(utc:number) {
      const parts=Object.fromEntries(clock.formatToParts(utc).map(({type,value})=>[type,value]));
      return parts.year+'-'+parts.month+'-'+parts.day+' '+parts.hour+':'+parts.minute;
    }
    function match(local:string) {
      const time=local.slice(-5), minute=Number(time.slice(-2));
      if (frequency==='five') return minute%5===0;
      if (frequency==='hourly') return minute===0;
      return time===target && (frequency==='daily' || new Date(local.slice(0,10)+'T00:00Z').getUTCDay()===day);
    }
    if (action==='next' || action==='advance') {
      // Advance UTC, not local time. A weekly wall time may be skipped during DST.
      const end=Math.min(stamp+15*86400000,Date.parse(input.max+'Z'));
      // All available zones have whole-hour offsets in the supported years.
      // For weekly/daily checks only one UTC minute per hour can match.
      const timed = frequency==='weekly' || frequency==='daily';
      const minutes = (Number(target.slice(-2))-new Date(stamp).getUTCMinutes()+60)%60 || 60;
      let step = action==='next' && timed ? minutes : 1;
      do {
        stamp+=step*60000;
        if (timed) step=60;
        if (stamp>end) {
          show(['—','—','—'],zone,t('Outside the search window. Try an earlier date.','超出搜索范围，请选更早的日期。'));
          return;
        }
      } while (action==='next' && !match(localTime(stamp)));
      input.valueAsNumber=stamp;
    }
    const local=localTime(stamp), due=match(local);
    show([input.value.replace('T',' '),local,due?t('Match','匹配'):t('Skip','跳过')],zone+' · '+document.querySelector('#cron-result')!.textContent,
      due ? t('The clock matches. Advance a minute to see when it stops matching.','时钟匹配。加一分钟看看是否仍然匹配。') : t('The task clock does not match. Find the next matching minute.','任务时间不符。试着找到下次匹配的分钟。'));
    return due?'due':'early';
  }

  function reset() {
    root.querySelectorAll('select').forEach(select=>select.selectedIndex=0);
    if (id==='schedule') (field('utc') as HTMLInputElement).value='2026-01-05T01:00';
    run('reset');
  }
  root.querySelectorAll<HTMLButtonElement>('[data-action]').forEach(control=>control.addEventListener('click',()=>{
    const action=control.dataset.action!;
    if (action==='reset') return reset();
    progress.attempt(run(action));
  }));
  if (id==='schedule') {
    // The generator may initialize after the simulation module.
    document.addEventListener('DOMContentLoaded',()=>run('preview'),{once:true});
    document.querySelector('[data-tool]')!.addEventListener('input',()=>queueMicrotask(()=>run('preview')));
  }
  root.addEventListener('change',()=>{
    if (id==='reserve') show([stock,'—','—'],'WHERE sku = ? AND available >= ?',t('Reserve to check the new quantity.','提交预订来核对新数量。'));
    else run('preview');
  });
  root.querySelector('details')!.addEventListener('toggle',event=>{
    if ((event.target as HTMLDetailsElement).open) progress.hint();
  });
  reset();
  consolePanel.hidden=false;
}

document.querySelectorAll<HTMLElement>('[data-sim]').forEach(mount);
