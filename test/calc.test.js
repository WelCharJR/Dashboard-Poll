const fs=require('fs'),assert=require('assert');
const ler=f=>fs.readFileSync(require('path').join(__dirname,'../src',f),'utf8');
const C=new Function(ler('calc.js')+';return Calc')();
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),a+' != '+b);
const d={full:0,a:2800,b:3600,p0:3200,p:2700,v0:10000,date:'2026-11-16',fees:420,cost:15,vol:.6,days:30};
const r=C.run(d,'2026-12-31');
near(r.V(3200),10000);near(r.days,45);
// preço médio por simulação passo a passo, independente da fórmula fechada
const walk=(from,to)=>{let x=0,y=0,N=200000,p=from,q=C.amounts(r.L,p,2800,3600);for(let i=1;i<=N;i++){const P=from+(to-from)*i/N,z=C.amounts(r.L,P,2800,3600);const dx=Math.abs(z.x-q.x);x+=dx;y+=dx*(P+p)/2;q=z;p=P}return[x,y/x]};
let [x,av]=walk(3200,2800);near(x,r.down.bought,1e-5);near(av,r.down.avg,1e-5);
[x,av]=walk(3200,3600);near(x,r.up.sold,1e-5);near(av,r.up.avg,1e-5);
// saldo fecha
near(r.q0.y,r.down.bought*r.down.avg);near(r.up.y,r.q0.y+r.up.sold*r.up.avg);
// custo líquido é o preço de empate abaixo/segurando
near(r.down.x*r.down.net+405,10000);
// v2: IL clássica 2√k/(1+k)-1, LVR σ²/8
const f=C.run({...d,full:1,p:6400},'2026-12-31');near(f.ilPct,2*Math.sqrt(2)/3-1);near(f.lvr/f.value,.36/8);near(f.eff,1);
// LVR contra derivada segunda numérica
const g=C.run({...d,p:3100},'2026-12-31'),e=1,g2=(g.V(3101)-2*g.V(3100)+g.V(3099));near(g.lvr,-.5*.36*3100**2*g2,1e-3);
// volBE: taxas anuais = LVR nessa vol
near(g.lvr*(g.volBE/.6)**2,g.daily*365);
near(r.pnl(r.be),0,1e-4);near(r.vs(r.beLo),0,1e-4);near(r.vs(r.beHi),0,1e-4);
near(C.probIn(100,0,Infinity,.6,30),1);near(C.cdf(1.96),.975,1e-4);
// entrada fora da faixa
const o=C.run({...d,p0:4000},'2026-12-31');near(o.q0.x,0);near(o.down.avg,Math.sqrt(2800*3600));near(o.V(4000),10000);
// recuperação: vender de P a T tem média = custo líquido
const T=r.down.net**2/2700;near(Math.sqrt(2700*T),r.down.net);
console.log('cálculos: ok');
{// previsão: no rendimento previsto, o necessário é exatamente o que existe hoje; o dobro pede o dobro de volume
 const a=require('assert'),C=new Function(require('fs').readFileSync(require('path').join(__dirname,'../src/calc.js'),'utf8')+';return Calc')();
 const m={L:10,others:990,fee:.003,hist:Array.from({length:60},(_,i)=>({lo:95,hi:105,v:1e6+(i%7)*1e4}))},f=C.forecast(100,80,125,m,.6,30),near=(x,y)=>a(Math.abs(x/y-1)<1e-9,x+' '+y);
 near(f.needV(f.est),f.V);near(f.needOthers(f.est),990);near(f.needV(2*f.est),2*f.V);near(f.est,f.V*.003*.01*f.stay*30);a(f.low<=f.est&&f.est<=f.high&&f.stay>0&&f.stay<1);
 near(f.past,m.hist.slice(-30).reduce((s,h)=>s+h.v,0)*.003*.01);near(C.forecast(100,80,125,{...m,paid:2},.6,30).past,20);
 a.equal(C.inside(90,110,200,300),0);a.equal(C.inside(90,110,50,300),1);near(C.inside(90,110,90,Math.sqrt(9900)),.5);near(C.forecast(100,0,Infinity,m,.6,30).stay,1);
 // liquidez exigida, recolocada na conta, devolve o alvo
 const T=f.est*1.5,g=C.forecast(100,80,125,{...m,others:f.needOthers(T)},.6,30);near(g.est,T);console.log('previsão: ok')}
{// preço de compra e várias movimentações
 const s=C.run({...d,pb:3600},'2026-12-31');near(s.pre,r.q0.x*(3200-3600));near(s.pnl(2700),r.pnl(2700)+s.pre);near(s.vs(2700),r.vs(2700));assert(s.be>r.be);
 // com o preço de compra igual ao da entrada nada muda
 near(C.run({...d,pb:3200},'2026-12-31').pnl(2700),r.pnl(2700));
 // um só depósito lido da blockchain dá o mesmo que informar à mão
 const ev=(p,L,fb=0,fq=0)=>{const z=C.amounts(Math.abs(L),p,2800,3600),k=Math.sign(L);return{t:0,p,x:z.x*k,y:z.y*k,fb,fq}},e1=C.entrada([ev(3200,r.L)]),u=C.run({...d,...e1,L:r.L},'2026-12-31');for(const P of[2500,3000,3900])near(u.pnl(P),r.pnl(P));near(u.down.avg,r.down.avg);near(u.up.avg,r.up.avg);near(u.down.net,r.down.net);near(u.vs(2700),r.vs(2700));
 // entra, dobra, retira um terço e saca taxas: o dinheiro fecha na mão
 const m=[ev(3200,10),ev(3000,20,.01,5),ev(3400,-10,0,0)],e=C.entrada(m),w=C.run({...d,...e,L:20,fees:e.col,cost:0,pb:0},'2026-12-31'),val=(p,L)=>C.value(L,p,2800,3600);
 near(e.col,35);near(w.pnl(3100),val(3100,20)+val(3400,10)+35-val(3200,10)-val(3000,20));near(w.vs(3100),val(3100,20)+35-(m.reduce((a,v)=>a+v.x,0)*3100+m.reduce((a,v)=>a+v.y,0)));
 const g=C.run({...d,...e,L:20,fees:e.col,cost:0,pb:4000},'2026-12-31');near(g.inv,4000*e.bx+(e.v0-e.bv));assert.throws(()=>C.entrada([]));console.log('entrada: ok')}
{// exemplo: cada pool cai na situação prevista, com preços subindo, caindo ou sem histórico
 const E=new Function('Calc',ler('exemplo.js')+';return Exemplo')(C),D=864e5,h=f=>Array.from({length:200},(_,i)=>[Math.floor(Date.now()/D)*D-(199-i)*D,f(i)]);
 for(const dias of[h(i=>100+25*Math.sin(i/22)),h(i=>100+25*Math.cos(i/22)),[]])for(const x of E.LISTA){const p=dias.at(-1)?.[1]||100,z=E.pool(x,dias,p,.6),q=C.run({...z,p},'2027-01-01');
  assert(z.fees>=0&&z.hist.every(v=>Number.isFinite(v.pnl)));if(x.tipo==='in')assert.equal(q.state,'in');if(!dias.length&&['below','above'].includes(x.tipo))assert.equal(q.state,x.tipo)}
 console.log('exemplo: ok')}
