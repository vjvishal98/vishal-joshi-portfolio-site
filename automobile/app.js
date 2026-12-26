'use strict';
const $=id=>document.getElementById(id);
const icons={
 car:'M3 11l2-5q.4-1 2-1h10q1.5 0 2 1l2 5m-18 0h18l1 2v6h-3v-2H5v2H2v-6zM6 14h2m8 0h2',
 target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 1v3h3',
 gauge:'M3 18a10 10 0 1 1 18 0H3Zm9-4 5-5M5 11l1 1m6-6v1m7 5h1',
 alert:'M10.3 4.5q1.7-3 3.4 0l8 14q1.3 2.5-1.7 2.5H4q-3 0-1.7-2.5zM12 10v4m0 3v.1',
 pulse:'M2 12h5l3-8 4 16 3-8h5',
 reject:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM9 9l6 6m0-6-6 6',
 clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
 check:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8.5 12l2.5 2.5 5-5',
 play:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM10 8l6 4-6 4z',
 timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 10v4m-3-12h6m-3 0v3m6 3 2-2',
 reset:'M3.5 4v6h6M4 9a8.5 8.5 0 1 1 .5 7',
 wallet:'M21 9V6H5q-2 0-2-2t2-2h12v4M3 4v15q0 2 2 2h16v-5m0-6h-5a3 3 0 0 0 0 6h5zM16 13h.2',
 box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 4l9 5',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 bolt:'M13 2 4 14h7v8l9-13h-7z',
 factory:'M2 21V3h4l1 9 7-5v5l8-5v14ZM6 17h1m4 0h1m4 0h1',
 chart:'M3 3v18h18M7 16v-5m5 5V5m5 11V8',
 calendar:'M3 6q0-2 2-2h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2zM7 2v5m10-5v5M3 10h18',
 line:'M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-9 2v4',
 gear:'M10 2h4l.7 2.9 2.2.9 2.6-1.2 2 3.5-2 2 .1 3.6 2 2-2 3.5-2.7-1.1-2.2 1-.7 2.9h-4l-.7-2.9-2.2-1-2.7 1.1-2-3.5 2-2v-3.5l-2-2 2-3.5 2.7 1.1 2.2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 link:'M10 13a4.5 4.5 0 0 0 6.5 0l4-4a4.5 4.5 0 1 0-6.4-6.4l-2.3 2.3M14 11a4.5 4.5 0 0 0-6.5 0l-4 4a4.5 4.5 0 0 0 6.4 6.4l2.3-2.3',
 info:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 11v6m0-10v.2',
 download:'M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 close:'M5 5l14 14M5 19 19 5',down:'M6 9l6 6 6-6',
 table:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM3 9h18M3 15h18M10 9v12'
};
const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>';
const ht=(tag,parent,css,html='')=>{const e=document.createElement(tag);e.className=css;e.innerHTML=html;parent.append(e);return e};
const svg=(tag,attrs,parent,txt)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(txt!==undefined)e.textContent=txt;parent.append(e);return e};
const titleCase=k=>k[0].toUpperCase()+k.slice(1);
let filters={},page=0,quarterly=false,view=[],total,monthly,drawPlots=[],noticeTimer;
const reportURL='https://github.com/vjvishal98/Automobile-Production-Analytics-PowerBI';
const nav=document.querySelector('nav'),dialog=document.querySelector('dialog');
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
tabs.forEach((name,i)=>{
 const [first,...rest]=name.split(' ');
 const b=ht('button',nav,'',icon(['chart','gear','check','wallet'][i])+'<span>'+first+'<span class="wideName"> '+rest.join(' ')+'</span></span>');
 b.setAttribute('aria-label',name); b.onclick=()=>{if(page!==i){page=i;update()}};
});
function urlState(){
 const q=new URLSearchParams({view:slugs[page]});
 for(const k of Object.keys(filterNames))if(filters[k])q.set(k,filters[k]);
 if(quarterly)q.set('period','quarter');
 return '#'+q.toString();
}
function readRoute(){
 const args=new URLSearchParams(location.hash.slice(1));
 page=Math.max(0,slugs.indexOf(args.get('view')));quarterly=args.get('period')==='quarter';
 filters={};
 for(const [k,values] of Object.entries(options)){
  const v=args.get(k);if(values.includes(v))filters[k]=v;
 }
 render();
}
function update(){
 const hash=urlState();
 if(hash!==location.hash)history.pushState(null,'',hash);
 render();
}
window.addEventListener('popstate',readRoute);
function filter(k,x,focus){
 if(!x||filters[k]===x)delete filters[k];else filters[k]=x;
 update();
 if(focus)$('s-'+k)?.focus({preventScroll:true});
}
function clear(){filters={};quarterly=false;update()}
function caption(){return Object.entries(filters).map(([k,v])=>filterNames[k]+' · '+v).join('   /   ')||'All plants and shifts, 2023–2025'}
function filterBar(){
 const box=$('filters');box.replaceChildren();
 const names={year:'All years',plant:'All plants',model:'All models',shift:'All shifts',line:'All lines'};
 const symbols={year:'calendar',plant:'factory',model:'car',shift:'clock',line:'line'};
 for(const k of Object.keys(names)){
  const label=ht('label',box,filters[k]?'active':'',icon(symbols[k]));
  const sel=ht('select',label,'');sel.id='s-'+k;sel.setAttribute('aria-label',filterNames[k]);sel.title=filterNames[k];
  sel.add(new Option(names[k],''));
  const possible=new Set(records.filter(r=>matches(r,filters,k)).map(r=>r[k]));
  for(const v of options[k]){
   const opt=new Option(k==='line'?'Line '+v:v,v);opt.disabled=!possible.has(v);sel.add(opt);
  }
  sel.value=filters[k]||'';sel.onchange=()=>filter(k,sel.value,true);label.insertAdjacentHTML('beforeend',icon('down'));
 }
 if(filters.fuel){
  const remove=ht('button',box,'chip',filters.fuel+icon('close'));
  remove.setAttribute('aria-label','Clear fuel filter');remove.onclick=()=>filter('fuel','');
 }
 const reset=ht('button',box,'reset',icon('reset')+'Reset filters');reset.onclick=clear;reset.id='reset';
}
function hideTip(){$('tip').hidden=true}
function showTip(e,content){
 const tip=$('tip');tip.textContent=content;tip.hidden=false;
 const pos=e.currentTarget.getBoundingClientRect();
 const x=e.clientX||pos.left+pos.width/2, y=e.clientY||pos.top+pos.height/2;
 const tx=x+16+tip.offsetWidth>innerWidth?x-16-tip.offsetWidth:x+16;
 tip.style.left=Math.max(6,Math.min(tx,innerWidth-tip.offsetWidth-6))+'px';
 tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-8,y+12))+'px';
}
function bind(el,content,action){
 el.setAttribute('aria-label',content.replaceAll('\n',', '));
 el.onpointermove=e=>showTip(e,content);el.onpointerleave=hideTip;
 el.onfocus=e=>showTip(e,content);el.onblur=hideTip;
 if(action){
  el.setAttribute('tabindex','0');el.setAttribute('role','button');
  el.onclick=()=>{hideTip();action()};
  if(el.tagName.toLowerCase()!=='button')el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.onclick()}};
 }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
