const dayY=t=>{try{return new Intl.DateTimeFormat(L().locale, {weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:data.timezone}).format(new Date(t))}catch{return new Date(t).toDateString()}};
const li=(tag,txt,sub)=>`<li><span class="tag">${tag}</span><span>${txt}${sub?`<small>${sub}</small>`:''}</span></li>`;
function localMD(t){const d=new Date(t+data.utc_offset_seconds*1000);return[d.getUTCMonth()+1,d.getUTCDate()]}
function peakTime(s,ref){const y=new Date(ref).getUTCFullYear();return [y-1,y,y+1].map(Y=>Date.UTC(Y,s.p[0]-1,s.p[1],12)-data.utc_offset_seconds*1000).sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0]}
const peakNight=(s,n)=>{const [m,d]=localMD(n.date),q=new Date(Date.UTC(2001,s.p[0]-1,s.p[1]-1));return m===q.getUTCMonth()+1&&d===q.getUTCDate()};
const nightOf=n=>{const a=new Date(n.date),b=new Date(n.date+864e5);const f=o=>{try{return new Intl.DateTimeFormat(L().locale, {...o,timeZone:data.timezone})}catch{return new Intl.DateTimeFormat(L().locale, o)}};return `${f({day:'numeric'}).format(a)}–${f({day:'numeric'}).format(b)} ${f({month:'short'}).format(b)}`};
const peakTxt=(s,ref)=>{const pk=peakTime(s,ref),d=esc(fmt.day.format(new Date(pk)));return pk<ref-12*36e5?L().pastPeak(d):L().peak(d)};
// translated names and event lines
const body=b=>L().bodies[b]||b,shName=s=>L().showers[s.n]||s.n;
const evText=e=>L().sep(body(e.a),nf(e.sep),body(e.b)),evWhere=e=>L().where(L().dirs[e.dir],e.alt),eclText=e=>L()[e.body](e.kind);
function showerLine(s,n,isPeakNight,peakNightLabel){const T=L();const rb=radiantBest(s,n,loc.lat,loc.lon),il=moonIllum(rb?rb.t:n.span[0]);const pk=peakTime(s,n.date);
  const when=peakNightLabel?T.peakOn(esc(peakNightLabel)):isPeakNight?T.peakTonight:peakTxt(s,n.date);
  return li(T.tagMeteors,T.shower(shName(s),when,s.z),`${rb&&rb.alt>0?T.radiant(tfmt(rb.t),Math.round(rb.alt)):''}${T.moonLit(Math.round(il.fraction*100))}${il.fraction>.5?T.washOut:''}.${isPeakNight?'':T.fewer}`)}
const tag=k=>({Moon:L().tagMoon,Conjunction:L().tagConj})[k]||k;
function renderSkyTonight(){const n=nights[0],items=[];const [m,d]=localMD(n.date);
  SHOWERS.filter(s=>peakNight(s,n)).forEach(s=>items.push(showerLine(s,n,true)));
  nightEvents(n,loc.lat,loc.lon).forEach(e=>items.push(li(tag(e.kind),evText(e),L().closest(tfmt(e.t),evWhere(e)))));
  eclipsesBetween(n.span[0],n.span[1],loc.lat,loc.lon).forEach(e=>items.push(li(L().tagEcl,eclText(e),L().peakAt(tfmt(e.t)))));
    $('skyT').innerHTML=`<h2>${L().special}</h2><ul class="sky">${items.join('')||`<li><span class="tag">${L().tagEvents}</span><span>${L().noEventsT}</span></li>`}</ul>`}
function renderSkyNights(){const items=[],seen=new Map(),ecl=[];const f=nights[0],l=nights[nights.length-1];
  const shown=new Set();nights.forEach(n=>{const [m,d]=localMD(n.date);SHOWERS.forEach(s=>{if(peakNight(s,n)&&!shown.has(s.n)){shown.add(s.n);items.push(showerLine(s,n,true,nightOf(n)))}})});
  nights.forEach(n=>nightEvents(n,loc.lat,loc.lon).forEach(e=>{const o=seen.get(e.key);if(!o||e.sep<o.sep)seen.set(e.key,e)}));
  [...seen.values()].sort((a,b)=>a.t-b.t).forEach(e=>items.push(li(tag(e.kind),evText(e),L().closestN(esc(fmt.day.format(new Date(e.t-12*36e5))),tfmt(e.t),evWhere(e)))));
  eclipsesBetween(f.span[0],l.span[1],loc.lat,loc.lon).forEach(e=>items.push(li(L().tagEcl,eclText(e),L().peakAtN(esc(dayY(e.t)),tfmt(e.t)))));
  $('skyN').innerHTML=`<h2>${L().special}</h2><ul class="sky">${items.join('')||`<li><span class="tag">${L().tagEvents}</span><span>${L().noEventsN}</span></li>`}</ul>`}
