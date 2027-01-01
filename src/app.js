{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const F=['base','quote','full','a','b','p0','p','v0','date','fees','cost','vol','days','src','pid','col'],TXT=['base','quote','date','src','pid'];
let fresh=false,p0man=false,v0man=false;const CH=new Map();
$('f-src').innerHTML='<option value="">Digitar taxas à mão</option>'+Object.entries(Chain.SRC).map(([k,[net,nm]])=>`<option value="${k}">${nm}, ${Chain.N[net][0]}</option>`).join('');
const iso=(t=new Date())=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
const ago=n=>{const t=new Date();t.setDate(t.getDate()-n);return iso(t)};
const EX={base:'ETH',quote:'USDC',full:0,a:2800,b:3600,p0:3200,p:2700,v0:10000,date:ago(45),fees:120,cost:15,vol:60,days:30,src:'',pid:'',col:0};
const n=(v,m)=>{if(!Number.isFinite(v))return'–';const A=Math.abs(v);if(m==null&&A>0&&A<1)return v.toLocaleString('pt-BR',{maximumSignificantDigits:4});return v.toLocaleString('pt-BR',{maximumFractionDigits:m??(A>=1000?0:A>=1?2:6),minimumFractionDigits:m??(A>=1&&A<1000?2:0)})};
const sg=v=>(Math.abs(v)<.005?'':v>0?'+':'−')+n(Math.abs(v),Math.abs(v)>=1000?0:2),pc=(v,m=1)=>n(v*100,m).replace('-','−')+'%',cl=v=>v<-.005?'neg':'';
const fdate=s=>String(s).split('-').reverse().join('/');
let store=null,rows=[],cur=null,D=null,R=null,X=null;

const fill=d=>{for(const k of F)$('f-'+k).value=k==='vol'&&d[k]<=5&&d.saved?d[k]*100:d[k]??'';};
const raw=()=>Object.fromEntries(F.map(k=>[k,$('f-'+k).value]));
const read=()=>{const d={};for(const k of F)d[k]=TXT.includes(k)?$('f-'+k).value.trim():Number($('f-'+k).value);d.base=d.base||'Token';d.quote=d.quote||'USD';d.date=d.date||iso();d.vol=d.vol/100;return d};
const bad=d=>!(d.p0>0&&d.p>0&&d.v0>0)?'Preencha preço de entrada, preço atual e capital com valores acima de zero.':!d.full&&!(d.a>0&&d.b>d.a)?'O preço máximo precisa ser maior que o mínimo, e ambos acima de zero.':!(d.vol>0&&d.days>0)?'Informe volatilidade e horizonte acima de zero.':d.date>iso()?'A data de abertura está no futuro.':'';
const say=(t,e)=>{$('msg').textContent=t;$('msg').className='w '+(e?'neg':'')};

const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// contador que corre até o novo valor
const tw=new Map();
function num(el,v,f){const s=tw.get(el)||{c:v};s.g=v;s.f=f;tw.set(el,s);if(calm||document.hidden||!Number.isFinite(v)||!Number.isFinite(s.c)){s.c=v;s.on=0;el.textContent=f(v);return}if(s.on){return}s.on=1;
 let last=performance.now();const go=()=>{if(!s.on||tw.get(el)!==s)return;const now=performance.now();s.c+=(s.g-s.c)*(1-Math.exp(-(now-last)/110));last=now;if(Math.abs(s.g-s.c)<Math.max(.004,Math.abs(s.g)*1e-5)){s.c=s.g;s.on=0}el.textContent=s.f(s.c);if(s.on)requestAnimationFrame(go)};go()}
const FIG=['Retorno total','Valor na pool agora','Perda impermanente','Taxas menos custos','APR das taxas','Preço de empate'];
$('figs').innerHTML=FIG.map(l=>`<div><span>${l}</span><b></b></div>`).join('');
const fig=(i,v,f,c)=>{const e=$('figs').children[i].lastChild;e.className=cl(c??0);num(e,v,f)};
let sea=null,pool=null,lastLow=0,shape='',stKey='',stWas='',stP=0;
try{if(Scene3D){sea=Scene3D.sea($('sea'),h=>{if(!R)return;$('seacap').textContent=h?`Com ${D.base} a ${n(h.P)} daqui a ${Math.max(0,Math.round(h.d))} dias: ${sg(fut(h.P,h.d))} ${D.quote}.`:SEA});pool=Scene3D.coins($('coins'))}}catch{sea=pool=null}
const SEA='Acima da água é lucro, abaixo é prejuízo. Da frente para o fundo passam os dias, supondo que as taxas continuem no ritmo médio enquanto o preço estiver na faixa. Arraste para girar.';
if(sea)$('seacap').textContent=SEA;else{$('sea').hidden=true;$('coins').hidden=true;$('seacap').textContent='O 3D não pôde ser carregado aqui. O resto do painel funciona normalmente.'}
const fut=(P,d)=>R.pnl(P)+(D.full||(P>D.a&&P<D.b)?R.daily*d:0);
const bounds=d=>{const p=[d.p0,d.p,...(d.full?[d.p0*.5,d.p0*1.6]:[d.a,d.b])];return[Math.min(...p)*.88,Math.max(...p)*1.1]};
function render(tick){
 document.querySelectorAll('.rg').forEach(e=>e.hidden=$('f-full').value==='1');
 feesIn();const d=read(),e=bad(d);if(e){say(e,1);return}if($('msg').classList.contains('neg'))say('');
 D=d;R=Calc.run(d,iso());const r=R,Q=esc(d.quote),B=esc(d.base),pl=r.pnl(d.p),vh=r.vs(d.p);
 $('tag').textContent=cur?'Posição salva, aberta há '+r.days+(r.days===1?' dia':' dias'):'Posição ainda não salva. Capital e taxas iniciais são um exemplo; troque pelos seus.';
 num($('title'),pl,v=>`${D.base}/${D.quote} está ${Math.abs(v)<.005?'no zero a zero':(v>0?'ganhando ':'perdendo ')+n(Math.abs(v),Math.abs(v)>=1000?0:2)+' '+D.quote}`);
 const st={in:'O preço está dentro da faixa e a posição gera taxas.',below:`O preço saiu por baixo: você está 100% em ${d.base} e sem gerar taxas.`,above:`O preço saiu por cima: você está 100% em ${d.quote} e sem gerar taxas.`}[r.state];
 $('sub').textContent=`${st} ${vh>=0?'Rende':'Está'} ${n(Math.abs(vh),Math.abs(vh)>=1000?0:2)} ${d.quote} ${vh>=0?'a mais':'abaixo'} do que só segurar os tokens.`;
 const key=[cur,d.base,d.quote,d.full,d.a,d.b].join();if(tick===true&&key===stKey&&stWas!==r.state&&Math.abs(d.p/stP-1)<.05)toast(r.state==='in'?`${d.base}/${d.quote} voltou para a faixa.`:`${d.base}/${d.quote} saiu da faixa por ${r.state==='below'?'baixo':'cima'}.`);stKey=key;stWas=r.state;stP=d.p;
 fig(0,pl/d.v0*100,v=>sg(v)+'%',pl);fig(1,r.value,v=>n(v,2)+' '+D.quote);fig(2,r.il,v=>sg(v)+' '+D.quote,r.il);fig(3,r.net,v=>sg(v)+' '+D.quote,r.net);fig(4,r.apr,v=>pc(v));$('figs').children[5].lastChild.textContent=r.be?n(r.be):'não há';
 // régua da faixa
 $('ruler').hidden=!!d.full;if(!d.full){const lo=Math.min(d.a,d.p)*.95,hi=Math.max(d.b,d.p)*1.05,x=v=>(v-lo)/(hi-lo)*100;$('ruler').className=r.state==='in'?'':'out';$('rr').style.left=x(d.a)+'%';$('rr').style.width=x(d.b)-x(d.a)+'%';$('rn').style.left=x(d.p)+'%';$('ra').style.left=Math.max(6,x(d.a))+'%';$('rb').style.left=Math.min(94,x(d.b))+'%';$('ra').textContent='mín '+n(d.a);$('rb').textContent='máx '+n(d.b);$('rp').textContent=r.state==='in'?`${n((d.p/d.a-1)*100,1)}% até o piso, ${n((d.b/d.p-1)*100,1)}% até o teto`:r.state==='below'?`${n((d.a/d.p-1)*100,1)}% para voltar à faixa`:`${n((1-d.b/d.p)*100,1)}% de queda para voltar à faixa`}
 if(!d.full){const lo=Math.min(d.a,d.p)*.95,hi=Math.max(d.b,d.p)*1.05,h=$('rp').offsetWidth/2/$('ruler').clientWidth*100;$('rp').style.left=Math.max(h,Math.min(100-h,(d.p-lo)/(hi-lo)*100))+'%'}
 // 3D
 const lab=`agora ${n(d.p)}: ${sg(pl)}`,sh=F.filter(k=>k!=='p'&&k!=='vol').map(k=>d[k]).join()+(d.p<d.p0*.6||d.p>d.p0*1.6?Math.round(Math.log(d.p)*40):'');
 if(sea){if(sh!==shape){shape=sh;const[lo,hi]=bounds(d);sea.set({lo,hi,a:d.a,b:d.b,full:d.full,days:Math.round(d.days),p:d.p,f:fut,fmt:n,label:lab})}else{sea.price(d.p);sea.label(lab)}if(tick===true)sea.tick()}
 const share=r.q.x*d.p/r.value;pool?.set(share,d.base,d.quote);$('mb').style.width=share*100+'%';$('mixt').textContent=`${n(r.q.x)} ${d.base} (${pc(share,0)}) e ${n(r.q.y)} ${d.quote} (${pc(1-share,0)}). ${pool?'Cada moeda é 1/48 da posição e vira quando a pool troca um token pelo outro.':''}`;
 if(!hovering)chart();week();
 const t=Date.now();if(tick!==true||t-lastLow>3000){lastLow=t;exits(r,d,Q,B);sim();strats(r,d,Q,B);widths(d)}
}
let hovering=false,toastT;
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').classList.remove('on'),7000)}
function exits(r,d,Q,B){
 if(d.full){$('exits').innerHTML='<p>Uma pool de faixa completa nunca sai da faixa: ela sempre mantém os dois tokens, metade do valor em cada um.</p>';return}
 const dl=a=>'<dl>'+a.map(([k,v,c])=>`<dt>${k}</dt><dd class="${cl(c??0)}">${v}</dd>`).join('')+'</dl>',u=r.down,w=r.up;
 $('exits').innerHTML=`<div class="side"><h3>Sai por baixo de ${n(d.a)}</h3><div class="mute">${u.bought>1e-12?'Comprou '+n(u.bought)+' '+B+' ao preço médio de':'Nada comprado: a entrada já foi 100% em '+B}</div><div class="big">${u.bought>1e-12?n(u.avg)+' '+Q:'–'}</div>${dl([[`Você fica com`,n(u.x)+' '+B],['Custo médio de toda a posição',n(u.cost)+' '+Q],['Custo médio já com taxas e custos',n(u.net)+' '+Q],['Resultado na borda',sg(u.pnl)+' '+Q,u.pnl],['Contra só segurar',sg(u.vs)+' '+Q,u.vs]])}<p>Abaixo da borda, cada 1 ${Q} de queda custa ${n(u.x)} ${Q}. Para empatar, ${B} precisa valer ${n(u.net)} ${Q}, se você parar de prover e só segurar.</p></div>
 <div class="side"><h3>Sai por cima de ${n(d.b)}</h3><div class="mute">${w.sold>1e-12?'Vendeu '+n(w.sold)+' '+B+' ao preço médio de':'Nada vendido: a entrada já foi 100% em '+Q}</div><div class="big">${w.sold>1e-12?n(w.avg)+' '+Q:'–'}</div>${dl([['Você fica com',n(w.y)+' '+Q],['Preço de entrada',n(d.p0)+' '+Q],['Venda média já com taxas e custos',w.sold>1e-12?n(w.net)+' '+Q:'–'],['Resultado na borda (máximo sem novas taxas)',sg(w.pnl)+' '+Q,w.pnl],['Contra só segurar',sg(w.vs)+' '+Q,w.vs]])}<p>Acima da borda, o resultado para de crescer. Cada 1 ${Q} de alta adicional é ganho que você deixa de ter em ${n(w.sold)} ${B}.</p></div>`;
}
function sim(){
 if(!R)return;const d=D,lo=d.p0*.4,hi=d.p0*2,P=lo*(hi/lo)**($('sim').value/1000),q=esc(d.quote);
 $('simv').textContent=n(P)+' '+d.quote+' ('+sg((P/d.p0-1)*100)+'%)';
 const a=[['Pool + taxas',R.pnl(P)],['Segurar os tokens do depósito',R.H(P)-d.v0],['100% em '+esc(d.base),d.v0*(P/d.p0-1)],['100% em '+q,0],['Pool + short do token inicial',R.pnl(P)-R.q0.x*(P-d.p0)]],m=Math.max(...a.map(x=>Math.abs(x[1])),1e-9);
 if($('bars').children.length!==5)$('bars').innerHTML=a.map(()=>'<div class="bar"><span></span><div class="track"><i></i></div><b></b></div>').join('');
 a.forEach(([l,v],i)=>{const e=$('bars').children[i],b=e.querySelector('i');e.firstChild.innerHTML=l;b.className=v<0?'n':'';b.style.left=v<0?'auto':'50%';b.style.right=v<0?'50%':'auto';b.style.width=Math.abs(v)/m*50+'%';e.lastChild.textContent=sg(v)+' '+d.quote});
}
function strats(r,d,Q,B){
 const P=d.p,c=[];
 const swap=r.value/2*.003;
 if(!d.full){
  const k=r.down.net,T=k*k/P;
  c.push(['Saiu por baixo: vender na recuperação',P<=d.a?(T>P?`${n(P)} a ${n(T)}`:'já acima do custo'):'só após sair por baixo',P<=d.a?(T>P?`Uma nova faixa só com ${B}, do preço atual até ${n(T)}, venderia tudo à média de ${n(k)} ${Q}, seu custo líquido. Empata sem contar as novas taxas, mas só se o preço atravessar a faixa inteira. Se ele continuar caindo, o prejuízo cresce.`:`O preço atual já cobre o custo líquido de ${n(k)} ${Q}.`):`Nesse caso você teria ${n(r.down.x)} ${B} com custo líquido de ${n(k)} ${Q}. A faixa de venda teria teto em custo² ÷ preço do momento.`]);
  const s=r.up.avg,A=s*s/P;
  c.push(['Saiu por cima: recomprar na queda',P>=d.b&&r.up.sold>0?`${n(A)} a ${n(P)}`:'só após sair por cima',P>=d.b&&r.up.sold>0?`Uma nova faixa só com ${Q}, do preço atual até ${n(A)}, recompraria à média de ${n(s)} ${Q}, o mesmo preço médio da venda. Se o preço seguir subindo, você fica de fora.`:`Nesse caso você teria vendido à média de ${n(s)} ${Q}. A faixa de recompra teria piso em venda média² ÷ preço do momento.`]);
 }
 c.push(['Hedge: neutralizar a direção',r.q.x>1e-12?`Short de ${n(r.q.x)} ${B}`:'Sem exposição agora',`É a quantidade de ${B} que a pool tem agora. O short compensa pequenos movimentos, mas a quantidade muda com o preço e precisa de ajuste. Funding, margem e risco de liquidação ficam por sua conta.`]);
 const il=r.il<0&&r.daily>0?Math.abs(r.il)/r.daily:0;
 c.push(['Rebalancear: recentralizar a faixa',r.state==='in'?'Ainda dentro da faixa':`Cerca de ${n(swap)} ${Q} em swap`,`${r.state==='in'?'Se recentralizar agora, o':'O'} custo estimado é de ${n(swap)} ${Q}: troca de metade do valor a 0,3%, sem gás. ${il?`A perda impermanente atual equivale a ${n(il,0)} dias de taxas no seu ritmo médio, e recentralizar a torna definitiva.`:'Não há perda impermanente relevante a realizar, ou ainda não há taxas para comparar.'}`]);
 c.push(['Taxas pagam o risco?',d.fees>0?`Empata com ${pc(r.volBE,0)} de volatilidade`:'Informe as taxas ganhas',`Com ${pc(d.vol,0)} de volatilidade, o LVR dentro da faixa é de ${n(r.lvr/365)} ${Q} por dia. Suas taxas médias são ${n(r.daily)} por dia. ${r.daily>=r.lvr/365?'As taxas superam esse custo.':'As taxas não cobrem esse custo.'}`]);
 c.push(['Ganhar de só segurar',r.beLo||r.beHi?`${r.beLo?n(r.beLo):'0'} a ${r.beHi?n(r.beHi):'sem teto'}`:'Fora de alcance hoje',r.net>0?`Com as taxas atuais, a pool vence a carteira parada enquanto o preço estiver nesse intervalo. Ele se alarga conforme entram taxas.`:`As taxas ainda não cobriram os custos, então só segurar está igual ou melhor em qualquer preço.`]);
 $('strats').innerHTML=c.map(([t,b,p])=>`<div><h3>${t}</h3><div class="big">${b}</div><p>${p}</p></div>`).join('');
}
function widths(d){
 const P=d.p,h=['Faixa','Limites','Concentração','Compra média','Venda média','Resultado no piso','Na faixa em '+n(d.days,0)+' dias','APR para cobrir LVR'];
 $('widths').innerHTML='<thead><tr>'+h.map(x=>`<th>${x}</th>`).join('')+'</tr></thead><tbody>'+[.05,.1,.2,.35,.5,1].map(w=>{const a=P/(1+w),b=P*(1+w),v=Calc.value(1,P,a,b),c=['÷×'+n(1+w,2),n(a)+' a '+n(b),n(2*Math.sqrt(P)/v,1)+'×',n(Math.sqrt(P*a)),n(Math.sqrt(P*b)),sg((Calc.value(1,a,a,b)/v-1)*100)+'%',pc(Calc.probIn(P,a,b,d.vol,d.days),0),pc(d.vol**2*Math.sqrt(P)/4/v,0)];return'<tr>'+c.map((x,i)=>`<td data-l="${h[i]}">${x}</td>`).join('')+'</tr>'}).join('')+'</tbody>';
}
let drawn=false;
function chart(px){
 if(!R)return;const s=$('chart'),W=s.clientWidth,Ht=s.clientHeight,d=D,r=R;if(!W)return;
 const pts=[d.p0,d.p,...(d.full?[]:[d.a,d.b])],lo=Math.min(...pts)*.85,hi=Math.max(...pts)*1.12*(d.full?1.3:1),m={l:58,r:12,t:42,b:30};
 const x=P=>m.l+(P-lo)/(hi-lo)*(W-m.l-m.r),G=Array.from({length:121},(_,i)=>lo+(hi-lo)*i/120),h=P=>r.H(P)-d.v0;
 const ys=G.flatMap(P=>[r.pnl(P),h(P)]).concat(0),y0=Math.min(...ys),y1=Math.max(...ys),y=v=>m.t+(y1-v)/((y1-y0)||1)*(Ht-m.t-m.b);
 const path=f=>'M'+G.map(P=>x(P).toFixed(1)+','+y(f(P)).toFixed(1)).join('L');
 const raw=(y1-y0)/4,e=10**Math.floor(Math.log10(raw)),step=[1,2,5,10].map(k=>k*e).find(k=>k>=raw);let g='';
 if(!d.full)g+=`<rect x="${x(d.a)}" y="${m.t}" width="${x(d.b)-x(d.a)}" height="${Ht-m.t-m.b}" fill="#fff" opacity=".1"/><text x="${(x(d.a)+x(d.b))/2}" y="${Ht-m.b-8}" text-anchor="middle">faixa ativa</text>`;
 for(let v=Math.ceil(y0/step)*step;v<=y1;v+=step)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${y(v)}" y2="${y(v)}" stroke="#fff" opacity="${Math.abs(v)<step/1e6?.8:.18}"/><text x="${m.l-8}" y="${y(v)+4}" text-anchor="end">${v.toLocaleString('pt-BR',{notation:'compact',maximumFractionDigits:1})}</text>`;
 const ticks=W<480?3:5;for(let i=0;i<ticks;i++){const P=lo+(hi-lo)*(i+.5)/ticks;g+=`<text x="${x(P)}" y="${Ht-8}" text-anchor="middle">${n(P)}</text>`}
 g+=`<path d="${path(h)}" fill="none" stroke="var(--hodl)" stroke-width="2" stroke-dasharray="7 4"/><path d="${path(r.pnl)}" pathLength="1" class="${drawn?'':'draw'}" fill="none" stroke="var(--lime)" stroke-width="3"/>`;
 g+=`<line x1="${m.l}" x2="${m.l+24}" y1="14" y2="14" stroke="var(--lime)" stroke-width="3"/><text x="${m.l+30}" y="18">Pool + taxas</text><line x1="${m.l+128}" x2="${m.l+152}" y1="14" y2="14" stroke="var(--hodl)" stroke-width="2" stroke-dasharray="7 4"/><text x="${m.l+158}" y="18">Só segurar</text>`;
 const P=px==null?d.p:Math.min(hi,Math.max(lo,lo+(px-m.l)/(W-m.l-m.r)*(hi-lo)));X=P;
 g+=`<line x1="${x(d.p0)}" x2="${x(d.p0)}" y1="${m.t}" y2="${Ht-m.b}" stroke="#fff" opacity=".5" stroke-dasharray="2 4"/><text x="${x(d.p0)+5}" y="${m.t+10}">entrada</text>`;
 g+=`<line x1="${x(P)}" x2="${x(P)}" y1="${m.t}" y2="${Ht-m.b}" stroke="#fff"/><circle cx="${x(P)}" cy="${y(h(P))}" r="5" fill="var(--hodl)" stroke="var(--deep)" stroke-width="2"/><circle cx="${x(P)}" cy="${y(r.pnl(P))}" r="6" fill="var(--lime)" stroke="var(--deep)" stroke-width="2"/>`;
 g+=`<circle class="halo" cx="${x(P)}" cy="${y(r.pnl(P))}" r="6" fill="var(--lime)" pointer-events="none"/>`;s.innerHTML=g;if(!drawn)setTimeout(()=>drawn=true,1600);
 $('tip').textContent=`${px==null?'Preço atual':'Se o preço for'} ${n(P)}: pool + taxas ${sg(r.pnl(P))} ${d.quote}, só segurar ${sg(h(P))} ${d.quote}.`+(px==null?' Passe o cursor ou toque no gráfico para ver outros preços.':'');
}
function history(){
 const p=rows.find(x=>x.id===cur),h=p?.hist||[];$('hbox').hidden=!h.length;if(!h.length)return;
 const s=$('hist');s.style.display=h.length<2?'none':'block';const W=s.clientWidth,H=200,v=h.map(k=>k.pnl),lo=Math.min(0,...v),hi=Math.max(0,...v),t=h.map(k=>Date.parse(k.d)),t0=t[0],t1=t[t.length-1];
 const x=i=>t1===t0?W/2:20+(t[i]-t0)/(t1-t0)*(W-40),y=k=>30+(hi-k)/((hi-lo)||1)*(H-62);
 s.innerHTML=`<line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/><path d="M${v.map((k,i)=>x(i)+','+y(k)).join('L')}" fill="none" stroke="var(--ink)" stroke-width="2"/>`+v.map((k,i)=>`<circle cx="${x(i)}" cy="${y(k)}" r="4" fill="var(--ink)"><title>${esc(fdate(h[i].d))}: ${sg(k)}</title></circle>`).join('')+`<text x="0" y="${H-4}">${esc(fdate(h[0].d))}</text>${t1>t0?`<text x="${W}" y="${H-4}" text-anchor="end">${esc(fdate(h[h.length-1].d))}</text>`:''}<text x="${Math.min(W-90,x(v.length-1))}" y="${y(v[v.length-1])-10}" text-anchor="middle">${sg(v[v.length-1])}</text>`;
 const c=['Dia','Preço','Taxas','Resultado','Contra segurar'];
 $('htable').innerHTML='<table class="stack"><thead><tr>'+c.map(k=>`<th>${k}</th>`).join('')+'</tr></thead><tbody>'+h.slice(-15).reverse().map(k=>`<tr><td data-l="Dia">${esc(fdate(k.d))}</td><td data-l="Preço">${n(+k.p)}</td><td data-l="Taxas">${n(+k.f)}</td><td data-l="Resultado" class="${cl(k.pnl)}">${sg(+k.pnl)}</td><td data-l="Contra segurar" class="${cl(k.vh)}">${sg(+k.vh)}</td></tr>`).join('')+'</tbody></table>';
}
const at=p=>{const v=live(p)||p.p,c=CH.get(ck(p));return{...p,p:v,fees:c?p.col+due(c,p,v):p.fees}},NM={in:'Na faixa',below:'Abaixo da faixa',above:'Acima da faixa'};
const cells=p=>{const q=at(p),r=Calc.run(q,iso()),pl=r.pnl(q.p),vh=r.vs(q.p);return{r,pl,v:[[NM[r.state]],[n(q.p)],[n(r.value)],[sg(pl),pl],[sg(vh),vh],[pc(r.apr)]]}};
const COL=['Pool','Situação','Preço','Valor','Resultado','Contra segurar','APR taxas',''];
function totals(){const T={};for(const p of rows){const k=cells(p),t=T[p.quote]??={v:0,pl:0,c:0};t.v+=k.r.value;t.pl+=k.pl;t.c+=p.v0}
 const E=Object.entries(T),key=E.map(x=>x[0]).join();if($('totals').dataset.k!==key){$('totals').dataset.k=key;$('totals').innerHTML=E.map(([q])=>`<div style="margin-right:36px"><span class="mute">Total em ${esc(q)}</span><div class="big"></div><span class="small"></span></div>`).join('')}
 E.forEach(([,t],i)=>{const e=$('totals').children[i],b=e.children[1];b.className='big '+cl(t.pl);num(b,t.pl,v=>`${sg(v)} (${sg(v/t.c*100)}%)`);e.children[2].textContent=n(t.v)+' nas pools'})}
function tickList(){for(const tr of $('list').querySelectorAll('tr[data-id]')){const p=rows.find(x=>x.id===tr.dataset.id);if(p)cells(p).v.forEach(([t,c],i)=>{const e=tr.children[i+1];if(e.textContent!==t){e.textContent=t;e.className=cl(c??0)}})}totals()}
function list(){
 const body=rows.map(p=>`<tr data-id="${esc(p.id)}"><td data-l="Pool"><span><b>${esc(p.base)}/${esc(p.quote)}</b> <small class="mute">${p.full?'faixa completa':n(p.a)+' a '+n(p.b)}</small></span></td>${cells(p).v.map(([t,c],i)=>`<td data-l="${COL[i+1]}" class="${cl(c??0)}">${t}</td>`).join('')}<td data-l=""><button data-open="${esc(p.id)}" ${p.id===cur?'disabled':''}>${p.id===cur?'Aberta':'Abrir'}</button> <button data-del="${esc(p.id)}">Excluir</button></td></tr>`).join('');
 $('list').innerHTML=body?'<table class="stack"><thead><tr>'+COL.map(k=>`<th>${k}</th>`).join('')+'</tr></thead><tbody>'+body+'</tbody></table>':'<p><b>Nenhuma posição salva ainda.</b> Preencha os dados da sua pool no formulário acima e use “Salvar posição”.</p>';
 $('bk').disabled=!rows.length;$('save').textContent=cur?'Salvar atualização':'Salvar posição';$('ftitle').textContent=cur?'Atualizar posição':'Dados da posição';totals();history();
}
const KEY='pools-lp';
// só aceita registros completos e numéricos, venham do navegador ou de um backup
const clean=a=>(Array.isArray(a)?a:[]).map(p=>{const o={id:String(p?.id||''),at:+p?.at||0};for(const k of F)o[k]=TXT.includes(k)?String(p?.[k]??'').slice(0,k==='pid'?44:12):Number(p?.[k])||0;o.hist=(Array.isArray(p?.hist)?p.hist:[]).filter(h=>/^\d{4}-\d\d-\d\d$/.test(h?.d)).map(h=>({d:h.d,p:+h.p||0,f:+h.f||0,v:+h.v||0,pnl:+h.pnl||0,vh:+h.vh||0}));if(p?.last)o.last={b:+p.last.b||0,q:+p.last.q||0};return o}).filter(p=>p.id&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&!bad(p));
const disk={get(){try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return[]}},put(a){localStorage.setItem(KEY,JSON.stringify(a));rows=a}};
store={set:async(id,v)=>disk.put([{...v,id},...disk.get().filter(p=>p.id!==id)]),del:async id=>disk.put(disk.get().filter(p=>p.id!==id))};
const snap=p=>{const r=Calc.run(p,iso()),k=iso();return[...(p.hist||[]).filter(x=>x.d!==k),{d:k,p:p.p,f:p.fees,v:r.value,pnl:r.pnl(p.p),vh:r.vs(p.p)}].slice(-730)};
// registra o dia das posições salvas com o preço ao vivo
function autosave(){const a=disk.get();let ch=0;for(const p of a){const v=live(p);if(v){p.fees=at(p).fees;p.p=v;p.hist=snap(p);ch=1}}if(ch)try{disk.put(a);history()}catch{}}
const open=id=>{const p=rows.find(x=>x.id===id);if(!p)return;cur=id;fill({...at(p),vol:+(p.vol*100).toFixed(4)});say('');fresh=false;render();list();reroute();poll()};
let touched=false;
$('form').addEventListener('submit',async ev=>{ev.preventDefault();const d=read(),e=bad(d);if(e)return say(e,1);if(!store)return;
 const r=Calc.run(d,iso()),id=cur||'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),old=rows.find(p=>p.id===id)?.hist||[],k=iso();
 const c=CH.get(ck(d)),rec={...d,...(c&&{last:{b:c.fb,q:c.fq}}),at:Date.now(),hist:[...old.filter(x=>x.d!==k),{d:k,p:d.p,f:d.fees,v:r.value,pnl:r.pnl(d.p),vh:r.vs(d.p)}].slice(-730)};
 $('save').disabled=true;const prev=cur;cur=id;
 try{await store.set(id,rec);if(!rows.some(p=>p.id===id))rows.unshift({...rec,id});render();list();say('Salvo em '+fdate(k)+'.')}catch{cur=prev;say('Não foi possível salvar. Tente de novo.',1)}$('save').disabled=false});
