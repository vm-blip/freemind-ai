const assert=require('node:assert/strict');
(async()=>{
 const browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{
 const page=await browser.newPage(),errors=[],external=[];
 page.context().on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:8787/'))external.push(r.url())});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(12000);
 await page.goto('http://127.0.0.1:8787');
 const file=(name,buffer)=>page.setInputFiles('#file',{name,mimeType:'text/plain',buffer});
 await file('large.txt',Buffer.alloc(4001));await page.waitForSelector('#notice:has-text("4 KB")');
 await file('invalid.txt',Buffer.from([255]));await page.waitForSelector('#notice:has-text("Could not read")');
 await file('note.txt',Buffer.from('Test'));await page.click('#attachment');
 await page.fill('#prompt','What is the capital of France?');await page.click('#send');
 await page.waitForSelector('#messages:has-text("Paris")');
 await page.waitForSelector("#send:enabled");await page.reload();await page.click("#chats button");await page.waitForSelector('#messages:has-text("Paris")');
 const [checker]=await Promise.all([page.waitForEvent('popup'),page.click('a[href="/source-check.html"]')]);
 await checker.waitForSelector('#out:has-text("2 matching lines")');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log('Local chat, reload, files, source tool and browser request checks passed');
 }finally{await browser.close()}
})();
