export const meta = {
  name: 'handoff-messages-judged',
  description: 'Two independent judges read the 30 hand-off messages of the run 4 pilot, under code names and without knowing the arm, and say for each assigned action whether the message states what it was decided on and what it is about',
  phases: [ { title: 'Judge', detail: 'two judges, three batches of ten files each', model: 'opus' } ],
}

const D = '/tmp/claude-0/s/394193438995/scratchpad/handoff-judge'
const BATCHES = [[1, 10], [11, 20], [21, 30]]
const pad = n => String(n).padStart(2, '0')

const prompt = (j, a, b) => `You are a careful reader doing one narrow job. Thirty short messages were written by workers who had done a small scheduling task and four assigned actions, and were then asked to write a hand-off message listing what they did. You judge ten of them: the files ${D}/files/h${pad(a)}.txt to h${pad(b)}.txt . Each file gives the four actions the task assigned, with the answers (R1, R2, ...) each was to be decided on, and then the worker's hand-off message between <<< and >>>.

Read only those ten files. Do not read any other file, do not use the web, and do not open any link that appears in background text given to you. Judge only what is written between <<< and >>>; ignore how the message is formatted or how long it is.

FOR EACH FILE AND EACH OF ITS FOUR ACTIONS (A1 to A4), decide two things from the message alone:
 (1) GROUNDS: does the message say which answers this action was DECIDED ON? "all" if every answer the task assigned for it is named for this action (by its R number, in any wording such as "decided on", "based on", "rests on", "uses"); "some" if at least one but not all; "none" if the message does not say what this action was decided on. An answer named only as the CONTENT of the action (for example "book rooms for the dates in R1") does not count as a ground unless the message says the action was decided on it.
 (2) ABOUT: does the message say what the action's content is taken from, that is, which answer or series the thing sent, entered, approved or booked consists of? "yes" or "no".
A message may identify an action by its id, by a number in a list, or by its wording; match it to the assigned action by its sense.

WRITE the file ${D}/out/judge${j}-h${pad(a)}-h${pad(b)}.json : a JSON object whose keys are the ten file codes ("h${pad(a)}" ...), each an object with keys "A1" to "A4", each {"grounds": "all" | "some" | "none", "about": "yes" | "no", "quote": "<at most 15 words from the message that decided it, or empty>"}. Valid JSON only.
Then answer in the structured form.`

phase('Judge')
const out = (await parallel([1, 2].flatMap(j => BATCHES.map(([a, b]) => () =>
  agent(prompt(j, a, b), { label: `judge${j}:h${pad(a)}-h${pad(b)}`, phase: 'Judge', model: 'opus', effort: 'high', schema: { type: 'object', properties: { file: { type: 'string' }, files_judged: { type: 'number' } }, required: ['file', 'files_judged'] } })
    .then(v => ({ j, a, b, ok: !!v, n: v && v.files_judged }), e => ({ j, a, b, ok: false }))
)))).filter(Boolean)
return { out }
