// Motor de cálculo: sem DOM, testado separadamente.
const Calc={
 amounts(L,P,a,b){const s=Math.sqrt(Math.min(Math.max(P,a),b));return{x:L*(1/s-1/Math.sqrt(b)),y:L*(s-Math.sqrt(a))}},
 value(L,P,a,b){const q=Calc.amounts(L,P,a,b);return q.x*P+q.y},
 cdf(z){const t=1/(1+.2316419*Math.abs(z)),d=Math.exp(-z*z/2)*.3989422804*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-d:d},
 probIn(P,a,b,vol,days){const s=vol*Math.sqrt(days/365),z=k=>k===Infinity?1:k<=0?0:Calc.cdf((Math.log(k/P)+s*s/2)/s);return z(b)-z(a)},
 root(f,lo,hi){let A=f(lo),B=f(hi);if(!(A*B<0))return null;for(let i=0;i<120;i++){const m=Math.sqrt(lo*hi),v=f(m);if(v*A>0)lo=m;else hi=m}return Math.sqrt(lo*hi)},
 // erro típico ao prever a semana seguinte: 5 pools, 5 semanas cada (dez/2026); metade dos casos ficou dentro dele
 ERRO:1.6,
 // parte do dia em que o preço esteve na faixa, pela mínima e máxima do dia
 inside(lo,hi,a,b){if(!(hi>lo*1.000001))return lo>=a&&lo<=b?1:0;const x=Math.max(lo,a),y=Math.min(hi,b);return y>x?Math.log(y/x)/Math.log(hi/lo):0},
 // previsão de taxas: m={L minha, others liquidez dos demais, fee, paid taxa real por unidade de liquidez em 30 dias (se houver), hist:[{lo,hi,v}] do mais antigo ao mais novo, v na moeda da cotação}
 forecast(P,a,b,m,vol,days){
  const mean=x=>x.reduce((s,v)=>s+v,0)/(x.length||1),last=m.hist.slice(-30),V=mean(m.hist.slice(-7).map(h=>h.v)),share=m.L/(m.L+m.others),k=m.fee;
  let stay=0;for(let i=0;i<24;i++)stay+=Calc.probIn(P,a,b,vol,(i+.5)/24*days)/24;
  const per=v=>v*k*share*stay*days,was=last,inn=was.map(h=>Calc.inside(h.lo,h.hi,a,b));
  return{V,share,stay,est:per(V),low:per(V)/Calc.ERRO,high:per(V)*Calc.ERRO,pastDays:was.length,past:was.reduce((s,h,i)=>s+h.v*inn[i],0)*(m.paid?m.paid*m.L/(was.reduce((s,h)=>s+h.v,0)||1):k*share),pastIn:mean(inn),
   // o que precisa se manter para render T no período
   needV:T=>T/(k*share*stay*days),needOthers:T=>m.L*(V*k*stay*days/T-1)}},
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
