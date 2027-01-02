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
{// remontar: a troca deixa exatamente o que a nova faixa pede e nenhum dinheiro some
 const P=3000,ok=(x,y,a,b,T)=>{const t=C.troca(x,y,P,a,b,T),L=t.total/C.value(1,P,a,b),u=C.amounts(L,P,a,b);near(t.x,u.x);near(t.y,u.y);const k=t.lado==='compra'?1:t.lado==='venda'?-1:0,X=x+k*t.qx,Y=y+t.mais-k*t.qy;
   assert(X>=t.x-1.01e-3*(x*P+y+t.mais)/P&&Y>=t.y-.002*(x*P+y+t.mais));near(X*P+Y+t.custo,x*P+y+t.mais);near(t.x*P+t.y+t.sx*P+t.sy+t.custo,x*P+y+t.mais,2e-3);return t};
 // só token para uma faixa em volta: vende perto da metade; faixa em volta para outra em volta: nada a trocar
 let t=ok(2,0,P/1.2,P*1.2);assert.equal(t.lado,'venda');near(t.qx,1,.002);near(t.sx+t.sy,0);
 t=ok(1,3000,P/1.5,P*1.5);assert.equal(t.lado,'');near(t.custo,0);
 t=ok(0,6000,P/1.2,P*1.2);assert.equal(t.lado,'compra');near(t.qx,1,.003);
 // abaixo do preço só aceita a cotação; acima, só o token
 t=ok(1,1000,2000,P);near(t.x,0);assert.equal(t.lado,'venda');near(t.qx,1);t=ok(1,1000,P,4000);near(t.y,0);near(t.qy,1000);t=ok(1,0,P,4000);assert.equal(t.lado,'');
 // dinheiro novo e parte do dinheiro
 t=ok(1,0,P/1.2,P*1.2,6000);near(t.mais,3000);assert.equal(t.lado,'');t=ok(2,0,P/1.2,P*1.2,3000);near(t.total,3000);near(t.qy,1500);near(t.sx,1.5-1500/.997/3000);t=ok(3,3000,P/1.2,P*1.2,4000);assert.equal(t.lado,'');near(t.sx*P+t.sy,8000);
 for(let i=0;i<400;i++){const r=()=>Math.random();ok(r()*3,r()*9000,P*(.5+r()*.7),P*(1.25+r()),r()<.5?0:r()*2e4)}
 // previsão: com o dinheiro pedido, a estimativa chega na meta
 const m={L:10,others:990,fee:.003,hist:Array.from({length:30},()=>({lo:95,hi:105,v:1e6}))},f=C.forecast(100,80,125,m,.6,30);near(f.needL(f.est),10);near(C.forecast(100,80,125,{...m,L:f.needL(f.est*3)},.6,30).est,f.est*3);assert.equal(f.needL(f.est*1e4),Infinity);console.log('remontar: ok')}
{// exemplo: cada pool cai na situação prevista, com preços subindo, caindo ou sem histórico
 const E=new Function('Calc',ler('exemplo.js')+';return Exemplo')(C),D=864e5,h=f=>Array.from({length:200},(_,i)=>[Math.floor(Date.now()/D)*D-(199-i)*D,f(i)]);
 for(const dias of[h(i=>100+25*Math.sin(i/22)),h(i=>100+25*Math.cos(i/22)),[]])for(const x of E.LISTA){const p=dias.at(-1)?.[1]||100,z=E.pool(x,dias,p,.6),q=C.run({...z,p},'2027-01-01');
  assert(z.fees>=0&&z.hist.every(v=>Number.isFinite(v.pnl)));if(x.tipo==='in')assert.equal(q.state,'in');if(!dias.length&&['below','above'].includes(x.tipo))assert.equal(q.state,x.tipo)}
 console.log('exemplo: ok')}

