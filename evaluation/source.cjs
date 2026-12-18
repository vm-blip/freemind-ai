const assert=require('node:assert/strict');
(async()=>{const browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{
for(const width of [320,390,1366]){
 const p=await browser.newPage({viewport:{width,height:860},offline:true});await p.goto('file://'+require('path').resolve('index.html'));
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 assert.match(await p.innerText('#out'),/AX72 · 2 matching lines/);
 for(const [src,q,hit] of [['-5','5',false],['−$50','50',false],['-$50','$50',false],['𐐀AB','AB',false],['1,234','234',false],['-5 and 5','5',true],['AX72','0x72',false],['AX721','AX72',false],['5.03','5',false],['$125.09','$125',false],['<b>report</b>','report',true],['North Street','north street',false],['A+B','A+B',true],['id: 0001','0001',true]]){
 await p.fill('#src',src);await p.fill('#values',q);await p.click('#check');assert.equal((await p.innerText('#out')).includes('1 matching line'),hit)}
 await p.click('#clear');assert.equal(await p.innerText('#out'),'');await p.close();console.log(width,'passed')
}
}finally{await browser.close()}})()
