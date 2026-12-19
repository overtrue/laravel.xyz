export const labs = [
  { id:'route', lesson:'laravel-request-lab', en:'Trace a request from URL to total', zh:'从请求地址查到订单总价' },
  { id:'stock', lesson:'php-stock-values', en:'Catch the wrong JSON type', zh:'找出 JSON 里的类型错误' },
  { id:'composer', lesson:'composer-autoload-lab', en:'Find a missing PHP class', zh:'定位 PHP 类加载失败的原因' },
  { id:'queries', lesson:'eager-loading', en:'Count queries behind a task list', zh:'数一数任务清单背后的 SQL' },
  { id:'assertions', lesson:'feature-tests', en:'Find a bug that passes the tests', zh:'找出测试没发现的错误' },
  { id:'pages', lesson:'cursor-pagination-lab', en:'Replay a duplicate page entry', zh:'复现翻页时的重复记录' },
] as const;

export type Lab = typeof labs[number];
