// Servidor local simples, só para este computador: node servidor.js
const http=require('http'),fs=require('fs'),path=require('path'),root=__dirname,port=+process.env.PORT||8770;
const T={'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'};
http.createServer((q,r)=>{let p;try{p=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname))}catch{r.writeHead(400);return r.end()}
 if(p.endsWith(path.sep))p+='index.html';const t=T[path.extname(p)];
 if(!p.startsWith(root+path.sep)||!t||/[\\/]\./.test(p.slice(root.length))){r.writeHead(404);return r.end()}
 fs.readFile(p,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':t,'cache-control':'no-cache'});r.end(b)})
}).listen(port,'127.0.0.1',()=>console.log('Abra http://localhost:'+port));
