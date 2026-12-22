const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:400,height:1400},deviceScaleFactor:1,reducedMotion:'reduce'});
  await p.goto('http://localhost:8791/index.html#book-9'); await p.waitForSelector('section.book'); await p.waitForTimeout(800);
  await p.click('#s-9-1 .row'); await p.waitForTimeout(200);
  console.log(await p.evaluate(()=>({y:scrollY,h:document.documentElement.scrollHeight,top:document.getElementById('book-9').getBoundingClientRect().top})));
  await p.screenshot({path:'shot-m.png'});
  await b.close();
})();
