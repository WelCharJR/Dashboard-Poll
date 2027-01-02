// Preços públicos da Binance: uma leitura geral e depois atualização contínua.
const Precos=(()=>{
 const API='https://data-api.binance.vision/api/v3/',WSS='wss://data-stream.binance.vision/stream?streams=';
 const ALIAS={WETH:'ETH',WBTC:'BTC',CBBTC:'BTC','USDC.E':'USDC','USDT.E':'USDT',USDT0:'USDT',USD:'USDT',WSOL:'SOL',WBNB:'BNB',WPOL:'POL',MATIC:'POL',WMATIC:'POL',WAVAX:'AVAX'};
 const sym=s=>{s=String(s).trim().toUpperCase();return ALIAS[s]||s},PX=new Map();let ws=null,wsKey='',last=0,retry=0,cb=()=>{},want=[];
 // perna = [símbolo, invertido]
 const leg=(b,q)=>b===q?[]:PX.has(b+q)?[[b+q,0]]:PX.has(q+b)?[[q+b,1]]:null;
 function path(b,q){b=sym(b);q=sym(q);if(!b||!q)return null;const d=leg(b,q);if(d)return d;for(const m of['USDT','USDC','BTC']){const x=leg(b,m),y=leg(m,q);if(x&&y)return[...x,...y]}return null}
 function price(b,q){const r=path(b,q);if(!r)return 0;let v=1;for(const[s,i]of r){const k=PX.get(s);v*=i?1/k:k}return v}
 const get=async u=>{const r=await fetch(API+u,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return r.json()};
 async function book(){for(const t of await get('ticker/bookTicker'))if(+t.bidPrice>0&&+t.askPrice>0)PX.set(t.symbol,(+t.bidPrice+ +t.askPrice)/2);last=Date.now()}
 function watch(pairs){want=pairs;const need=new Set();for(const[b,q]of pairs)for(const[s]of path(b,q)||[])need.add(s);
  const k=[...need].sort().join();if(k===wsKey&&ws&&ws.readyState<2)return;wsKey=k;const old=ws;ws=null;old?.close();if(!k)return;
  const w=ws=new WebSocket(WSS+[...need].map(s=>s.toLowerCase()+'@miniTicker').join('/'));
  w.onmessage=e=>{const d=JSON.parse(e.data).data;if(!(+d?.c>0))return;PX.set(d.s,+d.c);last=Date.now();retry=0;cb()};
  w.onclose=()=>{if(ws!==w)return;ws=null;setTimeout(()=>{if(!ws)watch(want)},Math.min(30000,1000*2**retry++))}}
 const mem=new Map();
 // fechamentos diários do par, do mais antigo ao mais novo: [[início do dia, preço]]
 async function days(b,q){const r=path(b,q);if(!r?.length)return null;const k=sym(b)+sym(q);if(mem.has(k))return mem.get(k);
  const a=await Promise.all(r.map(([s])=>get(`klines?symbol=${encodeURIComponent(s)}&interval=1d&limit=1000`))),maps=a.map(z=>new Map(z.map(x=>[x[0],+x[4]])));
  const o=a[0].map(x=>{let v=1;for(let i=0;i<r.length;i++){const c=maps[i].get(x[0]);if(!c)return null;v*=r[i][1]?1/c:c}return[x[0],v]}).filter(Boolean);mem.set(k,o);return o}
 // preço do par em um minuto do passado
 async function em(b,q,t){const r=path(b,q);if(!r)throw Error('sem preço');let v=1;for(const[s,i]of r){const k=await get(`klines?symbol=${encodeURIComponent(s)}&interval=1m&startTime=${Math.floor(t/6e4)*6e4}&limit=1`);if(!(k[0]&&Math.abs(k[0][0]-t)<36e5))throw Error('sem preço');v*=i?1/+k[0][4]:+k[0][4]}return v}
 // volatilidade anual pelos últimos 30 dias fechados
 function vol(d){const c=(d||[]).slice(-32,-1).map(x=>x[1]);if(c.length<10)return 0;const l=c.slice(1).map((v,i)=>Math.log(v/c[i])),m=l.reduce((a,v)=>a+v,0)/l.length;return Math.sqrt(l.reduce((a,v)=>a+(v-m)**2,0)/(l.length-1)*365)}
 // negociações diárias de uma pool (GeckoTerminal), na nossa orientação: [{d, lo, hi, v, c: fechamento}] só com dias fechados
 const GT={eth:'eth',arb:'arbitrum',base:'base',pol:'polygon_pos',op:'optimism',bsc:'bsc',sol:'solana'},vm=new Map();
 function giro(list,P){const c=list[0]?.[4];if(!(c>0))return[];const inv=Math.abs(Math.log(c/P))>Math.abs(Math.log(1/c/P)),hoje=Math.floor(Date.now()/864e5)*86400;
  // a fonte dá o volume na segunda moeda do par dela; se o par vier invertido, converte pelo preço do dia
  return list.filter(z=>z[0]<hoje&&z[4]>0).map(z=>inv?{d:z[0],lo:1/z[2],hi:1/z[3],v:z[5]/z[4],c:1/z[4]}:{d:z[0],lo:z[3],hi:z[2],v:z[5],c:z[4]}).reverse()}
 // o GeckoTerminal aceita poucas consultas por minuto: vai uma de cada vez, a pedida por último primeiro (é a tela aberta); no limite, a fila toda espera
 const fila=[],pend=new Map();let anda=false,livre=0;
 function gecko(path){let x=pend.get(path);if(x){const i=fila.indexOf(x);if(i>=0)fila.push(...fila.splice(i,1))}else{x={path,n:0};x.p=new Promise((a,b)=>{x.ok=a;x.no=b});pend.set(path,x);fila.push(x);atende()}return x.p}
 async function atende(){if(anda)return;anda=true;while(fila.length){const w=livre-Date.now();if(w>0){await new Promise(z=>setTimeout(z,Math.min(w,1000)));continue}
  const x=fila.pop(),r=await fetch('https://api.geckoterminal.com/api/v2/'+x.path,{signal:AbortSignal.timeout(12000)}).catch(()=>null),j=r?.ok?await r.json().catch(()=>null):null;
  if(j||r?.status===404){pend.delete(x.path);x.ok(j);continue}if(++x.n>4||!navigator.onLine){pend.delete(x.path);x.no(Error('fonte'));continue}livre=Date.now()+15000;fila.push(x)}anda=false}
 async function volume(net,pool,P){const k=net+pool,m=vm.get(k);if(m&&Date.now()-m.t<9e5)return m.h;
  // só dias fechados: o que foi lido hoje vale até a virada do dia
  const hoje=Math.floor(Date.now()/864e5),K='pools-vol';let G={};try{G=JSON.parse(localStorage.getItem(K))||{}}catch{}if(G.dia!==hoje)G={dia:hoje};if(G[k]?.[0]?.length===5)return G[k].map(([d,lo,hi,v,c])=>({d,lo,hi,v,c}));const j=await gecko(`networks/${GT[net]}/pools/${pool}/ohlcv/day?limit=91&currency=token`);if(!j)return[];const h=giro(j.data.attributes.ohlcv_list,P);
  vm.set(k,{t:Date.now(),h});if(h.length)try{G[k]=h.map(z=>[z.d,z.lo,z.hi,z.v,z.c].map(x=>+x.toPrecision(10)));const A=JSON.parse(localStorage.getItem(K))||{};localStorage.setItem(K,JSON.stringify(A.dia===hoje?{...A,[k]:G[k]}:G))}catch{}return h}
 return{em,giro,volume,gecko,sym,path,price,book,watch,days,vol,on:f=>cb=f,get age(){return last?Date.now()-last:Infinity},get ready(){return PX.size>0}}
})();
