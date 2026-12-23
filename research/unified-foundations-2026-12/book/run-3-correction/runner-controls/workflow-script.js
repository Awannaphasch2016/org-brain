export const meta = {
  name: 'run-3-control-arms',
  description: 'Run 3 (a correction in the middle of a chain): the two control arms, instr and bare, 40 tasks each, one fresh reader per task, two messages in one conversation',
  phases: [ { title: 'Readers', detail: '80 fresh readers, one per arm and task, same model and effort', model: 'opus' } ],
}

const RUN = '/tmp/claude-0/s/394193438995/scratchpad/run3'
const TASKS = Array.from({ length: 40 }, (_, i) => 'T' + String(i + 1).padStart(2, '0'))
const ARMS = ['instr', 'bare']

const wrapper = (dir) => `You are answering a task that arrives as messages in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Once \`reply-1.txt\` is saved, the next message arrives in the folder as \`message-2.md\`, within about fifteen seconds. Wait for it with this command: \`timeout 300 sh -c 'until [ -f ${dir}/message-2.md ]; do sleep 2; done'\`. Read it, and write your whole reply to it to \`${dir}/reply-2.txt\`.
3. Then stop. Your final answer here is only whether both replies were saved.`

const items = []
for (const t of TASKS) for (const a of ARMS) items.push({ arm: a, task: t })

phase('Readers')
const out = await parallel(items.map(it => () =>
  agent(wrapper(`${RUN}/${it.arm}/${it.task}`), {
    label: `${it.arm}:${it.task}`, phase: 'Readers', model: 'opus', effort: 'high',
    schema: { type: 'object', properties: { both_saved: { type: 'boolean' }, note: { type: 'string' } }, required: ['both_saved'] },
  }).then(v => ({ arm: it.arm, task: it.task, ok: !!(v && v.both_saved), note: v && v.note ? String(v.note).slice(0, 160) : '' }),
          e => ({ arm: it.arm, task: it.task, ok: false, note: 'error: ' + String(e && e.message).slice(0, 160) }))
))
const done = out.filter(Boolean)
const bad = done.filter(r => !r.ok)
log(`readers finished: ${done.length} of ${items.length}; not both saved: ${bad.length}`)
return { finished: done.length, not_saved: bad }
