{
const $=i=>document.getElementById(i),V=$('view'),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const iso=(t=new Date())=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'),ago=n=>{const t=new Date();t.setDate(t.getDate()-n);return iso(t)},fdate=s=>s.split('-').reverse().join('/');
// ---- números em português, com cifrão quando a cotação é em dólar ou real
const n=v=>{const A=Math.abs(v);if(!Number.isFinite(v))return'–';if(A>0&&A<1)return v.toLocaleString('pt-BR',{maximumSignificantDigits:4});const d=A>=10000?0:2;return v.toLocaleString('pt-BR',{minimumFractionDigits:A?d:0,maximumFractionDigits:d})};
const usd=q=>/^(USD.*|DAI|.*USD)$/i.test(q),cur=q=>usd(q)?'US$\u00a0':/^BRLA?$/i.test(q)?'R$\u00a0':'';
const amt=(v,q)=>{const c=cur(q),A=Math.abs(v);return c?c+(A<1?A.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):n(A)):n(A)+' '+q};
const sg=(v,q)=>(Math.abs(v)<(cur(q)?.005:1e-9)?'':v>0?'+':'−')+amt(v,q),pr=(v,q)=>cur(q)?cur(q)+n(v):n(v)+' '+q,pc=(v,d=1)=>(Math.abs(v)*100).toLocaleString('pt-BR',{maximumFractionDigits:Math.abs(v)>=1?0:d})+'%',inp=v=>String(+(+v).toPrecision(7));
const say=(s,t=6000)=>{$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>$('toast').classList.remove('on'),t)};
// contador que corre até o novo valor
const tw=new WeakMap();
function num(el,v,f){if(!el)return;let s=tw.get(el);if(!s||calm||document.hidden){tw.set(el,{c:v});el.textContent=f(v);return}s.g=v;s.f=f;if(s.on)return;s.on=1;let t=performance.now();
 const go=()=>{if(!el.isConnected)return;const k=performance.now();s.c+=(s.g-s.c)*(1-Math.exp((t-k)/120));t=k;if(Math.abs(s.g-s.c)<=Math.abs(s.g)*1e-5+1e-9){s.c=s.g;s.on=0}el.textContent=s.f(s.c);if(s.on)requestAnimationFrame(go)};go()}
const txt=(el,s)=>{if(el&&el.textContent!==s)el.textContent=s};

// ---- posição com preço e taxas de agora
const CH=new Map();let rows=Dados.get(),EX=null;
const ck=d=>Chain.okId(d.src,d.pid)?d.src+':'+d.pid:'',flip=(c,d)=>Precos.sym(d.base)===Precos.sym(c.quote)&&Precos.sym(d.quote)===Precos.sym(c.base),due=(c,d,p)=>flip(c,d)?c.fq*p+c.fb:c.fb*p+c.fq;
// preço da Binance; sem par lá, ou se divergir mais de 5% (token homônimo), vale o preço da própria pool
function live(p){const v=Precos.price(p.base,p.quote),c=CH.get(ck(p));if(!c)return v;const k=flip(c,p)?1/c.p:c.p;return!v?k:Date.now()-c.t<180000&&Math.abs(v/k-1)>.05?k:v}
function res(p){const v=live(p)||p.p,c=CH.get(ck(p)),d={...p,p:v,fees:c?p.col+due(c,p,v):p.fees},r=Calc.run(d,iso());return{d,r,pl:r.pnl(v),vh:r.vs(v)}}
const find=id=>id==='exemplo'?EX:rows.find(p=>p.id===id);
const snap=p=>{const{d,r,pl,vh}=res(p);return{...p,p:d.p,fees:d.fees,hist:[...(p.hist||[]).filter(x=>x.d!==iso()),{d:iso(),p:d.p,f:d.fees,v:r.value,pnl:pl,vh}].slice(-730)}};
function autosave(){const a=Dados.get();let ch=0;rows=a.map(p=>live(p)?(ch=1,snap(p)):p);if(ch)try{Dados.put(rows)}catch{}}
const place=p=>Chain.SRC[p.src]?Chain.SRC[p.src][1]+(p.src==='orca'?'':' na '+Chain.N[Chain.SRC[p.src][0]][0]):'';
const bar=()=>'<div class="bar" data-k="bar"><i></i><i class="r"></i><u></u></div>';
function setBar(e,d,r){if(!e)return;e.hidden=!!d.full;if(d.full)return;const lo=Math.min(d.a,d.p)*.96,hi=Math.max(d.b,d.p)*1.04,x=v=>(v-lo)/(hi-lo)*100;e.classList.toggle('off',r.state!=='in');e.children[1].style.left=x(d.a)+'%';e.children[1].style.right=100-x(d.b)+'%';e.children[2].style.left=`clamp(11px,${x(d.p)}%,calc(100% - 11px))`}
const where=(d,r)=>d.full?'Faixa completa':r.state==='in'?'Na faixa, gerando taxas':r.state==='below'?'Saiu por baixo, sem taxas':'Saiu por cima, sem taxas';

