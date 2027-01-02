// Posições salvas neste aparelho. O formato é o mesmo desde a primeira versão.
const Dados=(()=>{
 const KEY='pools-lp',NUM=['full','a','b','p0','p','v0','fees','cost','vol','days','col','obs','ib','iq','L','out','x0','y0','bx','bv','ne','au','rv','pb','pbk','t','tf','u0','u1','ve'],TXT=['base','quote','date','src','pid'],DAY=/^\d{4}-\d\d-\d\d$/;
 const ok=d=>d.p0>0&&d.p>0&&d.v0>0&&(d.full||(d.a>0&&d.b>d.a))&&d.vol>0&&d.days>0&&DAY.test(d.date);
 // só aceita registros completos e numéricos, venham do aparelho ou de um backup
 const clean=a=>(Array.isArray(a)?a:[]).map(p=>{const o={id:String(p?.id||'').replace(/[^\w-]/g,''),at:+p?.at||0};for(const k of NUM)o[k]=Number(p?.[k])||0;for(const k of TXT)o[k]=String(p?.[k]??'').slice(0,k==='pid'?44:12);
  o.hist=(Array.isArray(p?.hist)?p.hist:[]).filter(h=>DAY.test(h?.d)).map(h=>({d:h.d,p:+h.p||0,f:+h.f||0,v:+h.v||0,pnl:+h.pnl||0,vh:+h.vh||0}));if(p?.last)o.last={b:+p.last.b||0,q:+p.last.q||0};return o}).filter(p=>p.id&&ok(p));
 // com o exemplo aberto, tudo acontece só na memória: as pools salvas não são tocadas
 let mem=null;const get=()=>{if(mem)return clean(mem);try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return[]}},put=a=>{if(mem)mem=clean(a);else localStorage.setItem(KEY,JSON.stringify(a))};
 return{exemplo:a=>{mem=a},get,put,clean,ok,save:p=>{const a=get(),i=a.findIndex(x=>x.id===p.id);if(i<0)a.unshift(p);else a[i]=p;put(a)},del:id=>put(get().filter(p=>p.id!==id))}
})();
