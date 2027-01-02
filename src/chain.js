// Leitura de posições na blockchain: só consultas públicas (eth_call), sem carteira e sem assinatura.
const Chain=(()=>{
 const M64=(1n<<64n)-1n,RC=[],ROT=[];{let r=1;for(let i=0;i<24;i++){let c=0n;for(let j=0;j<7;j++){if(r&1)c|=1n<<BigInt((1<<j)-1);r=r&128?(r<<1)^0x171:r<<1}RC.push(c)}let x=1,y=0;for(let t=0;t<24;t++){ROT[x+5*y]=BigInt((t+1)*(t+2)/2%64);[x,y]=[y,(2*x+3*y)%5]}ROT[0]=0n}
 const rol=(v,n)=>n?((v<<n)|(v>>(64n-n)))&M64:v;
 function keccak(b){const s=Array(25).fill(0n),R=136,p=new Uint8Array(Math.ceil((b.length+1)/R)*R);p.set(b);p[b.length]^=1;p[p.length-1]^=128;
  for(let o=0;o<p.length;o+=R){for(let i=0;i<17;i++){let v=0n;for(let j=7;j>=0;j--)v=v<<8n|BigInt(p[o+i*8+j]);s[i]^=v}
   for(let k=0;k<24;k++){const C=[0,1,2,3,4].map(x=>s[x]^s[x+5]^s[x+10]^s[x+15]^s[x+20]);for(let x=0;x<5;x++){const d=C[(x+4)%5]^rol(C[(x+1)%5],1n);for(let y=0;y<25;y+=5)s[x+y]^=d}
    const B=[];for(let x=0;x<5;x++)for(let y=0;y<5;y++)B[y+5*((2*x+3*y)%5)]=rol(s[x+5*y],ROT[x+5*y]);for(let y=0;y<25;y+=5)for(let x=0;x<5;x++)s[x+y]=B[x+y]^(~B[(x+1)%5+y]&M64&B[(x+2)%5+y]);s[0]^=RC[k]}}
  let h='';for(let i=0;i<4;i++)for(let j=0;j<8;j++)h+=Number(s[i]>>BigInt(8*j)&255n).toString(16).padStart(2,'0');return h}
 const sel=f=>keccak(new TextEncoder().encode(f)).slice(0,8),hexB=h=>Uint8Array.from(h.match(/../g)||[],x=>parseInt(x,16));
 const w=v=>BigInt.asUintN(256,BigInt(v)).toString(16).padStart(64,'0'),word=(h,i)=>BigInt('0x'+(h.slice(2+i*64,66+i*64)||'0')),adr=v=>'0x'+BigInt.asUintN(160,v).toString(16).padStart(40,'0'),i24=v=>Number(BigInt.asIntN(24,v));
 const UNI='0xC36442b4a4522E871399CD717aBDD847Ab11FE88',CAKE='0x46A15B0b27311cedF172AB29E4f4766fbE7F4364';
 const N={eth:['Ethereum','ETH',['https://ethereum-rpc.publicnode.com','https://eth.drpc.org']],arb:['Arbitrum','ETH',['https://arbitrum-one-rpc.publicnode.com','https://arbitrum.drpc.org']],base:['Base','ETH',['https://base-rpc.publicnode.com','https://base.drpc.org']],pol:['Polygon','POL',['https://polygon-bor-rpc.publicnode.com','https://polygon.drpc.org']],op:['Optimism','ETH',['https://optimism-rpc.publicnode.com','https://optimism.drpc.org']],bsc:['BNB Chain','BNB',['https://bsc-rpc.publicnode.com','https://bsc.drpc.org']],sol:['Solana','SOL',['https://solana-rpc.publicnode.com']]};
 // servidores que guardam o passado da rede
 const ARC=Object.fromEntries(Object.entries({eth:['eth.drpc.org','eth-mainnet.public.blastapi.io','eth.api.pocket.network','mainnet.gateway.tenderly.co'],arb:['arbitrum-one.public.blastapi.io','arb-one.api.pocket.network','arb-pokt.nodies.app'],base:['mainnet.base.org','base-mainnet.public.blastapi.io','base.api.pocket.network','base.drpc.org'],pol:['polygon.drpc.org','poly.api.pocket.network','polygon.gateway.tenderly.co'],op:['mainnet.optimism.io','optimism.drpc.org','op.api.pocket.network'],bsc:['bsc-mainnet.public.blastapi.io','bsc.api.pocket.network']}).map(([k,v])=>[k,v.map(h=>'https://'+h)]));
 // alterna o primeiro servidor para não pesar sempre no mesmo
 let gira=0;const arc=net=>{const a=ARC[net],i=gira++%Math.min(2,a.length),o=[...a.slice(i),...a.slice(0,i)];return[...o,...o]};
 // v3: [gerente de posições]; v4: [gerente de posições, leitor de estado]
 const SRC={eth3:['eth','Uniswap v3',UNI],arb3:['arb','Uniswap v3',UNI],base3:['base','Uniswap v3','0x03a520b32C04BF3bEEf7BEb72E919cf822Ed34f1'],pol3:['pol','Uniswap v3',UNI],op3:['op','Uniswap v3',UNI],bsc3:['bsc','Uniswap v3','0x7b8A01B39D58278b5DE7e48c8449c9f4F5170613'],
  eth4:['eth','Uniswap v4','0xbd216513d74c8cf14cf4747e6aaa6420ff64ee9e','0x7ffe42c4a5deea5b0fec41c94c136cf115597227'],arb4:['arb','Uniswap v4','0xd88f38f930b7952f2db2432cb002e7abbf3dd869','0x76fd297e2d437cd7f76d50f01afe6160f86e9990'],base4:['base','Uniswap v4','0x7c5f5a4bbd8fd63184577525326123b519429bdc','0xa3c0c9b65bad0b08107aa264b0f3db444b867a71'],pol4:['pol','Uniswap v4','0x1ec2ebf4f37e7363fdfe3551602425af0b3ceef9','0x5ea1bd7974c8a611cbab0bdcafcb1d9cc9b3ba5a'],op4:['op','Uniswap v4','0x3c3ea4b57a46241e54610e5f022e5c45859a1017','0xc18a3169788f4f75a170290584eca6395c75ecdb'],bsc4:['bsc','Uniswap v4','0x7a4a5c919ae2541aed11041a1aeee68f1287f95b','0xd13dd3d6e93f276fafc9db9e6bb47c1180aee0c4'],
  bscp:['bsc','PancakeSwap v3',CAKE],ethp:['eth','PancakeSwap v3',CAKE],arbp:['arb','PancakeSwap v3',CAKE],basep:['base','PancakeSwap v3',CAKE],orca:['sol','Orca']};
 class Revert extends Error{}
 async function call(net,to,fn,args='',from,blk){
  const body=JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_call',params:[{to,data:'0x'+sel(fn)+args,...(from?{from}:{})},blk||'latest']});let err;
  for(const u of blk?arc(net):N[net][2])try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body,signal:AbortSignal.timeout(12000)});const j=await r.json();
   if(j.error){if(j.error.code===3||/revert/i.test(j.error.message||''))throw new Revert(j.error.message);throw Error(j.error.message)}if(typeof j.result!=='string'||j.result.length<66)throw new Revert('vazio');return j.result}catch(e){if(e instanceof Revert)throw e;err=e}
  throw err}
 const meta=new Map();
 async function token(net,a){if(BigInt(a)===0n)return{s:N[net][1],d:18};const k=net+a;if(meta.has(k))return meta.get(k);
  const[d,sy]=await Promise.all([call(net,a,'decimals()'),call(net,a,'symbol()')]);const b=hexB(sy.slice(2)),raw=sy.length>=194?b.slice(64,64+Number(word(sy,1))):b;
  const t={s:new TextDecoder().decode(raw).replace(/[^\x21-\x7e]/g,'').slice(0,12)||'Token',d:Number(word(d,0))};meta.set(k,t);return t}
 const MAX=(1n<<128n)-1n,M256=(1n<<256n)-1n;
 async function read(src,id){
  if(src==='orca')return orca(id);
  const[net,,pm,sv]=SRC[src];id=w(BigInt(id));let c0,c1,tl,tu,L,f0,f1,sq,fee,pl;
  if(!sv){
   const p=await call(net,pm,'positions(uint256)',id);c0=adr(word(p,2));c1=adr(word(p,3));fee=Number(word(p,4));tl=i24(word(p,5));tu=i24(word(p,6));L=word(p,7);
   const[own,fac]=await Promise.all([call(net,pm,'ownerOf(uint256)',id),call(net,pm,'factory()')]),o=adr(word(own,0));
   const[col,pool]=await Promise.all([call(net,pm,'collect((uint256,address,uint128,uint128))',id+w(o)+w(MAX)+w(MAX),o).catch(e=>{if(e instanceof Revert)return'0x'+w(0)+w(0);throw e}),call(net,adr(word(fac,0)),'getPool(address,address,uint24)',w(c0)+w(c1)+w(fee))]);
   f0=word(col,0);f1=word(col,1);pl=adr(word(pool,0));sq=word(await call(net,pl,'slot0()'),0);
  }else{
   const[p,l]=await Promise.all([call(net,pm,'getPoolAndPositionInfo(uint256)',id),call(net,pm,'getPositionLiquidity(uint256)',id)]),inf=word(p,5);if(!inf)throw new Revert('inexistente');
   c0=adr(word(p,0));c1=adr(word(p,1));fee=Number(word(p,2));tl=i24(inf>>8n);tu=i24(inf>>32n);L=word(l,0);const pid=keccak(hexB(p.slice(2,2+320)));pl='0x'+pid;const tk=w(tl)+w(tu);
   const[s,g,q]=await Promise.all([call(net,sv,'getSlot0(bytes32)',pid),call(net,sv,'getFeeGrowthInside(bytes32,int24,int24)',pid+tk),call(net,sv,'getPositionInfo(bytes32,address,int24,int24,bytes32)',pid+w(pm)+tk+id)]);
   sq=word(s,0);if(word(q,0)!==L)throw Error('liquidez divergente');const due=i=>((word(g,i)-word(q,i+1))&M256)*L>>128n;f0=due(0);f1=due(1);
  }
  const[t0,t1]=await Promise.all([token(net,c0),token(net,c1)]);return finish(t0,t1,(Number(sq)/2**96)**2,tl,tu,f0,f1,L,fee,Math.abs(tl)>880000&&Math.abs(tu)>880000,pl)}
 function finish(t0,t1,raw,tl,tu,f0,f1,L,fee,full,pool){const k=10**(t0.d-t1.d),P=raw*k,pa=1.0001**tl*k,pb=1.0001**tu*k;
  // cotação: dólar > BTC > ETH > moeda da rede; sem preferência, fica token0 cotado em token1
  const rk=s=>/USD|DAI|FRAX|EUR|BRL/i.test(s)?4:/BTC/i.test(s)?3:/^(W?ETH|.*ETH)$/i.test(s)?2:/^W?(BNB|POL|MATIC|SOL)$/i.test(s)?1:0,inv=rk(t0.s)>rk(t1.s);
  const x=Number(f0)/10**t0.d,y=Number(f1)/10**t1.d;
  return{base:inv?t1.s:t0.s,quote:inv?t0.s:t1.s,a:inv?1/pb:pa,b:inv?1/pa:pb,p:inv?1/P:P,fb:inv?y:x,fq:inv?x:y,L:Number(L)/10**((t0.d+t1.d)/2),full,fee:fee/1e4,pool,dec:(t0.d+t1.d)/2,d:[t0.d,t1.d],inv,tk:[tl,tu],t:Date.now()}}
 // liquidez que está recebendo taxas agora (mesma unidade de L) e a parte da taxa que vai para quem põe liquidez
 async function market(src,c){const[net,nm,,sv]=SRC[src],u=v=>Number(v)/10**c.dec;
  if(src==='orca'){const[p]=await accounts([c.pool]);return{act:u(le(p.b,49,16)),fee:Number(le(p.b,45,2))/1e6*(1-Number(le(p.b,47,2))/1e4)}}
  if(sv){const id=c.pool.slice(2),[l,s]=await Promise.all([call(net,sv,'getLiquidity(bytes32)',id),call(net,sv,'getSlot0(bytes32)',id)]);return{act:u(word(l,0)),fee:Number(word(s,3))/1e6}}
  const[l,s]=await Promise.all([call(net,c.pool,'liquidity()'),call(net,c.pool,'slot0()')]),x=Number(word(s,5)),k=/Pancake/.test(nm)?((x&65535)+(x>>>16))/2e4:([x%16,x>>4].reduce((a,n)=>a+(n?1/n:0),0))/2;return{act:u(word(l,0)),fee:c.fee/100*(1-k)}}
 // custo da rede agora, em moeda nativa, por transação de pool (cerca de 250 mil de gás); na Solana é quase fixo
 async function rede(net){if(net==='sol')return .0001;let err;for(const u of N[net][2])try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_gasPrice',params:[]}),signal:AbortSignal.timeout(8000)}),j=await r.json();if(j.result)return Number(BigInt(j.result))/1e18*25e4}catch(e){err=e}throw err||Error('rede')}
 // uma pool qualquer, sem posição, pronta para market e growth. base: símbolo do nosso lado; igual: compara símbolos
 async function pool(src,id,ta,tb,base,P,igual){const[net]=SRC[src];let t0,t1;if(src==='orca'){const[a]=await accounts([id]);if(!a||a.own!==WP)throw new Revert('pool');[t0,t1]=await poolInfo(id,a.b)}else{const z=[ta,tb].map(x=>/^0xe{40}$/i.test(x)?'0x'+'0'.repeat(40):x).sort((x,y)=>BigInt(x)<BigInt(y)?-1:1);[t0,t1]=await Promise.all(z.map(x=>token(net,x)))}
  const inv=igual(t1.s,base);if(!inv&&!igual(t0.s,base))throw new Revert('outro token');const o={pool:id,d:[t0.d,t1.d],dec:(t0.d+t1.d)/2,inv,p:P,fee:0,outro:inv?t0.s:t1.s};if(src!=='orca'&&!SRC[src][3])o.fee=Number(word(await call(net,id,'fee()'),0))/1e4;return o}
 // taxas que a pool pagou de verdade por unidade de liquidez ativa nos últimos dias fechados, na moeda da cotação: {7:x, 30:y}
 async function block(net,n){let err;for(const u of arc(net))try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_getBlockByNumber',params:[n?'0x'+n.toString(16):'latest',false]}),signal:AbortSignal.timeout(12000)}),b=(await r.json()).result;if(b)return[Number(b.number),Number(b.timestamp)]}catch(e){err=e}throw err||Error('bloco')}
 async function growth(src,c,days=[7,30]){const[net,,,sv]=SRC[src];if(src==='orca')return null;
  const[n0,t0]=await block(net),guess=n0-Math.round(864e3/{eth:12,arb:.25,base:2,pol:2,op:2,bsc:.5}[net]),[n1,t1]=await block(net,guess),rate=(n0-n1)/(t0-t1),mid=Math.floor(t0/86400)*86400;
  const at=async t=>{const blk='0x'+Math.round(n0-(t0-t)*rate).toString(16);if(sv){const r=await call(net,sv,'getFeeGrowthGlobals(bytes32)',c.pool.slice(2),undefined,blk);return[word(r,0),word(r,1)]}return(await Promise.all(['feeGrowthGlobal0X128()','feeGrowthGlobal1X128()'].map(f=>call(net,c.pool,f,'',undefined,blk)))).map(r=>word(r,0))};
  const end=await at(mid),out={};for(const D of days)try{const s=await at(mid-D*86400),f=[0,1].map(i=>Number((end[i]-s[i])&M256)/2**128*10**(c.dec-c.d[i]));out[D]=c.inv?f[0]+f[1]*c.p:f[0]*c.p+f[1]}catch{}
  return out}
 // ---- entrada: tudo o que entrou e saiu da posição, lido do estado dela em blocos passados
 // cada depósito, retirada ou saque muda a liquidez ou o marcador de taxas; a busca divide o tempo até achar o bloco exato
 const DAY={eth:7200,arb:345600,base:43200,pol:43200,op:43200,bsc:192000},MAXEV=40;
 async function entry(src,id,c,price){if(src==='orca')return entryOrca(id,c,price);
  const[net,,pm,sv]=SRC[src],hid=w(BigInt(id)),hx=b=>'0x'+b.toString(16);let free=6;const wait=[];
  // poucas consultas por vez, e pausa quando o servidor gratuito pede
  const lim=async f=>{if(free)free--;else await new Promise(r=>wait.push(r));try{for(let i=0;;i++)try{return await f()}catch(e){if(e instanceof Revert||i>3)throw e;await new Promise(r=>setTimeout(r,700*2**i))}}finally{wait.length?wait.shift()():free++}};
  const st=b=>lim(async()=>{try{if(sv){const r=await call(net,sv,'getPositionInfo(bytes32,address,int24,int24,bytes32)',c.pool.slice(2)+w(pm)+w(c.tk[0])+w(c.tk[1])+hid,undefined,hx(b)),L=word(r,0),f=[word(r,1),word(r,2)];return L||f[0]||f[1]?{L,f,o:[0n,0n]}:null}
   const r=await call(net,pm,'positions(uint256)',hid,undefined,hx(b));return{L:word(r,7),f:[word(r,8),word(r,9)],o:[word(r,10),word(r,11)]}}catch(e){if(e instanceof Revert)return null;throw e}});
  const sig=s=>s?[s.L,...s.f,...s.o].join():'',ev=[];
  // alguns blocos atrás, para todos os servidores já terem o dado
  const head=(await lim(()=>block(net)))[0]-Math.ceil(DAY[net]/1440),now=await st(head);if(!now)throw Error('recente demais');
  let lo=head,hi=head,sh=now,sl=now;const spans=[];for(let k=1;sl&&lo>1;k*=4){hi=lo;sh=sl;lo=Math.max(1,head-DAY[net]*k);sl=await st(lo);spans.push([lo,sl,hi,sh])}
  async function dig(a,sa,b,sb){if(sig(sa)===sig(sb))return;if(b-a<=1){if(ev.length>=MAXEV)throw Error('muitas movimentações');ev.push({b,sa,sb});return}const m=Math.floor((a+b)/2),sm=await st(m);await Promise.all([dig(a,sa,m,sm),dig(m,sm,b,sb)])}
  await Promise.all(spans.map(s=>dig(...s)));ev.sort((x,y)=>x.b-y.b);
  const a=c.full?0:c.a,z=c.full?Infinity:c.b,u=(v,i)=>Number(v)/10**c.d[i];
  return Promise.all(ev.map(async({b,sa,sb})=>{const[[,t],s]=await Promise.all([lim(()=>block(net,b)),lim(()=>sv?call(net,sv,'getSlot0(bytes32)',c.pool.slice(2),undefined,hx(b)):call(net,c.pool,'slot0()','',undefined,hx(b)))]),P=(Number(word(s,0))/2**96)**2*10**(c.d[0]-c.d[1]),p=c.inv?1/P:P;
   const dL=Number(sb.L-(sa?.L||0n))/10**c.dec,q=Math.sqrt(Math.min(Math.max(p,a),z)),x=dL*(1/q-1/Math.sqrt(z)),y=dL*(q-Math.sqrt(a));
   // taxas que saíram: as geradas no trecho, mais o que estava separado antes, menos o que ficou separado
   const f=[0,1].map(i=>sa?u((((sb.f[i]-sa.f[i])&M256)*sa.L>>128n)+sa.o[i]-sb.o[i],i):0);return{b,dL,t:t*1000,p,x,y,fb:c.inv?f[1]:f[0],fq:c.inv?f[0]:f[1]}}))}
 // ---- Orca (Solana) ----
 const WP='whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc',B58='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
 const un58=s=>{let n=0n;for(const c of s){const i=B58.indexOf(c);if(i<0)throw new Revert('endereço');n=n*58n+BigInt(i)}const o=new Uint8Array(32);for(let i=31;i>=0;i--){o[i]=Number(n&255n);n>>=8n}if(n)throw new Revert('endereço');return o};
 const to58=b=>{let n=0n,s='';for(const x of b)n=n<<8n|BigInt(x);while(n){s=B58[Number(n%58n)]+s;n/=58n}for(const x of b){if(x)break;s='1'+s}return s};
 // sha256 próprio: o do navegador pode não existir quando o arquivo é aberto direto do disco
 const SK=[],SH=[];for(let p=2;SK.length<64;p++){let ok=1;for(let i=2;i*i<=p;i++)if(p%i===0)ok=0;if(ok){if(SH.length<8)SH.push((Math.sqrt(p)%1)*2**32|0);SK.push((Math.cbrt(p)%1)*2**32|0)}}
 function sha256(m){const l=m.length,p=new Uint8Array((l+72>>6)<<6);p.set(m);p[l]=128;const v=new DataView(p.buffer);v.setUint32(p.length-4,l*8);const h=SH.slice(),W=new Int32Array(64),r=(x,n)=>x>>>n|x<<32-n;
  for(let o=0;o<p.length;o+=64){for(let i=0;i<64;i++)W[i]=i<16?v.getInt32(o+i*4):(W[i-16]+W[i-7]+(r(W[i-15],7)^r(W[i-15],18)^W[i-15]>>>3)+(r(W[i-2],17)^r(W[i-2],19)^W[i-2]>>>10))|0;let[a,b,c,d,e,f,g,k]=h;
   for(let i=0;i<64;i++){const t=(k+(r(e,6)^r(e,11)^r(e,25))+(e&f^~e&g)+SK[i]+W[i])|0,u=((r(a,2)^r(a,13)^r(a,22))+(a&b^a&c^b&c))|0;k=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0}
   [a,b,c,d,e,f,g,k].forEach((x,i)=>h[i]=(h[i]+x)|0)}
  const o=new Uint8Array(32);h.forEach((x,i)=>new DataView(o.buffer).setInt32(i*4,x));return o}
 const Q=(1n<<255n)-19n,pw=(b,e)=>{let r=1n;b%=Q;for(;e;e>>=1n){if(e&1n)r=r*b%Q;b=b*b%Q}return r},ED=(Q-121665n)*pw(121666n,Q-2n)%Q;
 const onCurve=b=>{let y=0n;for(let i=31;i>=0;i--)y=y<<8n|BigInt(i===31?b[i]&127:b[i]);const y2=y*y%Q,x2=(y2-1n+Q)*pw(ED*y2+1n,Q-2n)%Q;return x2===0n||pw(x2,(Q-1n)/2n)===1n};
 const pdaC=new Map(),META='metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s';function pda(...seeds){return pdaOf(WP,...seeds)}
 function pdaOf(prog,...seeds){const k=prog+seeds.map(s=>to58(s)).join();if(pdaC.has(k))return pdaC.get(k);const t=new TextEncoder().encode('ProgramDerivedAddress');
  for(let n=255;n>=0;n--){const h=sha256(Uint8Array.from([...seeds.flatMap(s=>[...s]),n,...un58(prog),...t]));if(!onCurve(h)){const a=to58(h);pdaC.set(k,a);return a}}throw Error('pda')}
 const str=s=>new TextEncoder().encode(s);
 async function accounts(keys){let err;for(const u of N.sol[2])try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method:'getMultipleAccounts',params:[keys,{encoding:'base64',commitment:'confirmed'}]}),signal:AbortSignal.timeout(12000)}),j=await r.json();if(!j.result)throw Error(j.error?.message||'rpc');
   return j.result.value.map(a=>a&&{own:a.owner,b:Uint8Array.from(atob(a.data[0]),c=>c.charCodeAt(0))})}catch(e){err=e}throw err}
 const le=(b,o,n)=>{let v=0n;for(let i=n-1;i>=0;i--)v=v<<8n|BigInt(b[o+i]);return v},i32=(b,o)=>Number(BigInt.asIntN(32,le(b,o,4))),key=(b,o)=>to58(b.slice(o,o+32));
 const isPos=a=>a&&a.own===WP&&a.b.length===216,M128=(1n<<128n)-1n;
 async function poolInfo(a,b){const k='orca'+a;if(meta.has(k))return meta.get(k);let x=null;try{const r=await fetch('https://api.orca.so/v2/solana/pools/'+a,{signal:AbortSignal.timeout(8000)});x=(await r.json()).data}catch{}
  const ma=key(b,101),mb=key(b,181),md=m=>pdaOf(META,str('metadata'),un58(META),un58(m)),ms=await accounts([ma,mb,md(ma),md(mb)]),KN={So11111111111111111111111111111111111111112:'SOL',EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v:'USDC',Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB:'USDT'},nome=b=>{if(!b)return'';const n=Number(le(b,65,4)),o=69+n,k=Number(le(b,o,4));return k<40?new TextDecoder().decode(b.slice(o+4,o+4+k)):''},n22=b=>{for(let o=166;o+4<b.length;){const ty=Number(le(b,o,2)),l=Number(le(b,o+2,2));if(!ty)break;if(ty===19){let q=o+68;q+=4+Number(le(b,q,4));const k=Number(le(b,q,4));return k<40?new TextDecoder().decode(b.slice(q+4,q+4+k)):''}o+=4+l}return''},tk=(t,m,i)=>({s:String(KN[m]||t?.symbol||nome(ms[i+2]?.b)||n22(ms[i].b)).replace(/[^\x21-\x7e]/g,'').slice(0,12)||m.slice(0,4),d:ms[i].b[44]}),v=[tk(x?.tokenA,ma,0),tk(x?.tokenB,mb,1)];meta.set(k,v);return v}
 // taxas acumuladas fora de um limite da faixa; o bloco de limites pode ser fixo ou dinâmico
 function outside(a,idx,sp){if(!a||a.own!==WP)throw Error('limites');const b=a.b,i=(idx-i32(b,8))/sp;let o;if(b.length===9988)o=12+i*113;else{o=60;for(let j=0;j<i;j++)o+=b[o]?113:1}return b[o]?[le(b,o+33,16),le(b,o+49,16)]:null}
 const where=new Map();
 async function orca(id){
  let w=where.get(id);if(!w){const alt=pda(str('position'),un58(id)),[x,y]=await accounts([id,alt]),pos=isPos(x)?id:isPos(y)?alt:null;if(!pos)throw new Revert('inexistente');
   const b=(pos===id?x:y).b,pool=key(b,8),[pl]=await accounts([pool]),sp=Number(le(pl.b,41,2)),tl=i32(b,88),tu=i32(b,92),ta=t=>pda(str('tick_array'),un58(pool),str(String(Math.floor(t/(88*sp))*88*sp)));w={pos,pool,sp,tl,tu,ta:[ta(tl),ta(tu)]};where.set(id,w)}
  // tudo no mesmo instante, para a conta fechar
  const[p,pl,A,B]=await accounts([w.pos,w.pool,...w.ta]);if(!isPos(p)){where.delete(id);throw new Revert('encerrada')}
  const L=le(p.b,72,16),cur=i32(pl.b,81),owe=[le(p.b,112,8),le(p.b,136,8)];
  if(L){const lo=outside(A,w.tl,w.sp),hi=outside(B,w.tu,w.sp);[165,245].forEach((o,i)=>{const g=le(pl.b,o,16),below=!lo?g:cur<w.tl?g-lo[i]:lo[i],above=!hi?0n:cur<w.tu?hi[i]:g-hi[i],ins=(g-below-above)&M128;owe[i]+=((ins-le(p.b,[96,120][i],16))&M128)*L>>64n})}
  const[t0,t1]=await poolInfo(w.pool,pl.b);return finish(t0,t1,(Number(le(pl.b,65,16))/2**64)**2,w.tl,w.tu,owe[0],owe[1],L,Number(le(pl.b,45,2)),Math.abs(w.tl)>440000&&Math.abs(w.tu)>440000,w.pool)}
 const SOLH=['https://solana.api.pocket.network','https://solana-rpc.publicnode.com'];
 async function solp(method,params,ok){let err;for(let i=0;i<6;i++)try{const r=await fetch(SOLH[i%3===1?1:0],{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(15000)}),j=await r.json();if(j.error||!ok(j.result))throw Error(j.error?.message||'sem histórico');return j.result}catch(e){err=e;await new Promise(z=>setTimeout(z,i%3===1?900*(i+1):250))}throw err}
 async function entryOrca(id,c,price){const{pos}=where.get(id)||(await orca(id),where.get(id)),[pl]=await accounts([c.pool]),va=[key(pl.b,133),key(pl.b,213)],dsc=s=>to58(sha256(str('global:'+s)).slice(0,8)),FEE=new Set(['collect_fees','collect_fees_v2'].map(dsc));
  const sg=(await solp('getSignaturesForAddress',[pos,{limit:1000}],r=>r?.length)).filter(s=>!s.err).reverse();if(sg.length>150)throw Error('muitas movimentações');
  const out=[],q=[...sg.keys()];await Promise.all([0,1,2,3].map(async()=>{while(q.length){const i=q.shift(),t=await solp('getTransaction',[sg[i].signature,{encoding:'jsonParsed',maxSupportedTransactionVersion:0,commitment:'confirmed'}],r=>r?.meta),m=[0,0],f=[0,0];let hit=0;
   t.transaction.message.instructions.forEach((o,n)=>{const all=[{...o,stackHeight:1},...(t.meta.innerInstructions.find(z=>z.index===n)?.instructions||[])];
    all.forEach((w0,j)=>{if(w0.programId!==WP||!w0.accounts?.includes(pos))return;const fee=FEE.has(to58(un58b(w0.data).slice(0,8)));
     for(let k=j+1;k<all.length&&(all[k].stackHeight||2)>(w0.stackHeight||1);k++){const z=all[k].parsed;if(!z||!/^transfer/.test(z.type))continue;const v=Number(z.info.tokenAmount?.amount??z.info.amount),d=va.indexOf(z.info.destination),s=va.indexOf(z.info.source);if(d>=0){m[d]+=v/10**c.d[d];hit=1}if(s>=0){(fee?f:m)[s]+=fee?v/10**c.d[s]:-v/10**c.d[s];hit=1}}})});
   if(hit)out.push({i,t:t.blockTime*1000,m,f})}}));
  return Promise.all(out.sort((a,b)=>a.i-b.i).map(async({t,m,f})=>{const[x,y]=c.inv?[m[1],m[0]]:m,[fb,fq]=c.inv?[f[1],f[0]]:f;return{t,p:ratio(x,y,c)||await price(t),x,y,fb,fq}}))}
 // dentro da faixa, a proporção entre os dois tokens revela o preço do momento
 function ratio(x,y,c){if(!(x*y>0))return 0;const sa=c.full?0:Math.sqrt(c.a),ib=c.full?0:1/Math.sqrt(c.b),k=y/x;let lo=sa||1e-12,hi=ib?1/ib:1e12;for(let i=0;i<200;i++){const s=Math.sqrt(lo*hi);(s-sa)/(1/s-ib)<k?lo=s:hi=s}return lo*hi}
 const un58b=s=>{let n=0n;for(const c of s)n=n*58n+BigInt(B58.indexOf(c));const o=[];while(n){o.unshift(Number(n&255n));n>>=8n}for(const c of s){if(c!=='1')break;o.unshift(0)}return Uint8Array.from(o)};
 // aceita o número ou o link da posição
 function parse(s){s=String(s).trim();const sol=!/0x/i.test(s)&&s.match(/(?<![1-9A-HJ-NP-Za-km-z])[1-9A-HJ-NP-Za-km-z]{32,44}(?![1-9A-HJ-NP-Za-km-z])/g);if(sol&&!/^\d+$/.test(s))return{pid:sol.pop(),src:'orca'};if(/^#?\d{1,12}$/.test(s))return{pid:s.replace('#','')};const m=[...s.split(/[?#]/)[0].matchAll(/\/(\d{1,12})(?=\/|$)/g)].pop();if(!m)return{};const n={ethereum:'eth',mainnet:'eth',arbitrum:'arb',base:'base',polygon:'pol',optimism:'op',bnb:'bsc',bsc:'bsc'}[(s.match(/ethereum|mainnet|arbitrum|base|polygon|optimism|bnb|bsc/i)||[''])[0].toLowerCase()],v=/pancake/i.test(s)?'p':/v4/i.test(s)?'4':/v3/i.test(s)?'3':'',src=n&&v&&SRC[n+v]?n+v:'';return{pid:m[1],src}}
  // posições abertas de uma carteira pública: só os contratos que permitem listar (Uniswap v3 e PancakeSwap v3)
 const MAXW=40;
 async function wallet(a){const me=w(BigInt(a)),out=[],fail=[];let more=false;
  await Promise.all(Object.entries(SRC).filter(([s,x])=>x[2]&&!x[3]).map(async([src,[net,nm,pm]])=>{try{
   const n=Number(word(await call(net,pm,'balanceOf(address)',me),0)),q=Array.from({length:Math.min(n,MAXW)},(_,i)=>n-1-i);if(n>MAXW)more=true;
   await Promise.all([0,1,2,3].map(async()=>{while(q.length){const id=word(await call(net,pm,'tokenOfOwnerByIndex(address,uint256)',me+w(q.shift())),0);if(word(await call(net,pm,'positions(uint256)',w(id)),7)>0n)out.push({src,pid:String(id)})}}))}catch{fail.push(nm+' na '+N[net][0])}}));
  return{list:out,fail,more}}
 // separa o que foi colado: carteira, ou uma ou mais posições
 function parseAll(s){s=String(s).trim();const c=s.match(/^0x[0-9a-fA-F]{40}$/);if(c)return{wallet:c[0]};const m=new Map();for(const x of s.split(/[\s,;]+/)){const p=x&&parse(x);if(p&&p.pid)m.set((p.src||'')+p.pid,p)}return{items:[...m.values()].slice(0,20)}}
 const okId=(src,p)=>!!SRC[src]&&(src==='orca'?/^[1-9A-HJ-NP-Za-km-z]{32,44}$/:/^\d{1,12}$/).test(p);
 return{okId,rede,pool,market,growth,entry,wallet,parseAll,un58,to58,sha256,pda,accounts,where,str,keccak,sel,call,read,parse,SRC,N,Revert,w,word}
})();