// ---- telas: cada uma devolve {tick, end}
let view=null,route='';
const html=s=>{V.innerHTML=s;return Object.fromEntries([...V.querySelectorAll('[data-k]')].map(e=>[e.dataset.k,e]))};

function Home(){
 if(!rows.length){html(`<section class="narrow"><h1 class="big" tabindex="-1" style="font-size:clamp(38px,10vw,60px)">Sua pool está ganhando ou perdendo?</h1><p style="margin:16px 0 4px;font-size:19px">Cole o link ou o número da sua posição. Não precisa conectar carteira.</p>${finder()}<div class="row" style="margin-top:20px"><a class="link" href="#manual">Digitar os dados à mão</a><a class="link" href="#exemplo">Ver um exemplo</a></div></section>${foot()}`);finderOn();footOn();return{tick(){}}}
 const k=html(`<section class="total"><h1 tabindex="-1" class="m" style="font-size:18px;font-weight:600;letter-spacing:0" data-k="lead"></h1><div class="big" data-k="tot"></div><div class="row"><span class="m" data-k="sub" style="flex:1 1 200px"></span><a class="btn main" href="#nova">Adicionar posição</a></div></section>
 <div>${rows.map(p=>`<a class="band" href="#p-${esc(p.id)}" data-id="${esc(p.id)}"><div class="top"><b>${esc(p.base)}/${esc(p.quote)}</b><span class="big"></span></div>${bar()}<div class="foot"><span></span><span></span></div></a>`).join('')}</div>${foot()}`);footOn();
 const tick=()=>{let sum=0,cap=0,val=0,skip=0;const same=new Set(rows.map(p=>usd(p.quote)?'USD':p.quote)),one=same.size===1?rows[0].quote:'USD';
  for(const e of V.querySelectorAll('.band')){const p=find(e.dataset.id);if(!p)continue;const{d,r,pl}=res(p),f=e.querySelector('.foot').children,x=same.size===1||usd(p.quote)?1:Precos.price(p.quote,'USDT');e.classList.toggle('loss',pl<0);num(e.querySelector('.big'),pl,v=>sg(v,p.quote));setBar(e.querySelector('.bar'),d,r);txt(f[0],where(d,r));f[0].className=r.state==='in'?'':'out';txt(f[1],(pl<0?'−':'+')+pc(pl/d.v0));
   if(x){sum+=pl*x;cap+=d.v0*x;val+=r.value*x}else skip++}
  txt(k.lead,Math.abs(sum)<.005?'Você está no zero a zero':sum>0?'Você está ganhando':'Você está perdendo');num(k.tot,sum,v=>amt(v,one));txt(k.sub,`${amt(val,one)} nas pools${cap?`, ${sum<0?'−':'+'}${pc(sum/cap)} no total`:''}.${skip?` ${skip} sem conversão para dólar ficou de fora.`:''}`)};
 return{tick}}

const foot=()=>`<section class="row" style="padding-top:28px"><button class="link" data-f="bk" ${rows.length?'':'hidden'}>Baixar backup</button><button class="link" data-f="rs">Restaurar backup</button><button class="link" data-f="in" hidden>Instalar app</button><input type="file" id="rsf" accept=".json,application/json" aria-label="Arquivo de backup" hidden><p class="m s" style="flex-basis:100%">${!solo&&/iphone|ipad/i.test(navigator.userAgent)?'Para instalar no iPhone: Compartilhar, depois Adicionar à Tela de Início. ':''}Suas posições ficam só neste aparelho. Os números são cálculos, não recomendação de investimento.</p></section>`;
function footOn(){const f=k=>V.querySelector(`[data-f=${k}]`);f('in').hidden=!ask;
 f('in').onclick=async()=>{const p=ask;ask=null;f('in').hidden=true;await p?.prompt()};
 f('bk').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(Dados.get(),null,1)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='pools-backup-'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
 f('rs').onclick=()=>$('rsf').click();
 $('rsf').onchange=async e=>{const x=e.target.files[0];if(!x)return;try{const a=Dados.clean(JSON.parse(await x.text()));if(!a.length)throw 0;const ids=new Set(a.map(p=>p.id));Dados.put([...a,...Dados.get().filter(p=>!ids.has(p.id))]);rows=Dados.get();go();watch();poll();say(a.length+(a.length===1?' posição restaurada.':' posições restauradas.'))}catch{say('Esse arquivo não tem posições válidas.')}}}

