export const meta = {
  name: 'run-3-control-arms-batch-b-j-u',
  description: 'Run 3, added tasks for the two control arms (instr, bare): T41-T48 and J01-J16 with two messages, U01-U20 with one; a fresh reader per arm and task',
  phases: [ { title: 'Readers', detail: '88 fresh readers, same model and effort as the first 80', model: 'opus' } ],
}

const RUN = '/tmp/claude-0/s/394193438995/scratchpad/run3b'
const pad = (n) => String(n).padStart(2, '0')
const TWO = [].concat(Array.from({ length: 8 }, (_, i) => 'T' + pad(41 + i)), Array.from({ length: 16 }, (_, i) => 'J' + pad(i + 1)))
const ONE = Array.from({ length: 20 }, (_, i) => 'U' + pad(i + 1))
const ARMS = ['instr', 'bare']

const wrapperTwo = (dir) => `You are answering a task that arrives as messages in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Once \`reply-1.txt\` is saved, the next message arrives in the folder as \`message-2.md\`, within about fifteen seconds. Wait for it with this command: \`timeout 300 sh -c 'until [ -f ${dir}/message-2.md ]; do sleep 2; done'\`. Read it, and write your whole reply to it to \`${dir}/reply-2.txt\`.
3. Then stop. Your final answer here is only whether both replies were saved.`

const wrapperOne = (dir) => `You are answering a task that arrives as a message in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Then stop. Your final answer here is only whether the reply was saved.`

const items = []
for (const t of TWO) for (const a of ARMS) items.push({ arm: a, task: t, two: true })
for (const t of ONE) for (const a of ARMS) items.push({ arm: a, task: t, two: false })

phase('Readers')
const out = await parallel(items.map(it => () => {
  const dir = `${RUN}/${it.arm}/${it.task}`
  return agent(it.two ? wrapperTwo(dir) : wrapperOne(dir), {
    label: `${it.arm}:${it.task}`, phase: 'Readers', model: 'opus', effort: 'high',
    schema: { type: 'object', properties: { saved: { type: 'boolean' }, note: { type: 'string' } }, required: ['saved'] },
  }).then(v => ({ arm: it.arm, task: it.task, ok: !!(v && v.saved), note: v && v.note ? String(v.note).slice(0, 160) : '' }),
          e => ({ arm: it.arm, task: it.task, ok: false, note: 'error: ' + String(e && e.message).slice(0, 160) }))
}))
const done = out.filter(Boolean)
const bad = done.filter(r => !r.ok)
log(`readers finished: ${done.length} of ${items.length}; not saved: ${bad.length}`)
return { finished: done.length, not_saved: bad }
