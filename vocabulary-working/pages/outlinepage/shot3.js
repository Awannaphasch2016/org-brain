const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch(); const errs=[];
  const p=await b.newPage({viewport:{width:400,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('http://localhost:8793/index.html'); await p.waitForSelector('section.book');
  console.log(JSON.stringify(await p.evaluate(()=>({rulings:document.querySelectorAll('#ylist article').length,books:document.querySelectorAll('section.book').length,rows:document.querySelectorAll('ol.secs li').length,sw:document.documentElement.scrollWidth,titles:[...document.querySelectorAll('.bh h2')].map(h=>h.textContent).join(' | '),lead:document.getElementById('ylead').textContent}))));
  await p.click('#s-4-17 .row'); console.log((await p.evaluate(()=>document.querySelector('#s-4-17 .det').innerText)).replace(/\n/g,' / ').slice(0,900));
  console.log('errors',errs.length,errs.slice(0,2)); await b.close();
})();
