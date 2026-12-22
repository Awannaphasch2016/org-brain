# 1. Identity and record

*The question this book answers: who is there, and what is on record?*

## What was written stays written

On Monday a line goes onto a project's shared page: "The customer approved the design." A developer reads it and starts building. On Tuesday the customer changes their mind, and someone helpfully edits the line to read "The customer rejected the design."

By Wednesday nobody can explain Monday. The developer built something that, as far as the page shows, was never approved. Was the developer careless, or did the page say something else then? The one line that could have answered has been written over.

Nothing went wrong with what happened. The customer did approve on Monday and did reject on Tuesday. What went wrong is that one line was asked to do two jobs: to say what happened, and to say how things stand. Those two age differently. How things stand can be overtaken by the next thing that happens. What happened cannot. A line that says what happened may be mistaken, but if it is, it was mistaken from the day it was written. Time cannot make it wrong.

A line of that kind is therefore kept in a way of its own. It carries its date. It is never edited. If it turns out to have been mistaken, the correction is a new line that says so, with its own date, and the old line stays where it was. On Wednesday both lines are there, in order, and Monday explains itself.

Such a line is a [record]. The test for one is used all through this book: *could anything that happens later make this untrue?* If not, it is a record.

## What the writing is about

Monday's line and Tuesday's line are about the same design. That sounds too obvious to say, until the project is renamed.

In March the project is called "Acme site". In May the customer buys a second company and it becomes "Acme and Bolt portal". The people on it have changed, the deadline has moved twice, and not one word of the original brief survives. Is it the same project? Everyone would say yes. But ask what makes it the same, and every answer fails. Not the name: it changed. Not the people, the deadline or the brief: they changed too.

What makes it the same is only that it was set up once, as one thing, and has been kept as that one thing ever since. Everything that can be said about it may change. That it is this one, and not another, may not. In practice it is given a mark that means nothing and is never reused, and every line written about it carries that mark.

Something kept in this way is an [entity]. A [record] says something. An entity says nothing: it is what records are said about, and it stays the same one while they pile up.

## How things are now

If the project's name is not part of the project, where is it? In March a record was written: this project is named "Acme site". In May another: it is now named "Acme and Bolt portal". The name in May is not a third thing kept somewhere. It is what you get by reading those two records in order and taking the last.

The same holds for nearly everything one wants to know about how things are. What a service costs today is the newest of the records of its price. Which keys open an account is what is left after reading every record of a key given and a key withdrawn. None of these is written down as such. Each is worked out from what was written, and each can change the moment another record is added.

Something worked out in this way is a [projection]. It is the answer to the second job that Monday's line was wrongly asked to do. What happened goes into records. How things are now comes out of them.

Working it out afresh every time would be slow, so a projection is often stored. That is allowed, on one condition: the stored answer changes only in the same step that adds the record, so that either both are done or neither is. A stored answer that can be changed by hand, apart from the records, is Monday's edited line again.

## Where it stands

A piece of work is asked for on Monday, taken up on Tuesday, handed in on Wednesday and sent back on Thursday. On Friday three people are asked where it is now. One says "nearly done". One says "with Mali, I think". One says nothing.

All three had the same four [records][record] in front of them. Read in order, the last word is "sent back", and that is the [projection] wanted. What went wrong is the form of the answer. "Nearly done" cannot be counted, compared or acted on, and silence cannot be told apart from "I do not know".

So for this one question, where an [entity] stands, the answer is always one word from a short list fixed in advance, and the list includes "unknown" for when the records do not say. A blank is never an answer. A projection of this kind is a [status].

Not everything about where things stand is a status. "Waiting too long" and "stuck" need the clock as well as the records. They are projections too, but they are not on the list.

## The one who is there

Mali signs in on her laptop with her work email. On her phone she uses the company chat with a phone number. In the code repository she is "mali-w". To the software these are three accounts with nothing in common.

