# 1. Identity and record

*The question this book answers: who is there, and what is on record?*

Org Brain keeps track of who did what, what was said, and where things stand. This book sets out the seven words all of that is built from. Each section starts from a situation in which something goes wrong, and ends at the word that names the way out.

| Section | Read it if you are asking | The word it arrives at |
|---|---|---|
| [What was written stays written](#what-was-written-stays-written) | Why may a line that says what happened never be edited? | [record] |
| [What the writing is about](#what-the-writing-is-about) | What makes a thing the same thing when everything about it has changed? | [entity] |
| [How things are now](#how-things-are-now) | Where does a thing's current name, price or set of keys come from? | [projection] |
| [Where it stands](#where-it-stands) | Why must "where is it now?" be answered with one word from a fixed list? | [status] |
| [The one who is there](#the-one-who-is-there) | Who can, in the end, be asked to answer for what was done? | [person] |
| [The same one, each time](#the-same-one-each-time) | How is it known that the same one acted, across accounts, keys and machines? | [identity] |
| [Who said so](#who-said-so) | What is kept when someone tells us that something is so? | [statement] |
| [What the later books build on](#what-the-later-books-build-on) | What kinds of thing are there in these books? | |
| [What this book takes for granted](#what-this-book-takes-for-granted) | Which words and sentences does this book assume without argument? | |

## What was written stays written

On Monday the customer opens the design, looks it over and presses Approve. A line appears on the project's page: "Monday, 10:14. The customer approved the design." A developer sees it and starts building. On Tuesday the customer presses Reject, and someone, meaning to be helpful, changes Monday's line so that the page shows only the latest: "The customer rejected the design."

By Wednesday nobody can explain Monday. The developer built something that, as far as the page shows, was never approved. Was the developer careless, or did the page say something else then? The one line that could have answered has been written over.

The customer did nothing wrong, and neither did the developer. The mistake was to ask one line to do two jobs: to say what happened, and to say how things stand. Those two age differently. How things stand can be overtaken by the next thing that happens. What happened cannot. Once the customer has pressed Approve on Monday, nothing on Tuesday can make it untrue that they did.

A line that says what happened is therefore kept in a way of its own. It is written as the thing happens, and it carries its date. It is never edited. Tuesday's rejection does not replace Monday's approval. It is a second line with its own date, and both stay. On Wednesday both are there, in order, and Monday explains itself.

Such a line is a [record]. One test rules a line out: *could anything that happens later change whether it is true?* If so, it is not a record. The test does not show that a line is true. It shows only that time cannot change it. Whether to trust it depends on how it came to be written, and the section "Who said so" takes that up.

These books are about one place where such lines are kept, Org Brain, and "kept" below always means kept there.

## What the writing is about

Monday's line and Tuesday's line are about the same design. That sounds too obvious to say, until the project is renamed.

In March the project is called "Acme site". In May the customer buys a second company and it becomes "Acme and Bolt portal". The people on it have changed, the deadline has moved twice, and not one word of the original brief survives. Is it the same project? Everyone would say yes. But ask what makes it the same, and every answer fails. Not the name: it changed. Not the people, the deadline or the brief: they changed too.

What makes it the same is only that it was set up once, as one thing, and has been kept as that one thing ever since. Everything that can be said about it may change. That it is this one, and not another, may not. In practice it is given a mark that means nothing and is never reused, and every line written about it carries that mark.

Something kept in this way is an [entity]. A [record] says something. An entity says nothing: it is what records are said about, and it stays the same one while they pile up.

## How things are now

If the project's name is not part of the project, where is it? In March a record was written: this project is named "Acme site". In May another: it is now named "Acme and Bolt portal". The name in May is not a third thing kept somewhere. It is what you get by reading those two records in order and taking the last.

The same holds for nearly everything one wants to know about how things are. What a service costs today is the newest of the records of its price. Which keys open an account is what is left after reading every record of a key given and a key withdrawn. None of these is written down as such. Each is worked out from what was written, and each can change the moment another record is added. Some need the clock as well: whether a bill is overdue comes from the record of its due date and from today's date.

Something worked out in this way is a [projection]. Monday's line was wrongly asked to say how things stand. That job belongs to a projection. What happened goes into records. How things are now comes out of them.

Working it out afresh every time would be slow, so a projection is often stored. That is allowed, on one condition: adding the record and updating the stored answer are one step, which either happens whole or does not happen. A stored answer that can be changed by hand, apart from the records, is Monday's edited line again.

## Where it stands

A piece of work is asked for on Monday, taken up on Tuesday, handed in on Wednesday and sent back on Thursday. On Friday three people are asked where it is now. One says "nearly done". One says "fine, I think". One says nothing.

All three had the same four [records][record] in front of them. Read in order, the last word is "sent back", and that is the [projection] wanted. What went wrong is the form of the answer. "Nearly done" cannot be counted, compared or acted on, and silence cannot be told apart from "I do not know".

So for this one question, where an [entity] stands, the answer is always one word from a short list fixed in advance, and the list includes "unknown" for when the records do not say. A blank is never an answer. A projection of this kind is a [status].

One more rule holds of a status: it is read from records alone, so it changes only when something happens. That is why "waiting too long" and "stuck" are not statuses, however useful they are. Work becomes stuck without anything happening to it: no record is added, and only the clock moves. If a status could change that way, there would be a change of status with no record to explain it. So "stuck" is a projection of another kind, worked out from the status and the clock each time it is asked for.

## The one who is there

Mali signs in on her laptop with her work email. On her phone she uses the company chat with a phone number. In the code repository she is "mali-w". To the software these are three accounts with nothing in common.

Now something she approved turns out badly, and someone has to be asked why. The question does not go to an email address or to a phone number. It goes to Mali. She can explain, she can be wrong, she can put it right, and she can be told not to do it again. An account can do none of this. An account is a door, and she is the one who walks through it.

This matters more once programs act as well. A program can write code, send a message or approve a change, and it can do so under a name. What it cannot be is the last one asked. Somewhere behind everything a program does there has to be a human being who answers for it.

That human being is a [person]. The word is deliberately not "user". A user is someone signed in through one particular door, and Mali has three.

## The same one, each time

Three [records][record] say that "Mali", "mali-w" and account 4471 each did something. Nothing in them says whether the same one did. And a program is harder still. One that writes code under the name "Hugo" works on one machine today and on another tomorrow, with a fresh key each time. If a record written today reads "Hugo promised to fix this", who is held to it tomorrow?

The renamed project had the same trouble, and the answer is the same. Whoever acts in Org Brain is kept as an [entity], set up once and outlasting every account, name, key and machine. That entity is an [identity]. Mali is a [person], and what is kept for her is her identity. Hugo is a program, and has one too.

An account is one way in. It is an entity as well, kept as the same account while its keys change, but it is not the one who acts: it is a door that an identity comes through.

Everything done is written against the identity, never against the account or the machine it was done through. So tomorrow's Hugo is held to today's promise, because the promise was never attached to today's machine.

How an identity is recognised when it turns up is a separate matter, and it changes. Hugo gets a new key. Mali adds a phone number. Each time, a record is added about the identity: this key was given on this day, that one was withdrawn on that day. Which keys count now is a [projection]. And the ways are not equally strong. Typing a name into a form proves little. Signing in with a password proves more. Someone reading later may need to weigh that, so a record of who did something also says how they were recognised.

## Who said so

A line in a file reads: "The deployment is healthy." Two days later the site is down, and the line is still there, still saying healthy.

The trouble is not that the line is out of date. The trouble is what is missing from it. Who said the deployment was healthy? When? Had they looked, or been told, or assumed? Without that, the line reads as if the system itself knew it, and a reader has no way to weigh it.

A system does not know things. What it has is this: at some moment, someone said that something was so. That much passes the test for a [record]. Nothing that happens later can make it untrue that Mali said on Monday that the deployment was healthy. Whether it was healthy is another matter. Whether it still is, another again.

So what is kept is never the bare sentence. It is a record that a given [identity] said that something is so. That is a [statement]. Writing it down ties the word to its author, who is the one to ask about it. It does not make it true. An author who changes their mind makes a second statement that takes back the first.

Not every record is a statement. When the customer pressed Approve, the line that appeared was not anyone's word about the approval. It was the approval. Pressing the button and writing the line were one thing, so the line cannot be mistaken about whether the customer approved.

Now suppose the developer writes in a weekly report: "The customer approved the design." Nothing later can change whether the customer approved on Monday, so the line passes the test of the first section. It may still be false: it is the developer's word about something that happened elsewhere, and the developer may have misread the page. So the test is needed and is not enough. A line that passes it and is someone's word is kept as a statement, with its author. What is recorded is the saying: "On Friday the developer said that the customer approved the design." That line is written as the saying happens, and nothing later can change whether it is true. Whether the customer approved is what the statement says, and that may be false. A bare sentence with nobody behind it is not kept at all.

A program can make a statement too, since it has an identity: a program that checks the site and reports it healthy is making one. Which [person] answers for a program's word is a question of authority, and Book 3 takes it up. How a statement comes to be relied on is the whole subject of Book 2.

## What the later books build on

Seven words are now in hand. Four of them name the kinds of thing there are in these books, and each of the other three is a kind of one of the four:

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

The record rests on the first, the entity on the second and the statement on the third. Book 9 sets them out in full.

<!-- entry links: start -->
[entity]: ../GLOSSARY.md#entity
[identity]: ../GLOSSARY.md#identity
[person]: ../GLOSSARY.md#person
[projection]: ../GLOSSARY.md#projection
[record]: ../GLOSSARY.md#record
[statement]: ../GLOSSARY.md#statement
[status]: ../GLOSSARY.md#status
<!-- entry links: end -->