{// chance de encostar numa borda em algum momento, contra sorteio com muitos caminhos curtos
 let s=7;const rnd=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296},g=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd()),n=300,N=6000,sd=.6*Math.sqrt(30/365/n);
 for(const k of[1.15,1/1.15,1.4]){const m=Math.log(k);let t=0;for(let i=0;i<N;i++){let x=0,q=1;for(let j=0;j<n;j++){const o=x;x+=sd*g()-sd*sd/2;if(m>0?x>=m:x<=m){q=0;break}q*=1-Math.exp(-2*(o-m)*(x-m)/sd/sd)}t+=1-q}near(C.toca(100,100*k,.6,30),t/N,.02)}
 assert(C.toca(100,120,.6,30)>C.probIn(100,120,Infinity,.6,30));near(C.toca(100,100.0001,.6,30),1,.01);
 // taxas a receber no token mudam com o preço; tempo exato manda no ritmo diário
 const f=C.run({...d,fb:.05,dias:.5},'2026-12-31');near(f.pnl(2700),r.pnl(2700));near(f.pnl(2000)-r.pnl(2000),-.05*700);near(f.daily,840);near((f.down.x+.05)*f.down.net+405-.05*2700,10000);console.log('chances e taxas: ok')}

{// estratégias. Se o preço só oscila, o valor médio da posição no fim é o de hoje menos o risco: confere contra integração numérica
 const media=(P,a,b,L,vol,T)=>{const s=vol*Math.sqrt(T/365),N=40000;let e=0;for(let i=0;i<N;i++){const z=-8+16*(i+.5)/N;e+=C.value(L,P*Math.exp(s*z-s*s/2),a,b)*Math.exp(-z*z/2)*.3989422804*16/N}return e};
 for(const[P,a,b,vol,T]of[[100,90,112,.6,30],[100,70,140,.9,90],[88,90,112,.6,30],[120,90,112,.5,60],[100,0,Infinity,.8,90],[100,95,105,.3,7]]){const v=C.value(50,P,a,b),k=C.risco(P,a,b,50,vol,T);near((v-k)/v,media(P,a,b,50,vol,T)/v,6e-5);assert(Math.abs(k/(v-media(P,a,b,50,vol,T))-1)<.02,P+' '+a+' '+k)}
 near(C.tempo(100,0,Infinity,.6,30).stay,1);
 // história com preço parado: só taxas; com salto para fora: esperar não rende, remontar volta a render e paga o custo
 const d=(c,v=1000)=>({lo:c*.999,hi:c*1.001,c,v}),m={L:1,others:999,fee:.003,hist:Array.from({length:31},()=>d(100))},L=1000/C.value(1,100,100/1.1,110);
 let z=C.passado(m,1000,.1,0);assert.equal(z.n,0);near(z.fim,30*1000*.003*L/(999+L));near(z.dentro,1);near(z.fimSegura,0);
 const g={...m,hist:[...Array(11).fill(d(100)),...Array(20).fill(d(130))]},e=C.passado(g,1000,.1,Infinity),r=C.passado(g,1000,.1,0,2),t=C.passado(g,1000,.1,3,2);
 near(e.taxas,10*3*L/(999+L));assert.deepEqual([e.n,r.n,t.n],[0,1,1]);const x=C.value(L,130,100/1.1,110),q=C.troca(0,x,130,130/1.1,143),L2=(q.total-2)/C.value(1,130,130/1.1,143);near(r.taxas,10*3*L/(999+L)+19*3*L2/(999+L2));near(t.taxas,10*3*L/(999+L)+16*3*L2/(999+L2));near(r.custo,x-q.total+2);near(r.serie.at(-1),q.total-2+r.taxas);
 // reinvestir: o valor recomendado bate todos os outros por busca direta
 const V=10000,tx=.001,G=3,ano=D=>{let v=V,t=0;for(;t+D<=3650;t+=D)v+=v*tx*D-G*v/V;return v};const u=C.reinvestir(V,tx,G,0);let bom=0,bd=0;for(let D=1;D<200;D+=.5){const k=ano(D)*(1+0);const a=Math.pow(k/V,1/(Math.floor(3650/D)*D));if(a>bom){bom=a;bd=D}}assert(Math.abs(Math.log(bd/u.dias))<.12,bd+' '+u.dias);assert(u.ganho>0&&C.reinvestir(100,.0005,5).ganho<=0);
 // duas faixas: a troca deixa a soma das duas
 const P=3000,u1=C.amounts(.3*6000/C.value(1,P,P/1.08,P*1.08),P,P/1.08,P*1.08),u2=C.amounts(.7*6000/C.value(1,P,P/1.5,P*1.4),P,P/1.5,P*1.4),s={x:u1.x+u2.x,y:u1.y+u2.y},w=C.troca(2,0,P,0,0,0,.003,s);near(w.x/w.y,s.x/s.y);near(w.total+w.custo,6000);console.log('estratégias: ok')}
