{
const $=i=>document.getElementById(i),V=$('view'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,big=matchMedia('(min-width:860px)');
const iso=(t=new Date())=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'),ago=n=>{const t=new Date();t.setDate(t.getDate()-n);return iso(t)},fdate=s=>s.split('-').reverse().join('/');
// ---- números em português, com cifrão quando a cotação é em dólar ou real
const n=v=>{const A=Math.abs(v);if(!Number.isFinite(v))return'–';if(A>0&&A<1e-15)return'0';if(A>0&&A<1e-4){const[m,e]=A.toExponential(3).split('e-');return(v<0?'-':'')+'0,0'+String(e-1).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c])+m.replace('.','').replace(/0+$/,'')}if(A>0&&A<1)return v.toLocaleString('pt-BR',{maximumSignificantDigits:4});const d=A>=10000?0:2;return v.toLocaleString('pt-BR',{minimumFractionDigits:A?d:0,maximumFractionDigits:d})};
const usd=q=>/^(USD.*|DAI|.*USD)$/i.test(q),cur=q=>usd(q)?'US$\u00a0':/^BRLA?$/i.test(q)?'R$\u00a0':'';
const amt=(v,q)=>{const c=cur(q),A=Math.abs(v);return c?c+(A<1?A.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):n(A)):n(A)+'\u00a0'+q};
const zero=(v,q)=>Math.abs(v)<(cur(q)?.005:1e-7),sg=(v,q)=>(zero(v,q)?'':v>0?'+':'−')+amt(v,q),pr=(v,q)=>cur(q)?cur(q)+n(v):n(v)+'\u00a0'+q,pc=(v,d=1)=>(Math.abs(v)*100).toLocaleString('pt-BR',{maximumFractionDigits:Math.abs(v)>=1?0:d})+'%',spc=v=>Math.abs(v)<.0005?'0%':(v<0?'−':'+')+pc(v),inp=v=>String(+(+v).toPrecision(7));
const mon=(v,q)=>{const A=Math.abs(v),[k,u]=A>=1e9?[1e9,' bi']:A>=1e6?[1e6,' mi']:A>=1e4?[1e3,' mil']:[1,''];return k===1?amt(v,q):cur(q)+(A/k).toLocaleString('pt-BR',{maximumFractionDigits:A/k<100?1:0})+u+(cur(q)?'':'\u00a0'+q)},short=v=>(v<0?'−':'+')+(Math.abs(v)>=100?Math.round(Math.abs(v)).toLocaleString('pt-BR'):n(Math.abs(v)));
const say=(s,t=5000)=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>$('toast').classList.remove('on'),t)};
const ICO={pools:'<path d="M3 8c3-3 6-3 9 0s6 3 9 0M3 16c3-3 6-3 9 0s6 3 9 0"/>',mais:'<path d="M12 5v14M5 12h14"/>',ajustes:'<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/>',volta:'<path d="M15 5l-7 7 7 7"/>',menu:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>',ajuda:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-1 .7-1.5 1.200-1.500 2.200M12 17h.01"/>',
 prever:'<path d="M4 20V10M10 20V5M16 20v-8M21 4l-3 3-2-2"/><path d="M22 20H2"/>',sim:'<path d="M3 19c5 0 6-13 18-13"/><circle cx="11" cy="12" r="2.600"/>',sair:'<path d="M7 20V5M3 9l4-4 4 4M17 4v15M13 15l4 4 4-4"/>',taxas:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12v6c0 1.700 3.600 3 8 3s8-1.300 8-3v-6"/>',faixa:'<path d="M4 5v14M20 5v14M7 12h10M10 9l-3 3 3 3M14 9l3 3-3 3"/>',proteger:'<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',hist:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 editar:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',lixo:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',gira:'<path d="M20 12a8 8 0 11-2.300-5.700M20 3v4h-4"/>',desce:'<path d="M12 4v11M7 11l5 5 5-5M4 20h16"/>',sobe:'<path d="M12 16V5M7 9l5-5 5 5M4 20h16"/>'};
const ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICO[k]}</svg>`;
// contador que corre até o novo valor
const tw=new WeakMap();
function num(el,v,f){if(!el)return;let s=tw.get(el);if(!s||calm||document.hidden){tw.set(el,{c:v});el.textContent=f(v);return}s.g=v;s.f=f;if(s.on)return;s.on=1;let t=performance.now();
 const go=()=>{if(!el.isConnected)return;const k=performance.now();s.c+=(s.g-s.c)*(1-Math.exp((t-k)/90));t=k;if(Math.abs(s.g-s.c)<=Math.abs(s.g)*1e-5+1e-9){s.c=s.g;s.on=0}el.textContent=s.f(s.c);if(s.on)requestAnimationFrame(go)};go()}
const txt=(el,s)=>{if(el&&el.textContent!==s)el.textContent=s};
// folha que sobe de baixo; fecha tocando fora
const sheet=h=>{const s=$('sheet');s.innerHTML=h;if(!s.open)s.showModal();return s},shut=()=>$('sheet').open&&$('sheet').close();
$('sheet').onclick=e=>{if(e.target!==$('sheet'))return;const r=$('sheet').getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)shut()};
const seg=(k,o,v)=>`<div class="seg" data-seg="${k}">${o.map(([a,t])=>`<button data-v="${a}" aria-pressed="${String(a)===String(v)}">${t}</button>`).join('')}</div>`;
const onSeg=(k,f)=>{const s=V.querySelector(`[data-seg=${k}]`);s.onclick=e=>{const b=e.target.closest('button');if(!b)return;for(const x of s.children)x.setAttribute('aria-pressed',x===b);f(b.dataset.v)}};

// ---- posição com preço e taxas de agora
const CH=new Map();let rows=Dados.get(),EX=null;
const ck=d=>Chain.okId(d.src,d.pid)?d.src+':'+d.pid:'',flip=(c,d)=>Precos.sym(d.base)===Precos.sym(c.quote)&&Precos.sym(d.quote)===Precos.sym(c.base),due=(c,d,p)=>flip(c,d)?c.fq*p+c.fb:c.fb*p+c.fq;
// preço da Binance; sem par lá, ou se divergir mais de 5% (token homônimo), vale o preço da própria pool
function live(p){const v=Precos.price(p.base,p.quote),c=CH.get(ck(p));if(!c)return v;const k=flip(c,p)?1/c.p:c.p;return!v?k:Date.now()-c.t<180000&&Math.abs(v/k-1)>.05?k:v}
// ib/iq: taxas que já estavam lá quando você começou a seguir; não contam como ganho
function res(p){const v=live(p)||p.p,c=CH.get(ck(p)),d={...p,p:v,fees:c?Math.max(0,p.col+due(c,p,v)-p.ib*v-p.iq):p.fees},r=Calc.run(d,iso());return{d,r,pl:r.pnl(v),vh:r.vs(v)}}
const find=id=>id==='exemplo'?EX:rows.find(p=>p.id===id);
const snap=p=>{const{d,r,pl,vh}=res(p);return{...p,p:d.p,fees:d.fees,hist:[...(p.hist||[]).filter(x=>x.d!==iso()),{d:iso(),p:d.p,f:d.fees,v:r.value,pnl:pl,vh}].slice(-730)}};
function autosave(){const a=Dados.get();let ch=0;rows=a.map(p=>live(p)?(ch=1,snap(p)):p);if(ch)try{Dados.put(rows)}catch{}}
const place=s=>Chain.SRC[s]?Chain.SRC[s][1]+(s==='orca'?'':' na '+Chain.N[Chain.SRC[s][0]][0]):'Digitada à mão';
const bar=(c='')=>`<div class="bar ${c}" data-k="bar"><i></i><i class="r"></i><u></u></div>`;
function setBar(e,d,off){if(!e)return;e.hidden=!!d.full;if(d.full)return;const lo=Math.min(d.a,d.p)*.96,hi=Math.max(d.b,d.p)*1.04,x=v=>(v-lo)/(hi-lo)*100;e.classList.toggle('off',off);e.children[1].style.left=x(d.a)+'%';e.children[1].style.right=100-x(d.b)+'%';e.children[2].style.left=`clamp(10px,${x(d.p)}%,calc(100% - 10px))`}
const novo=p=>!!p.obs&&p.date===iso();
const where=(d,r)=>d.full?'Faixa completa':r.state==='in'?'Na faixa':r.state==='below'?'Saiu por baixo':'Saiu por cima';

// ---- telas: cada uma monta V e devolve {tick, end}
let view=null,route='',sideTick=null;
const keys=e=>Object.fromEntries([...e.querySelectorAll('[data-k]')].map(x=>[x.dataset.k,x])),html=s=>{V.innerHTML=s;return keys(V)};
const pressed=(id)=>route.split('/')[0]==='p-'+id;

function List(box){
 box.innerHTML=`<div class="total"><span class="m" data-k="lead"></span><div class="big" data-k="tot"></div><span class="m s" data-k="sub"></span></div><div class="list">${rows.map(p=>`<a class="row" href="#p-${esc(p.id)}" data-id="${esc(p.id)}"><div class="t"><b>${esc(p.base)}/${esc(p.quote)}</b><span class="big"></span></div>${bar()}<div class="f"><span></span><span></span></div></a>`).join('')}</div><a class="btn" href="#nova">${ic('mais')}Seguir mais pools</a>`;const k=keys(box);
 return()=>{let sum=0,cap=0,val=0,skip=0;const same=new Set(rows.map(p=>usd(p.quote)?'USD':p.quote)).size===1,one=same?rows[0].quote:'USD';
  for(const e of box.querySelectorAll('.row')){const p=find(e.dataset.id);if(!p)continue;const{d,r,pl}=res(p),f=e.querySelector('.f').children,x=same||usd(p.quote)?1:Precos.price(p.quote,'USDT');e.classList.toggle('loss',pl<0&&!zero(pl,p.quote));if(big.matches&&pressed(p.id))e.setAttribute('aria-current','true');else e.removeAttribute('aria-current');num(e.querySelector('.big'),pl,v=>sg(v,p.quote));setBar(e.querySelector('.bar'),d,r.state!=='in');txt(f[0],where(d,r));f[0].className=r.state==='in'?'':'out';txt(f[1],spc(pl/d.v0));
   if(x){sum+=pl*x;cap+=d.v0*x;val+=r.value*x}else skip++}
  const q=rows.length;txt(k.lead,(zero(sum,one)?'No zero a zero':sum>0?'Ganhando':'Perdendo')+(q>1?` em ${q} pools`:''));num(k.tot,sum,v=>amt(v,one));txt(k.sub,`${amt(val,one)} aplicados${cap?', '+spc(sum/cap):''}${skip?`. ${skip} sem conversão para dólar`:''}`)}}
function Home(){if(!rows.length)return Welcome();return{tick:List(V)}}
function Welcome(){html(`<div class="empty"><div class="big">Siga suas pools em um lugar só</div><p class="m">Cole o endereço público da carteira ou o número das posições. O app acompanha o preço e as taxas.</p><a class="btn main" href="#nova">Adicionar pools</a><a class="btn" href="#p-exemplo">Ver um exemplo</a></div>`);return{tick(){}}}

// ---- adicionar: uma ou várias de uma vez
function mk(src,pid,c){const a=c.full?0:c.a,b=c.full?0:c.b,z={base:c.base,quote:c.quote,src,pid},p=live(z)||c.p;return{id:'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),at:Date.now(),base:c.base,quote:c.quote,full:c.full?1:0,a,b,p0:p,p,v0:c.L*Calc.value(1,p,a,c.full?Infinity:b),date:iso(),fees:0,cost:0,vol:.6,days:30,src,pid,col:0,obs:1,ib:c.fb,iq:c.fq,last:{b:c.fb,q:c.fq},hist:[]}}
function Add(){
 const k=html(`<form id="ff"><label>Carteira, links ou números<textarea id="f-id" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" placeholder="0x… ou 123456, 123457"></textarea></label><button class="main" data-k="go">Buscar pools</button></form><p class="err" data-k="err" role="alert"></p><div data-k="out" style="display:grid;gap:14px"></div>
 <div class="items" data-k="more"><button data-k="tip">${ic('ajuda')}<span>O que posso colar aqui?</span></button><a href="#manual">${ic('editar')}<span>Digitar uma pool à mão</span></a></div>`);let job=0,L=[];
 k.tip.onclick=()=>sheet(`<h2>O que colar</h2><div class="items"><div><span>Carteira (0x…)<small>Acha suas pools abertas na Uniswap v3 e na PancakeSwap v3. É só o endereço público.</small></span></div><div><span>Link ou número da posição<small>Uniswap v3 e v4 e PancakeSwap v3. Separe vários com vírgula.</small></span></div><div><span>Endereço do NFT da posição<small>Para a Orca. Também aceita vários.</small></span></div></div><p class="m s">Nunca cole a frase de recuperação nem a chave privada.</p><button class="main">Entendi</button>`).querySelector('.main').onclick=shut;
 const val=c=>{const v=c.L*Calc.value(1,c.p,c.full?0:c.a,c.full?Infinity:c.b);return{v,u:v*(usd(c.quote)?1:Precos.price(c.quote,'USDT'))}};
 $('ff').onsubmit=async e=>{e.preventDefault();const q=Chain.parseAll($('f-id').value),me=++job,live_=()=>me===job&&k.go.isConnected,stat=s=>{if(live_())k.go.textContent=s};k.out.innerHTML='';k.err.textContent='';
  if(!q.wallet&&!q.items.length){k.err.textContent='Cole uma carteira, um link ou o número da posição.';return}
  k.go.disabled=true;stat('Buscando…');let jobs=[],note=[],net=false;
  if(q.wallet){const w=await Chain.wallet(q.wallet);if(!live_())return;jobs=w.list.map(x=>({...x,sure:1}));if(w.fail.length)note.push('Não responderam: '+w.fail.join(', ')+'.');if(w.more)note.push('A carteira tem muitas posições: conferi as 40 mais recentes de cada rede.')}
  else for(const x of q.items)for(const s of x.src?[x.src]:Object.keys(Chain.SRC).filter(s=>s!=='orca'))jobs.push({src:s,pid:x.pid});
  const total=jobs.length;let done=0;L=[];const fila=[...jobs];await Promise.all(Array.from({length:12},async()=>{for(let j;j=fila.shift();){try{const c=await Chain.read(j.src,j.pid);if(c.L>0){CH.set(j.src+':'+j.pid,c);L.push({...j,c})}else j.end=1}catch(x){if(!(x instanceof Chain.Revert))net=true}stat(`Buscando… ${++done} de ${total}`)}}));
  if(!live_())return;k.go.disabled=false;k.go.textContent='Buscar pools';if(net)note.push('Algumas redes não responderam; tente de novo se faltar alguma.');
  if(!L.length){k.err.textContent=q.wallet?'Não achei pools abertas nessa carteira. Uniswap v4 e Orca precisam do número ou do endereço da posição.'+(note.length?' '+note.join(' '):''):jobs.some(j=>j.end)?'Essa posição já foi encerrada: não tem mais liquidez.':net?'As redes não responderam. Tente de novo em instantes.':jobs.some(j=>j.src==='orca')?'Não achei essa posição na Orca. Use o endereço do NFT da posição, não o da carteira.':'Não achei nenhuma posição com esse número.';return}
  const same=x=>L.filter(y=>y.pid===x.pid).length;L.forEach(x=>{x.v=val(x.c);x.has=rows.some(p=>ck(p)===x.src+':'+x.pid);x.on=!x.has&&(x.sure||same(x)===1)});L.sort((x,y)=>y.v.u-x.v.u);const amb=L.some(x=>!x.on&&!x.has);
  k.out.innerHTML=`<p class="m">${amb?'Esse número existe em mais de uma rede. Marque as suas.':L.length===1?'Achei esta pool.':`Achei ${L.length} pools.`} ${esc(note.join(' '))}</p><div class="items">${L.map((x,i)=>`<label>${`<input type="checkbox" data-i="${i}" ${x.on?'checked':''} ${x.has?'disabled':''}>`}<span>${esc(x.c.base)}/${esc(x.c.quote)}<small>${esc(place(x.src))}${x.has?', você já segue':''}</small></span><span class="e">${esc(amt(x.v.v,x.c.quote))}</span></label>`).join('')}</div><button class="main" data-k="ok"></button>`;k.more.hidden=true;
  const ok=k.out.querySelector('[data-k=ok]'),sel=()=>[...k.out.querySelectorAll('input:checked')].map(b=>L[b.dataset.i]),up=()=>{const m=sel().length;ok.disabled=!m;ok.textContent=m>1?`Seguir ${m} pools`:m?'Seguir esta pool':'Marque as que quer seguir'};up();k.out.onchange=up;
  ok.onclick=()=>{const nv=sel().map(x=>mk(x.src,x.pid,x.c)).filter(Dados.ok);if(!nv.length)return;try{Dados.put([...nv,...Dados.get()])}catch{k.err.textContent='Não consegui salvar neste aparelho. Libere espaço e tente de novo.';return}rows=Dados.get();watch();location.replace(nv.length===1?'#p-'+nv[0].id:'#inicio');say(nv.length===1?'Seguindo esta pool.':`Seguindo ${nv.length} pools.`);vols(nv.map(p=>p.id))};
  document.activeElement?.blur();ok.scrollIntoView({block:'nearest',behavior:calm?'auto':'smooth'})};
 return{tick(){},end(){job++}}}

// ---- formulário: digitar à mão, editar ou informar a entrada
function Form(d,nova){
 const c=CH.get(ck(d)),link=!!ck(d),vazio=nova||d.obs,N=(id,l,v)=>`<label>${l}<input id="p-${id}" type="number" step="any" min="0" inputmode="decimal" value="${v?inp(v):''}"></label>`;
 html(`<form id="pf">${link?`<p class="m">${esc(place(d.src))}. ${d.full?'Faixa completa':`Faixa de ${esc(pr(d.a,d.quote))} a ${esc(pr(d.b,d.quote))}`}.</p>`:`<div class="grid"><label>Token<input id="p-base" maxlength="12" autocapitalize="characters" value="${esc(d.base)}" placeholder="ETH"></label><label>Cotado em<input id="p-quote" maxlength="12" autocapitalize="characters" value="${esc(d.quote)}" placeholder="USDC"></label></div><label class="chk"><input id="p-full" type="checkbox" ${d.full?'checked':''}>Faixa completa</label><div class="grid" id="rg">${N('a','Preço mínimo',d.a)}${N('b','Preço máximo',d.b)}</div>`}
 <label>Quando você abriu?<input id="p-date" type="date" max="${iso()}" value="${vazio?'':esc(d.date)}"></label><div class="grid">${N('p0','Preço nesse dia',vazio?0:d.p0)}${N('v0','Quanto colocou'+(link?` <span class="m">(${esc(d.quote)})</span>`:''),vazio?0:d.v0)}</div><p class="m s" id="hint">${link&&vazio?'Escolha a data e eu preencho os dois.':''}</p>
 ${link?N('col','Taxas já sacadas <span class="m">(se houver)</span>',d.col):N('fees','Taxas ganhas até agora',d.fees)}<p class="err" id="pe" role="alert"></p><button class="main">Salvar</button></form>`);
 const g=k=>$('p-'+k),pair=()=>link?[d.base,d.quote]:[g('base').value.trim(),g('quote').value.trim()];let pT=!vazio,vT=!vazio;
 const cap=()=>{const p0=+g('p0').value;if(link&&c?.L&&!vT&&p0>0)g('v0').value=inp(c.L*Calc.value(1,p0,d.full?0:d.a,d.full?Infinity:d.b))};
 const fillDay=async()=>{const t=g('date').value;if(!t||pT)return;const[b,q]=pair();if(!b||!q)return;$('hint').textContent='Buscando o preço do dia…';let x=null;try{x=(await Precos.days(b,q))?.find(z=>z[0]===Date.parse(t))}catch{}if(!g('p0')||pT||g('date').value!==t)return;
  if(x){g('p0').value=inp(x[1]);cap();$('hint').textContent=link?'Preenchi pelo fechamento do dia e pela liquidez atual. Ajuste se for diferente.':'Preenchi pelo fechamento do dia. Ajuste se for diferente.'}else $('hint').textContent='Não achei o preço desse dia. Digite quanto o token valia.'};
 const full=()=>{if(!link)$('rg').hidden=g('full').checked};full();
 $('pf').oninput=e=>{const i=e.target.id;$('pe').textContent='';if(i==='p-p0'){pT=!!e.target.value;cap()}if(i==='p-v0')vT=!!e.target.value;if(i==='p-full')full();if(['p-date','p-base','p-quote'].includes(i))fillDay()};
 $('pf').onsubmit=async e=>{e.preventDefault();const E=s=>{$('pe').textContent=s},[base,quote]=pair(),o={...d,base,quote,date:g('date').value,p0:+g('p0').value,v0:+g('v0').value};
  if(link)o.col=+g('col').value||0;else{o.full=g('full').checked?1:0;o.a=+g('a').value;o.b=+g('b').value;o.fees=+g('fees').value||0}
  if(!base||!quote)return E('Diga qual é o token e em que moeda ele é cotado.');if(!o.full&&!(o.a>0&&o.b>o.a))return E('O preço máximo precisa ser maior que o mínimo.');if(!o.date)return E('Escolha o dia em que você abriu a posição.');if(o.date>iso())return E('A data está no futuro.');if(!(o.p0>0))return E('Informe o preço do token nesse dia.');if(!(o.v0>0))return E('Informe quanto você colocou.');
  if(d.obs){o.obs=o.ib=o.iq=0;o.hist=[]}o.p=live(o)||o.p||o.p0;try{o.vol=Precos.vol(await Promise.race([Precos.days(base,quote),new Promise(r=>setTimeout(r,4000))]))||o.vol||.6}catch{}
  o.id||='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);o.at=Date.now();o.days||=30;if(!Dados.ok(o))return E('Algum valor não está válido. Confira os campos.');
  try{Dados.save(snap(o))}catch{return E('Não consegui salvar neste aparelho. Libere espaço e tente de novo.')}rows=Dados.get();watch();say('Pool salva.');if(nova)location.replace('#p-'+o.id);else back()};
 return{tick(){}}}

// ---- pool: resumo e menu
const TOOLS={prever:'Previsão',sim:'Simular preço',sair:'Se sair da faixa',taxas:'Taxas',faixa:'Montar nova faixa',proteger:'Proteger',hist:'Histórico'};
function Pool(id){
 const q=find(id).quote,ts=Object.keys(TOOLS).filter(t=>!(t==='sair'&&find(id).full)&&!(t==='hist'&&id==='exemplo'));
 const k=html(`${rows.length>1&&id!=='exemplo'?`<nav class="chips" aria-label="Trocar de pool">${rows.map(p=>`<a href="#p-${esc(p.id)}" data-id="${esc(p.id)}" ${p.id===id?'aria-current="true"':''}>${esc(p.base)}/${esc(p.quote)}</a>`).join('')}</nav>`:''}
 <div class="hero" data-k="hero"><span data-k="lead"></span><div class="big" data-k="pl"></div><span data-k="sub"></span><span data-k="hold"></span>${bar()}<div class="ends"><span data-k="mn"></span><b data-k="px"></b><span data-k="mx"></span></div></div>
 <button class="note" data-k="obs" hidden><span>Contando desde <span data-k="desde"></span></span><b>Informar entrada</b></button>
 <nav class="menu" aria-label="Opções da pool">${ts.map(t=>`<a href="#p-${esc(id)}/${t}">${ic(t)}<span><b>${TOOLS[t]}</b><small data-k="t-${t}"></small></span></a>`).join('')}</nav>`);
 k.obs.onclick=()=>location.hash='p-'+id+'/editar';V.querySelector('.chips [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});
 return{tick(){const p=find(id);if(!p)return;const{d,r,pl,vh}=res(p),z=zero(pl,q);k.hero.classList.toggle('loss',pl<0&&!z);txt(k.lead,z?'No zero a zero':pl<0?'Perdendo':'Ganhando');num(k.pl,pl,v=>amt(v,q));txt(k.sub,`${spc(pl/d.v0)}, vale ${amt(r.value,q)}`);txt(k.hold,zero(vh,q)?'':`${amt(vh,q)} ${vh<0?'pior':'melhor'} que só segurar`);
  setBar(k.bar,d,r.state!=='in');txt(k.mn,d.full?'':n(d.a));txt(k.mx,d.full?'':n(d.b));k.mn.hidden=k.mx.hidden=!!d.full;num(k.px,d.p,v=>where(d,r)+', '+pr(v,q));k.obs.hidden=!p.obs;txt(k.desde,p.date===iso()?'hoje':fdate(p.date));
  {const o=OUT.get(id);txt(k['t-prever'],o?.m?`Cerca de ${amt(look(p,o.m,30).f.est,q)} em taxas nos próximos 30 dias`:'Quanto esta faixa pode render')}txt(k['t-sim'],`E se ${d.base} mudar?`);if(!d.full)txt(k['t-sair'],`${short(r.down.pnl)} ou ${short(r.up.pnl)}`);txt(k['t-taxas'],novo(p)?'Medindo desde hoje':`${amt(r.daily,q)} por dia`);txt(k['t-faixa'],'Testar larguras');txt(k['t-proteger'],r.q.x>1e-12?`Short de ${n(r.q.x)} ${d.base}`:'Nada a proteger');const h=new Set([...(p.hist||[]).map(z=>z.d),iso()]).size;txt(k['t-hist'],h===1?'1 dia':h+' dias');
  for(const a of V.querySelectorAll('.chips a')){const o=find(a.dataset.id);if(o){const v=res(o).pl;a.classList.toggle('loss',v<0&&!zero(v,o.quote))}}}}}
function poolMenu(id){const ex=id==='exemplo',p=find(id);sheet(`<h2>${esc(p.base)}/${esc(p.quote)}</h2><p class="m s">${esc(ex?'Posição de exemplo':place(p.src))}${p.pid&&p.src!=='orca'?', nº '+esc(p.pid):''}</p><div class="items">${ex?'':`<button data-m="ed">${ic('editar')}${p.obs?'Informar quando abri':'Editar dados'}</button><button data-m="up">${ic('gira')}Atualizar agora</button>`}<button data-m="aj">${ic('ajuda')}Como é calculado</button>${ex?'':`<button data-m="rm" class="danger">${ic('lixo')}Deixar de seguir</button>`}</div>`);
 $('sheet').querySelector('.items').onclick=e=>{const m=e.target.closest('button')?.dataset.m;if(m==='ed'){shut();location.hash='p-'+id+'/editar'}if(m==='up'){shut();refresh()}if(m==='aj')help('calc');
  if(m==='rm'){sheet(`<h2>Deixar de seguir ${esc(p.base)}/${esc(p.quote)}?</h2><p class="m">O histórico dela sai deste aparelho. Sua posição na corretora não muda.</p><button class="main" data-m="sim">Deixar de seguir</button><button data-m="nao">Continuar seguindo</button>`);$('sheet').querySelector('[data-m=nao]').onclick=shut;$('sheet').querySelector('[data-m=sim]').onclick=()=>{shut();Dados.del(id);rows=Dados.get();watch();location.replace('#inicio');if(route==='inicio')go();say('Você deixou de seguir a pool.')}}}}
const HELP={prever:['Previsão','Parte das negociações e da liquidez dos últimos 7 dias, calculadas pelas taxas que a pool pagou de verdade, e da sua fatia dessa liquidez.','O tempo na faixa é estimado pela oscilação recente do preço. A margem vem de um teste com 5 pools e 5 semanas: em metade dos casos, as taxas da semana seguinte ficaram até 1,6 vez acima ou abaixo do previsto. Em prazos longos, o erro tende a ser maior.','São só as taxas: a mudança de preço pode tirar ou somar mais que isso. É uma estimativa, não uma garantia. Volume: GeckoTerminal. Taxas e liquidez: blockchain.'],calc:['Como é calculado','Resultado = valor na pool + taxas − custos − o que você colocou. “Só segurar” são os mesmos tokens do primeiro dia, parados na carteira.','O preço vem da Binance, ou da própria pool quando o token não está lá. Recompensas extras, impostos e funding não entram. São cálculos, não recomendação.'],
 sim:['Simular preço','Arraste o gráfico ou o controle. Os dias somam taxas no seu ritmo médio, só quando o preço simulado está dentro da faixa.','A linha tracejada é o resultado de ter só segurado os tokens.'],sair:['Se sair da faixa','Por baixo, a pool termina só com o token; por cima, só com a moeda de cotação. O preço médio é a raiz do preço inicial vezes a borda.','O resultado usa as taxas ganhas até agora.'],
 taxas:['Taxas','A projeção repete seu ritmo médio até aqui e só vale enquanto o preço estiver na faixa.','O custo do risco (LVR) estima quanto a pool perde para quem negocia contra ela, pela oscilação dos últimos 30 dias.'],faixa:['Montar nova faixa','Faixa estreita concentra mais liquidez, mas o preço sai dela mais fácil. A chance é de o preço estar dentro no fim do prazo, pela oscilação recente.','Acima ou abaixo do preço, a pool funciona como venda ou compra aos poucos. O preço médio só vale se ele atravessar a faixa inteira.'],
 proteger:['Proteger com short','Um short ganha quando o token cai e compensa a pool. Como a pool troca de tokens no caminho, a proteção é aproximada e precisa de ajuste.','Funding, margem e risco de liquidação não estão na conta.'],hist:['Histórico','O app guarda o resultado de cada dia em que você o abre. Passe o dedo no gráfico para ver um dia.']};
const help=t=>{sheet(`<h2>${HELP[t][0]}</h2>${HELP[t].slice(1).map(x=>`<p>${x}</p>`).join('')}<button class="main">Entendi</button>`).querySelector('.main').onclick=shut};
const ask1=(t,sub,v,f)=>{const s=sheet(`<h2>${esc(t)}</h2><form><label>${esc(sub)}<input type="number" step="any" min="0" inputmode="decimal" enterkeyhint="done" value="${v?inp(v):''}"></label><button class="main">Salvar</button></form>`);s.querySelector('form').onsubmit=e=>{e.preventDefault();const x=+s.querySelector('input').value;if(!(x>=0))return;shut();f(x)}};
const edit=(id,f)=>{const a=Dados.get(),p=a.find(z=>z.id===id);if(!p)return;f(p);try{Dados.put(a);rows=a;view?.tick(true)}catch{say('Não consegui salvar neste aparelho.')}};

// ---- previsão: junta volume diário, taxa e liquidez da pool
const OUT=new Map();
async function outlook(p){const o=OUT.get(p.id);if(o&&(o.job||Date.now()-o.t<9e5))return o.job||o;const run=async()=>{const{d,r}=res(p),ex=p.id==='exemplo';
  const c=ex?{pool:'0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640',fee:.05,d:[6,18],inv:true,dec:12,p:d.p,L:r.L}:CH.get(ck(p))||await Chain.read(p.src,p.pid),src=ex?'eth3':p.src;if(!ex)CH.set(ck(p),c);
  const[k,g,h]=await Promise.all([Chain.market(src,c),Chain.growth(src,c).catch(()=>null),Precos.volume(Chain.SRC[src][0],c.pool,c.p)]);if(h.length<3)return{t:Date.now(),novo:1};
  const v7=h.slice(-7).reduce((s,z)=>s+z.v,0),real=h.length>=7&&v7>0&&g?.[7]>0,tot=real?v7*k.fee/g[7]:k.act,mine=!ex&&(c.full||c.p>c.a&&c.p<c.b)?c.L:0;
  return{t:Date.now(),m:{L:c.L,others:Math.max(0,tot-mine),fee:k.fee,hist:h,paid:h.length>=30?g?.[30]:0,real}}};
 const job=run().then(x=>{OUT.set(p.id,x);return x},e=>{OUT.delete(p.id);throw e});OUT.set(p.id,{job});return job}
// w: largura de uma faixa de teste com o mesmo dinheiro; sem ela, vale a faixa atual
function look(p,m,days,w){const{d,r}=res(p),P=d.p,a=w?P/(1+w):d.full?0:d.a,b=w?P*(1+w):d.full?Infinity:d.b,one=Calc.value(1,P,a,b),L=w?r.value/one:m.L,M={...m,L};return{d,r,P,a,b,one,L,f:Calc.forecast(P,a,b,M,d.vol,days)}}

// ---- ferramentas
const Tool={
prever(id){const P0=find(id),q=P0.quote;if(id!=='exemplo'&&!ck(P0)){html('<div class="empty"><p>A previsão lê as negociações da pool na blockchain. Esta foi digitada à mão, então não sei qual é a pool.</p><a class="btn main" href="#nova">Adicionar pelo número</a></div>');return{tick(){}}}
 let days=30,w=0,x=1,m=null,dead=false;const k=html(`${seg('d',[[7,'7 dias'],[30,'30 dias'],[90,'90 dias']],days)}<p class="m" data-k="wait" role="status">Lendo as negociações e a liquidez da pool…</p><button data-k="re" hidden>Tentar de novo</button><div data-k="all" hidden style="display:grid;gap:14px"><div class="res"><span class="m">Taxas, se o mercado seguir igual</span><div class="big" data-k="v"></div><span class="m" data-k="sub"></span></div>${seg('r',[[0,'Minha faixa'],[1,'Testar outra']],0)}<div class="ctl" data-k="wb" hidden><span><span data-k="rg"></span><b data-k="wv"></b></span><input id="pw" type="range" min="0" max="1000" value="475" aria-label="Largura da faixa"></div>
 <div class="ctl"><span>Quero ganhar<b data-k="tv"></b></span><input id="pt" type="range" min="-100" max="100" value="0" aria-label="Meta de taxas"></div><h2 class="h" data-k="h"></h2><div class="need" data-k="need"></div><div><svg id="chart" class="low" role="img" aria-label="Negociações por dia nos últimos 30 dias"></svg><p class="m s" data-k="cap"></p></div><div class="kv" data-k="kv"></div><p class="m s" data-k="note"></p></div>`),s=$('chart');
 const tick=()=>{if(!m||k.all.hidden)return;const p=find(id),{d,r,a,b,one,L,f}=look(p,m,days,w),T=f.est*x,V=f.needV(T),O=f.needOthers(T),st=f.stay*x,same=Math.abs(x-1)<.02,money=v=>mon((v+L)*one,q);
  num(k.v,f.est,v=>amt(v,q));txt(k.sub,`${pc(f.est/r.value)} do valor. Margem comum: ${mon(f.low,q)} a ${mon(f.high,q)}`);txt(k.rg,`${n(a)} a ${n(b)}`);txt(k.wv,w?pc(w):'');txt(k.tv,`${amt(T,q)} em ${days} dias`);
  txt(k.h,same?'Para render isso, precisa manter':x>1?'Para chegar lá, basta um destes':'Para render isso, qualquer um pode piorar até');
  const ok=(c,t)=>`<em class="${c?'ok':'no'}">${t}</em>`,R=[['Negociações por dia',`pelo menos ${mon(V,q)}`,`média de 7 dias: ${mon(f.V,q)}`,f.V>=V*.98],['Liquidez dividindo as taxas',O>0?`no máximo ${money(O)}`:'não chega só com isso',`${m.real?'média de 7 dias':'agora'}: ${money(m.others)}`,O>=m.others*.98],['Tempo dentro da faixa',st<=1?`pelo menos ${pc(st,0)}`:'não chega só com isso',`previsto: ${pc(f.stay,0)}; últimos 30 dias: ${pc(f.pastIn,0)}`,x<=1.02]];
  k.need.innerHTML=R.map(([t,v,h,c])=>`<div><span>${t}</span><b>${esc(v)}</b><small>${esc(h)}</small>${ok(c,c?'Hoje dá':'Falta')}</div>`).join('');
  const H=m.hist.slice(-30),W=s.clientWidth,A=s.clientHeight,mx=Math.max(V*1.08,...H.map(z=>z.v)),cut=V>Math.max(...H.map(z=>z.v))*2.5,top=cut?Math.max(...H.map(z=>z.v))*1.15:mx,bw=W/H.length;s.innerHTML=H.map((z,i)=>{const h=Math.max(2,z.v/top*(A-6));return`<rect x="${i*bw+1}" y="${A-h}" width="${Math.max(1,bw-2)}" height="${h}" rx="2" fill="${z.v>=V?'var(--up)':'var(--bars)'}"/>`}).join('')+(cut?'':`<line x1="0" x2="${W}" y1="${A-V/top*(A-6)}" y2="${A-V/top*(A-6)}" stroke="var(--pool)" stroke-width="2" stroke-dasharray="6 4"/>`);
  txt(k.cap,`${H.filter(z=>z.v>=V).length} dos últimos ${H.length} dias tiveram as negociações necessárias`);
  const lv=r.lvr*(L/r.L)/365*days*f.stay,K=[[`Esta faixa nos últimos ${f.pastDays} dias`,amt(f.past,q)],...(!w&&!p.obs&&r.days>=3&&d.fees>0?[[`Seu ritmo real em ${days} dias`,amt(r.daily*days,q)]]:[]),['Custo do risco no período',amt(lv,q)]];k.kv.innerHTML=K.map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('');
  txt(k.note,(r.state!=='in'&&!w?'O preço está fora da faixa: a previsão só conta o tempo em que ele pode voltar. ':'')+(m.real?'':'Nesta rede só consigo medir a liquidez de agora, então a previsão é menos precisa. ')+'Estimativa só das taxas, não é garantia.')};
 const load=async()=>{k.re.hidden=true;k.wait.hidden=false;k.wait.textContent='Lendo as negociações e a liquidez da pool…';try{const o=await outlook(find(id));if(dead)return;if(o.novo){k.wait.textContent='Esta pool ainda não tem dias suficientes de negociação para prever.';return}m=o.m;k.wait.hidden=true;k.all.hidden=false;tick()}catch{if(dead)return;k.wait.textContent=navigator.onLine?'A fonte de negociações não respondeu. Tente de novo em um minuto.':'Sem internet: a previsão precisa de dados atuais.';k.re.hidden=false}};
 k.re.onclick=load;onSeg('d',v=>{days=+v;tick()});onSeg('r',v=>{w=+v?.01*300**($('pw').value/1000):0;k.wb.hidden=!w;tick()});$('pw').oninput=e=>{w=.01*300**(e.target.value/1000);tick()};$('pt').oninput=e=>{x=Math.abs(e.target.value)<4?1:4**(e.target.value/100);tick()};
 const ro=new ResizeObserver(tick);ro.observe(s);load();return{tick,end(){dead=true;ro.disconnect()}}},

sim(id){const q=find(id).quote,B=esc(find(id).base);
 const k=html(`<div class="res" data-k="res"><span class="m" data-k="lead"></span><div class="big" data-k="v"></div><span class="m" data-k="cmp"></span></div>${seg('g',[[2,'Gráfico'],[3,'3D']],2)}<div data-k="g2"><svg id="chart" role="img" aria-label="Resultado conforme o preço; arraste para mudar o preço"></svg><div class="key"><span>Pool</span><span>Só segurar</span></div></div><div id="sea" hidden role="img" aria-label="Relevo 3D do resultado por preço e dias"><div class="wait">Carregando o 3D…</div></div>
 <input id="sim" type="range" min="0" max="1000" aria-label="Preço simulado"><div class="quick">${[-20,-10,0,10,20].map(v=>`<button data-q="${v}">${v?(v<0?'−':'+')+Math.abs(v)+'%':'Agora'}</button>`).join('')}</div>${seg('d',[[0,'Hoje'],[7,'7 dias'],[30,'30 dias'],[90,'90 dias']],0)}`);
 const sl=$('sim'),ch=$('chart');let S=null,T=0,lo,hi,x,sea=null,key='',dead=false;
 const range=d=>{const a=[d.p0,d.p*.78,d.p*1.23,...(d.full?[]:[d.a,d.b])];lo=Math.min(...a)*.95;hi=Math.max(...a)*1.05};
 const fut=(P,t)=>x.r.pnl(P)+(x.d.full||(P>x.d.a&&P<x.d.b)?x.r.daily*t:0);
 function chart(){const W=ch.clientWidth,H=ch.clientHeight;if(!W||!x)return;const{d,r}=x,X=v=>11+(v-lo)/(hi-lo)*(W-22),G=Array.from({length:121},(_,i)=>lo+(hi-lo)*i/120),hd=P=>r.H(P)-d.v0,f=P=>fut(P,T),ys=G.flatMap(P=>[f(P),hd(P)]).concat(0),y0=Math.min(...ys),y1=Math.max(...ys),Y=v=>12+(y1-v)/((y1-y0)||1)*(H-40),L=f=>'M'+G.map(P=>X(P).toFixed(1)+','+Y(f(P)).toFixed(1)).join('L'),P=S??d.p;
  ch.innerHTML=(d.full?'':`<rect x="${X(d.a)}" y="0" width="${X(d.b)-X(d.a)}" height="${H-24}" rx="6" fill="var(--soft)"/><text x="${X(d.a)}" y="${H-6}" text-anchor="middle">${n(d.a)}</text><text x="${X(d.b)}" y="${H-6}" text-anchor="middle">${n(d.b)}</text>`)+`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)"/><text x="${W-2}" y="${Y(0)+16}" text-anchor="end">zero a zero</text><path d="${L(hd)}" fill="none" stroke="var(--hold)" stroke-width="2.5" stroke-dasharray="7 5"/><path d="${L(f)}" fill="none" stroke="var(--pool)" stroke-width="4"/><line x1="${X(P)}" x2="${X(P)}" y1="0" y2="${H-24}" stroke="var(--pool)" stroke-dasharray="2 4"/><circle cx="${X(P)}" cy="${Y(f(P))}" r="11" fill="${f(P)<0?'var(--loss)':'var(--gain)'}" stroke="var(--pool)" stroke-width="3.5"/>`}
 function draw(){const{d,r}=x,P=S??d.p,a=fut(P,T),b=r.H(P)-d.v0,o=P/d.p-1;txt(k.lead,`${d.base} a ${pr(P,q)}${Math.abs(o)<.0005?', preço de agora':', '+spc(o)}`);k.v.textContent=sg(a,q);k.res.classList.toggle('loss',a<0&&!zero(a,q));txt(k.cmp,`Só segurar: ${sg(b,q)}`);if(S==null)sl.value=(d.p-lo)/(hi-lo)*1000;sl.setAttribute('aria-valuetext',pr(P,q));if(!k.g2.hidden)chart();
  if(sea){const z=[lo,hi,d.a,d.b,d.v0,d.p0,+d.fees.toPrecision(4)].join();if(z!==key){key=z;sea.set({lo,hi,a:d.a,b:d.b,full:d.full,days:90,p:P,f:fut,fmt:n,label:sg(a,q)})}else{sea.price(P);sea.label(sg(a,q))}}}
 const put=P=>{S=Math.min(hi,Math.max(lo,P));sl.value=(S-lo)/(hi-lo)*1000;draw()};
 sl.oninput=()=>{S=lo+(hi-lo)*sl.value/1000;draw()};V.querySelector('.quick').onclick=e=>{const v=e.target.dataset.q;if(v==null)return;if(v==='0'){S=null;draw()}else put(x.d.p*(1+v/100))};
 const drag=e=>{const b=ch.getBoundingClientRect();put(lo+(hi-lo)*(e.clientX-b.left-11)/(b.width-22))};ch.onpointerdown=e=>{ch.setPointerCapture(e.pointerId);drag(e)};ch.onpointermove=e=>{if(e.buttons)drag(e)};
 onSeg('d',v=>{T=+v;draw()});onSeg('g',async v=>{const d3=v==='3';k.g2.hidden=d3;$('sea').hidden=!d3;if(!d3)return chart();if(sea)return;
  try{await load3d();if(dead||sea)return;sea=Scene3D.sea($('sea'),()=>{});$('sea').querySelector('.wait')?.remove();draw()}catch{const w=$('sea')?.querySelector('.wait');if(w)w.textContent='O 3D não abriu neste aparelho. Use o gráfico.'}});
 const ro=new ResizeObserver(()=>{if(!k.g2.hidden)chart()});ro.observe(ch);
 return{tick(f){x=res(find(id));if(lo==null||x.d.p<lo||x.d.p>hi)range(x.d);draw();if(sea&&!f)sea.tick()},end(){dead=true;ro.disconnect();sea?.stop()}}},

