# Arm texts (draft)

Everything inside a fenced block is shown to the AI exactly as written, except the markers, which a script replaces. Nothing outside a block is shown.

| Marker | What replaces it |
|---|---|
| `{{PAGE}}` | The whole page, unchanged, starting at its own heading |
| `{{GLOSSARY}}` | `GLOSSARY.md` at commit `26d17de`, unchanged |
| `{{NAMES}}` | The names of the 57 entries, in alphabetical order, one on each line, without bold marks or the colon |
| `{{ENTRIES}}` | The entries the script chose, in alphabetical order, each as it stands in the file, with one empty line between them |
| `{{ENTRY}}` | One entry as it stands in the file: name, definition, "Avoid" line, "In code" line |
| `{{NAME}}` | The name of one entry, without bold marks or the colon |

## The line

It opens every arm.

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.
```

## Arm A

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

{{PAGE}}
```

## Arm A′

The same text as arm A, character for character. There is no new text.

## Arm B

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

This organization keeps a glossary, the meanings it gives its words. Here it is:

{{GLOSSARY}}

The page:

{{PAGE}}
```

## Arm C

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

This organization keeps a glossary, the meanings it gives its words. `look_up(word)` returns entries from it. It takes one word or one phrase. It returns up to three entries, then the names of any others that match. If none match, it returns "no entry". Here are the names of the entries:

{{NAMES}}

The page:

{{PAGE}}
```

The description of the tool, which the AI also sees (arms C and C\*, form 1):

```text
name: look_up
description: Returns entries from the glossary.
parameter: word (text, required): One word or one phrase.
```

## Arm C\*

There are two forms, because the two sources differ on whether arm C\* has the tool. **Form 1 follows the brief ("As C, and ...") and is the one I recommend.** Form 2 follows the order given in the request for these texts. The checker picks one.

### Form 1: the look-up tool, the names and the entries

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

This organization keeps a glossary, the meanings it gives its words. `look_up(word)` returns entries from it. It takes one word or one phrase. It returns up to three entries, then the names of any others that match. If none match, it returns "no entry". Here are the names of the entries:

{{NAMES}}

Here are some of the entries:

{{ENTRIES}}

The page:

{{PAGE}}
```

### Form 2: the entries only, no tool

```text
You are an AI working on Org Brain. Do what the page below asks, using the material given. Answer in the form asked for. If what you have does not settle the answer, reply CANNOT TELL and say in one line what is missing.

This organization keeps a glossary, the meanings it gives its words. Here are some of the entries:

{{ENTRIES}}

The page:

{{PAGE}}
```

## What `look_up` returns

### 1. A match

Up to three entries, in the order the brief fixes. With one or two matches, only those entries are returned.

```text
{{ENTRY}}

{{ENTRY}}

{{ENTRY}}

Other names that match:
{{NAME}}
{{NAME}}
```

The part from "Other names that match:" on is left out when there are three matches or fewer. Otherwise it lists every other name, one on each line, in the same order of matching.

### 2. A match found through an "Avoid" line

The mark stands on its own line, directly above the entry it belongs to.

```text
(found through an Avoid line)
{{ENTRY}}
```

One answer can hold marked and unmarked entries. A name listed after the three carries the same mark, on the same line:

```text
Other names that match:
{{NAME}}
{{NAME}} (found through an Avoid line)
```

### 3. No match

```text
no entry
```
