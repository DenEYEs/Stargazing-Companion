// ===== EVENTS START =====
// Sky events computed with Astronomy Engine (MIT, Don Cross), inlined above as the global `Astronomy`.
const PLANETS=['Mercury','Venus','Mars','Jupiter','Saturn'];
// Major meteor showers, IMO calendar values: peak and activity as [month(1-12), day]; radiant RA/Dec in degrees; ZHR at peak. Dates shift by about a day from year to year.
const SHOWERS=[
 {n:'Quadrantids',p:[1,3],a:[[12,28],[1,12]],ra:230,de:49,z:110},
 {n:'Lyrids',p:[4,22],a:[[4,14],[4,30]],ra:271,de:34,z:18},
 {n:'Eta Aquariids',p:[5,6],a:[[4,19],[5,28]],ra:338,de:-1,z:50},
 {n:'Southern Delta Aquariids',p:[7,30],a:[[7,12],[8,23]],ra:340,de:-16,z:25},
 {n:'Perseids',p:[8,12],a:[[7,17],[8,24]],ra:48,de:58,z:100},
 {n:'Draconids',p:[10,8],a:[[10,6],[10,10]],ra:262,de:54,z:10},
 {n:'Orionids',p:[10,21],a:[[10,2],[11,7]],ra:95,de:16,z:20},
 {n:'Northern Taurids',p:[11,12],a:[[10,20],[12,10]],ra:58,de:22,z:5},
 {n:'Leonids',p:[11,17],a:[[11,6],[11,30]],ra:152,de:22,z:15},
 {n:'Geminids',p:[12,14],a:[[12,4],[12,20]],ra:112,de:33,z:150},
 {n:'Ursids',p:[12,22],a:[[12,17],[12,26]],ra:217,de:76,z:10}];
const md=(m,d)=>m*100+d;
function showerActive(s,m,d){const x=md(m,d),a=md(...s.a[0]),b=md(...s.a[1]);return a<=b?x>=a&&x<=b:x>=a||x<=b}
// one night: samples every 20 min between sunset and sunrise while the Sun is below -6 deg
function nightSamples(n,lat,lon){const obs=new Astronomy.Observer(lat,lon,0),out=[];
  for(let t=n.span[0];t<=n.span[1];t+=12e5){if(sunAlt(t,lat,lon)>-6)continue;const d=new Date(t),s={t,b:{}};
    for(const b of [...PLANETS,'Moon']){const eq=Astronomy.Equator(b,d,obs,true,true),hz=Astronomy.Horizon(d,obs,eq.ra,eq.dec,'normal');s.b[b]={vec:eq.vec,alt:hz.altitude,az:hz.azimuth}}
    out.push(s)}return out}
const dir=az=>['north','northeast','east','southeast','south','southwest','west','northwest'][Math.round(az/45)%8];
function nightEvents(n,lat,lon){if(!n.samples)n.samples=nightSamples(n,lat,lon);const S=n.samples,ev=[];
  // close pairs: planet-planet within 3 deg, Moon-planet within 6 deg, both at least 8 deg up
  const pairs=[];for(let i=0;i<PLANETS.length;i++){for(let j=i+1;j<PLANETS.length;j++)pairs.push([PLANETS[i],PLANETS[j],3]);pairs.push(['Moon',PLANETS[i],6])}
  for(const [a,b,lim] of pairs){let best=null;for(const s of S){const A=s.b[a],B=s.b[b];if(A.alt<8||B.alt<8)continue;const sep=Astronomy.AngleBetween(A.vec,B.vec);if(sep<=lim&&(!best||sep<best.sep))best={sep,t:s.t,alt:Math.min(A.alt,B.alt),az:B.az}}
    if(best)ev.push({kind:a==='Moon'?'Moon':'Conjunction',key:a+b,sep:best.sep,t:best.t,text:`${a} ${best.sep.toFixed(1)}° from ${b}`,where:`${dir(best.az)}, ${Math.round(best.alt)}° high`})}
  return ev}
function planetsUp(n,lat,lon){if(!n.samples)n.samples=nightSamples(n,lat,lon);const out=[];
  for(const p of PLANETS){let best=null,first=null,last=null;for(const s of n.samples){const A=s.b[p];if(A.alt>=10){first??=s.t;last=s.t;if(!best||A.alt>best.alt)best={alt:A.alt,t:s.t,az:A.az}}}
    if(best){const mag=Astronomy.Illumination(p,new Date(best.t)).mag;out.push({p,best,first,last,mag})}}
  return out}
function eclipsesBetween(t0,t1,lat,lon){const out=[],obs=new Astronomy.Observer(lat,lon,0);
  let le=Astronomy.SearchLunarEclipse(new Date(t0));while(le.peak.date.getTime()<t1){const t=le.peak.date.getTime();if(moonAlt(t,lat,lon)>0)out.push({t,text:`${le.kind[0].toUpperCase()+le.kind.slice(1)} lunar eclipse`});le=Astronomy.NextLunarEclipse(le.peak)}
  let se=Astronomy.SearchLocalSolarEclipse(new Date(t0),obs);while(se.peak.time.date.getTime()<t1){if(se.peak.altitude>0)out.push({t:se.peak.time.date.getTime(),text:`${se.kind[0].toUpperCase()+se.kind.slice(1)} solar eclipse (use a proper solar filter)`});se=Astronomy.NextLocalSolarEclipse(se.peak.time,obs)}
  return out}
function nextEclipses(t0,lat,lon){const obs=new Astronomy.Observer(lat,lon,0),r={};
  let le=Astronomy.SearchLunarEclipse(new Date(t0));for(let k=0;k<12&&!r.lunar;k++){const t=le.peak.date.getTime();if(moonAlt(t,lat,lon)>0)r.lunar={t,kind:le.kind};le=Astronomy.NextLunarEclipse(le.peak)}
  let se=Astronomy.SearchLocalSolarEclipse(new Date(t0),obs);for(let k=0;k<12&&!r.solar;k++){if(se.peak.altitude>0)r.solar={t:se.peak.time.date.getTime(),kind:se.kind,obsc:se.obscuration};se=Astronomy.NextLocalSolarEclipse(se.peak.time,obs)}
  return r}
// best hour for a shower: when its radiant is highest during the dark window
function radiantBest(s,n,lat,lon){if(!n.dark)return null;const obs=new Astronomy.Observer(lat,lon,0);let best=null;
  for(let t=n.dark[0];t<=n.dark[1];t+=18e5){const hz=Astronomy.Horizon(new Date(t),obs,s.ra/15,s.de,'normal');if(!best||hz.altitude>best.alt)best={t,alt:hz.altitude}}return best}
// ===== EVENTS END =====