// ---- adicionar: colar, escolher, confirmar
const finder=()=>`<form id="ff"><label>Link ou número da posição<input id="f-id" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ex.: 123456"></label><p class="m s">Uniswap v3 e v4, PancakeSwap v3 e Orca. Na Orca, use o endereço do NFT da posição.</p><button class="main">Buscar posição</button></form><p class="err" id="fe" role="status"></p><div id="fr"></div>`;
function finderOn(){let job=0;$('ff').onsubmit=async e=>{e.preventDefault();const q=Chain.parse($('f-id').value),me=++job,b=$('ff').querySelector('button'),E=$('fe');$('fr').innerHTML='';E.textContent='';
  if(!q.pid){E.textContent='Cole o link da posição ou só o número dela.';return}
  b.disabled=true;b.textContent=q.src?'Buscando…':'Buscando em todas as redes…';const srcs=q.src?[q.src]:Object.keys(Chain.SRC).filter(s=>s!=='orca');
  const a=await Promise.all(srcs.map(s=>Chain.read(s,q.pid).then(c=>({s,c})).catch(x=>({s,x}))));if(me!==job||!b.isConnected)return;b.disabled=false;b.textContent='Buscar posição';
  const on=a.filter(z=>z.c?.L>0),net=a.some(z=>z.x&&!(z.x instanceof Chain.Revert)),val=c=>{const v=c.L*Calc.value(1,c.p,c.full?0:c.a,c.full?Infinity:c.b),u=usd(c.quote)?1:Precos.price(c.quote,'USDT');return{v,u:v*u}};
  for(const z of on)CH.set(z.s+':'+q.pid,z.c);
  if(!on.length){E.textContent=a.some(z=>z.c)?'Essa posição já foi encerrada: não tem mais liquidez.':net?'Algumas redes não responderam. Tente de novo em instantes.':q.src==='orca'?'Não achei uma posição da Orca nesse endereço. Use o do NFT da posição, não o da carteira nem o da pool.':'Não achei nenhuma posição com esse número.';return}
  if(on.length===1&&!net){draft=mk(on[0].s,q.pid,on[0].c);location.hash='confirmar';return}
  on.sort((x,y)=>val(y.c).u-val(x.c).u);
  $('fr').innerHTML=`<h2 style="margin-top:8px">Qual é a sua?</h2><p class="m">Esse número existe em mais de um lugar.${net?' Algumas redes não responderam.':''}</p><div class="pick">${on.map((z,i)=>`<button data-i="${i}"><span><b>${esc(z.c.base)}/${esc(z.c.quote)}</b><small>${esc(place({src:z.s}))}</small></span><b>${esc(amt(val(z.c).v,z.c.quote))}</b></button>`).join('')}</div>`;
  $('fr').querySelector('.pick').onclick=e=>{const i=e.target.closest('button')?.dataset.i;if(i==null)return;draft=mk(on[i].s,q.pid,on[i].c);location.hash='confirmar'};$('fr').scrollIntoView({behavior:calm?'auto':'smooth',block:'nearest'})}}
let draft=null;
const mk=(src,pid,c)=>({base:c.base,quote:c.quote,full:c.full?1:0,a:c.full?0:c.a,b:c.full?0:c.b,p0:c.p,p:c.p,v0:0,date:'',fees:0,cost:0,vol:.6,days:30,src,pid,col:0,isNew:1});
function Add(){html(`<section class="narrow"><h1 class="big" tabindex="-1" style="font-size:40px">Adicionar posição</h1>${finder()}<a class="link" href="#manual" style="display:inline-block;margin-top:16px">Digitar os dados à mão</a></section>`);finderOn();return{tick(){}}}