$('form').addEventListener('input',e=>{touched=true;if(e.target.id==='f-p')$('f-auto').checked=false;edited(e.target.id);if(['f-base','f-quote','f-auto'].includes(e.target.id)){clearTimeout(rt);rt=setTimeout(reroute,500)}render()});
$('new').onclick=()=>{cur=null;touched=true;fresh=false;$('f-src').value=$('f-pid').value='';$('f-col').value=0;$('cst').textContent='Cole o link da nova posição ou digite os dados abaixo.';seed(0);say('Troque os valores pelos da nova posição.');render();list();$('f-base').focus()};
$('sim').addEventListener('input',sim);
$('list').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.open){open(b.dataset.open);scrollTo({top:0});return}
 if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar exclusão';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Excluir'}},4000);return}
 const id=b.dataset.del;b.disabled=true;try{await store.del(id);if(cur===id)cur=null;rows=rows.filter(p=>p.id!==id);render();list()}catch{b.disabled=false;say('Não foi possível excluir.',1)}});
const hov=e=>chart(e.clientX-$('chart').getBoundingClientRect().left);
$('chart').addEventListener('pointermove',hov);$('chart').addEventListener('pointerdown',hov);$('chart').addEventListener('pointerleave',()=>chart());
const ro=new ResizeObserver(()=>{chart();history()});ro.observe($('chart'));
$('chart').addEventListener('pointerenter',()=>hovering=true);$('chart').addEventListener('pointerleave',()=>{hovering=false;chart()});
/* ---------- preço ao vivo (dados públicos da Binance, sem chave) ---------- */
const API='https://data-api.binance.vision/api/v3/',WSS='wss://data-stream.binance.vision/stream?streams=';
const ALIAS={WETH:'ETH',WBTC:'BTC',CBBTC:'BTC','USDC.E':'USDC','USDT.E':'USDT',USD:'USDT',WSOL:'SOL',WBNB:'BNB',WPOL:'POL',MATIC:'POL',WMATIC:'POL',WAVAX:'AVAX'},sym=s=>{s=String(s).trim().toUpperCase();return ALIAS[s]||s};
let PX=new Map(),ws=null,wsKey='',lastMsg=0,retry=0,rt=0,route=null,HR=null,wkDrawn='',lastPx=0,lastTick=0,booted=false;
// perna = [símbolo, invertido]
const leg=(b,q)=>b===q?[]:PX.has(b+q)?[[b+q,0]]:PX.has(q+b)?[[q+b,1]]:null;
function path(b,q){b=sym(b);q=sym(q);if(!b||!q||b===q)return null;const d=leg(b,q);if(d)return d;for(const m of['USDT','USDC','BTC']){const x=leg(b,m),y=leg(m,q);if(x&&y)return[...x,...y]}return null}
function live0(p){const r=path(p.base,p.quote);if(!r)return 0;let v=1;for(const[s,i]of r){const k=PX.get(s);if(!k)return 0;v*=i?1/k:k}return v}
// preço da Binance; sem par lá, ou se divergir mais de 5% (token homônimo), vale o preço da própria pool
function live(p){const v=live0(p),c=CH.get(ck(p));if(!c)return v;const k=flip(c,p)?1/c.p:c.p;return!v?k:Date.now()-c.t<180000&&Math.abs(v/k-1)>.05?k:v}
const get=async u=>{const r=await fetch(API+u,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status);return r.json()};
async function book(){for(const t of await get('ticker/bookTicker'))if(+t.bidPrice>0&&+t.askPrice>0)PX.set(t.symbol,(+t.bidPrice+ +t.askPrice)/2);lastMsg=Date.now()}
function connect(){
 const need=new Set();for(const p of[{base:$('f-base').value,quote:$('f-quote').value},...rows])for(const[s]of path(p.base,p.quote)||[])need.add(s);
 const k=[...need].sort().join();if(k===wsKey&&ws&&ws.readyState<2)return;wsKey=k;const old=ws;ws=null;old?.close();if(!k)return;
 const w=ws=new WebSocket(WSS+[...need].map(s=>s.toLowerCase()+'@miniTicker').join('/'));
 w.onmessage=e=>{const d=JSON.parse(e.data).data;if(!(+d?.c>0))return;PX.set(d.s,+d.c);lastMsg=Date.now();retry=0;tick()};
 w.onclose=()=>{if(ws!==w)return;ws=null;setTimeout(connect,Math.min(30000,1000*2**retry++))}}