window.addEventListener('scroll',hideTip,{passive:true});
function notify(s){clearTimeout(noticeTimer);$('notice').textContent=s;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,2700)}
function download(name,rows){
 const csv=rows.map(r=>r.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
 const a=document.createElement('a');a.download=name+'.csv';a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2500);
}
$('export').onclick=()=>{
 const metrics=cards[page],ks=['plant','line','model','shift','fuel'];
 download('automobile-'+slugs[page]+'-'+Object.values(filters).join('-').replaceAll(' ','_')+'-monthly',
  [['Month',...ks.map(k=>filterNames[k]),'Records',...metrics.map(colTitle)],
   ...monthly.map(g=>[g.key,...ks.map(k=>filters[k]||'All'),g.m.count,...metrics.map(k=>exportValue(k,g.m[k]))])]);
};
function modal(name,allowDownload=false){
 hideTip();$('detailTitle').textContent=name;$('detail').replaceChildren();
 $('saveTable').parentElement.hidden=!allowDownload;dialog.showModal();dialog.scrollTop=0;
}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&e.target.matches('dialog')){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)dialog.close()}};
$('share').onclick=async()=>{
 const url=location.href.split('#')[0]+urlState();
 try{await navigator.clipboard.writeText(url);notify('Link copied with your current filters')}
 catch{modal('Share this view');ht('p',$('detail'),'','Copy this link to share the current page and filters.');const field=ht('input',$('detail'),'');field.readOnly=true;field.value=url;field.select()}
};
$('info').onclick=()=>{
 modal('About this report');
 $('detail').innerHTML='<p>Vishal Joshi built this Power BI project with 53,810 simulated shift records from five Indian plants, 20 production lines and 10 vehicle models. The data covers January 2023 through December 2025.</p>'+
 '<h3>Explore the data</h3><p>Select a plant, vehicle model, fuel type or shift in a chart to filter all four pages. Unavailable combinations are greyed out. The table icon opens exact values and a CSV download. Share copies a link to the current view.</p>'+
 '<h3>Reading the numbers</h3><p>Each small trend line shows monthly values. Target achievement divides vehicles produced by the production target. Defect and rejection rates use vehicles produced as the denominator.</p>'+
 '<p>Overall equipment effectiveness (OEE) compares the ideal time for first-pass good vehicles with planned production time. The calculation weights each record by its ideal cycle time. Unassigned downtime has no recorded machine type.</p>'+
 '<p>Costs are in Indian rupees. One crore (Cr) equals 10 million rupees. Total cost divided by vehicles produced gives cost per vehicle.</p>'+
 '<p>This web edition calculates the report measures from a snapshot of the simulated dataset. <a href="'+reportURL+'" target="_blank" rel="noopener">View the Power BI file and dataset on GitHub ↗</a></p>';
};
function tableDisplay(name,headers,rows){
 modal(name,true);ht('p',$('detail'),'',caption());
 const t=ht('table',ht('div',$('detail'),'data'),'');
 t.innerHTML='<thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+(typeof x==='number'?fmt(x,Number.isInteger(x)?0:2):x??'—')+'</td>').join('')+'</tr>').join('')+'</tbody>';
 $('saveTable').onclick=()=>download(name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),[headers,...rows]);
}
function panel(title,css,headers,rows){
 const article=ht('article',$('charts'),css);
 const head=ht('div',article,'cardHead');ht('h2',head,'',title);
 const pair=ht('div',head,'pair');
 const button=ht('button',pair,'iconBtn',icon('table'));
 button.setAttribute('aria-label','View table for '+title);button.title='View data table';button.onclick=()=>tableDisplay(title,headers,rows);
 const box=ht('div',article,'content');
 return {article,box,pair};
}
function legend(box,entries,line=false){
 ht('div',box,'legend',entries.map(([color,text],i)=>'<span class="entry"><i class="'+(line?'dash'+(i?' alt':''):'dot')+'" style="--tone:'+color+'"></i>'+text+'</span>').join(''));
}
function drawKpi(k){
 const [label,sym,tone,u]=meta[k],values=monthly.map(g=>g.m[k]),min=Math.min(...values),span=Math.max(...values)-min;
 const card=ht('div',$('metrics'),'metric'+(u==='Cr'||u==='₹'||u==='h'?' wide':''));
 card.style.setProperty('--tone',tone);card.style.setProperty('--wash',tone+'15');
 const labelFull=label+(u==='Cr'?' (₹ Cr)':'');
 ht('label',card,'','<b>'+icon(sym)+'</b>'+labelFull);
 ht('strong',card,'',value(k,total[k]));
 const s=svg('svg',{viewBox:'0 0 180 30',preserveAspectRatio:'none','class':'mini','aria-hidden':'true'},card);
 const pts=values.map((x,i)=>[i*178/(values.length-1||1)+1,span?25-(x-min)*21/span:15]);
 if(pts.length===1)pts.push([179,15]);
 const path='M'+pts.map(pt=>pt.join(',')).join(' L');
 const gradient=svg('linearGradient',{id:'g-'+k,x1:0,y1:0,x2:0,y2:1},svg('defs',{},s));
 svg('stop',{offset:0,'stop-color':tone,'stop-opacity':.17},gradient);svg('stop',{offset:1,'stop-color':tone,'stop-opacity':0},gradient);
 svg('path',{d:path+' L179,30 L1,30 Z',fill:'url(#g-'+k+')'},s);
 svg('path',{d:path,stroke:tone,'stroke-width':1.55,fill:'none','stroke-linejoin':'round','vector-effect':'non-scaling-stroke'},s);
 const tip=labelFull+'\n'+value(k,total[k])+'\n'+[monthly[0],monthly.at(-1)].map(g=>periodLabel(g.key)+'   '+value(k,g.m[k])).join('\n');
 bind(card,tip);
}
// SVG charts use measured pixel widths so tick labels remain legible on narrow screens.
const details=(name,values)=>[name,...values.map(([k,x])=>meta[k][0]+'    '+value(k,x)+(meta[k][3]==='Cr'?' Cr':''))].join('\n');
function plotBox(box,fn){
 const plot=ht('div',box,'plot');
 drawPlots.push(()=>{
  const w=plot.clientWidth,h=plot.clientHeight;if(!w||!h)return;
  plot.replaceChildren();const s=svg('svg',{width:w,height:h,viewBox:'0 0 '+w+' '+h},plot);fn(s,w,h);
 });
}
const text=(p,x,y,content,anchor='middle',cls='')=>svg('text',{x,y,'text-anchor':anchor,class:cls},p,content);
function scale(low,high,steps){
 const raw=(high-low||1)/steps,ten=Math.pow(10,Math.floor(Math.log10(raw)));
 const step=ten*([1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x>=raw/ten)||10);
 return [Math.floor(low/step)*step,Math.ceil(high/step)*step||step,step];
}
function tick(v,k,step){
 const d=step<.1?2:step<1||step%1!==0?1:0;
 if(meta[k][3]==='%')return fmt(v,d)+'%';
 if(v>=1e6)return fmt(v/1e6,step<1e5?2:1)+'M';
 if(v>=1e3&&step>=1000)return fmt(v/1e3,step%1000?1:0)+'K';
 return fmt(v,d);
}
function trend(title,keys,unit){
 const rows=quarterly?group(view,'quarter'):monthly;
 const chart=panel(title,'trend',[quarterly?'Quarter':'Month',...keys.map(colTitle)],rows.map(g=>[g.key,...keys.map(k=>exportValue(k,g.m[k]))]));
 const selector=document.createElement('div');selector.className='segment';chart.pair.prepend(selector);
 ['Monthly','Quarterly'].forEach((name,i)=>{
  const b=ht('button',selector,'',name);b.setAttribute('aria-pressed',!!i===quarterly);
  b.onclick=()=>{if(quarterly!==!!i){quarterly=!!i;update();document.querySelector('.segment button[aria-pressed=true]').focus({preventScroll:true})}};
 });
 const colors=keys.map(k=>k==='target'?orange:meta[k][2]);
 legend(chart.box,keys.map((k,i)=>[colors[i],keys.length===1?unit:i?'Target':'Actual production']),true);
 plotBox(chart.box,(s,w,h)=>{
  const vals=rows.flatMap(g=>keys.map(k=>g.m[k])),max=Math.max(...vals),min=Math.min(...vals);
  const extra=(max-min)*.08||Math.max(1,min*.03);
  const [lo,hi,step]=scale(Math.max(0,min-extra),max+extra,4.5);
  const left=w<420?44:51,right=w-26,top=10,bottom=h-27;
  const X=i=>rows.length===1?(left+right)/2:left+(right-left)*i/(rows.length-1);
  const Y=v=>bottom-(v-lo)/(hi-lo)*(bottom-top);
  for(let i=0;i<=Math.round((hi-lo)/step);i++){
   const v=lo+i*step;
   text(s,left-10,Y(v)+4,tick(v,keys[0],step),'end');
   svg('line',{x1:left,x2:right,y1:Y(v),y2:Y(v),stroke:'#dfe6f0','stroke-dasharray':'3 4'},s);
  }
  const stepLabels=Math.ceil(rows.length/Math.max(2,Math.floor((right-left)/65)));
  const ticks=[0];for(let i=stepLabels;i<rows.length-1;i+=stepLabels)if(X(rows.length-1)-X(i)>56)ticks.push(i);
  if(rows.length>1)ticks.push(rows.length-1);
  for(const i of ticks){
   const k=rows[i].key;
   const label=quarterly?k.slice(5)+' ’'+k.slice(2,4):months[+k.slice(5)-1]+' ’'+k.slice(2,4);
   text(s,X(i),h-4,label);
  }
  keys.forEach((k,j)=>{
   const p=rows.map((g,i)=>X(i)+','+Y(g.m[k])).join(' ');
   if(!j&&rows.length>1){
    const gradient=svg('linearGradient',{id:'area',x1:0,y1:0,x2:0,y2:1},svg('defs',{},s));
    svg('stop',{offset:0,'stop-color':colors[j],'stop-opacity':.14},gradient);
    svg('stop',{offset:1,'stop-color':colors[j],'stop-opacity':.008},gradient);
    svg('polygon',{points:left+','+bottom+' '+p+' '+right+','+bottom,fill:'url(#area)'},s);
   }
   svg('polyline',{points:p,stroke:colors[j],fill:'none','stroke-width':j?2.2:2.6,'stroke-dasharray':j?'6 5':'none','stroke-linecap':'round','stroke-linejoin':'round'},s);
   if(rows.length<=12)rows.forEach((g,i)=>svg('circle',{cx:X(i),cy:Y(g.m[k]),r:3.2,stroke:'white','stroke-width':1.1,fill:colors[j]},s));
  });
  rows.forEach((g,i)=>{
   const mid=X(i);
   const a=i?(mid+X(i-1))/2:left-7,b=i===rows.length-1?right+7:(mid+X(i+1))/2;
   const item=svg('g',{class:'over',tabindex:0},s),pointer=svg('g',{class:'shade',opacity:0},item);
   svg('line',{x1:mid,x2:mid,y1:top,y2:bottom,stroke:'#9cabbe','stroke-dasharray':'4 3'},pointer);
   keys.forEach((k,j)=>svg('circle',{cx:mid,cy:Y(g.m[k]),r:4.5,stroke:'white','stroke-width':2,fill:colors[j]},pointer));
   svg('rect',{x:a,y:0,width:b-a,height:bottom+5,fill:'transparent'},item);
   bind(item,details(periodLabel(g.key),[...keys,...(keys.length>1?['achieved']:[])].map(k=>[k,g.m[k]])));
  });
 });
}
function bars(title,dim,k,color,css='',items=null){
 const rows=(items||group(view,dim).map(g=>({name:g.key,v:g.m[k],extra:g.m}))).sort((a,b)=>b.v-a.v);
 const chart=panel(title,css,[filterNames[dim]||'Reason',colTitle(k)],rows.map(o=>[o.name,exportValue(k,o.v)]));
 const max=Math.max(...rows.map(o=>o.v),1e-8);
 const box=ht('div',chart.box,'bars');
 if(!dim){box.style.setProperty('--names','35%');box.style.setProperty('--num','22%')}
 else if(k==='unit')box.style.setProperty('--num','28%');
 for(const {name,v,extra} of rows){
  const row=ht(dim?'button':'div',box,'bar','<span>'+name+'</span><span class="track"><i style="--tone:'+color+';width:'+100*v/max+'%"></i></span><b>'+value(k,v,k==='output')+'</b>');
  let desc=details(name,[[k,v],...(extra?['output','achieved','defectRate','unit'].filter(a=>a!==k).map(a=>[a,extra[a]]):[])]);
  if(!dim)desc+='\nShare of downtime    '+fmt(total.down?100*v/total.down:0,2)+'%';
  bind(row,desc,dim?()=>filter(dim,name):null);
 }
}
function columnChart(title,dim,keys,colors,css=''){
 const groups=group(view,dim);
 if(dim==='model')groups.sort((a,b)=>b.m[keys[0]]-a.m[keys[0]]);
 const chart=panel(title,css,[filterNames[dim],...keys.map(colTitle)],groups.map(g=>[g.key,...keys.map(k=>exportValue(k,g.m[k]))]));
 const double=keys.length>1;
 if(double)legend(chart.box,keys.map((k,i)=>[colors[i],k==='output'?'Actual':k==='target'?'Target':meta[k][0]]));
 plotBox(chart.box,(s,w,h)=>{
  const maximum=Math.max(...groups.flatMap(g=>keys.map(k=>g.m[k])),1);
  const [lo,hi,step]=scale(0,maximum,3.8);
  const left=double?43:4,bottom=h-(dim==='model'?36:25),top=double?11:22;
  const stride=(w-left-3)/groups.length,bw=Math.min(stride*(double?.31:.61),double?38:44);
  const y=x=>bottom-(bottom-top)*x/(double?hi:maximum);
  if(double)for(let j=0;j<=Math.round(hi/step);j++){
   const v=j*step;
   svg('line',{x1:left,x2:w-2,y1:y(v),y2:y(v),stroke:'#dfe6f0','stroke-dasharray':'3 4'},s);
   text(s,left-7,y(v)+4,tick(v,keys[0],step),'end');
  }
  groups.forEach((g,i)=>{
   const cx=left+stride*(i+.5);
   const z=svg('g',{class:'hit'},s);
   svg('rect',{x:cx-stride/2,y:0,width:stride,height:h,fill:'transparent'},z);
   keys.forEach((k,j)=>{
    const v=g.m[k],barY=y(v);
    svg('rect',{class:'solid',x:cx-bw/2+(double?(j-.5)*(bw+3):0),y:barY,width:bw,height:Math.max(0,bottom-barY),rx:Math.min(4,bw/5),fill:colors[j]},z);
    if(!double&&stride>=29){
     const val=k==='kwh'?fmt(v,stride>=39?1:0):short(v);
     const txt=text(z,cx,barY-7,val,'middle','value');
     if(stride<36)txt.style.fontSize='9px';
    }
   });
   const names=dim==='model'?g.key.split(' '):[g.key];
   names.forEach((part,i)=>{const t=text(z,cx,bottom+16+i*12,part);if(stride<34)t.style.fontSize='9px'});
   bind(z,details(g.key,[...keys,...(keys.includes('target')?['achieved']:[])].map(k=>[k,g.m[k]])),()=>filter(dim,g.key));
  });
 });
}
function ring(title,rows,unit,dim,css=''){
 rows.sort((a,b)=>b.v-a.v);
 const colors=[blue,teal,orange,violet,'#49bada'];
 const totalV=rows.reduce((n,r)=>n+r.v,0);
 const label=unit==='vehicles'?'Vehicles':unit==='defects'?'Defects':'₹ Cr';
 const share=v=>totalV?100*v/totalV:0;
 const format=v=>unit==='cost'?'₹'+fmt(v,2)+' Cr':fmt(v);
 const chart=panel(title,css,[dim?'Fuel type':'Category',label,'Share (%)'],rows.map(({name,v})=>[name,Number(v.toFixed(2)),Number(share(v).toFixed(2))]));
 const box=ht('div',chart.box,'ringbox'),ring=ht('div',box,'ring'),s=svg('svg',{viewBox:'0 0 110 110'},ring);
 const keys=ht('div',box,'keys');let offset=0;
 svg('circle',{cx:55,cy:55,r:44,stroke:'#eff3f8','stroke-width':15,fill:'none'},s);
 ht('div',ring,'center','<strong>'+(unit==='cost'?fmt(totalV,0):short(totalV))+'</strong>'+label);
 rows.forEach(({name,v},i)=>{
  const c=colors[i],ratio=share(v),gap=ratio<100?Math.min(.52,ratio*.1):0;
  const msg=name+'\n'+format(v)+'   ·   '+fmt(ratio,2)+'%';
  const click=dim?()=>filter(dim,name):null;
  if(ratio){
   const slice=svg('circle',{cx:55,cy:55,r:44,pathLength:100,transform:'rotate(-90 55 55)',fill:'none',stroke:c,'stroke-width':15,'stroke-dasharray':(ratio-gap)+' '+(100-ratio+gap),'stroke-dashoffset':-offset,class:dim?'hit':''},s);
   bind(slice,msg,click);slice.setAttribute('tabindex','-1');offset+=ratio;
  }
  const key=ht(dim?'button':'div',keys,'key','<span class="entry"><i class="dot" style="--tone:'+c+'"></i>'+name+'</span><b>'+fmt(ratio,1)+'%</b>');
  bind(key,msg,click);
 });
}
function machineBars(){
 const rows=machines.map((key,j)=>{
  const a=total.breakdowns[j],b=total.sensors[j],v=total.machines[j];
  return {key,v,vals:[a,b,Math.max(0,v-a-b)]};
 }).sort((a,b)=>b.v-a.v);
 const types=['Breakdown','Sensor fault','Other'],colors=[blue,orange,violet];
 const chart=panel('Downtime by machine','shrink',['Machine',...types.map(k=>k+' (h)'),'Total (h)'],rows.map(o=>[o.key,...o.vals.map(x=>+x.toFixed(2)),+o.v.toFixed(2)]));
 legend(chart.box,types.map((k,i)=>[colors[i],k]));
 const box=ht('div',chart.box,'bars');box.style.setProperty('--names','30%');box.style.setProperty('--num','22%');
 const mx=rows[0].v||1;
 for(const {key,v,vals} of rows){
  const b=ht('div',box,'bar','<span>'+key+'</span><span class="track">'+vals.map((x,i)=>'<i style="--tone:'+colors[i]+';width:'+x*100/mx+'%"></i>').join('')+'</span><b>'+value('down',v,true)+'</b>');
  bind(b,[key+' · '+value('down',v),...types.map((k,i)=>k+'    '+value('down',vals[i]))].join('\n'));
 }
}
function matrix(title,dim,across,k){
 const groups=group(view,dim),cols=group(view,across);
 const body=groups.map(g=>{
  const values=cols.map(col=>{const a=g.rows.filter(r=>r[across]===col.key);return a.length?sum(a)[k]:null});
  return [g.key,...values,g.m[k]];
 });
 const totals=['Total',...cols.map(col=>col.m[k]),total[k]];
 const all=body.flatMap(r=>r.slice(1,-1)).filter(x=>x!=null);
 const min=Math.min(...all),max=Math.max(...all);
 const headers=[filterNames[dim],...cols.map(col=>col.key),'Total'];
 const chart=panel(title,'heat',headers,[...body,totals].map(r=>r.map((v,j)=>j&&v!=null?exportValue(k,v):v)));
 const t=ht('table',ht('div',chart.box,'data'),body.length>6?'dense':'');
 t.innerHTML='<thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead>';
 function addRow(arr,el,last){
  const row=ht('tr',el,'');
  arr.forEach((v,i)=>{
   const td=ht('td',row,'');
   if(!i){
    if(last)td.textContent=v;
    else ht('button',td,'rowbtn',v).onclick=()=>filter(dim,v);
    return;
   }
   if(v==null){td.textContent='—';return}
   td.textContent=k==='unit'?'₹'+fmt(v/1000,1)+'K':value(k,v);
   if(!last&&i<arr.length-1){
    const delta=max===min?.5:(v-min)/(max-min),x=k==='oee'?1-delta:delta;
    const left=x<.5?[188,235,221]:[255,241,207],right=x<.5?[255,241,207]:[255,197,192],r=x<.5?x*2:x*2-1;
    td.style.background='rgb('+left.map((a,j)=>Math.round(a+(right[j]-a)*r)).join(',')+')';
   }
   bind(td,details(arr[0]+' · '+headers[i],[[k,v]]));
  });
 }
 const b=ht('tbody',t,'');body.forEach(r=>addRow(r,b,false));addRow(totals,ht('tfoot',t,''),true);
 ht('div',chart.box,'heatScale',k==='oee'?'Higher OEE <i></i> Lower OEE':k==='unit'?'Lower cost <i></i> Higher cost':'Lower rate <i></i> Higher rate');
}
function render(){
 hideTip();drawPlots=[];
 document.title=tabs[page]+' | Automobile Production Analytics | Vishal Joshi';
 [...nav.children].forEach((b,i)=>{if(i===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 filterBar();
 const metrics=$('metrics'),charts=$('charts');metrics.replaceChildren();charts.replaceChildren();
 view=records.filter(r=>matches(r,filters));total=sum(view);monthly=group(view,'date');
 $('status').textContent=fmt(total.count)+' of '+fmt(53810)+' simulated shift records';
 $('export').disabled=!view.length;
 $('help').textContent='Select a plant, vehicle model or shift to filter the report.';
 if(!view.length){ht('div',charts,'empty','No records for these filters. Reset filters to see all plants.');return}
 cards[page].forEach(drawKpi);
 switch(page){
  case 0:
   trend('Production vs target',['output','target']);
   bars('Production by plant','plant','output',teal);
   columnChart('Production by vehicle model','model',['output'],[blue],'model');
   ring('Production by fuel type',group(view,'fuel').map(g=>({name:g.key,v:g.m.output})),'vehicles','fuel');
   columnChart('Production by shift','shift',['output','target'],[blue,orange],'shift');
   break;
  case 1:
   trend('Downtime trend',['down'],'Downtime (hours)');
   bars('Downtime by reason',null,'down',orange,'',reasons.map((name,i)=>({name,v:total.reasons[i]})));
   machineBars();bars('OEE by plant','plant','oee',teal);
   matrix('OEE by production line','plant','line','oee');
   break;
  case 2:
   trend('Defect rate trend',['defectRate'],'Defect rate (%)');
   ring('Defects by category',defectTypes.map((name,i)=>({name,v:total.defects[i]})),'defects');
   bars('Defect rate by plant','plant','defectRate',red,'shrink');
   columnChart('Rework and rejection by shift','shift',['rework','rejected'],[blue,red]);
   matrix('Defect rate by model and shift','model','shift','defectRate');
   break;
  case 3:
   trend('Production cost trend',['cost'],'Total cost (₹ Cr)');
   bars('Cost per vehicle by plant','plant','unit',teal);
   ring('Non-material costs',['overhead','energy','labour','reworkCost'].map(k=>({name:{overhead:'Overhead',energy:'Energy',labour:'Labour',reworkCost:'Rework'}[k],v:total[k]})),'cost',null,'shrink');
   columnChart('Energy per vehicle (kWh)','model',['kwh'],[orange]);
   matrix('Cost per vehicle by shift','plant','shift','unit');
   break;
 }
 drawPlots.forEach(draw=>draw());
}
let resize;
window.addEventListener('resize',()=>{hideTip();cancelAnimationFrame(resize);resize=requestAnimationFrame(()=>drawPlots.forEach(draw=>draw()))});
if(sum(records).count===53810)readRoute();
else{
 $('charts').innerHTML='<div class="empty">Some report data could not load. Refresh the page to try again.</div>';
 $('export').disabled=true;
}