// formulário único: confirmar posição encontrada, digitar à mão ou editar
function Form(d,mode){
 const c=CH.get(ck(d)),link=!!ck(d),N=(id,l,v,h='')=>`<label>${l}<input id="${id}" type="number" step="any" min="0" inputmode="decimal" value="${v?inp(v):''}">${h}</label>`;
 html(`<section class="narrow"><h1 class="big" tabindex="-1" style="font-size:40px">${mode==='editar'?'Editar posição':mode==='manual'?'Digitar os dados':'É esta?'}</h1>
 ${link?`<div class="found"><div class="big">${esc(d.base)}/${esc(d.quote)}</div><p>${esc(place(d))}. ${d.full?'Faixa completa.':`Faixa de ${esc(pr(d.a,d.quote))} a ${esc(pr(d.b,d.quote))}.`}${c?` Taxas a receber: ${esc(amt(due(c,d,live(d)||d.p),d.quote))}.`:''}</p></div>`:''}
 <form id="pf">${link?'':`<div class="grid"><label>Token<input id="p-base" maxlength="12" value="${esc(d.base)}" placeholder="ETH"></label><label>Cotado em<input id="p-quote" maxlength="12" value="${esc(d.quote)}" placeholder="USDC"></label></div><label class="chk"><input id="p-full" type="checkbox" ${d.full?'checked':''}>Faixa completa (sem mínimo e máximo)</label><div class="grid" id="rg">${N('p-a','Preço mínimo',d.a)}${N('p-b','Preço máximo',d.b)}</div>`}
 <label>Quando você abriu?<input id="p-date" type="date" max="${iso()}" value="${esc(d.date)}"></label>
 <div class="grid">${N('p-p0','Preço do token nesse dia',d.isNew?0:d.p0)}${N('p-v0','Quanto você colocou'+(link?` <span class="m">(em ${esc(d.quote)})</span>`:' <span class="m">(na moeda da cotação)</span>'),d.v0)}</div><p class="m s" id="hint">${link&&d.isNew?'Escolha a data e eu preencho os dois. Confira se batem.':''}</p>
 ${link?N('p-col','Taxas que você já sacou <span class="m">(se houver)</span>',d.col):N('p-fees','Taxas ganhas até agora',d.fees)}
 <p class="err" id="pe" role="alert"></p><div class="row"><button class="main">${mode==='editar'?'Salvar alterações':'Salvar posição'}</button></div></form></section>`);
 const g=k=>$('p-'+k),pair=()=>link?[d.base,d.quote]:[g('base').value.trim(),g('quote').value.trim()];let pT=!d.isNew,vT=!d.isNew;
 const cap=()=>{const p0=+g('p0').value;if(link&&c?.L&&!vT&&p0>0)g('v0').value=inp(c.L*Calc.value(1,p0,d.full?0:d.a,d.full?Infinity:d.b))};
 const fillDay=async()=>{const t=g('date').value;if(!t||pT)return;const[b,q]=pair();if(!b||!q)return;$('hint').textContent='Buscando o preço do dia…';let x=null;try{x=(await Precos.days(b,q))?.find(z=>z[0]===Date.parse(t))}catch{}if(!g('p0')||pT||g('date').value!==t)return;
  if(x){g('p0').value=inp(x[1]);cap();$('hint').textContent=link?'Preenchi pelo fechamento do dia e pela sua liquidez atual. Ajuste se for diferente.':'Preenchi pelo fechamento do dia. Ajuste se for diferente.'}else $('hint').textContent='Não achei o preço desse dia. Digite o preço do token quando você abriu.'};
 const full=()=>{if(!link)$('rg').hidden=g('full').checked};full();
 $('pf').oninput=e=>{const i=e.target.id;$('pe').textContent='';if(i==='p-p0'){pT=!!e.target.value;cap()}if(i==='p-v0')vT=!!e.target.value;if(i==='p-full')full();if(['p-date','p-base','p-quote'].includes(i))fillDay()};
 $('pf').onsubmit=async e=>{e.preventDefault();const E=s=>{$('pe').textContent=s},[base,quote]=pair(),o={...d,base,quote,date:g('date').value,p0:+g('p0').value,v0:+g('v0').value};delete o.isNew;
  if(link)o.col=+g('col').value||0;else{o.full=g('full').checked?1:0;o.a=+g('a').value;o.b=+g('b').value;o.fees=+g('fees').value||0}
  if(!base||!quote)return E('Diga qual é o token e em que moeda ele é cotado.');if(!o.full&&!(o.a>0&&o.b>o.a))return E('O preço máximo precisa ser maior que o mínimo.');if(!o.date)return E('Escolha o dia em que você abriu a posição.');if(o.date>iso())return E('A data está no futuro.');if(!(o.p0>0))return E('Informe o preço do token quando você abriu.');if(!(o.v0>0))return E('Informe quanto você colocou.');
  o.p=live(o)||o.p||o.p0;try{o.vol=Precos.vol(await Promise.race([Precos.days(base,quote),new Promise(r=>setTimeout(r,4000))]))||o.vol||.6}catch{}
  const k=CH.get(ck(o));if(k)o.last={b:k.fb,q:k.fq};o.id||='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);o.at=Date.now();o.days||=30;
  if(!Dados.ok(o))return E('Algum valor não está válido. Confira os campos.');
  try{Dados.save(snap(o))}catch{return E('Não consegui salvar neste aparelho. Libere espaço e tente de novo.')}rows=Dados.get();draft=null;watch();location.replace('#p-'+o.id);say('Posição salva.')};
 return{tick(){}}}

// ---- detalhe
function acts(r,d){const P=d.p,q=d.quote,o=[],F=v=>pr(v,q);
 if(!d.full&&r.state==='below'){const k=r.down.net,T=k*k/P;o.push(['Recuperar vendendo na subida',T>P?`${n(P)} a ${n(T)}`:'Já empatou',T>P?`Uma nova faixa só com ${d.base}, do preço atual até ${F(T)}, venderia tudo à média de ${F(k)}, que é o seu custo. Só empata se o preço atravessar a faixa inteira; se cair mais, o prejuízo cresce.`:`O preço atual já cobre o seu custo de ${F(k)}.`])}
 if(!d.full&&r.state==='above'&&r.up.sold>0){const s=r.up.avg,A=s*s/P;o.push(['Recomprar na queda',`${n(A)} a ${n(P)}`,`Uma nova faixa só com ${q}, do preço atual até ${F(A)}, recompraria à média de ${F(s)}, o mesmo preço da sua venda. Se continuar subindo, você fica de fora.`])}
 if(!d.full){const x=r.il<0&&r.daily>0?Math.abs(r.il)/r.daily:0;o.push(['Recentralizar a faixa',`custa cerca de ${amt(r.value/2*.003,q)}`,`Estimativa para trocar metade do valor a 0,3%, sem gás.${x?` A perda impermanente de hoje equivale a ${Math.ceil(x).toLocaleString('pt-BR')} dias das suas taxas, e recentralizar a torna definitiva.`:''}`])}
 const lv=r.lvr/365;o.push(['As taxas pagam o risco?',r.daily>=lv?'Sim':'Não',`Você ganha ${amt(r.daily,q)} por dia em taxas. Com a oscilação de ${pc(d.vol,0)} ao ano, o custo estimado de ficar na pool (LVR) é de ${amt(lv,q)} por dia enquanto o preço estiver na faixa.`]);
 if(r.q.x>1e-12)o.push(['Proteger contra queda',`vender ${n(r.q.x)} ${d.base} a descoberto`,`Um short desse tamanho compensa pequenos movimentos. A quantidade muda com o preço, e há custo de funding, margem e risco de liquidação.`]);
 return o}
