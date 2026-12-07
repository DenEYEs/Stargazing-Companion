const dayY=t=>{try{return new Intl.DateTimeFormat([], {weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:data.timezone}).format(new Date(t))}catch{return new Date(t).toDateString()}};
const li=(tag,txt,sub)=>`<li><span class="tag">${tag}</span><span>${txt}${sub?`<small>${sub}</small>`:''}</span></li>`;
function localMD(t){const d=new Date(t+data.utc_offset_seconds*1000);return[d.getUTCMonth()+1,d.getUTCDate()]}
function peakTime(s,ref){const y=new Date(ref).getUTCFullYear();return [y-1,y,y+1].map(Y=>Date.UTC(Y,s.p[0]-1,s.p[1],12)-data.utc_offset_seconds*1000).sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0]}
const peakNight=(s,n)=>{const [m,d]=localMD(n.date),q=new Date(Date.UTC(2001,s.p[0]-1,s.p[1]-1));return m===q.getUTCMonth()+1&&d===q.getUTCDate()};
const nightOf=n=>{const a=new Date(n.date),b=new Date(n.date+864e5);const f=o=>{try{return new Intl.DateTimeFormat([], {...o,timeZone:data.timezone})}catch{return new Intl.DateTimeFormat([], o)}};return `${f({day:'numeric'}).format(a)}–${f({day:'numeric'}).format(b)} ${f({month:'short'}).format(b)}`};
const peakTxt=(s,ref)=>{const pk=peakTime(s,ref);return pk<ref-12*36e5?`past its peak (${esc(fmt.day.format(new Date(pk)))})`:`peak ${esc(fmt.day.format(new Date(pk)))}`};
function showerLine(s,n,isPeakNight){const rb=radiantBest(s,n,loc.lat,loc.lon),il=moonIllum(rb?rb.t:n.span[0]);const pk=peakTime(s,n.date);
  const when=isPeakNight?'<b>peak tonight</b>':peakTxt(s,n.date);
  return li('Meteors',`${s.n}: ${when}, up to ${s.z} per hour at the peak`,`${rb&&rb.alt>0?`Radiant highest around ${tfmt(rb.t)} (${Math.round(rb.alt)}°). `:''}Moon ${Math.round(il.fraction*100)}% lit${il.fraction>.5?', it will wash out the fainter ones':''}.${isPeakNight?'':' Expect fewer meteors away from the peak.'}`)}
function renderSkyTonight(){const n=nights[0],items=[];const [m,d]=localMD(n.date);
  SHOWERS.filter(s=>peakNight(s,n)).forEach(s=>items.push(showerLine(s,n,true)));
  nightEvents(n,loc.lat,loc.lon).forEach(e=>items.push(li(e.kind,e.text,`Closest around ${tfmt(e.t)}, ${e.where}`)));
  eclipsesBetween(n.span[0],n.span[1],loc.lat,loc.lon).forEach(e=>items.push(li('Eclipse',e.text,`Peak ${tfmt(e.t)}`)));
    $('skyT').innerHTML=`<h2>Special events</h2><ul class="sky">${items.join('')||'<li><span class="tag">Events</span><span>No special events tonight.</span></li>'}</ul>`}
function renderSkyNights(){const items=[],seen=new Map(),ecl=[];const f=nights[0],l=nights[nights.length-1];
  const shown=new Set();nights.forEach(n=>{const [m,d]=localMD(n.date);SHOWERS.forEach(s=>{if(peakNight(s,n)&&!shown.has(s.n)){shown.add(s.n);items.push(showerLine(s,n,true).replace('<b>peak tonight</b>','peak on the night of <b>'+esc(nightOf(n))+'</b>'))}})});
  nights.forEach(n=>nightEvents(n,loc.lat,loc.lon).forEach(e=>{const o=seen.get(e.key);if(!o||e.sep<o.sep)seen.set(e.key,e)}));
  [...seen.values()].sort((a,b)=>a.t-b.t).forEach(e=>items.push(li(e.kind,e.text,`${esc(fmt.day.format(new Date(e.t-12*36e5)))} night, closest around ${tfmt(e.t)}, ${e.where}`)));
  eclipsesBetween(f.span[0],l.span[1],loc.lat,loc.lon).forEach(e=>items.push(li('Eclipse',e.text,`${esc(dayY(e.t))}, peak ${tfmt(e.t)}`)));
  $('skyN').innerHTML=`<h2>Special events</h2><ul class="sky">${items.join('')||'<li><span class="tag">Events</span><span>No special events in the next nights.</span></li>'}</ul>`}
