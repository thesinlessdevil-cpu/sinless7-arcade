const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'arcade-qa-'));
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-keyout',path.join(temp,'key.pem'),'-out',path.join(temp,'cert.pem'),'-days','1','-nodes','-subj','/CN=localhost'],{stdio:'ignore'});
const types = {'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};
const server = https.createServer({key:fs.readFileSync(path.join(temp,'key.pem')),cert:fs.readFileSync(path.join(temp,'cert.pem'))},(req,res)=>{
 const pathname=new URL(req.url,'https://localhost').pathname;
 if(!pathname.startsWith('/arcade/')){res.writeHead(404).end();return;}
 const file=pathname.slice(8)||'index.html';
 if(!/^[a-zA-Z0-9.-]+$/.test(file)||!fs.existsSync(path.join(root,file))){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-cache'}).end(fs.readFileSync(path.join(root,file)));
});
const modes=['hunt','wheel','code','cross','spot','sudoku','c4','snakes','chess','ludo','drafts','cards','pix','sol','ladder','story'];
const daily=['hunt','wheel','sudoku','cross','chess','code','spot'];
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='https://localhost:'+server.address().port+'/arcade/index.html';
 let browser;
 try{
   browser=await chromium.launch({headless:true,args:['--ignore-certificate-errors']});
   for(const viewport of [{width:412,height:915},{width:1280,height:800}]){
     const mobile=viewport.width<500;
     const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,ignoreHTTPSErrors:true,locale:'en-GB',timezoneId:'Europe/London'});
     await context.route('**/*',r=>r.request().url().startsWith(url.split('/arcade/')[0])||r.request().url().startsWith('blob:')?r.continue():r.abort());
     const page=await context.newPage(),errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     const click=async selector=>{const target=page.locator(selector).first();if(mobile)await target.tap();else await target.click()};
     const mode=async (m, selector)=>{await click(selector);await page.waitForFunction(m=>document.body.dataset.m===m,m);assert(await page.locator('#m-'+m).isVisible());};
     const ensureDaily=async m=>{
       if(m==='wheel')await page.waitForFunction(()=>document.querySelector('#hexes').children.length>0);
       if(m==='cross')await page.waitForFunction(()=>document.querySelector('#cwg').children.length>0&&document.querySelector('#cwClue').textContent.length>0);
       if(m==='chess')await page.waitForFunction(()=>document.querySelector('#chTask').textContent.includes('mate in'));
     };
     await page.goto(url,{waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:15000});
     assert(await page.locator('#m-hub').isVisible());
     await mode('me','#meBtn');
     await click('#setSnd');await click('#setScare');await click('#setCalm');
     assert.equal(await page.locator('#setSnd').getAttribute('aria-checked'),'false');
     await mode('hub','#back');
     for(const m of modes){await mode(m,'[data-go="'+m+'"]');await ensureDaily(m);console.log('PASS',viewport.width,'menu',m);await mode('hub','#back');}
     for(const m of daily){await mode(m,'[data-daily="'+m+'"]');await ensureDaily(m);await mode('hub','#back');console.log('PASS',viewport.width,'daily',m)}
     // Complete a real daily Spot It game by tapping every hint marker.
     await mode('spot','[data-daily="spot"]');
     for(let i=1;i<=5;i++){
       await click('#sHint');
       const svg=page.locator('#picA svg');
       await svg.scrollIntoViewIfNeeded();
       const point=await svg.evaluate(el=>{const hit=el.querySelector('.mk .miss:last-child');const pt=el.createSVGPoint();pt.x=+hit.getAttribute('cx');pt.y=+hit.getAttribute('cy');const at=pt.matrixTransform(el.getScreenCTM());return {x:at.x,y:at.y};});
       if(mobile)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
       await page.waitForFunction(i=>document.querySelector('#sProg').textContent===i+'/5',i);
     }
     await page.locator('#win').waitFor({state:'visible'});
     assert.equal(await page.locator('#wt').innerText(),'Sharp eyes');
     console.log('PASS',viewport.width,'five Spot It targets and win dialog');
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sl7wh')).daily.done.spot),true);
     // Restart with no network, then reopen each daily using the cache.
     await context.setOffline(true);
     const start=Date.now();
     await page.goto(url,{waitUntil:'domcontentloaded',timeout:10000});
     await page.reload({waitUntil:'domcontentloaded',timeout:10000});
     await page.waitForFunction(()=>document.body.dataset.m==='hub');
     console.log('PASS',viewport.width,'offline launch ms',Date.now()-start);
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sl7wh')).daily.done.spot),true);
     assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sl7wh')).muted),true);
     for(const m of daily){await mode(m,'[data-daily="'+m+'"]');await ensureDaily(m);await mode('hub','#back');console.log('PASS',viewport.width,'offline daily',m);}
     assert.deepEqual(errors,[]);await context.close();
   }
   console.log('PASS mobile and desktop gameplay, service worker, offline reload, local progress and all daily menus');
 }finally{if(browser)await browser.close();server.close();fs.rmSync(temp,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
