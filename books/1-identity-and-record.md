# 1. Identity and record

*The question this book answers: who is there, and what is on record?*

This book leans on four words that it does not build from anything else: **same**, **happen**, **say** and **so**. Everything else here is built from those four and from plain English.

## What was written stays written

On Monday a line goes onto a project's shared page: "The customer approved the design." A developer reads it and starts building. On Tuesday the customer changes their mind, and someone helpfully edits the line to read "The customer rejected the design."

By Wednesday nobody can explain Monday. The developer built something that, as far as the page shows, was never approved. Was the developer careless, or did the page say something else then? The one line that could have answered has been written over.

Nothing went wrong with what happened. The customer did approve on Monday and did reject on Tuesday. What went wrong is that one line was asked to do two jobs: to say what happened, and to say how things stand. Those two age differently. How things stand can be overtaken by the next thing that happens. What happened cannot. Once Monday is over, nothing on Tuesday can make "the customer approved on Monday" untrue. It could only have been wrong on the day it was written.

A line that says what happened is therefore kept in a way of its own. It carries its date. It is never edited. If it turns out to have been wrong, the correction is a new line that says so, with its own date, and the old line stays where it was. On Wednesday both lines are there, in order, and Monday explains itself.

Such a line is a [record]. The test is worth holding on to, because the rest of this book keeps using it: *could anything that happens later make this untrue?* If not, it is a record.

## What the writing is about

Monday's line and Tuesday's line are about the same design. That sounds too obvious to say, until the project is renamed.

In March the project is called "Acme site". In May the customer buys a second company and it becomes "Acme and Bolt portal". The people on it have changed, the deadline has moved twice, and not one word of the original brief survives. Is it the same project? Everyone would say yes. But ask what makes it the same, and every answer fails. Not the name: it changed. Not the people, the deadline or the brief: they changed too.

What makes it the same is only that it was set up once, as one thing, and has been kept as that one thing ever since. Everything that can be said about it may change. That it is this one, and not another, may not. In practice it is given a mark that means nothing and is never reused, and every line written about it carries that mark.

Something kept in this way is an [entity]. It is the opposite of a [record] in the one respect that matters. A record is fixed and says something. An entity says nothing by itself and stays the same one while the records about it pile up. Its name in May is not a property it has. It is what the latest record about its name says.

## Where it stands now

A piece of work is asked for on Monday, taken up on Tuesday, handed in on Wednesday and sent back on Thursday. On Friday someone asks the obvious question: where is it now?

One way to answer is to keep a field beside the work that says "handed in", and to trust people to update it. On Thursday somebody forgets. The field now says "handed in" about work that has been sent back, and nothing on the page shows that it is wrong. This is Monday's mistake again. A line about how things stand was overtaken by what happened next, and this time nobody even edited it.

The other way is to notice that the answer is already there. The piece of work is an [entity]. Four things happened to it, and each left a [record]. Read them in order and the last word is "sent back". Where the work stands is not a fifth thing to be kept beside the four. It is what the four add up to.

That reading is a [status]. Three things follow from what it is. It is always one word from a short, closed list, and the list includes "unknown" for when the records do not say. A blank is never a status. It may be stored beside the records, so that it need not be worked out afresh each time, but then it changes only at the moment a record is added, as part of the same change. And it is not everything one might ask about where things stand: "waiting too long" and "stuck" are readings of a status together with the clock. They are not statuses.

## The one who is there

Mali signs in on her laptop with her work email. On her phone she uses the company chat with a phone number. In the code repository she is "mali-w". To the software these are three accounts with nothing in common.

Now something she approved turns out badly, and someone has to be asked why. The question does not go to an email address or to a phone number. It goes to Mali. She can explain, she can be wrong, she can put it right, and she can be told not to do it again. An account can do none of this. An account is a door, and she is the one who walks through it.

This matters more once programs act as well. A program can write code, send a message or approve a change, and it can do so under a name. What it cannot do is answer for it in the end. Somewhere behind everything a program does there has to be a human being who can be asked.

That human being is a [person]. The word is deliberately not "user". A user is someone signed in through one particular door, and Mali has three.

## The same one, each time

A reply arrives in the chat from "Mali". A change to the code is signed "mali-w". An approval is stored against account number 4471. Three [records][record] each say that someone did something. Do they say that the same one did?

Nothing in the three answers that. And it gets harder. A program that writes code under the name "Hugo" works on one machine today and on another tomorrow, with a fresh key each time. If a record written today reads "Hugo promised to fix this", who is held to it tomorrow?

The project in the second section had the same trouble, and the answer is the same. Whoever acts here is kept as an [entity]: set up once, as one, and kept as that one while accounts, names, keys and machines come and go. That entity is an [identity]. Everything done is written against it, and never against the account or the machine it was done through. So tomorrow's Hugo is held to today's promise, because the promise was never attached to today's machine.

How an identity is recognised when it turns up is a separate matter, and it changes. Hugo gets a new key. Mali adds a phone number. Each of these is a [record] about the identity: this key was given on this day, that one was withdrawn on that day. And the ways are not equally strong. Mali typing her name into a form proves little. Mali signing in with her password proves more. So a line about who did something is complete only when it also says how they were recognised.

A [person] and an identity are not the same thing. Mali is a person. What is kept here is her identity, and Hugo, which is a program, has one too.

## Who said so

A line in a file reads: "The deployment is healthy." Two days later the site is down, and the line is still there, still saying healthy.

The trouble is not that the line is out of date. The trouble is what is missing from it. Who said the deployment was healthy? When? Had they looked, or been told, or assumed? Without that, the line reads as if the system itself knew it, and a reader has no way to weigh it.

A system does not know things. What it has is this: at some moment, someone said that something was so. That much passes the test of the first section. Nothing that happens later can make it untrue that Mali said on Monday that the deployment was healthy. Whether it was healthy is another matter. Whether it still is, another again.

So what is kept is never the bare sentence. It is a [record] that a given [identity] said that something is so. That is a [statement]. Writing it down makes its author answerable for it. It does not make it true. An author who changes their mind makes a second statement that takes back the first.

A program can make a statement too, since it has an identity. Who answers for a program's word is a question of authority, and Book 3 takes it up. How a statement comes to be relied on is the whole subject of Book 2. This book only fixes what there is to rely on: not sentences floating free, but statements, each with someone behind it.

## What the later books build on

Six words are now in hand, and four kinds of thing.

- A [person] is someone who is there.
- An [entity] is something kept as the same one. An [identity] is an entity.
- A [record] is something written that stays written. A [statement] is a record.
- A [status] is a reading of what was written.

When a new word arrives in a later book, the first thing to ask is which of the four it is.

<!-- entry links: start -->
[entity]: ../GLOSSARY.md#entity
[identity]: ../GLOSSARY.md#identity
[person]: ../GLOSSARY.md#person
[record]: ../GLOSSARY.md#record
[statement]: ../GLOSSARY.md#statement
[status]: ../GLOSSARY.md#status
<!-- entry links: end -->
