// Read the JSON response to lab-progress.json. No credentials or network required.
import { readFileSync } from 'node:fs';

const report = JSON.parse(readFileSync(0,'utf8'));
if (report.error) throw new Error(report.error.message);
if (report.dimensionHeaders?.map(d=>d.name).join() !== 'contentGroup,eventName'
  || report.metricHeaders?.[0]?.name !== 'eventCount') {
  throw new Error('Expected a Google Analytics response for reports/lab-progress.json');
}
const labs = new Map();
for (const {dimensionValues:[group,event],metricValues:[count]} of report.rows ?? []) {
  const [,id,step] = group.value.split('/');
  if (!labs.has(id)) labs.set(id,{lab:id,steps:new Map()});
  const lab = labs.get(id);
  if (step && !lab.steps.has(step)) lab.steps.set(step,{lab:id,step});
  const row = step ? lab.steps.get(step) : lab;
  row[event.value] = Number(count.value);
}
const rate = (part,total) => !total || part>total ? '—' : (100*part/total).toFixed(1)+'%';
const overview = [], details = [];
for (const {lab,steps,lab_start:start=0,lab_complete:finish=0,lab_next_lesson:next=0} of labs.values()) {
  overview.push({lab,start,finish,next,completion:rate(finish,start),continuation:rate(next,finish)});
  for (const {step,lab_step:reached=0,lab_retry:retries=0,lab_hint:hints=0} of steps.values()) {
    details.push({lab,step,reached,retries,hints});
  }
}
if (!overview.length) console.log('No lab events in this period.');
else {
  console.table(overview.sort((a,b)=>b.next/(b.finish||1)-a.next/(a.finish||1)));
  console.table(details.sort((a,b)=>b.retries-a.retries || b.hints-a.hints));
}
