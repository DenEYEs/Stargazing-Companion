// ===== ASTRO START =====
const rad=Math.PI/180, dayMs=864e5, J1970=2440588, J2000=2451545, e=rad*23.4397;
const toDays=t=>t/dayMs-0.5+J1970-J2000;
const ra=(l,b)=>Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l));
const dec=(l,b)=>Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l));
const alt=(H,phi,d)=>Math.asin(Math.sin(phi)*Math.sin(d)+Math.cos(phi)*Math.cos(d)*Math.cos(H));
const sid=(d,lw)=>rad*(280.16+360.9856235*d)-lw;
function sunC(d){const M=rad*(357.5291+0.98560028*d);const C=rad*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M));const L=M+C+rad*102.9372+Math.PI;return{dec:dec(L,0),ra:ra(L,0)}}
function moonC(d){const L=rad*(218.316+13.176396*d),M=rad*(134.963+13.064993*d),F=rad*(93.272+13.229350*d);const l=L+rad*6.289*Math.sin(M),b=rad*5.128*Math.sin(F);return{ra:ra(l,b),dec:dec(l,b),dist:385001-20905*Math.cos(M)}}
function sunAlt(t,lat,lon){const d=toDays(t),c=sunC(d);return alt(sid(d,-lon*rad)-c.ra,lat*rad,c.dec)/rad}
function moonAlt(t,lat,lon){const d=toDays(t),c=moonC(d);let h=alt(sid(d,-lon*rad)-c.ra,lat*rad,c.dec);const hh=Math.max(h,0);h+=0.0002967/Math.tan(hh+0.00312536/(hh+0.08901179));return h/rad}
function moonIllum(t){const d=toDays(t),s=sunC(d),m=moonC(d),sd=149598000;const phi=Math.acos(Math.sin(s.dec)*Math.sin(m.dec)+Math.cos(s.dec)*Math.cos(m.dec)*Math.cos(s.ra-m.ra));const inc=Math.atan2(sd*Math.sin(phi),m.dist-sd*Math.cos(phi));const ang=Math.atan2(Math.cos(s.dec)*Math.sin(s.ra-m.ra),Math.sin(s.dec)*Math.cos(m.dec)-Math.cos(s.dec)*Math.sin(m.dec)*Math.cos(s.ra-m.ra));return{fraction:(1+Math.cos(inc))/2,phase:0.5+0.5*inc*(ang<0?-1:1)/Math.PI}}
// find crossings of f(t)=level between t0 and t1; returns [{t,up}]
function crossings(f,level,t0,t1,step=6e5){const out=[];let pt=t0,pv=f(t0)-level;for(let t=t0+step;t<=t1;t+=step){const v=f(t)-level;if((pv<0)!==(v<0)){out.push({t:pt+(t-pt)*pv/(pv-v),up:v>pv})}pt=t;pv=v}return out}
// night starting on local date (y,m,d) given utc offset seconds
function nightTimes(y,m,d,offset,lat,lon){const noon=Date.UTC(y,m,d,12)-offset*1000,next=noon+dayMs;const s=t=>sunAlt(t,lat,lon);
  const ev=lv=>{const c=crossings(s,lv,noon,next,3e5);const down=c.find(x=>!x.up),up=[...c].reverse().find(x=>x.up);return{down:down?.t,up:up?.t}};
  const sun=ev(-0.833),astro=ev(-18),naut=ev(-12);
  let dark=null,kind='astro';
  if(astro.down&&astro.up&&astro.up>astro.down)dark=[astro.down,astro.up];
  else if(s(noon+dayMs/2)<-18){dark=[sun.down??noon,sun.up??next];}
  else if(naut.down&&naut.up&&naut.up>naut.down){dark=[naut.down,naut.up];kind='naut'}
  else kind='none';
  const ms=sun.down??noon+dayMs/4, me=sun.up??next-dayMs/4;
  const mf=t=>moonAlt(t,lat,lon);const mc=crossings(mf,0.133,ms-3*36e5,me+3*36e5);
  return{sunset:sun.down,sunrise:sun.up,dark,kind,span:[ms,me],moonEvents:mc,moonAlt:mf};}
function phaseName(p){return p<.03||p>.97?'New moon':p<.22?'Waxing crescent':p<.28?'First quarter':p<.47?'Waxing gibbous':p<.53?'Full moon':p<.72?'Waning gibbous':p<.78?'Last quarter':'Waning crescent'}
// ===== ASTRO END =====