const fmtIn=v=>String(+v.toPrecision(7));
function tick(){
 const now=Date.now();if(now-lastTick<900)return;lastTick=now;
 if($('f-auto').checked&&(route||CH.has(ck(form())))){const p=live(form());
  if(p){if(document.activeElement!==$('f-p'))$('f-p').value=fmtIn(p);const e=$('px');if(lastPx&&Math.abs(p/lastPx-1)>1e-9){e.className='px '+(p>lastPx?'up':'down');setTimeout(()=>e.className='px',180)}lastPx=p;num(e,p,v=>(v>=1?n(v,2):n(v))+' '+$('f-quote').value);if(HR)HR.now=p;render(true);document.title=`${D?.base||''} ${n(p)} · Painel de pools`}}
 tickList();status()}
function status(){const a=$('f-auto').checked,c=CH.get(ck(form())),own=a&&c&&live(form())!==live0(form()),s=Math.round((Date.now()-lastMsg)/1000),ok=own?Date.now()-c.t<90000:a&&route&&lastMsg&&s<20;$('stat').className=ok?'on':'';
 $('stxt').textContent=!a?'preço manual':own?(ok?'preço direto da pool':'sem leitura recente da pool'):!PX.size?'conectando…':!route?'par sem cotação na Binance: digite o preço':ok?'ao vivo, Binance':`sem atualização há ${s} s, reconectando`;
 if(!a||(!route&&!own)){const v=+$('f-p').value;tw.delete($('px'));$('px').textContent=v>0?n(v)+' '+$('f-quote').value:'–';document.title='Painel de pools ao vivo'}}
