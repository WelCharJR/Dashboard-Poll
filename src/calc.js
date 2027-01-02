// Motor de cálculo: sem DOM, testado separadamente.
const Calc={
 amounts(L,P,a,b){const s=Math.sqrt(Math.min(Math.max(P,a),b));return{x:L*(1/s-1/Math.sqrt(b)),y:L*(s-Math.sqrt(a))}},
 value(L,P,a,b){const q=Calc.amounts(L,P,a,b);return q.x*P+q.y},
 cdf(z){const t=1/(1+.2316419*Math.abs(z)),d=Math.exp(-z*z/2)*.3989422804*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-d:d},
 probIn(P,a,b,vol,days){const s=vol*Math.sqrt(days/365),z=k=>k===Infinity?1:k<=0?0:Calc.cdf((Math.log(k/P)+s*s/2)/s);return z(b)-z(a)},
 // chance de o preço encostar em k em algum momento do prazo, e não só de estar além dele no fim
 toca(P,k,vol,days){const s=vol*Math.sqrt(days/365),m=Math.log(k/P),g=m<0?1:-1;if(!m)return 1;return Math.min(1,Calc.cdf((g*m+g*s*s/2)/s)+Math.exp(-m)*Calc.cdf((g*m-g*s*s/2)/s))},
 root(f,lo,hi){let A=f(lo),B=f(hi);if(!(A*B<0))return null;for(let i=0;i<120;i++){const m=Math.sqrt(lo*hi),v=f(m);if(v*A>0)lo=m;else hi=m}return Math.sqrt(lo*hi)},
 // erro típico ao prever a semana seguinte: 5 pools, 5 semanas cada (dez/2026); metade dos casos ficou dentro dele
 ERRO:1.6,
 // parte do dia em que o preço esteve na faixa, pela mínima e máxima do dia
 inside(lo,hi,a,b){if(!(hi>lo*1.000001))return lo>=a&&lo<=b?1:0;const x=Math.max(lo,a),y=Math.min(hi,b);return y>x?Math.log(y/x)/Math.log(hi/lo):0},
 // média no prazo, com o preço partindo de P e só oscilando: parte do tempo na faixa e raiz do preço enquanto está nela
 tempo(P,a,b,vol,days){let stay=0,raiz=0;const N=48,z=k=>k===Infinity?40:k<=0?-40:Math.log(k/P);for(let i=0;i<N;i++){const u=(i+.5)/N,s=vol*Math.sqrt(u*u*days/365),f=2*u/N;stay+=f*(Calc.cdf((z(b)+s*s/2)/s)-Calc.cdf((z(a)+s*s/2)/s));raiz+=f*Math.sqrt(P)*Math.exp(-s*s/8)*(Calc.cdf(z(b)/s)-Calc.cdf(z(a)/s))}return{stay,raiz}},
 // custo esperado do risco (LVR) no prazo, só enquanto o preço está na faixa
 risco:(P,a,b,L,vol,days)=>vol*vol*L*Calc.tempo(P,a,b,vol,days).raiz/4*days/365,
 // uma faixa a–b com o dinheiro M: taxas, risco e o que sobra. baixo e alto: com as taxas 1,6 vez menores ou maiores
 plano(P,a,b,m,vol,days,M){const L=M/Calc.value(1,P,a,b),f=Calc.forecast(P,a,b,{...m,L},vol,days),risco=Calc.risco(P,a,b,L,vol,days);return{a,b,L,M,taxas:f.est,stay:f.stay,risco,saldo:f.est-risco,baixo:f.low-risco,alto:f.high-risco}},
 // refaz os últimos dias com uma faixa de largura w em volta do preço. espera: dias seguidos fechando fora antes de remontar (Infinity = nunca); rede: custo fixo de cada vez
 passado(m,M,w,espera,rede=0){const h=m.hist.filter(z=>z.c>0),d30=m.hist.slice(-30),V=d30.reduce((s,z)=>s+z.v,0)||1,tx=(v,L)=>m.paid?v*m.paid/V*L*(m.others+m.L)/(m.others+L):v*m.fee*L/(m.others+L),fx=p=>w?[p/(1+w),p*(1+w)]:[0,Infinity];
  let[a,b]=fx(h[0].c),L=M/Calc.value(1,h[0].c,a,b),taxas=0,custo=0,n=0,fora=0,dentro=0;const q0=Calc.amounts(L,h[0].c,a,b),serie=[M],segura=[M];
  for(const z of h.slice(1)){const i=Calc.inside(z.lo,z.hi,a,b);dentro+=i;taxas+=tx(z.v,L)*i;fora=z.c<=a||z.c>=b?fora+1:0;
   if(fora>espera){const q=Calc.amounts(L,z.c,a,b),antes=q.x*z.c+q.y;[a,b]=fx(z.c);const t=Calc.troca(q.x,q.y,z.c,a,b);if(t.total>rede){L=(t.total-rede)/Calc.value(1,z.c,a,b);custo+=antes-t.total+rede;n++}fora=0}
   serie.push(Calc.value(L,z.c,a,b)+taxas);segura.push(q0.x*z.c+q0.y)}
  return{serie,segura,taxas,custo,n,dias:h.length-1,dentro:dentro/(h.length-1||1),fim:serie.at(-1)-M,fimSegura:segura.at(-1)-M}},
 // reinvestir: V rende r por dia e cada vez custa G. Juntar √(2GV) equilibra o que se perde esperando e o que se gasta
 reinvestir(V,r,G,f=.0015){const junta=Math.sqrt(2*G*V),dias=Math.max(1,junta/(V*r));let v=V,t=0;for(;t+dias<=365;t+=dias)v+=Math.max(0,v*r*dias*(1-f)-G);return{junta:Math.max(junta,V*r),dias,vezes:Math.floor(365/dias),ganho:v+v*r*(365-t)-V*(1+r*365)}},
 // previsão de taxas: m={L minha, others liquidez dos demais, fee, paid taxa real por unidade de liquidez em 30 dias (se houver), hist:[{lo,hi,v}] do mais antigo ao mais novo, v na moeda da cotação}
 forecast(P,a,b,m,vol,days){
  const mean=x=>x.reduce((s,v)=>s+v,0)/(x.length||1),last=m.hist.slice(-30),V=mean(m.hist.slice(-7).map(h=>h.v)),share=m.L/(m.L+m.others),k=m.fee;
  const stay=Calc.tempo(P,a,b,vol,days).stay;
  const per=v=>v*k*share*stay*days,was=last,inn=was.map(h=>Calc.inside(h.lo,h.hi,a,b));
  return{V,share,stay,est:per(V),low:per(V)/Calc.ERRO,high:per(V)*Calc.ERRO,pastDays:was.length,past:was.reduce((s,h,i)=>s+h.v*inn[i],0)*(m.paid?m.paid*m.L/(was.reduce((s,h)=>s+h.v,0)||1):k*share),pastIn:mean(inn),
   // o que precisa se manter para render T no período
   needV:T=>T/(k*share*stay*days),needOthers:T=>m.L*(V*k*stay*days/T-1),needL:T=>{const q=T/(V*k*stay*days);return q<1?m.others*q/(1-q):Infinity}}},
 // para montar a faixa a–b tendo x e y em mãos: quanto de cada ela pede e quanto trocar. T: total que se quer pôr (sem ele, tudo);
 // o que faltar entra na moeda da cotação. f: custo de trocar. u: a proporção pedida, quando não é a de uma faixa só
 troca(x,y,P,a,b,T=0,f=.003,u=Calc.amounts(1,P,a,b)){const s=u.x*P/(u.x*P+u.y),mais=T>0?Math.max(0,T-x*P-y):0,Y=y+mais,W=x*P+Y,g=s*W-x*P;
  let S=g>0?g/(1-f+s*f):g/(1-s*f),tot=W-f*Math.abs(S);if(T>0&&T<tot){tot=T;const dx=s*T-x*P,dy=(1-s)*T-Y;S=dx>0?dx/(1-f):dy>0?-dy/(1-f):0}
  if(Math.abs(S)<W*.001)S=0;const A=Math.abs(S),X=s*tot/P,Z=(1-s)*tot;
  // qx e qy: o que muda de mão na troca, já com o custo
  return{x:X,y:Z,total:tot,mais,lado:S>0?'compra':S<0?'venda':'',qx:S>0?S*(1-f)/P:A/P,qy:S>0?S:A*(1-f),custo:f*A,sx:Math.max(0,x+(S>0?S*(1-f):S)/P-X),sy:Math.max(0,Y-(S>0?S:S*(1-f))-Z)}},
 // junta as movimentações da posição: o que entrou, o que saiu e as taxas já sacadas, cada uma ao preço do momento
 entrada(ev){const o={v0:0,out:0,x0:0,y0:0,bx:0,bv:0,col:0,ne:0};for(const e of ev){const X=Math.max(0,e.x),Y=Math.max(0,e.y),sx=Math.max(0,-e.x),sy=Math.max(0,-e.y);o.v0+=X*e.p+Y;o.out+=sx*e.p+sy;o.x0+=e.x;o.y0+=e.y;o.bx+=X;o.bv+=X*e.p;o.col+=e.fb*e.p+e.fq;if(e.x||e.y)o.ne++}
  const i=ev.find(e=>e.x>0||e.y>0);if(!i||!(o.v0>0))throw Error('sem depósito');o.t=i.t;o.p0=o.bx>0?o.bv/o.bx:i.p;return o},
 run(d,today){
  const a=d.full?0:d.a,b=d.full?Infinity:d.b,{p0,p,v0,fees,cost}=d,net=fees-cost,real=d.L>0,out=real?d.out||0:0;
  const L=real?d.L:v0/Calc.value(1,p0,a,b),q0=real?{x:d.x0,y:d.y0}:Calc.amounts(L,p0,a,b),q=Calc.amounts(L,p,a,b);
  // pre: quanto os tokens já tinham subido ou caído entre a compra e a entrada; inv: o que saiu do bolso
  const bx=real?d.bx:q0.x,pre=d.pb>0?(real?d.bv:q0.x*p0)-d.pb*bx:0,inv=v0-pre;
  // fb: taxas ainda por receber no token; elas sobem e descem com o preço
  const fb=d.fb||0,N=P=>net+fb*(P-p),V=P=>Calc.value(L,P,a,b),H=P=>q0.x*P+q0.y,pnl=P=>V(P)+out+N(P)-inv,held=P=>H(P)+out-inv,vs=P=>V(P)+N(P)-H(P);
  // dias: tempo exato, quando se sabe a hora em que começou
  const days=d.dias||Math.max(1,Math.round((Date.parse(today)-Date.parse(d.date))/864e5)||1),daily=fees/days;
  const ps=Math.min(Math.max(p,a),b),lvr=d.vol**2*L*Math.sqrt(ps)/4;
  const r={a,b,L,q0,q,bx,pre,inv,out,held,V,H,pnl,vs,net,days,daily,apr:fees/v0/days*365,value:V(p),il:V(p)-H(p),ilPct:V(p)/H(p)-1,
   state:p<=a?'below':p>=b?'above':'in',eff:L/(v0/(2*Math.sqrt(p0))),lvr,volBE:Math.sqrt(4*daily*365/(L*Math.sqrt(ps))),
   be:Calc.root(pnl,p0*1e-9,p0*1e6),beLo:Calc.root(vs,p0*1e-9,p0),beHi:Calc.root(vs,p0,p0*1e6)};
  if(!d.full){const s0=Math.min(Math.max(p0,a),b),lo=Calc.amounts(L,a,a,b),hi=Calc.amounts(L,b,a,b);
   r.down={bought:lo.x-q0.x,avg:real&&lo.x>q0.x?q0.y/(lo.x-q0.x):Math.sqrt(s0*a),x:lo.x,cost:v0/lo.x,net:(inv-out-net+fb*p)/(lo.x+fb),pnl:pnl(a),vs:vs(a)};
   r.up={sold:q0.x,avg:real&&q0.x>0?(hi.y-q0.y)/q0.x:Math.sqrt(s0*b),y:hi.y,pnl:pnl(b),vs:vs(b)}}
  return r}
};
