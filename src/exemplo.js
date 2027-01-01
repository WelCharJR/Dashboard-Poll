// Carteira de exemplo: preços reais do passado, valores e taxas inventados. Nunca é salva no aparelho.
const Exemplo=(()=>{
 const DIA=864e5,iso=t=>{const d=new Date(t+DIA/2);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')},r=(v,k=3)=>+v.toPrecision(k);
 // apr: taxas ao ano enquanto o preço está na faixa; pb: preço de compra em relação ao da entrada; m: pool real usada na previsão
 const LISTA=[
  {id:'ex-eth',base:'WETH',quote:'USDC',tipo:'in',v0:10000,apr:.42,pb:.88,m:{src:'eth3',pool:'0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640',fee:.05,d:[6,18],inv:true}},
  {id:'ex-sol',base:'SOL',quote:'USDC',tipo:'below',v0:4000,apr:.35,pb:0,m:{src:'orca',pool:'Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE',fee:.04,d:[9,6],inv:false}},
  {id:'ex-btc',base:'WBTC',quote:'USDC',tipo:'above',v0:7500,apr:.24,aviso:1,m:{src:'eth3',pool:'0x99ac8ca7087fa4a2a1fb6357269965a2014abc35',fee:.3,d:[8,6],inv:false}},
  {id:'ex-par',base:'WBTC',quote:'WETH',tipo:'in',v0:1.2,apr:.09,pb:0,m:{src:'eth3',pool:'0xcbcdf9626bc03e24f779434178a73a0b4bad62ed',fee:.3,d:[8,18],inv:false}},
  {id:'ex-bnb',base:'WBNB',quote:'USDT',tipo:'full',v0:2500,apr:.02,pb:1.15,m:{src:'bscp',pool:'0x36696169c63e42cd08ce11f5deebbcebae652050',fee:.05,d:[18,18],inv:true}}];
 // dias: [[início do dia, preço]], do mais antigo ao mais novo; o último é hoje
 function pool(x,dias,p,vol){
  const u=dias.slice(-121,-25),far=x.tipo==='below'?1:x.tipo==='above'?-1:0;
  // dia de entrada: o que deixa o preço de hoje cerca de 20% longe, ou o mais parecido com o de hoje
  const alvo=z=>Math.abs(Math.log(z[1]/p)-far*.2);
  let e=u.length?u.reduce((a,z)=>alvo(z)<alvo(a)?z:a):null;
  const o=e?e[1]:p*(far>0?1.25:far<0?.8:.98);let i=e?dias.indexOf(e):0;if(!e)dias=[[Date.now()-45*DIA-DIA/2,o],[Date.now(),p]];
  let a=o/1.12,b=o*1.12;if(far>0&&p*1.03<o*.98)a=Math.max(a,p*1.03);if(far<0&&p/1.03>o*1.02)b=Math.min(b,p/1.03);if(!far){const w=Math.max(.15,Math.abs(Math.log(o/p))*1.6);a=o/(1+w);b=o*(1+w)}
  const full=x.tipo==='full',d={id:x.id,at:Date.now(),base:x.base,quote:x.quote,full:full?1:0,a:full?0:r(a),b:full?0:r(b),p0:o,p,v0:x.v0,date:iso(dias[i][0]),fees:0,cost:0,vol:vol||.6,days:30,src:'',pid:'',col:0,obs:0,ib:0,iq:0,pb:x.pb?r(o*x.pb,4):0,pbk:x.aviso?0:1,hist:[]};
  for(;i<dias.length-1;i++){const[t,v]=dias[i],q={...d,p:v};if(full||v>d.a&&v<d.b)q.fees=d.fees+=x.v0*x.apr/365;const c=Calc.run(q,iso(t));d.hist.push({d:iso(t),p:v,f:q.fees,v:c.value,pnl:c.pnl(v),vh:c.vs(v)})}
  return d}
 const mercado=(id,p)=>{const m=LISTA.find(x=>x.id===id)?.m;return m&&{...m,p,dec:(m.d[0]+m.d[1])/2}};
 // sem internet, usa preços aproximados só para o exemplo abrir
 const RES={'ex-eth':3000,'ex-sol':130,'ex-btc':90000,'ex-par':30,'ex-bnb':850};
 async function montar(){if(!Precos.ready)try{await Precos.book()}catch{}
  return Promise.all(LISTA.map(async x=>{let h=[];try{h=await Precos.days(x.base,x.quote)||[]}catch{}return pool(x,h,Precos.price(x.base,x.quote)||h.at(-1)?.[1]||RES[x.id],Precos.vol(h))}))}
 return{montar,mercado,pool,LISTA,tem:id=>LISTA.some(x=>x.id===id)}
})();