function widths(d){const P=d.p;return`<table><tr><th>Faixa</th><th>Concentra</th><th>Chance de estar nela em 30 dias</th></tr>${[.05,.1,.2,.5].map(w=>{const a=P/(1+w),b=P*(1+w);return`<tr><td>${n(a)} a ${n(b)}</td><td>${(2*Math.sqrt(P)/Calc.value(1,P,a,b)).toLocaleString('pt-BR',{maximumFractionDigits:0})}×</td><td>${pc(Calc.probIn(P,a,b,d.vol,30),0)}</td></tr>`}).join('')}</table><p class="m s" style="margin-top:10px">Faixa estreita rende mais por real investido, mas sai mais cedo. A chance é uma estimativa pela oscilação dos últimos 30 dias.</p>`}
function Detail(id){
 const p0=find(id);if(!p0){location.replace('#inicio');return{tick(){}}}const ex=id==='exemplo',q=p0.quote,Q=esc(q),B=esc(p0.base);
 const k=html(`<div class="hero" data-k="hero"><h1 tabindex="-1" data-k="lead"></h1><div class="big" data-k="pl"></div><p data-k="sub"></p><p class="now" data-k="px"></p>${bar()}<div class="ends"><span data-k="mn"></span><span data-k="mx"></span></div></div>
 <section class="figs"><div><b data-k="val"></b><span>Vale agora</span></div><div><b data-k="fee"></b><span>Ganho em taxas</span></div><div><b data-k="day"></b><span>Taxas por dia</span></div></section>
 <section><div class="row"><h2>E se o preço mudar?</h2><div class="tabs"><button data-t="2" aria-pressed="true">Gráfico</button><button data-t="3" aria-pressed="false">3D</button></div></div><p class="say" data-k="say"></p><div data-k="g2"><div class="key"><span>Sua pool</span><span>Só segurar</span></div><svg id="chart" role="img" aria-label="Resultado da pool e de só segurar, conforme o preço"></svg></div><div id="sea" hidden role="img" aria-label="Relevo 3D do resultado por preço e dias"><div class="wait">Carregando o 3D…</div></div><input id="sim" type="range" min="0" max="1000" aria-label="Preço simulado"><div class="row"><button class="link" data-k="reset" hidden>Voltar ao preço de agora</button></div></section>
 ${p0.full?'':`<section><h2>Se o preço sair da faixa</h2><div class="exits" data-k="ex"></div></section>`}
 <section><h2 style="margin-bottom:14px">O que dá para fazer</h2><div data-k="acts"></div><details><summary><span>Comparar outras faixas</span></summary><div data-k="wd"></div></details>${ex?'':`<details data-k="hd"><summary><span>Histórico</span></summary><div><svg id="hist" role="img" aria-label="Resultado por dia"></svg><div data-k="ht"></div></div></details>`}<details><summary><span>Como isso é calculado</span></summary><div class="s"><p>Resultado = valor na pool + taxas − custos − o que você colocou. “Só segurar” são os mesmos tokens do primeiro dia, parados na carteira.</p><p style="margin-top:8px">O preço vem da Binance, ou da própria pool quando o token não está lá. Recompensas extras, impostos e funding não entram. Saques de taxas antigos contam só se você informar.</p><p style="margin-top:8px">Bases: <a href="https://blog.uniswap.org/uniswap-v3-math-primer-2">fórmulas da Uniswap v3</a> e <a href="https://arxiv.org/abs/2208.06046">LVR, Milionis e outros</a>.</p></div></details></section>
 <section class="row">${ex?'<a class="btn main" href="#nova">Adicionar a minha posição</a>':`<a class="btn" href="#editar-${esc(id)}">Editar</a><button class="link" data-k="del">Excluir posição</button>`}</section>`);
 const sl=$('sim');let S=null,lo=0,hi=1,x=null,sea=null,slow=0,was='',drawn=false,dead=false,key='';
 const range=d=>{const a=[d.p0,d.p,...(d.full?[d.p0*.5,d.p0*1.6]:[d.a,d.b])];lo=Math.min(...a)*.88;hi=Math.max(...a)*1.1};range(res(p0).d);
 const fut=(P,t)=>x.r.pnl(P)+(x.d.full||(P>x.d.a&&P<x.d.b)?x.r.daily*t:0);
 function chart(){const s=$('chart'),W=s.clientWidth,H=260;if(!W||!x)return;const{d,r}=x,X=v=>11+(v-lo)/(hi-lo)*(W-22),G=Array.from({length:101},(_,i)=>lo+(hi-lo)*i/100),hd=P=>r.H(P)-d.v0,ys=G.flatMap(P=>[r.pnl(P),hd(P)]).concat(0),y0=Math.min(...ys),y1=Math.max(...ys),Y=v=>14+(y1-v)/((y1-y0)||1)*(H-44),L=f=>'M'+G.map(P=>X(P).toFixed(1)+','+Y(f(P)).toFixed(1)).join('L'),P=S??d.p;
  let g=d.full?'':`<rect x="${X(d.a)}" y="0" width="${X(d.b)-X(d.a)}" height="${H-26}" fill="var(--soft)"/><text x="${X(d.a)}" y="${H-7}" text-anchor="middle">${n(d.a)}</text><text x="${X(d.b)}" y="${H-7}" text-anchor="middle">${n(d.b)}</text>`;
  g+=`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)"/><text x="${W-2}" y="${Y(0)+17}" text-anchor="end">zero a zero</text><path d="${L(hd)}" fill="none" stroke="var(--hold)" stroke-width="2.5" stroke-dasharray="7 5"/><path d="${L(r.pnl)}" pathLength="1" class="${drawn?'':'draw'}" fill="none" stroke="var(--pool)" stroke-width="4"/><line x1="${X(P)}" x2="${X(P)}" y1="0" y2="${H-26}" stroke="var(--pool)" stroke-dasharray="2 4"/><circle cx="${X(P)}" cy="${Y(r.pnl(P))}" r="9" fill="${r.pnl(P)<0?'var(--loss)':'var(--gain)'}" stroke="var(--pool)" stroke-width="3.5"/>`;s.innerHTML=g;if(!drawn)setTimeout(()=>drawn=true,1050)}
 function sim(){const{d,r}=x,P=S??d.p,a=r.pnl(P),b=r.H(P)-d.v0;k.say.innerHTML=`Com ${B} a <b>${esc(pr(P,q))}</b>, a pool ${Math.abs(a)<.005?'fica no zero a zero':`${a<0?'perde':'ganha'} <b>${esc(amt(a,q))}</b>`}. Só segurar ${b<0?'perderia':'ganharia'} ${esc(amt(b,q))}.`;k.reset.hidden=S==null;if(S==null)sl.value=(d.p-lo)/(hi-lo)*1000;sl.setAttribute('aria-valuetext',pr(P,q));if(!k.g2.hidden)chart();
  if(sea){const z=[lo,hi,d.a,d.b,d.v0,d.p0,+d.fees.toPrecision(4)].join();if(z!==key){key=z;sea.set({lo,hi,a:d.a,b:d.b,full:d.full,days:30,p:P,f:fut,fmt:n,label:sg(a,q)})}else{sea.price(P);sea.label(sg(a,q))}}}
 function tick(first){const p=find(id);if(!p)return;x=res(p);const{d,r,pl,vh}=x;if(d.p<lo||d.p>hi)range(d);
  k.hero.classList.toggle('loss',pl<0);txt(k.lead,`${d.base}/${d.quote}${ex?' (exemplo)':''}: você está ${Math.abs(pl)<.005&&cur(q)?'no zero a zero':pl<0?'perdendo':'ganhando'}`);num(k.pl,pl,v=>amt(v,q));
  txt(k.sub,`${pl<0?'−':'+'}${pc(pl/d.v0)} em ${r.days} ${r.days===1?'dia':'dias'}. ${Math.abs(vh)<.005&&cur(q)?'Igual a só ter segurado os tokens.':`${amt(vh,q)} ${vh<0?'a menos':'a mais'} do que só ter segurado os tokens.`}`);
  setBar(k.bar,d,r);txt(k.mn,d.full?'':n(d.a));txt(k.mx,d.full?'':n(d.b));num(k.px,d.p,v=>(d.full?'Faixa completa, ':r.state==='in'?'Na faixa, ':r.state==='below'?'Abaixo da faixa, ':'Acima da faixa, ')+pr(v,q));
  num(k.val,r.value,v=>amt(v,q));num(k.fee,d.fees,v=>amt(v,q));num(k.day,r.daily,v=>amt(v,q));sim();if(sea&&!first)sea.tick();
  if(Date.now()-slow<4000&&!first)return;slow=Date.now();
  if(k.ex){const u=r.down,w=r.up,E=(t,b,a,z)=>`<div><h3>${t}</h3><div class="big">${b}</div><p>${a}</p><p class="m">${z}</p></div>`;
   k.ex.innerHTML=E(`Por baixo de ${esc(pr(d.a,q))}`,`${u.pnl<0?'Perde':'Ganha'} ${esc(amt(u.pnl,q))}`,u.bought>1e-12?`Comprou ${B} a ${esc(pr(u.avg,q))} em média e fica com ${n(u.x)} ${B}.`:`Fica com ${n(u.x)} ${B}.`,`Empata quando ${B} valer ${esc(pr(u.net,q))}. Abaixo da faixa, a perda continua aumentando.`)+E(`Por cima de ${esc(pr(d.b,q))}`,`${w.pnl<0?'Perde':'Ganha'} ${esc(amt(w.pnl,q))}`,w.sold>1e-12?`Vendeu ${B} a ${esc(pr(w.avg,q))} em média e fica com ${esc(amt(w.y,q))}.`:`Fica com ${esc(amt(w.y,q))}.`,`É o máximo sem novas taxas: acima disso, o ganho para de crescer.`)}
  const A=acts(r,d),s=A.map(a=>a[0]).join();if(s!==was){was=s;k.acts.innerHTML=A.map(()=>'<details><summary><span></span><b></b></summary><div></div></details>').join('')}A.forEach(([t,v,b],i)=>{const e=k.acts.children[i];txt(e.querySelector('span'),t);txt(e.querySelector('summary b'),v);txt(e.querySelector('div'),b)});k.wd.innerHTML=widths(d);hist(p)}
 function hist(p){if(!k.hd||!k.hd.open)return;const h=p.hist||[],s=$('hist'),W=s.clientWidth,v=h.map(z=>z.pnl),a=Math.min(0,...v),b=Math.max(0,...v),t=h.map(z=>Date.parse(z.d)),X=i=>h.length<2?W/2:6+(t[i]-t[0])/(t[t.length-1]-t[0])*(W-12),Y=z=>12+(b-z)/((b-a)||1)*126;s.style.display=h.length<2?'none':'';
  s.innerHTML=h.length<2?'':`<line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--line)"/><path d="M${v.map((z,i)=>X(i)+','+Y(z)).join('L')}" fill="none" stroke="var(--pool)" stroke-width="3"/>`;k.ht.innerHTML=h.length?`<table><tr><th>Dia</th><th>Preço</th><th>Resultado</th></tr>${h.slice(-10).reverse().map(z=>`<tr><td>${fdate(z.d)}</td><td>${n(z.p)}</td><td>${esc(sg(z.pnl,q))}</td></tr>`).join('')}</table>`:'<p class="m">O resultado de cada dia aparece aqui quando você abre o app.</p>'}
 k.hd?.addEventListener('toggle',()=>hist(find(id)||p0));
 sl.oninput=()=>{S=lo+(hi-lo)*sl.value/1000;sim()};k.reset.onclick=()=>{S=null;sim();sl.focus()};
 V.querySelector('.tabs').onclick=async e=>{const t=e.target.dataset.t;if(!t)return;for(const b of e.currentTarget.children)b.setAttribute('aria-pressed',b===e.target);const d3=t==='3';k.g2.hidden=d3;$('sea').hidden=!d3;if(!d3)return chart();if(sea)return;
  try{await load3d();if(dead||sea)return;sea=Scene3D.sea($('sea'),()=>{});$('sea').querySelector('.wait')?.remove();sim()}catch{const w=$('sea')?.querySelector('.wait');if(w)w.textContent='O 3D não abriu neste aparelho. Use o gráfico.'}};
 if(k.del){let sure=0;k.del.onclick=()=>{if(!sure){sure=1;k.del.textContent='Toque de novo para excluir';setTimeout(()=>{sure=0;if(k.del.isConnected)k.del.textContent='Excluir posição'},4000);return}Dados.del(id);rows=Dados.get();watch();location.replace('#inicio');say('Posição excluída.')}}
 const ro=new ResizeObserver(()=>{if(!k.g2.hidden)chart()});ro.observe($('chart'));
 Precos.ready&&refreshVol(id);return{tick,end(){dead=true;ro.disconnect();sea?.stop()}}}
