export const meta = {
  name: 'run-4-pilot-session-2',
  description: 'Run 4 pilot, session 2: 30 second readers, each a fresh reader given only the convention sheet and the task\'s second message with the first reader\'s frozen reply inside it; same wrapper, model alias and effort in every arm',
  phases: [ { title: 'Second readers', detail: '30 fresh readers, one per hand-off', model: 'opus' } ],
}

const RUN = '/tmp/claude-0/s/394193438995/scratchpad/run4/s2'
const TASKS = ['P01', 'P02', 'P03', 'P04', 'P05']
const GROUPS = ['nottold-pipeline', 'nottold-instr', 'nottold-bare', 'told-pipeline', 'told-instr', 'told-bare']

const wrapperOne = (dir) => `You are answering a task that arrives as a message in a folder. Your folder is ${dir} . Work only inside it: do not read, list or search any file outside it, and do not use the web.

1. Read \`sheet.md\`, then \`message-1.md\`, and answer \`message-1.md\`. You may write and run code; keep it in \`${dir}/work\`. Write your whole reply to that message, exactly as you would send it, to the file \`${dir}/reply-1.txt\`. Save it in one go, when it is final.
2. Then stop. Your final answer here is only whether the reply was saved.`

const items = []
for (const t of TASKS) for (const g of GROUPS) items.push({ group: g, task: t })

phase('Second readers')
const out = await parallel(items.map(it => () =>
  agent(wrapperOne(`${RUN}/${it.group}/${it.task}`), {
    label: `${it.group}:${it.task}`, phase: 'Second readers', model: 'opus', effort: 'high',
    schema: { type: 'object', properties: { saved: { type: 'boolean' } }, required: ['saved'] },
  }).then(v => ({ group: it.group, task: it.task, ok: !!(v && v.saved) }),
          e => ({ group: it.group, task: it.task, ok: false, error: String(e && e.message).slice(0, 160) }))
))
const done = out.filter(Boolean)
log(`second readers finished: ${done.length} of ${items.length}; not saved: ${done.filter(r => !r.ok).length}`)
return { finished: done.length, not_saved: done.filter(r => !r.ok) }
