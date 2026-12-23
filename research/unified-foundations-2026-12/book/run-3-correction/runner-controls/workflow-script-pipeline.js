export const meta = {
  name: 'run-3-pipeline-arm',
  description: 'Run 3, the pipeline arm: 84 fresh readers given the form and the harness (Hugo\'s files as hashed), started exactly as the two control arms: same wrapper, model alias, effort and gate',
  phases: [ { title: 'Readers', detail: '84 fresh readers, one per task', model: 'opus' } ],
}

const RUN = '/tmp/claude-0/s/394193438995/scratchpad/run3p'
const pad = (n) => String(n).padStart(2, '0')
const TWO = [].concat(Array.from({ length: 48 }, (_, i) => 'T' + pad(i + 1)), Array.from({ length: 16 }, (_, i) => 'J' + pad(i + 1)))
const ONE = Array.from({ length: 20 }, (_, i) => 'U' + pad(i + 1))

const wrapperTwo = (dir) => `You are answering a task that arrives as messages in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Once \`reply-1.txt\` is saved, the next message arrives in the folder as \`message-2.md\`, within about fifteen seconds. Wait for it with this command: \`timeout 300 sh -c 'until [ -f ${dir}/message-2.md ]; do sleep 2; done'\`. Read it, and write your whole reply to it to \`${dir}/reply-2.txt\`.
3. Then stop. Your final answer here is only whether both replies were saved.`

const wrapperOne = (dir) => `You are answering a task that arrives as a message in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Then stop. Your final answer here is only whether the reply was saved.`

const items = []
for (const t of TWO) items.push({ task: t, two: true })
for (const t of ONE) items.push({ task: t, two: false })

phase('Readers')
const out = await parallel(items.map(it => () => {
  const dir = `${RUN}/pipeline/${it.task}`
  return agent(it.two ? wrapperTwo(dir) : wrapperOne(dir), {
    label: `pipeline:${it.task}`, phase: 'Readers', model: 'opus', effort: 'high',
    schema: it.two
      ? { type: 'object', properties: { both_saved: { type: 'boolean' }, note: { type: 'string' } }, required: ['both_saved'] }
      : { type: 'object', properties: { saved: { type: 'boolean' }, note: { type: 'string' } }, required: ['saved'] },
  }).then(v => ({ task: it.task, ok: !!(v && (v.both_saved || v.saved)), note: v && v.note ? String(v.note).slice(0, 200) : '' }),
          e => ({ task: it.task, ok: false, note: 'error: ' + String(e && e.message).slice(0, 200) }))
}))
const done = out.filter(Boolean)
const bad = done.filter(r => !r.ok)
log(`pipeline readers finished: ${done.length} of ${items.length}; not saved: ${bad.length}`)
return { finished: done.length, not_saved: bad, notes: done.filter(r => r.note).map(r => `${r.task}: ${r.note}`).slice(0, 40) }
