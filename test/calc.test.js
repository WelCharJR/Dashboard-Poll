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
