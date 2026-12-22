const { chromium } = require('playwright');
(async()=>{
  const b=await chromium.launch(); const errs=[];
  for(const [w,h,name] of [[400,800,'m'],[1100,900,'d']]){
    const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    p.on('console',m=>{if(m.type()==='error')errs.push(m.text())}); p.on('pageerror',e=>errs.push(String(e)));
    await p.goto('http://localhost:8791/index.html'); await p.waitForSelector('section.book');
    const r=await p.evaluate(()=>({books:document.querySelectorAll('section.book').length,rows:document.querySelectorAll('ol.secs li').length,scrollW:document.documentElement.scrollWidth,clientW:document.documentElement.clientWidth,tiles:[...document.querySelectorAll('.tile')].map(t=>t.textContent).join(' | '),shown:document.getElementById('shown').textContent}));
    console.log(name,JSON.stringify(r));
    await p.click('#s-2-3 .row'); const det=await p.evaluate(()=>document.querySelector('#s-2-3 .det').innerText.slice(0,300)); console.log('det:',det.replace(/\n/g,' / '));
    await p.click('#r-sample .opt'); await p.click('#book-2 .vd'); await p.click('#s-2-3 .mk');
    console.log('saved msgs:',await p.evaluate(()=>[document.getElementById('rs-sample').textContent,document.getElementById('bs-2').textContent,document.getElementById('sv-2-3').textContent].join(' | ')));
    await p.fill('#q','threshold'); await p.waitForTimeout(200); console.log('search:',await p.evaluate(()=>document.getElementById('shown').textContent));
    await p.fill('#q',''); await p.selectOption('#jump','book-9'); await p.waitForTimeout(300);
    await p.screenshot({path:`shot-${name}.png`});
    const sw=await p.evaluate(()=>document.documentElement.scrollWidth); console.log('scrollW after',sw);
    await p.close();
  }
  console.log('errors',errs.length,errs.slice(0,3)); await b.close();
})();
