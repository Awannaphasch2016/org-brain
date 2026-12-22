const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();
  const errs=[];
  for(const [w,h,name] of [[400,860,'m'],[1100,900,'d']]){
    const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});p.on('pageerror',e=>errs.push(String(e)));
    await p.goto('http://127.0.0.1:8377/index.html');await p.waitForSelector('article');
    const n=await p.$$eval('article',a=>a.length), y=await p.$$eval('#ylist article',a=>a.length);
    const sw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    console.log(name,'articles',n,'yours',y,'sideways',sw,'shown:',await p.textContent('#shown'));
    await p.screenshot({path:`shot-${name}.png`});
    if(name==='m'){
      await p.click('#A5 .opt');console.log('pressed',await p.getAttribute('#A5 .opt','aria-pressed'),'note visible',await p.isVisible('#n-A5'),'| saved:',await p.textContent('#s-A5'));
      await p.selectOption('#fwho','you');console.log('filter you:',await p.textContent('#shown'));
      await p.selectOption('#fwho','');await p.fill('#q','entity');console.log('search entity:',await p.textContent('#shown'));
      await p.fill('#q','');await p.selectOption('#fby','Ivy');console.log('by Ivy:',await p.textContent('#shown'));
      await p.selectOption('#fby','');await p.click('#F1 .exp');console.log('check open',await p.isVisible('#F1 .more'));
      await p.evaluate(()=>document.getElementById('A5').scrollIntoView());await p.screenshot({path:'shot-m2.png'});
    }
    await p.close();
  }
  console.log('errors',errs.filter(e=>!/fonts|ERR_|Failed to load resource/.test(e)));
  await b.close();
})();