async function klines(r,iv,lim){const a=await Promise.all(r.map(([s])=>get(`klines?symbol=${encodeURIComponent(s)}&interval=${iv}&limit=${lim}`)));const maps=a.map(k=>new Map(k.map(x=>[x[0],+x[4]])));return a[0].map(x=>{let v=1;for(let i=0;i<r.length;i++){const c=maps[i].get(x[0]);if(!c)return null;v*=r[i][1]?1/c:c}return[x[0],v]}).filter(Boolean)}
let job=0,DAY=null;
async function reroute(){
 const my=++job,b=$('f-base').value,q=$('f-quote').value;route=PX.size?path(b,q):null;lastPx=0;tw.delete($('px'));HR=null;DAY=null;week();status();connect();if(!route){if(PX.size)render();return}
 if($('f-auto').checked){lastTick=0;tick()}
 try{const[dd,hh]=await Promise.all([klines(route,'1d',1000),klines(route,'1h',168)]);if(my!==job)return;DAY=dd;
  const c=dd.slice(-32,-1).map(x=>x[1]),l=c.slice(1).map((v,i)=>Math.log(v/c[i])),m=l.reduce((a,v)=>a+v,0)/l.length,vol=Math.sqrt(l.reduce((a,v)=>a+(v-m)**2,0)/(l.length-1)*365);
  if($('f-auto').checked&&vol>.001)$('f-vol').value=(vol*100).toFixed(1);
  if(!booted&&!touched&&!cur)seed(45);booted=true;
  HR={h:hh,now:live(form())};edited('f-date');render()}catch{}
}
const rnd=v=>+v.toPrecision(v>=1000?3:2);
// exemplo: abertura no preço real de N dias atrás, com faixa de ±15%
function seed(ago_){const p=live(form())||+$('f-p').value||EX.p,h=ago_&&DAY?DAY[DAY.length-1-ago_]?.[1]:0,p0=h||p;
 $('f-p0').value=fmtIn(p0);$('f-p').value=fmtIn(p);$('f-a').value=rnd(p0/1.15);$('f-b').value=rnd(p0*1.15);$('f-date').value=ago(ago_);if(!ago_){$('f-fees').value=0;$('f-cost').value=0}}