sair(id){const q=find(id).quote;let side=res(find(id)).r.state==='above'?'up':'down';
 const k=html(`${seg('s',[['down','Por baixo'],['up','Por cima']],side)}<div class="res" data-k="res"><span class="m" data-k="lead"></span><div class="big" data-k="v"></div><span class="m" data-k="sub"></span></div><div><div class="mix"><span data-k="mb"></span><span data-k="mq"></span></div></div><div class="kv" data-k="kv"></div><button class="main" data-k="go"></button>`);
 const tick=()=>{const{d,r}=res(find(id)),dn=side==='down',u=dn?r.down:r.up,e=dn?d.a:d.b;txt(k.lead,`${d.base} a ${pr(e,q)}`);num(k.v,u.pnl,v=>sg(v,q));k.res.classList.toggle('loss',u.pnl<0);txt(k.sub,dn?'Abaixo disso, continua caindo':'Acima disso, para de crescer');k.mb.style.flexBasis=dn?'100%':'0%';k.mb.style.padding=dn?'':'0';txt(k.mb,dn?`100% em ${d.base}`:'');txt(k.mq,dn?'':`100% em ${q}`);k.mq.style.padding=dn?'0':'';
  const t=dn?u.bought>1e-12:u.sold>1e-12,R=[[dn?'Compra em média a':'Vende em média a',t?pr(u.avg,q):'não '+(dn?'compra':'vende')+' mais'],['Você fica com',dn?`${n(u.x)} ${d.base}`:amt(u.y,q)],...(dn?[['Empata em',pr(u.net,q)]]:[]),['Contra só segurar',sg(u.vs,q)]];k.kv.innerHTML=R.map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('');txt(k.go,dn?'Montar faixa para recuperar':'Montar faixa para recomprar')};
 onSeg('s',v=>{side=v;tick()});k.go.onclick=()=>{const{d,r}=res(find(id)),dn=side==='down';preset={id,side:dn?'up':'down',P:(dn?r.state==='below':r.state==='above')?0:dn?d.a:d.b};location.hash=`p-${id}/faixa`};return{tick}},

