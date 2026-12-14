import json, html, sys
sys.path.insert(0,'.')
from scenes import SCENES
data=[]; start=0
for s in SCENES:
    d=dict(s); d['start']=start; d.pop('narr',None); data.append(d); start+=s['dur']
TOTAL=start
page = r'''<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:NST;src:url(fonts/noto-sans-thai-thai-400-normal.woff2);font-weight:400}
@font-face{font-family:NST;src:url(fonts/noto-sans-thai-thai-700-normal.woff2);font-weight:700}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1280px;height:720px;overflow:hidden;background:#14161c;font-family:Lato,"Helvetica Neue",Arial,NST,sans-serif}
.scene{position:absolute;inset:0;display:none}
.head{position:absolute;left:40px;top:22px;color:#fff;font-size:26px;font-weight:700}.head span{font-weight:400;color:#9aa3b2;font-size:17px;margin-left:14px}
.line{position:absolute;left:40px;top:80px;width:520px;height:560px;background:#8cabd9;border-radius:14px;overflow:hidden}
.lhead{background:#2c3e5c;color:#fff;font-size:17px;padding:12px 16px;font-weight:700}
.lmsgs{padding:16px;display:flex;flex-direction:column;gap:14px}
.b{max-width:410px;border-radius:16px;padding:10px 14px;font-size:18px;line-height:1.5;background:#fff;color:#111;transition:none}
.b .who{font-size:12px;color:#556;margin-bottom:2px}
.b.me{align-self:flex-end;background:#9be870}
.glow{box-shadow:0 0 0 4px #f5b400,0 0 26px 6px rgba(245,180,0,.6)!important}
.slack{position:absolute;left:680px;top:80px;width:560px;height:560px;background:#fff;border-radius:10px;overflow:hidden}
.shead{position:relative;z-index:2;background:#fff;padding:12px 16px;border-bottom:1px solid #ddd;font-size:16px;color:#1d1c1d}.shead span{color:#777;font-size:13px;margin-left:6px}
.smsgs{padding:12px 16px;display:flex;flex-direction:column;gap:12px}
.sm{display:flex;gap:10px;border-radius:6px}.av{width:34px;height:34px;border-radius:6px;background:#4a154b;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center;flex:none}
.nm{font-weight:700;font-size:14px;color:#1d1c1d}.nm i{font-style:normal;font-size:10px;background:#eee;color:#666;padding:1px 4px;border-radius:3px}.nm span{font-weight:400;color:#888;font-size:12px;margin-left:4px}
.tx{font-size:14px;color:#1d1c1d;line-height:1.4;margin-top:2px;width:470px}.tx code{font-size:12px;background:#f3f3f3;border:1px solid #ddd;border-radius:3px;padding:0 3px;color:#c0145a}
.chapimg{margin-top:4px;background:linear-gradient(90deg,#1d6fe0,#8a4fd8);color:#fff;font-size:20px;font-weight:700;padding:12px 16px;border-radius:6px;width:440px}
.it{font-style:italic;color:#555;font-size:13px;margin-top:4px}
.card{display:flex;margin-top:4px;border-radius:4px;width:470px}.bar{width:4px;border-radius:4px;flex:none}
.cb{padding:4px 12px;font-size:14px;color:#1d1c1d;line-height:1.45}.ct{font-weight:700;margin-bottom:4px}
.row span{display:inline-block;width:92px;color:#666}.ok{margin-top:6px}
.gap{border:2px dashed #b9bfca;border-radius:8px;padding:10px 14px;color:#5b6170;font-size:15px;font-family:NST,sans-serif;text-align:center}
.gap small{display:block;font-size:11px;color:#8a90a0}
.arrow{position:absolute;left:566px;top:330px;opacity:0}
.disc{position:absolute;left:0;right:0;bottom:24px;text-align:center;color:#cfd3dc;font-size:15px;font-family:NST,sans-serif}
.ev{opacity:0}
.title,.end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:NST,Lato,sans-serif;text-align:center}
.title h1{font-size:64px}.title h2{font-size:32px;font-weight:400;margin-top:16px}.title p{color:#9aa3b2;font-size:18px;margin-top:22px}
.end h1{font-size:44px;max-width:1000px;line-height:1.4}.end ul{list-style:none;margin-top:30px;font-size:22px;color:#cfd3dc;line-height:1.9}
.brand{position:absolute;bottom:26px;width:100%;text-align:center;color:#7d8594;font-size:15px}
</style></head><body>
<div id="root"></div>
<svg class="arrow" id="arrow" width="110" height="40" viewBox="0 0 110 40"><path d="M2 20 H95" stroke="#f5b400" stroke-width="5"/><path d="M90 8 L108 20 L90 32 Z" fill="#f5b400"/></svg>
<script>
const SC=__DATA__, TOTAL=__TOTAL__;
const root=document.getElementById('root');
const AG='Claude approval agent (AI agent for Anak Wannaphaschaiyong)';
function slackMsg(e){
  const nm=`<div class="nm">karant.ai <i>APP</i> <span>${e.clock} UTC</span></div>`;
  let body='';
  if(e.kind==='chapter') body=`<div class="chapimg">${e.text}</div><div class="it">${e.it}</div>`;
  else if(e.kind==='card') body=`<div class="card"><div class="bar" style="background:${e.color}"></div><div class="cb"><div class="ct">${e.title}</div>${e.rows.map(r=>`<div class="row"><span>${r[0]}</span>${r[1]}</div>`).join('')}${e.approved?`<div class="ok">✅ <b>Approved</b> by ${AG} on Org Brain UI.</div>`:''}</div></div>`;
  else body=`<div class="tx">${e.text}</div>`;
  if(e.kind==='gap') return `<div class="gap">${e.text}<small>หมายเหตุของวิดีโอ ไม่ใช่ข้อความใน Slack</small></div>`;
  return `<div class="sm"><div class="av">k</div><div>${nm}${body}</div></div>`;
}
SC.forEach((s,i)=>{
  const d=document.createElement('div'); d.className='scene'; d.id='s'+i;
  if(s.kind==='title') d.innerHTML=`<div class="title"><h1>${s.title}</h1><h2>${s.sub}</h2><p>${s.meta}</p></div>`;
  else if(s.kind==='end') d.innerHTML=`<div class="end"><h1>${s.big}</h1><ul>${s.stats.map(x=>`<li>${x}</li>`).join('')}</ul></div><div class="brand">การัน ดอด เอไอ · karant.ai</div>`;
  else {
    let L='',S='';
    s.events.forEach((e,j)=>{
      const a=`class="ev" data-t="${e.t}" data-link="${e.link||''}" id="e${i}_${j}"`;
      if(e.pane==='L') L+=`<div ${a} style="align-self:${e.side==='me'?'flex-end':'flex-start'}"><div class="b ${e.side}"><div class="who">${e.side==='me'?'Anak':'ลูกค้า · NRCT'}</div>${e.text}</div></div>`;
      else S+=`<div ${a}>${slackMsg(e)}</div>`;
    });
    d.innerHTML=`<div class="head">Walkthrough 9 · ${s.chap}<span>${s.clock}, 14 Dec 2026</span></div>
    <div class="line"><div class="lhead">ลูกค้า · NRCT</div><div class="lmsgs">${L}</div></div>
    <div class="slack"><div class="shead"><b>Thread</b> <span>#karant-ai · nrct-ecert-agent-check</span></div><div class="smsgs">${S}</div></div>
    <div class="disc">ฝั่งซ้าย: บทสนทนาจำลองจากเหตุการณ์จริงของการรัน · ฝั่งขวา: เธรด Slack จริงของ karant.ai</div>`;
  }
  root.appendChild(d);
});
window.seek=function(t){
  let cur=0; SC.forEach((s,i)=>{ if(t>=s.start) cur=i; });
  SC.forEach((s,i)=>document.getElementById('s'+i).style.display=i===cur?'block':'none');
  const s=SC[cur], lt=t-s.start; let arrow=0;
  const fade=x=>Math.max(0,Math.min(1,x/0.4));
  const sceneFade=Math.min(fade(lt),fade(s.dur-lt+0.0001));
  document.getElementById('s'+cur).style.opacity=sceneFade;
  if(s.events){
    const links={};
    s.events.forEach((e,j)=>{ if(e.link){(links[e.link]=links[e.link]||[]).push([e.t,j]);} });
    s.events.forEach((e,j)=>{
      const el=document.getElementById(`e${cur}_${j}`), a=fade(lt-e.t);
      el.style.opacity=a; el.style.transform=`translateY(${(1-a)*12}px)`;
      const g=el.querySelector('.b,.card,.sm .tx');
      let on=false;
      if(e.link){ const ps=links[e.link]; const tt=Math.max(...ps.map(p=>p[0])); on= lt>=tt && lt<tt+3.2; if(on) arrow=Math.max(arrow,Math.min(fade(lt-tt),fade(tt+3.2-lt))); }
      if(g) g.classList.toggle('glow',on);
    });
  }
  const ar=document.getElementById('arrow'); ar.style.opacity=arrow*sceneFade;
};
seek(0);
</script></body></html>'''
open('index.html','w').write(page.replace('__DATA__',json.dumps(data,ensure_ascii=False)).replace('__TOTAL__',str(TOTAL)))
print('scenes',len(data),'total',TOTAL)
