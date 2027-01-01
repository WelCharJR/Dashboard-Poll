// Motor de cálculo: sem DOM, testado separadamente.
const Calc={
 amounts(L,P,a,b){const s=Math.sqrt(Math.min(Math.max(P,a),b));return{x:L*(1/s-1/Math.sqrt(b)),y:L*(s-Math.sqrt(a))}},
 value(L,P,a,b){const q=Calc.amounts(L,P,a,b);return q.x*P+q.y},
 cdf(z){const t=1/(1+.2316419*Math.abs(z)),d=Math.exp(-z*z/2)*.3989422804*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-d:d},
 probIn(P,a,b,vol,days){const s=vol*Math.sqrt(days/365),z=k=>k===Infinity?1:k<=0?0:Calc.cdf((Math.log(k/P)+s*s/2)/s);return z(b)-z(a)},
 root(f,lo,hi){let A=f(lo),B=f(hi);if(!(A*B<0))return null;for(let i=0;i<120;i++){const m=Math.sqrt(lo*hi),v=f(m);if(v*A>0)lo=m;else hi=m}return Math.sqrt(lo*hi)},
 run(d,today){
  const a=d.full?0:d.a,b=d.full?Infinity:d.b,{p0,p,v0,fees,cost}=d,net=fees-cost;
  const L=v0/Calc.value(1,p0,a,b),q0=Calc.amounts(L,p0,a,b),q=Calc.amounts(L,p,a,b);
  const V=P=>Calc.value(L,P,a,b),H=P=>q0.x*P+q0.y,pnl=P=>V(P)+net-v0,vs=P=>V(P)+net-H(P);
  const days=Math.max(1,Math.round((Date.parse(today)-Date.parse(d.date))/864e5)||1),daily=fees/days;
  const ps=Math.min(Math.max(p,a),b),lvr=d.vol**2*L*Math.sqrt(ps)/4;
  const r={a,b,L,q0,q,V,H,pnl,vs,net,days,daily,apr:fees/v0/days*365,value:V(p),il:V(p)-H(p),ilPct:V(p)/H(p)-1,
   state:p<=a?'below':p>=b?'above':'in',eff:L/(v0/(2*Math.sqrt(p0))),lvr,volBE:Math.sqrt(4*daily*365/(L*Math.sqrt(ps))),
   be:Calc.root(pnl,p0*1e-9,p0*1e6),beLo:Calc.root(vs,p0*1e-9,p0),beHi:Calc.root(vs,p0,p0*1e6)};
  if(!d.full){const s0=Math.min(Math.max(p0,a),b),lo=Calc.amounts(L,a,a,b),hi=Calc.amounts(L,b,a,b);
   r.down={bought:lo.x-q0.x,avg:Math.sqrt(s0*a),x:lo.x,cost:v0/lo.x,net:(v0-net)/lo.x,pnl:pnl(a),vs:vs(a)};
   r.up={sold:q0.x,avg:Math.sqrt(s0*b),y:hi.y,net:q0.x?Math.sqrt(s0*b)+net/q0.x:0,pnl:pnl(b),vs:vs(b)}}
  return r}
};
