const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const p=await b.newPage({viewport:{width:400,height:1300},deviceScaleFactor:1,reducedMotion:'reduce'});
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('http://localhost:8797/index.html'); await p.waitForSelector('#list article');
  console.log(JSON.stringify(await p.evaluate(()=>({cards:document.querySelectorAll('#list article').length,sw:document.documentElement.scrollWidth,tiles:[...document.querySelectorAll('.tile')].map(t=>t.textContent).join(' | '),shown:document.getElementById('shown').textContent}))));
  await p.selectOption('#fcls','droprely'); console.log(await p.evaluate(()=>document.getElementById('shown').textContent));
  await p.click('#list article:not([hidden]) .more'); await p.click('#list article:not([hidden]) .opt');
  console.log((await p.evaluate(()=>document.querySelector('#list article:not([hidden])').innerText)).replace(/\n/g,' / ').slice(0,700));
  await p.screenshot({path:'shot.png'});
  console.log('errors',errs.length,errs.slice(0,2),'sw',await p.evaluate(()=>document.documentElement.scrollWidth)); await b.close();
})();