taxas(id){const q=find(id).quote;let m=30;const P0=find(id),link=!!ck(P0);
 const k=html(`${seg('m',[[1,'Dia'],[7,'Semana'],[30,'Mês'],[365,'Ano']],m)}<div class="res"><span class="m">No seu ritmo médio</span><div class="big" data-k="v"></div><span class="m" data-k="sub"></span></div><div class="kv" data-k="kv"></div>${id==='exemplo'?'':`<button data-k="ed">${link?'Informar taxas já sacadas':'Atualizar taxas ganhas'}</button>`}`);
 if(k.ed)k.ed.onclick=()=>{const p=find(id);link?ask1('Taxas já sacadas',`Total em ${q}`,p.col,v=>edit(id,z=>{z.col=v})):ask1('Taxas ganhas',`Total até agora, em ${q}`,p.fees,v=>edit(id,z=>{z.fees=v}))};
 const tick=()=>{const p=find(id),{d,r}=res(p),c=CH.get(ck(p)),l=r.lvr/365*m,f=r.daily*m,inn=r.state==='in',nv=novo(p);num(k.v,f,v=>amt(v,q));txt(k.sub,nv?'Comecei a medir hoje; a média melhora a cada dia':inn?`${pc(r.apr)} ao ano sobre o que você colocou`:'Parada agora: o preço está fora da faixa');
  const R=[[p.obs?'Ganho desde que segue':'Ganho até agora',amt(d.fees,q)],...(c?[['A receber agora',`${n(c.fb)} ${c.base} + ${n(c.fq)} ${c.quote}`]]:[]),...(p.col?[['Já sacado',amt(p.col,q)]]:[]),...(inn&&!nv?[['Custo do risco no período',amt(l,q)],[f>=l?'Sobra para você':'Falta para compensar',amt(f-l,q)]]:[])];k.kv.innerHTML=R.map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')};
 onSeg('m',v=>{m=+v;tick()});return{tick}},

faixa(id){const q=find(id).quote,pre=preset?.id===id?preset:null;preset=null;let side=pre?.side||'mid',days=30,w=.15;const P0=pre?.P||0;
 const k=html(`${seg('s',[['down','Abaixo'],['mid','Em volta'],['up','Acima']],side)}<div class="res"><span class="m" data-k="lead"></span><div class="big" data-k="v" style="font-size:clamp(28px,8vw,40px)"></div><span class="m" data-k="sub"></span></div>${bar('free')}<div class="ctl"><span>Largura<b data-k="w"></b></span><input id="wd" type="range" min="0" max="1000" aria-label="Largura da faixa"></div><button data-k="fit" hidden></button>${seg('d',[[7,'7 dias'],[30,'30 dias'],[90,'90 dias']],days)}<div class="kv" data-k="kv"></div>`);
 const sl=$('wd'),toS=w=>Math.log(w/.01)/Math.log(300)*1000;let goal=0;
 const tick=()=>{const{d,r}=res(find(id)),P=P0||d.p,a=side==='up'?P:P/(1+w),b=side==='down'?P:P*(1+w),avg=Math.sqrt(a*b);sl.value=toS(w);txt(k.w,pc(w));txt(k.lead,P0?`Supondo ${d.base} a ${pr(P,q)}`:`${d.base} agora a ${pr(P,q)}`);txt(k.v,`${n(a)} a ${n(b)}`);
  setBar(k.bar,{a,b,p:P},false);const pin=(x,y)=>Calc.probIn(P,x,y,d.vol,days),R=[];goal=0;
  if(side==='mid'){txt(k.sub,`Concentra ${(2*Math.sqrt(P)/Calc.value(1,P,a,b)).toLocaleString('pt-BR',{maximumFractionDigits:1})}× mais que a faixa completa`);R.push([`Chance de estar nela em ${days} dias`,pc(pin(a,b),0)]);if(!d.full)R.push(['Na sua faixa atual',pc(pin(d.a,d.b),0)]);R.push(['Custo estimado da troca',amt(r.value/2*.003,q)])}
  else if(side==='up'){const c=r.down?.net||0;txt(k.sub,`Vende ${d.base} em média a ${pr(avg,q)}`);if(c&&(P0||r.state==='below')){goal=(c/P)**2-1;R.push(['Seu custo por '+d.base,pr(c,q)],['Empata se atravessar',avg>=c*.9999?'Sim':'Não'])}R.push([`Chance de passar do topo em ${days} dias`,pc(Calc.probIn(P,b,Infinity,d.vol,days),0)])}
  else{const s=r.up?.sold>0?r.up.avg:0;txt(k.sub,`Compra ${d.base} em média a ${pr(avg,q)}`);if(s&&(P0||r.state==='above')){goal=(P/s)**2-1;R.push(['Você vendeu em média a',pr(s,q)],['Recompra mais barato',avg<=s*1.0001?'Sim':'Não'])}R.push([`Chance de passar do piso em ${days} dias`,pc(Calc.probIn(P,0,a,d.vol,days),0)])}
  k.fit.hidden=!(goal>=.01&&goal<=3&&Math.abs(goal-w)>.002);txt(k.fit,side==='up'?'Ajustar para empatar':'Ajustar para recomprar ao preço da venda');k.kv.innerHTML=R.map(([a,b])=>`<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')};
 sl.oninput=()=>{w=.01*300**(sl.value/1000);tick()};k.fit.onclick=()=>{w=goal;tick()};onSeg('s',v=>{side=v;tick()});onSeg('d',v=>{days=+v;tick()});return{tick}},

proteger(id){const q=find(id).quote,B=find(id).base;let h=1,s=-.1;
 const k=html(`<div class="res" data-k="res"><span class="m" data-k="lead"></span><div class="big" data-k="v"></div><span class="m" data-k="sub"></span></div><div class="ctl"><span>Se ${esc(B)} mudar<b data-k="sv"></b></span><input id="ps" type="range" min="-50" max="50" aria-label="Variação do preço"></div><div class="ctl"><span>Quanto proteger<b data-k="hv"></b></span><input id="ph" type="range" min="0" max="100" step="5" aria-label="Parte protegida"></div><div class="kv" data-k="kv"></div>`);$('ps').value=s*100;$('ph').value=h*100;
 const tick=()=>{const{d,r}=res(find(id)),P=d.p*(1+s),x=h*r.q.x,a=r.V(P)-r.V(d.p),b=x*(d.p-P),t=a+b;txt(k.sv,s?spc(s):'0%');txt(k.hv,pc(h,0));txt(k.lead,`${d.base} a ${pr(P,q)}`);k.v.textContent=sg(t,q);k.res.classList.toggle('loss',t<0&&!zero(t,q));txt(k.sub,r.q.x>1e-12?'Pool e short juntos, sem novas taxas':`A pool está toda em ${q}: não há ${d.base} para proteger`);
  k.kv.innerHTML=[['Tamanho do short',`${n(x)} ${d.base}`],['A pool muda',sg(a,q)],['O short muda',sg(b,q)]].map(([a,b])=>`<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')};
 $('ps').oninput=e=>{s=e.target.value/100;tick()};$('ph').oninput=e=>{h=e.target.value/100;tick()};return{tick}},

hist(id){const q=find(id).quote;let m=30,at=null,H=[];
 const k=html(`${seg('m',[[7,'7 dias'],[30,'30 dias'],[9999,'Tudo']],m)}<div class="res" data-k="res"><span class="m" data-k="lead"></span><div class="big" data-k="v"></div><span class="m" data-k="sub"></span></div><svg id="chart" role="img" aria-label="Resultado por dia; passe o dedo para ver um dia"></svg><p class="m" data-k="no"></p>`),s=$('chart');
 const tick=()=>{const p=find(id),{d,pl}=res(p),c=new Date();c.setDate(c.getDate()-m);H=[...(p.hist||[]).filter(h=>h.d!==iso()),{d:iso(),p:d.p,pnl:pl}].filter(h=>Date.parse(h.d)>=c);const i=at==null?H.length-1:Math.min(at,H.length-1),h=H[i];txt(k.lead,h.d===iso()?'Hoje':fdate(h.d));k.v.textContent=sg(h.pnl,q);k.res.classList.toggle('loss',h.pnl<0&&!zero(h.pnl,q));txt(k.sub,`${d.base} a ${pr(h.p,q)}`);txt(k.no,H.length<2?'O gráfico aparece a partir do segundo dia. Abra o app uma vez por dia para guardar o resultado.':'');s.style.display=H.length<2?'none':'';if(H.length<2)return;
  const W=s.clientWidth,A=s.clientHeight,v=H.map(z=>z.pnl),a=Math.min(0,...v),b=Math.max(0,...v),t=H.map(z=>Date.parse(z.d)),X=i=>12+(t[i]-t[0])/(t.at(-1)-t[0])*(W-24),Y=z=>14+(b-z)/((b-a)||1)*(A-28);s._x=X;
  s.innerHTML=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)"/><path d="M${v.map((z,i)=>X(i)+','+Y(z)).join('L')}" fill="none" stroke="var(--pool)" stroke-width="4" stroke-linejoin="round"/><line x1="${X(i)}" x2="${X(i)}" y1="0" y2="${A}" stroke="var(--pool)" stroke-dasharray="2 4"/><circle cx="${X(i)}" cy="${Y(v[i])}" r="10" fill="${v[i]<0?'var(--loss)':'var(--gain)'}" stroke="var(--pool)" stroke-width="3.5"/>`};
 const pick=e=>{if(!s._x)return;const x=e.clientX-s.getBoundingClientRect().left;let b=0;H.forEach((_,i)=>{if(Math.abs(s._x(i)-x)<Math.abs(s._x(b)-x))b=i});at=b;tick()};s.onpointerdown=e=>{s.setPointerCapture(e.pointerId);pick(e)};s.onpointermove=e=>{if(e.buttons)pick(e)};onSeg('m',v=>{m=+v;at=null;tick()});return{tick}}};
let preset=null,p3=null;const js=s=>new Promise((r,e)=>{const x=document.createElement('script');x.src=s;x.onload=r;x.onerror=e;document.body.append(x)}),load3d=()=>p3||=js('vendor/three.min.js').then(()=>js('src/scene.js?v=5')).catch(e=>{p3=null;throw e});
async function vols(ids){for(const id of ids){const p=find(id);if(!p)continue;try{const v=Precos.vol(await Precos.days(p.base,p.quote));if(v>.001){if(id==='exemplo'){EX.vol=v;view?.tick(true)}else edit(id,z=>{z.vol=v})}}catch{}}}
// exemplo com preço real de 45 dias atrás e valores inventados
async function example(){const r=v=>+v.toPrecision(v>=1000?3:2);if(!Precos.ready)try{await Precos.book()}catch{}let p=Precos.price('ETH','USDC')||3000,o=p;try{const d=await Precos.days('ETH','USDC');o=d?.at(-46)?.[1]||p}catch{}EX={id:'exemplo',base:'ETH',quote:'USDC',full:0,a:r(o/1.15),b:r(o*1.15),p0:o,p,v0:10000,date:ago(45),fees:120,cost:15,vol:.6,days:30,src:'',pid:'',col:0,obs:0,ib:0,iq:0,hist:[]}}

// ---- ajustes
let ask=null;const solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
function Config(){const k=html(`<div class="items"><button data-k="in" ${ask?'':'hidden'}>${ic('desce')}<span>Instalar app<small>Abre em janela própria, com ícone</small></span></button><button data-k="up">${ic('gira')}<span>Atualizar preços e taxas</span></button><button data-k="bk" ${rows.length?'':'hidden'}>${ic('desce')}<span>Baixar backup<small>Para guardar ou levar a outro aparelho</small></span></button><button data-k="rs">${ic('sobe')}<span>Restaurar backup</span></button><a href="#p-exemplo">${ic('pools')}<span>Ver pool de exemplo</span></a><button data-k="aj">${ic('ajuda')}<span>Como é calculado</span></button></div><input type="file" id="rsf" accept=".json,application/json" aria-label="Arquivo de backup" hidden><p class="m s">${!solo&&/iphone|ipad/i.test(navigator.userAgent)?'Para instalar no iPhone: Compartilhar, depois Adicionar à Tela de Início. ':''}Suas pools ficam só neste aparelho.</p>`);
 k.in.onclick=async()=>{const p=ask;ask=null;k.in.hidden=true;await p?.prompt()};k.up.onclick=refresh;k.aj.onclick=()=>help('calc');
 k.bk.onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(Dados.get(),null,1)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='pools-backup-'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};k.rs.onclick=()=>$('rsf').click();
 $('rsf').onchange=async e=>{const x=e.target.files[0];if(!x)return;try{const a=Dados.clean(JSON.parse(await x.text()));if(!a.length)throw 0;const ids=new Set(a.map(p=>p.id));Dados.put([...a,...Dados.get().filter(p=>!ids.has(p.id))]);rows=Dados.get();watch();poll();location.hash='inicio';say(a.length===1?'1 pool restaurada.':a.length+' pools restauradas.')}catch{say('Esse arquivo não tem pools válidas.')}};return{tick(){}}}

// ---- navegação
$('tabs').innerHTML=[['inicio','pools','Pools'],['nova','mais','Adicionar'],['ajustes','ajustes','Ajustes']].map(([h,i,t])=>`<a href="#${h}">${ic(i)}${t}</a>`).join('');$('back').innerHTML=ic('volta');
const depth=h=>h.startsWith('p-')?h.includes('/')?2:1:h==='manual'?1:0,parent=h=>h==='manual'?'nova':h.includes('/')?h.split('/')[0]:'inicio';let trail=[];
const back=()=>{const p=parent(route);if(trail.at(-2)===p)history.back();else location.replace('#'+p)};$('back').onclick=back;
async function go(){let h=location.hash.slice(1)||'inicio';shut();view?.end?.();view=null;let[a,t]=h.split('/');const id=a.slice(2);
 if(a==='p-exemplo'&&!EX){V.innerHTML='<p class="m">Montando o exemplo…</p>';await example();if((location.hash.slice(1)||'inicio')!==h)return;vols(['exemplo'])}
 if(a.startsWith('p-')&&!find(id)||!/^(p-|nova$|manual$|ajustes$|inicio$)/.test(a)||t&&!TOOLS[t]&&t!=='editar'||t==='editar'&&id==='exemplo'){h=a='inicio';t='';history.replaceState(null,'','#inicio')}
 route=h;if(trail.at(-2)===h)trail.pop();else if(trail.at(-1)!==h)trail.push(h);
 // tela larga: a lista já está à esquerda, então o início mostra a primeira pool
 const wide=big.matches;let show=a,sid=id;if(wide&&a==='inicio'&&rows.length){sid=rows[0].id;show='p-'+sid;route=show}
 let T='Pools';const pool=show.startsWith('p-'),p=pool&&find(sid),par=pool?p.base+'/'+p.quote:'';
 V.scrollTop=0;if(pool)view=t==='editar'?(T=p.obs?'Informar entrada':'Editar',Form(p)):t?(T=`${TOOLS[t]}`,Tool[t](sid)):(T=par+(sid==='exemplo'?' (exemplo)':''),Pool(sid));
 else if(a==='nova'){T='Adicionar pools';view=Add()}else if(a==='manual'){T='Digitar pool';view=Form({base:'',quote:'',full:0,a:0,b:0,p0:0,p:0,v0:0,date:'',fees:0,cost:0,vol:.6,days:30,src:'',pid:'',col:0,obs:0,ib:0,iq:0},true)}else if(a==='ajustes'){T='Ajustes';view=Config()}else view=Home();
 $('title').textContent=t&&t!=='editar'?T+(wide?', '+par:''):T;$('back').hidden=!depth(h)||(wide&&pool&&!t&&sid!=='exemplo');
 const act=$('act');act.hidden=!pool||t==='editar';act.innerHTML=ic(t?'ajuda':'menu');act.setAttribute('aria-label',t?'Ajuda':'Mais opções');act.onclick=()=>t?help(t):poolMenu(sid);
 const tab=a==='nova'||a==='manual'?'nova':a==='ajustes'?'ajustes':'inicio';for(const x of $('tabs').children)x.getAttribute('href')==='#'+tab?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current');
 if(wide){if(rows.length)sideTick=List($('side'));else{sideTick=null;$('side').innerHTML='<p class="m">As pools que você seguir aparecem aqui.</p>'}}else{sideTick=null;$('side').innerHTML=''}
 view.tick(true);sideTick?.();$('title').focus({preventScroll:true})}
const nav=()=>{const h=location.hash.slice(1)||'inicio',d=depth(h)-depth(route);document.documentElement.dataset.dir=big.matches||!d?'':d>0?'in':'out';if(document.startViewTransition&&!calm&&!document.hidden)document.startViewTransition(go);else go()};
addEventListener('hashchange',nav);big.addEventListener('change',go);

// ---- rotina ao vivo
const watch=()=>Precos.watch([['ETH','USDC'],...rows.map(p=>[p.base,p.quote]),...rows.filter(p=>!usd(p.quote)).map(p=>[p.quote,'USDT'])]);
const net=()=>{const ok=navigator.onLine&&Precos.age<20000;$('net').className=ok?'on':'';txt($('net'),ok?'ao vivo':navigator.onLine?'conectando…':'sem internet')};
const st=new Map();let lastT=0;
function beat(){const t=Date.now();if(t-lastT<900)return;lastT=t;net();
 for(const p of rows){const{d,r}=res(p),o=st.get(p.id);if(o&&o.s!==r.state&&o.k===p.at&&!d.full)say(`${p.base}/${p.quote} ${r.state==='in'?'voltou para a faixa.':'saiu da faixa por '+(r.state==='below'?'baixo.':'cima.')}`);if(live(p))st.set(p.id,{s:r.state,k:p.at})}
 view?.tick();sideTick?.()}
let polling=false;
async function poll(){if(polling)return;polling=true;try{const T=new Map();for(const p of rows){const k=ck(p);if(k)T.set(k,p)}const q=[...T];
 await Promise.all([0,1,2].map(async()=>{for(let x;x=q.shift();)try{CH.set(x[0],await Chain.read(x[1].src,x[1].pid))}catch{}}));
 const a=Dados.get();let ch=0;for(const p of a){const c=CH.get(ck(p));if(!c)continue;const o=p.last,low=(v,w)=>w===0||v<w*.2;
  // queda forte nas duas pontas = taxas sacadas: soma a última leitura às já sacadas
  if(o&&(o.b||o.q)&&low(c.fb,o.b)&&low(c.fq,o.q)){const v=due({...c,fb:o.b,fq:o.q},p,live(p)||p.p);p.col=+(p.col+v).toPrecision(8);say(`Você sacou taxas de ${p.base}/${p.quote}? Somei cerca de ${amt(v,p.quote)} às já sacadas.`,12000)}
  p.last={b:c.fb,q:c.fq};ch=1}
 if(ch)try{Dados.put(a);rows=a}catch{}lastT=0;beat()}finally{polling=false}}
async function refresh(){say('Atualizando…');try{await Precos.book();watch();await poll();autosave();say('Tudo atualizado.')}catch{say('Sem conexão agora. Tente de novo em instantes.')}}

addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;if(route==='ajustes')go()});addEventListener('appinstalled',()=>{ask=null;if(route==='ajustes')go();say('App instalado.')});
if(/^https?:$/.test(location.protocol)){navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
Precos.on(beat);go();
(async function boot(){try{await Precos.book();watch();lastT=0;beat();await poll();autosave();vols(rows.map(p=>p.id))}catch{net();setTimeout(boot,8000)}})();
setInterval(()=>{net();if(navigator.onLine&&Precos.ready&&Precos.age>25000)Precos.book().then(()=>{watch();beat()}).catch(()=>{})},5000);
setInterval(()=>{if(!document.hidden)poll()},30000);setInterval(autosave,300000);addEventListener('online',net);addEventListener('offline',net);document.addEventListener('visibilitychange',()=>{if(!document.hidden){lastT=0;beat();poll()}});
}