function week(){
 $('wbox').hidden=!HR;if(!HR||!D)return;const s=$('week'),W=s.clientWidth,H=220;if(!W)return;
 const a=[...HR.h.slice(0,-1),[Date.now(),$('f-auto').checked&&HR.now||HR.h[HR.h.length-1][1]]],v=a.map(x=>x[1]),lo0=Math.min(...v),hi0=Math.max(...v),pad=(hi0-lo0)*.35||hi0*.01,lo=lo0-pad,hi=hi0+pad,t0=a[0][0],t1=a[a.length-1][0],R0=W<500?8:12;
 const x=t=>4+(t-t0)/(t1-t0)*(W-R0-12),y=p=>12+(hi-p)/(hi-lo)*(H-44),cy=p=>Math.max(12,Math.min(H-32,y(p)));let g='';
 if(!D.full){const ya=cy(D.b),yb=cy(D.a);if(yb>ya)g+=`<rect x="0" y="${ya}" width="${W}" height="${yb-ya}" fill="#fff" opacity=".1"/>`;for(const[p,l]of[[D.a,'mín'],[D.b,'máx']])if(p>lo&&p<hi)g+=`<line x1="0" x2="${W}" y1="${y(p)}" y2="${y(p)}" stroke="var(--lime)" stroke-dasharray="6 4"/><text x="6" y="${y(p)-5}">${l} ${n(p)}</text>`}
 const k=D.base+'/'+D.quote;g+=`<path d="M${a.map(z=>x(z[0]).toFixed(1)+','+y(z[1]).toFixed(1)).join('L')}" pathLength="1" class="${wkDrawn===k?'':'draw'}" fill="none" stroke="var(--lime)" stroke-width="2.5" stroke-linejoin="round"/>`;if(wkDrawn!==k)setTimeout(()=>wkDrawn=k,1600);
 const e=a[a.length-1];g+=`<circle class="halo" cx="${x(e[0])}" cy="${y(e[1])}" r="5" fill="#fff"/><circle cx="${x(e[0])}" cy="${y(e[1])}" r="5" fill="#fff"/>`;
 const c=W<500?3:7;for(let i=0;i<c;i++){const t=t0+(t1-t0)*(i+.5)/c;g+=`<text x="${x(t)}" y="${H-8}" text-anchor="middle">${new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</text>`}
 s.innerHTML=g;const ins=D.full?1:v.filter(p=>p>=D.a&&p<=D.b).length/v.length;
 $('wcap').textContent=`Mínima ${n(lo0)}, máxima ${n(hi0)}. ${D.full?'':`O preço esteve dentro da sua faixa em ${pc(ins,0)} das horas.`}`}