let p3=null;const js=s=>new Promise((r,e)=>{const x=document.createElement('script');x.src=s;x.onload=r;x.onerror=e;document.body.append(x)}),load3d=()=>p3||=js('vendor/three.min.js').then(()=>js('src/scene.js?v=3')).catch(e=>{p3=null;throw e});
async function refreshVol(id){const p=find(id);if(!p)return;try{const v=Precos.vol(await Precos.days(p.base,p.quote));if(v>.001){if(id==='exemplo')EX.vol=v;else{const a=Dados.get(),t=a.find(z=>z.id===id);if(t){t.vol=v;Dados.put(a);rows=a}}view?.tick(true)}}catch{}}
// exemplo com preço real de 45 dias atrás e valores inventados
async function example(){const r=v=>+v.toPrecision(v>=1000?3:2);if(!Precos.ready)try{await Precos.book()}catch{}let p=Precos.price('ETH','USDC')||3000,o=p;try{const d=await Precos.days('ETH','USDC');o=d?.at(-46)?.[1]||p}catch{}EX={id:'exemplo',base:'ETH',quote:'USDC',full:0,a:r(o/1.15),b:r(o*1.15),p0:o,p,v0:10000,date:ago(45),fees:120,cost:15,vol:.6,days:30,src:'',pid:'',col:0,hist:[]}}

