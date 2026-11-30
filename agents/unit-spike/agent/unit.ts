import type { Unit } from "../../../lib/intelligent-unit.mjs";

// The unit's definition: who does the work, who evaluates it, against which
// rubric, to which threshold, within which budget.
export const unit: Unit = {
  id: "unit-spike",
  task: "Write one short paragraph (at most 80 words) that explains the topic to a new project manager.",
  writer: "writer",
  verifier: "verifier",
  rubric: [
    { id: "clarity", description: "A project manager with no technical background understands it on first reading." },
    { id: "accuracy", description: "Every statement is true of the topic as described in the task; nothing is invented." },
    { id: "audience", description: "It uses the audience the person chose when the writer asked, and says who it is for." },
    { id: "length", description: "It is one paragraph of at most 80 words." },
  ],
  threshold: 8,
  maxRounds: 3,
};
