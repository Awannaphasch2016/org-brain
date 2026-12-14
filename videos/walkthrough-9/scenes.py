# Walkthrough 9 video, style B (client + Anak chat on the left; real karant.ai Slack thread on the right).
# Every Slack message below is copied from thread C0CG6SG8PNW / 1797236646.288569 (times UTC, 14 Dec 2026).
# Left-side lines are dramatized; only the client's words are invented, Anak's lines state real facts.
import json, pathlib
# The company's name is data (knowledge/company.json); the Slack text below names its GitHub org and knowledge repository.
ORG = json.loads((pathlib.Path(__file__).resolve().parents[2] / 'knowledge' / 'company.json').read_text())['name'].lower()
CL = 'ลูกค้า · NRCT'
ME = 'Anak'
AGENT = 'Claude approval agent (AI agent for Anak Wannaphaschaiyong)'

def L(t, side, text, link=None): return dict(t=t, pane='L', side=side, text=text, link=link)
def S(t, clock, kind, link=None, **kw): return dict(t=t, pane='S', clock=clock, kind=kind, link=link, **kw)

SCENES = [
 dict(id='title', dur=6, kind='title',
      title='Walkthrough 9', sub='ครั้งแรกที่ทุกการ์ดตัดสินโดย delegate agent ของผม',
      meta='UI/UX v1 · nrct-ecert-agent-check · 14 ธ.ค. 2026',
      narr='นี่คือการรันครั้งแรก ที่ผมไม่ได้กดอนุมัติการ์ดเองเลยสักใบ'),
 dict(id='setup', dur=13, chap='ตั้งโปรเจกต์', clock='08:24–08:28 UTC',
      narr='ลูกค้าส่ง brief ระบบใบประกาศนียบัตรออนไลน์มา ผมเปิดโปรเจกต์ใน การัน ดอด เอไอ ภายในห้านาที แล้วนักออกแบบก็เริ่มวาดหน้าจอใน Figma',
      events=[
        L(0.6,'c','ส่ง brief ระบบใบประกาศนียบัตรออนไลน์ไปแล้วนะคะ ขอเห็นดีไซน์ก่อนค่ะ'),
        L(3.0,'me','รับครับ เปิดโปรเจกต์ให้แล้ว นักออกแบบเริ่มวาดหน้าจอเลย', link='p'),
        S(3.6,'08:24','step',text=f'✅ Step 1 · Connections: Slack, GitHub ({ORG}-ai), Knowledge ({ORG}-knowledge-base) all work.'),
        S(4.2,'08:24','step',text='✅ Step 2 · Workflow: <b>UI/UX v1 (Claude routine)</b>. It has 3 approval steps.'),
        S(4.8,'08:25','step',text='✅ Step 4 · Team: 1 person. All 3 steps have an approver.'),
        S(5.6,'08:28','plain',link='p',text='✅ <b>NRCT E-Certificate: requirements brief</b> · <code>nrct-ecert-agent-check</code> · UI/UX v1 (Claude routine) workflow.<br>Setup is complete. The first step, <b>UI/UX design</b>, starts now.'),
      ]),
 dict(id='stopped', dur=17, chap='ดีไซน์หยุด · ความผิดฝั่งผม', clock='08:28–10:53 UTC',
      narr='แต่ดีไซน์หยุดไปสองรอบ เพราะระบบกันบอทของ Vercel ฝั่งผมเอง บล็อกนักออกแบบไว้ ระหว่างรอ ผมแก้ระบบ และมอบอำนาจตัดสินการ์ดให้ delegate agent',
      events=[
        S(0.3,'08:28','plain',text='✅ UI/UX design: the designer finished. karant.ai is putting the design in the project\'s repository; the approval card follows.'),
        L(2.0,'c','ดีไซน์ไปถึงไหนแล้วคะ? ผ่านมาสองชั่วโมงแล้ว'),
        S(3.0,None,'gap',text='ไม่มีความเคลื่อนไหว 2 ชม. 25 นาที · นักออกแบบหยุด 2 รอบ'),
        L(5.0,'me','ขอโทษครับ เป็นความผิดฝั่งผม ระบบกันบอทของ Vercel บล็อกนักออกแบบไว้ กำลังแก้อยู่'),
        L(9.5,'me','แก้แล้วครับ ต่อจากนี้ delegate agent ของผมจะตรวจและตัดสินการ์ดแทนผม', link='r'),
        S(10.5,'10:53','plain',link='r',text='UI/UX design started again by '+'Claude approval agent (AI agent for Anak)'+'. Its result is posted in this thread.'),
      ]),
 dict(id='design', dur=15, chap='UI/UX design', clock='10:53–11:00 UTC',
      narr='สามนาทีต่อมา นักออกแบบส่งงาน delegate agent ตรวจทั้งเจ็ดหน้าจอใน Figma ก่อน แล้วจึงอนุมัติ ผมไม่ได้กดอะไรเลย',
      events=[
        S(0.5,'10:56','card',color='#e8912d',title='UI/UX design: ready for your decision',
          rows=[('Figma','version 2432805391797306764'),('Pages','2: Screens, Components'),('Scripts','10 Figma scripts and the provenance record'),('Checks','1 of 1 passed: Repository layout')],
          approved=True, link='d'),
        L(1.5,'c','เห็นใน Figma แล้วค่ะ มีครบ 7 หน้าจอ'),
        L(4.0,'me','delegate agent ของผมตรวจทั้ง 7 หน้าจอแล้วอนุมัติครับ ผมไม่ได้กดเอง', link='d'),
        S(8.0,'11:00','plain',text='Approved: UI/UX design (pull request #1). Recording it as the new baseline. Release starts next.'),
      ]),
 dict(id='release', dur=15, chap='Release', clock='11:02–11:05 UTC',
      narr='ขั้นส่งมอบ delegate agent อ่าน release notes เห็นว่าแบรนด์และบางสถานะยังไม่ได้ออกแบบ แต่ระบุไว้ครบ จึงอนุมัติ พร้อมบันทึกเหตุผล',
      events=[
        S(0.3,'11:02','chapter',text='Chapter nine: Release',it='Ships the accepted build and writes the release notes.'),
        L(1.2,'c','ดีไซน์พร้อมส่งมอบแล้วเหรอคะ? เรายังไม่ได้ให้แบรนด์เลยนะ'),
        S(2.0,'11:02','card',color='#e8912d',title='Release: ready for your decision',
          rows=[('Revision','1 · pull request #3 · commit a0fad87'),('Validation','pass'),('Baselines','verified 1/1'),('Figma pages','unchanged since approval: 2/2')],
          approved=True, link='rl'),
        L(4.5,'me','delegate agent ของผมตรวจ release notes แทนผมครับ ดูผลทางขวาได้เลย', link='rl'),
        S(8.5,'11:05','plain',text='Approved: Release (pull request #3). Recording it as the new baseline. Closure starts next.'),
        L(10.0,'c','โอเคค่ะ เรื่องแบรนด์ค่อยคุยก่อนเริ่มสร้างนะคะ'),
      ]),
 dict(id='closure', dur=14, chap='Closure', clock='11:07–11:09 UTC',
      narr='สุดท้าย delegate agent อ่านรายงานปิดโปรเจกต์แล้วอนุมัติ จากเริ่มดีไซน์ใหม่จนจบ ใช้เวลาสิบหกนาที',
      events=[
        S(0.3,'11:07','chapter',text='Chapter ten: Closure',it='Closes the project: what was delivered, and what was learned.'),
        L(1.0,'c','ปิดโปรเจกต์ได้เลยไหมคะ?'),
        S(1.8,'11:07','card',color='#e8912d',title='Closure: ready for your decision',
          rows=[('Revision','1 · pull request #5 · commit 685d4a7'),('Validation','pass'),('Baselines','verified 2/2'),('Open items','handed over open: none')],
          approved=True, link='c'),
        L(3.5,'me','delegate agent อ่านรายงานปิดโปรเจกต์แล้วอนุมัติครับ ครบทุกขั้น', link='c'),
        S(7.5,'11:09','plain',text='UI/UX v1 (Claude routine) workflow complete: UI/UX design, then Release, then Closure. No further step starts.'),
      ]),
 dict(id='end', dur=10, kind='end',
      big='อำนาจในการตัดสิน ไม่ใช่คำสั่งให้กด Approve',
      stats=['3 การ์ด · ตัดสินโดย delegate agent ทั้งหมด','16 นาที จากเริ่มดีไซน์ใหม่ถึงปิดโปรเจกต์','ค่าโมเดลทั้งรัน $7.31'],
      narr='ผมมอบอำนาจให้ delegate agent ตัดสิน ไม่ได้สั่งให้กดอนุมัติ ทุกการ์ดจึงถูกอ่านก่อนเสมอ'),
]