// ---- navegação
async function go(){const h=location.hash.slice(1)||'inicio',me=route=h;view?.end?.();view=null;let v,t='Pools';
 if(h==='exemplo'&&!EX){V.innerHTML='<section><p>Montando o exemplo…</p></section>';await example();if(route!==me)return}
 const id=h.replace(/^(p|editar)-/,'');
 if(h==='nova')v=Add();else if(h==='confirmar'&&draft)v=Form(draft,'nova');else if(h==='manual')v=Form({base:'',quote:'',full:0,a:0,b:0,p0:0,p:0,v0:0,date:'',fees:0,cost:0,vol:.6,days:30,src:'',pid:'',col:0,isNew:1},'manual');else if(h.startsWith('editar-')&&rows.some(p=>p.id===id))v=Form(rows.find(p=>p.id===id),'editar');
 else if(h==='exemplo')v=Detail('exemplo');else if(h.startsWith('p-')&&rows.some(p=>p.id===id))v=Detail(id);else{if(h!=='inicio')history.replaceState(null,'','#inicio');route='inicio';v=Home()}
 view=v;$('back').hidden=route==='inicio';$('back').href=h.startsWith('editar-')?'#p-'+id:'#inicio';scrollTo(0,0);v.tick(true);V.querySelector('h1')?.focus({preventScroll:true})}