/* ---------- taxas lidas da blockchain ---------- */
function form(){return{base:$('f-base').value,quote:$('f-quote').value,src:$('f-src').value,pid:$('f-pid').value.trim()}}
function ck(d){return Chain.okId(d.src,d.pid)?d.src+':'+d.pid:''}
function flip(c,d){return sym(d.base)===sym(c.quote)&&sym(d.quote)===sym(c.base)}
function due(c,d,p){return flip(c,d)?c.fq*p+c.fb:c.fb*p+c.fq}
function feesIn(){const d=form(),c=CH.get(ck(d)),p=+$('f-p').value;$('f-fees').readOnly=!!c;$('f-fees').style.opacity=c?.7:1;$('colbox').hidden=!c;if(c&&p>0)$('f-fees').value=+((+$('f-col').value||0)+due(c,d,p)).toPrecision(8)}
function tell(c){const d=form(),pct=c.fee>100?'taxa dinâmica':'taxa de '+n(c.fee)+'%';$('cst').textContent=c.L?`${Chain.SRC[d.src][1]}, ${c.base}/${c.quote}, ${pct}. A receber agora: ${n(c.fb)} ${c.base} e ${n(c.fq)} ${c.quote}.${fresh?(path(d.base,d.quote)?' Informe a data de abertura: o preço de entrada e o capital são calculados. Confira os dois.':' Este par não está na Binance: informe a data, o preço de entrada e a volatilidade. O capital é calculado.'):''}`:'Esta posição está encerrada: não tem mais liquidez.'}
// capital pela liquidez da posição, no preço de entrada
function capital(){const c=CH.get(ck(form())),p0=+$('f-p0').value;if(!fresh||v0man||!c?.L||!(p0>0))return;const full=$('f-full').value==='1',v=c.L*Calc.value(1,p0,full?0:+$('f-a').value,full?Infinity:+$('f-b').value);if(v>0)$('f-v0').value=+v.toPrecision(7)}
function edited(id){if(!fresh)return;if(id==='f-p0')p0man=true;if(id==='f-v0')v0man=true;
 if(id==='f-date'&&!p0man&&DAY&&route&&$('f-date').value!==iso()){const t=Date.parse($('f-date').value),x=DAY.find(k=>k[0]===t);if(x)$('f-p0').value=fmtIn(x[1])}
 if(id==='f-date'||id==='f-p0')capital()}
