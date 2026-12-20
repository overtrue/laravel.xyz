import { labProgress } from './lab-progress';
import { getLocale, localize } from '../lib/locale';

const { t } = localize(getLocale(location.pathname));

for (const lab of document.querySelectorAll<HTMLElement>('[data-lesson-lab]')) {
  const form = lab.querySelector('form')!;
  const progress = labProgress(lab.querySelector<HTMLElement>('[data-experiment]')!);
  const walkthrough = lab.querySelector('details')!;
  walkthrough.addEventListener('toggle',()=>{ if (walkthrough.open) progress.hint(); });
  let goal:string|undefined;
  const monitor = form.querySelector<HTMLElement>('.monitor')!;
  function show(title:string, trace:string[], note:string, issue=false) {
    monitor.querySelector('strong')!.textContent = title;
    monitor.querySelector('pre')!.textContent = trace.join('\n');
    form.querySelector('.why')!.textContent = note;
    monitor.toggleAttribute('data-issue', issue);
  }
  function update() {
    goal = undefined;
    const data = new FormData(form);
    const read = (key:string) => String(data.get(key) ?? '').trim();
    switch (lab.dataset.lessonLab) {
      case 'route': {
        const method = read('method'), path = read('path'), key = read('key'), raw = read('units');
        const query = raw ? '?' + new URLSearchParams({ [key]:raw }) : '';
        const trace = [method+' '+path+query, 'Accept: application/json'];
        if (path!=='/lab/estimate') {
          goal = 'missing_path';
          return show('404 · Not Found',trace,t('Remove the final s from the path. No route matched, so the quantity has not been checked.', '去掉路径末尾的 s。没有路由匹配，数量还没被检查。'),true);
        }
        if (method!=='GET') return show('405 · Method Not Allowed',[...trace,'Allow: GET, HEAD'],t('The path exists. Switch to GET to read the estimate.', '路径存在。改成 GET 请求读取报价。'),true);
        const missing = !raw || key!=='units';
        const units = Number(raw);
        if (missing || !/^[+-]?[1-9][0-9]*$/.test(raw) || units>50 || units<1) {
          return show('422 · errors.units',[...trace,missing ? 'required' : /^[+-]?(0|[1-9][0-9]*)$/.test(raw) ? 'between:1,50' : 'integer'],
            missing ? t('Pass a value with the exact key units. A value under quantity is invisible to this rule.', '用 units 传数量。即使 quantity 有值，这条规则也读不到。') :
            t('The handler found units. Try an integer from 1 through 50, without leading zeros or decimals.', '处理函数找到了 units。请试 1 到 50 的整数，去掉前导零和小数点。'),true);
        }
        goal = 'valid_total';
        return show('200 · OK',[...trace,JSON.stringify({units,total_cents:units*399})],t('Each notebook costs 399 cents. Only validated units reach the multiplication.', '每本 399 美分。只有通过验证的数量才参与乘法。'));
      }
      case 'stock': {
        const row = {units:read('units'),unit_cents:read('price')};
        const trace:string[] = [];
        for (const [field,raw] of Object.entries(row)) {
          let value:unknown;
          try { value = JSON.parse(raw); }
          catch { return show('JsonException',[...trace,field+' = '+raw],t('Use a JSON value such as 3 or "3". Invalid syntax stops decoding before stockValue runs.', '请输入 JSON 值，例如 3 或 "3"。语法错误会中断解码，还没进入 stockValue。'),true); }
          if (typeof value==='number' && Math.abs(value)>9999) return show(t('Outside this demo','超出练习范围'),trace,t('Keep numbers between −9999 and 9999 for this simulation. This limit belongs to the demo.', '模拟器只处理 −9999 到 9999 的数字。这是练习范围。'),true);
          const type = typeof value==='number' ? /[.eE]/.test(raw) ? 'float' : 'int' : value===null ? 'null' : typeof value==='object' ? 'array' : typeof value==='boolean' ? 'bool' : 'string';
          trace.push(field+' = '+raw+' → '+type);
        }
        const invalid = Object.entries(row).find(([,raw])=> !/^(?:-0|0|[1-9]\d*)$/.test(raw));
        if (row.units==='"3"' && row.unit_cents==='399') goal='string_units';
        if (invalid) return show('InvalidArgumentException',trace,invalid[0]+t(' must be a non-negative PHP integer. Try 3 instead of "3" or 3.0. No partial receipt is returned.', ' 必须是非负 PHP 整数。把 "3" 或 3.0 改成 3。出错时不会返回部分金额。'),true);
        const line = Number(row.units)*Number(row.unit_cents);
        if (line+250===1447) goal='receipt';
        if (Number(row.units)===0) goal='zero_units';
        return show((line+250)+t(' cents',' 分'),[...trace,row.units+' × '+row.unit_cents+' = '+line,'2 × 125 = 250'],line===0 ? t('Zero is a valid integer. Only the second line contributes to the total.', '零也是有效整数。现在只有第二行计入总额。') : t('Both fields pass is_int. Try changing one of them to a quoted number.', '两个字段都通过了 is_int。试着给其中一个数字加上双引号。'));
      }
      case 'composer': {
        const name = read('class'), prefix = 'Workshop\\', file = read('file');
        const trace = [prefix+' → src/',name+'::format(1447)'];
        if (!name.startsWith(prefix)) return show(t('No matching prefix','前缀不匹配'),trace,t('Only Workshop is mapped here. Changing the filename cannot register Store.', '这里仅配置了 Workshop。更改文件名无法注册 Store。'),true);
        const target = 'src/'+name.slice(prefix.length).replaceAll('\\','/')+'.php';
        trace.push('→ '+target);
        if (file!==target) return show(t('File not found','文件不存在'),trace,file.toLowerCase()===target.toLowerCase() ? t('Check the capital M. A case-insensitive disk can hide this mistake until deployment.', '检查大写 M。本机磁盘如果忽略大小写，部署时才可能暴露错误。') : t('Remove the prefix and turn the remaining namespace separators into folders. Match the file on disk to the path above.', '去掉前缀，剩下的命名空间分隔符变成目录。让实际文件和上面的路径一致。'),true);
        const declared = read('namespace')+'\\Money';
        trace.push('class → '+declared);
        if (declared!==name) return show(t('Wrong namespace','命名空间不符'),trace,t('The file was loaded but it declared a different class. Match its namespace to the caller.', '文件已经加载，却声明了另一个类。把命名空间改成调用处需要的那个。'),true);
        goal = file==='src/Money.php' ? 'root_class' : 'nested_class';
        return show('14.47',trace,t('The loader found the file and PHP found the class. 1,447 cents split into 14 whole units and 47 cents.', '加载器找到了文件，PHP 也找到了类。1,447 分拆成 14 元和 47 分。'));
      }
      case 'queries': {
        const count = Number(read('count'));
        const linked = read('linked')==='all' ? count : read('linked')==='one' ? Math.min(1,count) : 0;
        const lazy = 1+(data.has('render') ? linked : 0), eager = 1+Number(linked>0);
        if (count && !linked) goal='null_keys';
        if (linked && !data.has('render')) goal='titles_only';
        monitor.querySelectorAll('i').forEach((bar,i)=>bar.style.width = 100*[lazy,eager][i]/Math.max(lazy,eager)+'%');
        return show(t(count+' tasks · '+linked+' linked',count+' 条任务 · '+linked+' 条有关联'),['lazy    1 + '+(lazy-1)+' = '+lazy,"with()  1 + "+(eager-1)+' = '+eager],
          !linked ? t('No project IDs to look up. Both versions read only the task table.', '没有需要查找的项目 ID。两种方式都只查任务表。') :
          !data.has('render') ? t('Eager loading still reads projects. Removing with() saves a query when the view needs only titles.', '预加载依然会查项目。只显示标题时，去掉 with() 可以少查一次。') :
          t('Showing the names with eager loading saves '+(lazy-eager)+' queries. Repeated IDs still cost one lazy lookup per linked model.', '预加载节省 '+(lazy-eager)+' 次查询。即使项目 ID 相同，每个有关联的任务模型按需加载时仍会单独查询。'));
      }
      case 'pages': {
        const size = Number(read('size')), change = read('change');
        const rows = [8,7,6,5,4,3,2,1];
        const first = rows.slice(0,size), last = first[size-1];
        goal = change;
        if (change==='insert') rows.unshift(9);
        if (change==='remove') rows.shift();
        const offset = rows.slice(size,size*2), cursor = rows.filter(id=>id<last).slice(0,size);
        return show(change==='insert' ? t('Repeated #','重复 #')+last : change==='remove' ? t('Skipped #','遗漏 #')+cursor[0] : t('Same second page','第二页相同'),[
          t('First page','第一页')+' → '+first.join(' · '),t('Now','当前')+' → '+rows.join(' '),
          'OFFSET '+size+' → '+offset.join(' · '),'id < '+last+' → '+cursor.join(' · ')],
          change==='none' ? t('The list is stable. Now insert #9 before the second read.', '清单没有改变。试试在第二次查询前插入 #9。') : t('OFFSET counts positions in the changed list. The cursor keeps the last ID from page one. Both queries sort by descending ID.', 'OFFSET 数的是变动后的行位置。游标保留第一页最后一个 ID。两种查询都按 ID 降序排列。'),change!=='none');
      }
      case 'assertions': {
        const passes = (url:string, titles:string[]) =>
          (!data.has('redirect') || url==='/tasks') &&
          (!data.has('has') || titles.includes('Read')) &&
          (!data.has('once') || titles.length===1);
        const lines = [
          [t('Wrong redirect','跳错页面'),!passes('/', ['Read'])],
          [t('Wrong title','标题写错'),!passes('/tasks', ['Write'])],
          [t('Duplicate row','重复写入'),!passes('/tasks', ['Read','Read'])],
        ] as const;
        const found = lines.filter(([,caught])=>caught).length;
        if (found===3) goal='catch_all';
        else if (found===2 && !data.has('once')) goal='miss_duplicate';
        return show(found+t(' / 3 bugs caught',' / 3 个问题已发现'),[t('POST title=Read','提交 title=Read'),...lines.map(([bug,caught])=>(caught ? '✓ ' : '· ')+bug+' → '+(caught ? t('caught','已发现') : t('missed','未发现')))],
          found===3 ? t('The working handler passes all three checks. Now remove the count check. Two identical rows still satisfy a title lookup.', '正确实现通过三条断言。现在取消数量检查，两条相同记录依旧能通过标题查询。') : t('Each handler has one fault. A matching title proves that a row exists. A count of one proves how many rows exist. Neither checks where the browser goes.', '每个实现只错一处。标题匹配能证明存在这条记录，行数能证明记录数量。两者都无法检查跳转地址。'),found!==3);
      }
    }
  }
  form.addEventListener('input',update);
  // Keep the preview live, but evaluate only committed changes, never keystrokes.
  form.addEventListener('change',()=>{ update(); progress.attempt(goal); });
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('reset',()=>requestAnimationFrame(update));
  for (const button of form.querySelectorAll<HTMLButtonElement>('[data-units]')) {
    button.addEventListener('click',()=>{
      (form.elements.namedItem('units') as HTMLInputElement).value = button.dataset.units!;
      update();
      progress.attempt(goal);
    });
  }
  update();
  form.hidden = false;
}
