// Plan W2-5: `ob retire <kind> <id> --reason <why>`, the only way a command
// "removes" something. Nothing is deleted: a retirement is a record of its
// own (retirements, migration 051), written once, and what reads the subject
// reads it as gone from then on.
//
// The pattern, for each kind that can be retired:
//   - a permission in the catalogue (lib/permissions.mjs) that a person must
//     hold: the person a platform agent acts for decides it, never the
//     platform agent;
//   - the subject must exist now (here: the model has a current price);
//   - the database refuses the retirement while anything open still refers
//     to the subject (the trigger retirements_open_references), so another
//     piece of work that still depends on it is never cut off, whoever
//     writes, and the command reports what refers to it;
//   - the readers of the subject leave a retired one out (here: modelPrice
//     and currentModelPrices in lib/platform-store.mjs).
// A new kind adds an entry to KINDS, its value to retirements_kind_check and
// to RETIREMENT_KINDS (lib/platform-schema.mjs), its open references to the
// trigger, and the filter to its readers.
import { platformStore } from "../platform-store.mjs";
import { isVendor } from "../model-prices.mjs";
import { CommandError } from "./db.mjs";

const KINDS = Object.freeze({
  model_price: Object.freeze({
    actedForAction: "retire.model_price",
    permission: "platform.retire_model_price",
    id: "<vendor>:<model>, such as openrouter:meta/muse-ember",
    parse(id) {
      const at = id.indexOf(":");
      const vendor = at > 0 ? id.slice(0, at) : "";
      const model = at > 0 ? id.slice(at + 1) : "";
      if (!isVendor(vendor) || !model) throw new CommandError("invalid_input", `a model price is named <vendor>:<model>, with vendor gateway or openrouter, not "${id}"`);
      return { vendor, model };
    },
    async exists(db, { vendor, model }) {
      return (await platformStore(db).modelPrice({ vendor, model })) !== null;
    },
    effect: "a retirement of the model's price: the model is not called until a newer price is added",
  }),
});

export const RETIRABLE_KINDS = Object.freeze(Object.keys(KINDS));
const OPEN_REFERENCES = /refused: open references: ([^\n]+)/;

export const retire = Object.freeze({
  name: "retire",
  summary: "Retire something (a record that it is retired; nothing is deleted). Refused while anything open refers to it.",
  write: true,
  positional: ["kind", "id"],
  options: [{ name: "reason", help: "why it is retired (kept with the record)", required: true }],
  parse(raw) {
    const [kind, id] = raw.positional;
    if (!Object.hasOwn(KINDS, kind ?? "")) throw new CommandError("invalid_input", `ob retire <kind> <id> --reason <why>; kind is one of: ${RETIRABLE_KINDS.join(", ")}`);
    const subjectId = String(id ?? "").trim();
    if (!subjectId || subjectId.length > 300) throw new CommandError("invalid_input", `name what to retire: ${KINDS[kind].id}`);
    const reason = String(raw.options.reason ?? "").trim();
    if (!reason) throw new CommandError("invalid_input", "--reason is required: say why it is retired");
    if (reason.length > 500) throw new CommandError("invalid_input", "--reason is longer than 500 characters");
    return { kind, subjectId, subject: KINDS[kind].parse(subjectId), reason };
  },
  action: (args) => KINDS[args.kind].actedForAction,
  permission: (args) => KINDS[args.kind].permission,
  subject: (args) => ({ kind: args.kind, id: args.subjectId }),
  effect: "a row in retirements",
  async check({ db }, args) {
    if (!(await KINDS[args.kind].exists(db, args.subject))) return { code: "not_found", message: `${args.kind} ${args.subjectId} has nothing to retire: it has no current record (never added, or already retired)` };
    return null;
  },
  statements: (args, { recordId }) => [{
    text: "insert into retirements (kind, subject_id, reason, acted_for_id) values ($1, $2, $3, $4)",
    params: [args.kind, args.subjectId, args.reason, recordId],
  }],
  // The database's refusal, as the command reports it.
  refusedBy(error) {
    const found = String(error?.message ?? "").match(OPEN_REFERENCES);
    return found ? { code: "open_references", message: `refused: still referred to by ${found[1]}. Retire it when that work is closed.` } : null;
  },
  result: (args) => ({ retired: { kind: args.kind, id: args.subjectId, reason: args.reason } }),
});