$('f-pid').addEventListener('input',()=>{const r=Chain.parse($('f-pid').value);if(r.pid){if(r.pid!==$('f-pid').value)$('f-pid').value=r.pid;if(r.src)$('f-src').value=r.src}});
$('find').onclick=async()=>{const d=form(),k=ck(d);if(!d.src||!k){$('cst').textContent=!d.src?'Escolha a rede e a corretora na lista acima.':d.src==='orca'?'Na Orca, cole o endereço da posição (o NFT dela), que tem de 32 a 44 letras e números.':'Informe o número da posição, só com dígitos, ou cole o link dela.';return}
 $('find').disabled=true;$('cst').textContent='Lendo a blockchain…';
 try{const c=await Chain.read(d.src,d.pid);if(ck(form())!==k)return;CH.set(k,c);touched=true;
  $('f-base').value=c.base;$('f-quote').value=c.quote;$('f-full').value=c.full?'1':'0';if(!c.full){$('f-a').value=fmtIn(c.a);$('f-b').value=fmtIn(c.b)}$('f-p').value=fmtIn(c.p);$('f-auto').checked=true;
  if(!cur){fresh=true;p0man=v0man=false;$('f-p0').value=fmtIn(c.p);$('f-date').value=iso();$('f-cost').value=0;$('f-col').value=0;capital()}
  tell(c);render();await reroute();lastTick=0;tick()
 }catch(e){$('cst').textContent=e instanceof Chain.Revert?d.src==='orca'?'Não achei uma posição da Orca nesse endereço. Use o endereço do NFT da posição, não o da carteira nem o da pool.':'Posição não encontrada nessa rede e corretora. Confira o número e a lista acima.':'Não consegui ler a blockchain agora. Tente de novo em instantes.'}finally{$('find').disabled=false}};