Now something she approved turns out badly, and someone has to be asked why. The question does not go to an email address or to a phone number. It goes to Mali. She can explain, she can be wrong, she can put it right, and she can be told not to do it again. An account can do none of this. An account is a door, and she is the one who walks through it.

This matters more once programs act as well. A program can write code, send a message or approve a change, and it can do so under a name. What it cannot be is the last one asked. Somewhere behind everything a program does there has to be a human being who answers for it.

That human being is a [person]. The word is deliberately not "user". A user is someone signed in through one particular door, and Mali has three.

## The same one, each time

Three [records][record] say that "Mali", "mali-w" and account 4471 each did something. Nothing in them says whether the same one did. And a program is harder still. One that writes code under the name "Hugo" works on one machine today and on another tomorrow, with a fresh key each time. If a record written today reads "Hugo promised to fix this", who is held to it tomorrow?

The renamed project had the same trouble, and the answer is the same. Whoever acts here is kept as an [entity]: set up once, as one, and kept as that one while accounts, names, keys and machines come and go. That entity is an [identity]. Mali is a [person], and what is kept here for her is her identity. Hugo is a program, and has one too.

Everything done is written against the identity, never against the account or the machine it was done through. So tomorrow's Hugo is held to today's promise, because the promise was never attached to today's machine.

How an identity is recognised when it turns up is a separate matter, and it changes. Hugo gets a new key. Mali adds a phone number. Each of these is a record about the identity: this key was given on this day, that one was withdrawn on that day. Which keys count now is a [projection]. And the ways are not equally strong. Typing a name into a form proves little. Signing in with a password proves more. So there is a rule: a record of who did something also says how they were recognised.

## Who said so

A line in a file reads: "The deployment is healthy." Two days later the site is down, and the line is still there, still saying healthy.

The trouble is not that the line is out of date. The trouble is what is missing from it. Who said the deployment was healthy? When? Had they looked, or been told, or assumed? Without that, the line reads as if the system itself knew it, and a reader has no way to weigh it.

A system does not know things. What it has is this: at some moment, someone said that something was so. That much passes the test for a [record]. Nothing that happens later can make it untrue that Mali said on Monday that the deployment was healthy. Whether it was healthy is another matter. Whether it still is, another again.

So what is kept is never the bare sentence. It is a record that a given [identity] said that something is so. That is a [statement]. Writing it down ties the word to its author, who is the one to ask about it. It does not make it true. An author who changes their mind makes a second statement that takes back the first.

Not every record is a statement. When Mali asks for a piece of work, the record of her asking is the asking: it cannot be mistaken about whether she asked. A statement is different. It is someone's word about how things are, and how things are may be otherwise. Monday's line, "The customer approved the design", was a statement all along. It should have named who said it.

A program can make a statement too, since it has an identity. Which [person] answers for a program's word is a question of authority, and Book 3 takes it up. How a statement comes to be relied on is the whole subject of Book 2.

## What the later books build on

Seven words are now in hand. Between them they name the only kinds of thing there are in these books:

- A [person] is someone who is there.
- An [entity] is something kept as the same one. An [identity] is an entity.
- A [record] is something written that stays written. A [statement] is a record.
- A [projection] is something worked out from what was written. A [status] is a projection.

When a new word arrives in a later book, the first thing to ask is which of these it is.

## What this book takes for granted

Four words were used above without being built from anything else: *same*, *happen*, *say* and *so*, in the sense of "it is so". And three sentences were taken as true without argument:

- What has happened cannot be made not to have happened.
- The same one stays the same one, whatever is said about it.
- Saying that something is so does not make it so.

The record rests on the first, the entity on the second and the statement on the third. The tenth book sets these out in full and shows what else follows from them.

<!-- entry links: start -->
[entity]: ../GLOSSARY.md#entity
[identity]: ../GLOSSARY.md#identity
[person]: ../GLOSSARY.md#person
[projection]: ../GLOSSARY.md#projection
[record]: ../GLOSSARY.md#record
[statement]: ../GLOSSARY.md#statement
[status]: ../GLOSSARY.md#status
<!-- entry links: end -->
