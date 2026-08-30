# AGENTS.md

Working guide for AI agents and human contributors.

**Read this file first.** It is the whole contract. If you have been pointed at this repository and
told "document the flows", everything you need is here and in [`flows/README.md`](flows/README.md) —
you should not need to ask what format to use.

---

## 1. What this is

A **sequence diagram lab**: a browsable reader for sequence diagrams that document a system, one
diagram per scenario, written in Markdown.

```
flows/*.md   ──────▶   the lab   ──────▶   http://localhost:5174
(source of truth)      (a reader)          (what people look at)
```

**The Markdown is the source of truth. The lab only reads it.** That separation is the point:

| | |
| :--- | :--- |
| **Agents read the files** | Plain Markdown with fenced Mermaid. No database, no export step, no proprietary format |
| **People read the lab** | Navigation, search, dark mode, and a full-screen viewer with pan and zoom |
| **There is nothing to keep in sync** | Two artefacts describing one system drift, and the one nobody regenerates becomes the wrong one |

Writing a new `flows/<group>/<id>-<slug>.md` is the entire publishing step. **You never edit the lab
to add a diagram.** If you find yourself doing that, something is wrong.

---

## 2. Quick start

```sh
pnpm install
pnpm run dev        # http://localhost:5174
pnpm run check      # typecheck, lint, and validate every flow
```

`pnpm run check` is the gate. Run it before you consider a flow finished.

---

## 3. The unit: one diagram per scenario

**A scenario is one path through the system, end to end.** Not one per feature — one per *outcome*.

Signing in is not one flow. It is at least four scenarios: the right password, the wrong password, an
account that does not exist, and a locked account. **The last three are where the design actually
lives**, and a feature-level diagram draws the first one and calls it the design.

If the project has acceptance criteria, user stories, or test cases, **use those as the scenario
list.** They already enumerate failure, and deriving from them means the diagrams cannot describe a
system different from the one being built.

| Ask | If yes |
| :--- | :--- |
| Does it end somewhere different? | Its own scenario |
| Does a different component handle it? | Its own scenario |
| Would a reader be surprised by what happens? | **Definitely its own scenario** |
| Is it the same path with different data? | One scenario, note the variation |

---

## 4. The bands

Every diagram is drawn in the same lanes, left to right. **A diagram that skips a band is usually
wrong**, and the interesting mistakes are all at the boundaries.

| Band | What belongs there |
| :--- | :--- |
| **Person** | Whoever acts — a user, an operator, an attacker, a scheduler |
| **Surface** | What they touch — a web app, a mobile app, a CLI, an inbound webhook |
| **Service** | The project's own components, named as they are named in its codebase |
| **Port** | The project's own interface to something external, if its architecture has one |
| **Outside** | Anything the project does not control — a payment processor, a mail provider, a model API |

Storage sits beside the service band.

**Fill in [`flows/BANDS.md`](flows/BANDS.md) before writing flows.** That file is where participant
names live, and having them written down once is what stops fifty diagrams from inventing fifty
different names for the same service.

> **Why the Port band earns its own lane.** If the project has a rule like *no feature code calls a
> vendor directly*, this is where it becomes visible. An arrow from a service straight to an outside
> participant **is** the violation, drawn. A rule you can see is a rule people follow.
>
> If the architecture has no such seam, delete the band from `BANDS.md` and do not draw it. **An
> empty lane teaches a lie.**

---

## 5. What every diagram must carry

1. **The scenario statement, verbatim**, as a blockquote above the diagram. If the project has
   acceptance criteria, quote them exactly — not paraphrased. If the wording is wrong, the
   requirement is wrong, and that is worth finding.
2. **Numbered steps**, so prose and picture can be read against each other.
3. **The rule**, as a `Note`, citing where it is written down. A diagram showing *what* happens
   without *why* is a picture; one that cites its source is documentation.
4. **What is stored**, wherever a step writes. A diagram showing a call but not the row it leaves
   behind cannot answer "why does the system know this?"
5. **The failure path in the same diagram as its success**, when the scenario is about failure.
   Splitting them is how the error path becomes the one nobody drew.

**Elaborate is correct here.** A twenty-step diagram showing the dummy hash comparison that defeats a
timing attack is worth more than a five-step one that says "authenticate". Nobody has ever been
harmed by a sequence diagram that was too clear.

---

## 6. File layout

```
flows/
  BANDS.md                        participant names — fill this in first
  README.md                       the format, in detail
  _TEMPLATE.md                    copy this to start a new flow
  01-access/
    F001-sign-in.md               one file, all its scenarios
  02-commerce/
    F002-checkout.md
  03-background/
    F003-nightly-reconcile.md
```

**The directory is the group.** It becomes a sidebar heading, so name directories the way they should
read: `01-access`, `02-commerce`. The numeric prefix controls order and is stripped from the display.

**The filename carries the id**: `F001-sign-in.md` shows as `F001`. Ids are the project's own —
`F001`, `AUTH-1`, `S013`, a ticket number. Keep them stable; they are how people refer to a flow.

---

## 7. Writing a flow

1. Copy `flows/_TEMPLATE.md` into the right group directory.
2. Fill in the title, the summary, and the participants — from `BANDS.md`.
3. Write one `## N. Title` section per scenario, each with its blockquote and its diagram.
4. `pnpm run check`.
5. Open the lab and read it. **A diagram that is correct and unreadable is not finished.**

### Mermaid rules the checker enforces

Every diagram is parsed with **Mermaid's own parser**, so anything it rejects fails the build rather
than reaching a reader as an error message on the page. On top of that, the structural checks:

| Not allowed | Why |
| :--- | :--- |
| **A semicolon in message or note text** | Mermaid reads it as a statement separator, so the diagram fails to render. Use a dash or a full stop |
| A diagram that is not `sequenceDiagram` | This lab is for sequences; a flowchart belongs elsewhere |
| A `## N.` section with no diagram, or more than one | The navigation would claim a scenario that is not there |
| A diagram above the first `## N.` | It would never be shown |
| A numbering gap | A reader assumes they have missed something |

Use `<br/>` for line breaks inside a `Note`. Use `--x` for a call that is deliberately **not** made —
it is one of the most informative marks available and it is chronically underused.

---

## 8. Working agreements

- **Never edit the lab to publish a flow.** The lab globs `flows/**/*.md`; adding a file is enough.
- **Never let a diagram fail silently.** If it does not render, fix it or delete it. A broken diagram
  is worse than a missing one, because the navigation still claims it.
- **Do not summarise this file into a second guide.** Extend it.
- **Keep participant names identical across diagrams.** `API` in one and `Api` in another reads as
  two components. `BANDS.md` exists to prevent exactly this.
- **When the system changes, the diagram changes in the same commit.** A diagram describing last
  month's design is the most expensive kind of documentation, because it is trusted.

---

## 9. What this template deliberately does not do

| | |
| :--- | :--- |
| **No opinion about your architecture** | The bands are a suggestion with an escape hatch. Delete what does not apply |
| **No generator** | Diagrams are written, not derived. A generated diagram documents the code, and the interesting failures are exactly where the code and the intent disagree |
| **No hosted anything** | It is a static build. `pnpm run build` produces a folder you can open, serve, or attach to a ticket |
| **No coupling to a tracker** | Ids are strings. Point them at Jira, GitHub, a spreadsheet, or nothing |