let polling=false;
async function poll(){if(polling)return;polling=true;try{
 const T=new Map();for(const d of[form(),...rows]){const k=ck(d);if(k)T.set(k,d)}if(!T.size)return;
 const q=[...T],fk=ck(form());let bad_=false;
 await Promise.all([0,1,2].map(async()=>{for(let x;x=q.shift();)try{CH.set(x[0],await Chain.read(x[1].src,x[1].pid))}catch{if(x[0]===fk)bad_=true}}));
 const a=disk.get();let ch=0;
 for(const p of a){const c=CH.get(ck(p));if(!c)continue;const o=p.last,low=(v,w)=>w===0||v<w*.2;
  // queda forte nas duas pontas = taxas sacadas: soma a última leitura às já sacadas
  if(o&&(o.b||o.q)&&low(c.fb,o.b)&&low(c.fq,o.q)){const v=due({...c,fb:o.b,fq:o.q},p,live(p)||p.p);p.col=+(p.col+v).toPrecision(8);if(p.id===cur)$('f-col').value=p.col;toast(`Saque de taxas detectado em ${p.base}/${p.quote}: cerca de ${n(v)} ${p.quote} somados às já sacadas. Confira o valor.`)}
  p.last={b:c.fb,q:c.fq};ch=1}
 if(ch)try{disk.put(a)}catch{}
 const c=CH.get(ck(form()));if(c){if(bad_)$('cst').textContent='Sem resposta da blockchain agora. As taxas são da última leitura.';else tell(c);render()}else if(bad_)$('cst').textContent='Não consegui ler a blockchain agora. Nova tentativa em 30 segundos.';
 lastTick=0;tick()
}finally{polling=false}}
/* ---------- backup, movimento de página e início ---------- */
$('bk').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(disk.get(),null,1)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='pools-backup-'+iso()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)};
$('rs').onclick=()=>$('rsf').click();
$('rsf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const a=clean(JSON.parse(await f.text()));if(!a.length)throw 0;const ids=new Set(a.map(p=>p.id));disk.put([...a,...disk.get().filter(p=>!ids.has(p.id))]);list();connect();toast(a.length+(a.length===1?' posição restaurada.':' posições restauradas.'))}catch{toast('Esse arquivo não tem posições válidas.')}};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.06});
document.querySelectorAll('section:not(:first-of-type)>div,.pair>div').forEach(e=>{e.classList.add('rise');io.observe(e)});
if(!calm&&matchMedia('(hover:hover)').matches){$('strats').addEventListener('pointermove',e=>{for(const c of $('strats').children){const b=c.getBoundingClientRect(),h=c.contains(e.target);c.style.transform=h?`rotateY(${((e.clientX-b.left)/b.width-.5)*9}deg) rotateX(${(.5-(e.clientY-b.top)/b.height)*9}deg) translateZ(14px)`:''}});$('strats').addEventListener('pointerleave',()=>{for(const c of $('strats').children)c.style.transform=''})}
const wr=new ResizeObserver(()=>week());wr.observe($('week'));
$('save').disabled=false;rows=disk.get();fill(EX);if(rows.length)open(rows[0].id);else{render();list()}
(async function boot(){try{await book();await reroute();await poll();autosave()}catch{status();setTimeout(boot,8000)}})();
setInterval(()=>{status();if(PX.size&&Date.now()-lastMsg>25000)book().then(()=>{connect();tick()}).catch(()=>{})},5000);
setInterval(autosave,300000);setInterval(()=>{if(!document.hidden)poll()},30000);
/* ---------- app instalável ---------- */
let prompt_=null;const solo=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e;$('inst').hidden=false});
addEventListener('appinstalled',()=>{$('inst').hidden=true;toast('App instalado.')});
$('inst').onclick=async()=>{const p=prompt_;if(!p)return;prompt_=null;$('inst').hidden=true;await p.prompt()};
if(!solo&&/iphone|ipad/i.test(navigator.userAgent))$('ios').hidden=false;
if(/^https?:$/.test(location.protocol)){navigator.serviceWorker?.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})}
addEventListener('online',()=>{book().then(()=>reroute()).then(poll).catch(()=>{})});addEventListener('offline',status);
}