const nav=()=>{if(document.startViewTransition&&!calm&&!document.hidden)document.startViewTransition(go);else go()};addEventListener('hashchange',nav);

// ---- rotina ao vivo
const watch=()=>Precos.watch([['ETH','USDC'],...rows.map(p=>[p.base,p.quote]),...rows.filter(p=>!usd(p.quote)).map(p=>[p.quote,'USDT'])]);
const net=()=>{const ok=navigator.onLine&&Precos.age<20000;$('net').className=ok?'on':'';txt($('net'),ok?'ao vivo':navigator.onLine?'conectando…':'sem internet')};
const st=new Map();let lastT=0;
function beat(){const t=Date.now();if(t-lastT<900)return;lastT=t;net();
 for(const p of rows){const{d,r}=res(p),o=st.get(p.id);if(o&&o.s!==r.state&&o.k===p.at&&!d.full)say(`${p.base}/${p.quote} ${r.state==='in'?'voltou para a faixa.':'saiu da faixa por '+(r.state==='below'?'baixo.':'cima.')}`);if(live(p))st.set(p.id,{s:r.state,k:p.at})}
 view?.tick()}
let polling=false;
async function poll(){if(polling)return;polling=true;try{const T=new Map();for(const p of rows){const k=ck(p);if(k)T.set(k,p)}const q=[...T];
 await Promise.all([0,1,2].map(async()=>{for(let x;x=q.shift();)try{CH.set(x[0],await Chain.read(x[1].src,x[1].pid))}catch{}}));
 const a=Dados.get();let ch=0;for(const p of a){const c=CH.get(ck(p));if(!c)continue;const o=p.last,low=(v,w)=>w===0||v<w*.2;
  // queda forte nas duas pontas = taxas sacadas: soma a última leitura às já sacadas
  if(o&&(o.b||o.q)&&low(c.fb,o.b)&&low(c.fq,o.q)){const v=due({...c,fb:o.b,fq:o.q},p,live(p)||p.p);p.col=+(p.col+v).toPrecision(8);say(`Você sacou taxas de ${p.base}/${p.quote}? Somei cerca de ${amt(v,p.quote)} às já sacadas. Confira em Editar.`,12000)}
  p.last={b:c.fb,q:c.fq};ch=1}
 if(ch)try{Dados.put(a);rows=a}catch{}lastT=0;beat()}finally{polling=false}}

let ask=null;const solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;const b=V.querySelector('[data-f=in]');if(b)b.hidden=false});addEventListener('appinstalled',()=>{ask=null;const b=V.querySelector('[data-f=in]');if(b)b.hidden=true;say('App instalado.')});
if(/^https?:$/.test(location.protocol)){navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
Precos.on(beat);go();
(async function boot(){try{await Precos.book();watch();lastT=0;beat();const m=route.match(/^p-(.+)|^exemplo$/);if(m)refreshVol(m[1]||'exemplo');await poll();autosave()}catch{net();setTimeout(boot,8000)}})();
setInterval(()=>{net();if(navigator.onLine&&Precos.ready&&Precos.age>25000)Precos.book().then(()=>{watch();beat()}).catch(()=>{})},5000);
setInterval(()=>{if(!document.hidden)poll()},30000);setInterval(autosave,300000);addEventListener('online',net);addEventListener('offline',net);
}
