// Partes da leitura da blockchain que não dependem de rede.
const fs=require('fs'),path=require('path'),assert=require('assert'),crypto=require('crypto');
const C=new Function(fs.readFileSync(path.join(__dirname,'../src/chain.js'),'utf8')+';return Chain')();
assert.equal(C.keccak(new Uint8Array()),'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470');
assert.equal(C.sel('transfer(address,uint256)'),'a9059cbb');assert.equal(C.sel('positions(uint256)'),'99fbab88');
for(const n of[0,3,55,56,64,200]){const m=crypto.randomBytes(n);assert.equal(Buffer.from(C.sha256(m)).toString('hex'),crypto.createHash('sha256').update(m).digest('hex'))}
const k='So11111111111111111111111111111111111111112';assert.equal(C.to58(C.un58(k)),k);
assert.deepEqual(C.parse('https://app.uniswap.org/positions/v4/base/12345'),{pid:'12345',src:'base4'});
assert.deepEqual(C.parse('77'),{pid:'77'});assert.deepEqual(C.parse(k),{pid:k,src:'orca'});
assert(C.okId('orca',k)&&!C.okId('orca','123')&&C.okId('arb3','123')&&!C.okId('arb3',k)&&!C.okId('x','1'));
const wa='0x'+'aB'.repeat(20);assert.deepEqual(C.parseAll(wa),{wallet:wa});
assert.deepEqual(C.parseAll('77, 78 77\nhttps://app.uniswap.org/positions/v3/base/9').items.map(x=>(x.src||'')+x.pid),['77','78','base39']);assert.deepEqual(C.parseAll('oi').items,[]);
console.log('blockchain: ok');
