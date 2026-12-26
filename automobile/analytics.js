'use strict';
// Monthly rollups preserve the numerators and denominators used by the Power BI measures.
const records = (window.productionData || []).map(([plant,date,line,model,shift,fuel,...numbers]) =>
  ({plant, date, year:date.slice(0,4), quarter:date.slice(0,4)+' Q'+Math.ceil(+date.slice(5)/3), line, model, shift, fuel, numbers}));
delete window.productionData;
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const shifts = ['Morning','Evening','Night'];
const reasons = ['Equipment breakdown','Material shortage','Model changeover','Sensor fault','Quality hold','Tool calibration','Power interruption'];
const machines = ['Unassigned','Test bench','Torque tool','Conveyor','Assembly robot'];
const defectTypes = ['Fitment','Paint','Electrical','Other'];
const filterNames = {year:'Year',plant:'Plant',model:'Vehicle model',shift:'Shift',line:'Production line',fuel:'Fuel type'};
const options = Object.fromEntries(Object.keys(filterNames).map(k =>
  [k, k==='shift' ? shifts : [...new Set(records.map(r=>r[k]))].sort()]));
const tabs = ['Production','Machine performance','Quality control','Cost analysis'];
const slugs = ['production','machines','quality','costs'];
const cards = [
  ['output','target','achieved','defective','defectRate','rejected'],
  ['oee','availability','performance','quality','down','run'],
  ['output','defective','defectRate','rework','rejected','rejectionRate'],
  ['cost','unit','materials','labour','energy','reworkCost']
];
const blue='#286bee',orange='#f49a24',teal='#069e88',violet='#7854d8',red='#e24c5d',indigo='#5662cf',cyan='#2399ba';
const meta = {
  output:['Total production','car',blue],target:['Target production','target',indigo],
  achieved:['Target achieved','gauge',teal,'%'],defective:['Defective units','alert',orange],
  defectRate:['Defect rate','pulse',red,'%'],rejected:['Rejected units','reject',violet],
  oee:['OEE','gauge',teal,'%'],availability:['Availability','clock',blue,'%'],
  performance:['Performance','pulse',violet,'%'],quality:['Quality rate','check',teal,'%'],
  down:['Downtime','timer',orange,'h'],run:['Running time','play',indigo,'h'],
  rework:['Reworked units','reset',blue],rejectionRate:['Rejection rate','reject',red,'%'],
  cost:['Total cost','wallet',violet,'Cr'],unit:['Cost per vehicle','car',teal,'₹'],
  materials:['Material cost','box',blue,'Cr'],labour:['Labour cost','user',orange,'Cr'],
  energy:['Energy cost','bolt',indigo,'Cr'],reworkCost:['Rework cost','reset',red,'Cr'],
  overhead:['Overhead','factory',violet,'Cr'],kwh:['Energy per vehicle','bolt',orange,'kWh']
};
function sum(rows){
  const totals=Array(45).fill(0);
  for(const r of rows) for(let i=0;i<totals.length;i++)totals[i]+=r.numbers[i];
  const [output,target,defective,rejected,rework,planned,runtime,downtime,rupees,mat,lab,e,r,over,kwh,
    fitment,paint,electrical,other,idealSeconds,goodSeconds,count,firstPass]=totals;
  const ratio=(num,den)=>den?100*num/den:0;
  return {output,target,defective,rejected,rework,count,achieved:ratio(output,target),defectRate:ratio(defective,output),
    rejectionRate:ratio(rejected,output),oee:ratio(goodSeconds,planned*60),availability:ratio(runtime,planned),
    performance:ratio(idealSeconds,runtime*60),quality:ratio(firstPass,output),down:downtime/60,run:runtime/60,
    cost:rupees/1e7,materials:mat/1e7,labour:lab/1e7,energy:e/1e7,reworkCost:r/1e7,overhead:over/1e7,
    unit:rupees/(output||1),kwh:kwh/(output||1),defects:[fitment,paint,electrical,other],
    reasons:totals.slice(23,30).map(x=>x/60),machines:totals.slice(30,35).map(x=>x/60),
    breakdowns:totals.slice(35,40).map(x=>x/60),sensors:totals.slice(40,45).map(x=>x/60)};
}
function group(rows,dimension){
  const g=new Map();
  for(const r of rows){const k=r[dimension];if(!g.has(k))g.set(k,[]);g.get(k).push(r)}
  const keys=[...g.keys()].sort(dimension==='shift'?(a,b)=>shifts.indexOf(a)-shifts.indexOf(b):undefined);
  return keys.map(key=>({key,rows:g.get(key),m:sum(g.get(key))}));
}
function matches(row,filters,skip){
  return Object.keys(filters).every(k=>k===skip||!filters[k]||filters[k]===row[k]);
}
const fmt=(v,n=0)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n});
const short=v=>v>=1e6?fmt(v/1e6,2)+'M':v>=1000?fmt(v/1000,v>=100000?0:1)+'K':fmt(v);
function value(k,x,compact=false){
  if(x==null)return '—';
  const u=meta[k]?.[3];
  if(u==='%')return fmt(x,2)+'%';
  if(u==='h')return (compact?short(x):fmt(x,2))+' h';
  if(u==='Cr')return '₹'+fmt(x,2);
  if(u==='₹')return '₹'+(compact?short(x):fmt(x,2));
  if(u==='kWh')return fmt(x,1);
  return compact?short(x):fmt(x);
}
const periodLabel=k=>k.includes('-')?months[+k.slice(5)-1]+' '+k.slice(0,4):k;
function exportValue(k,x){
  return !meta[k]?.[3]?x:Number(x.toFixed(meta[k][3]==='kWh'?1:2));
}
const colTitle=k=>meta[k][0]+({'%':' (%)','Cr':' (INR crore)','₹':' (INR)','h':' (hours)','kWh':' (kWh)'}[meta[k][3]]||'');
