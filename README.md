# Sequence Diagram Lab

**Write sequence diagrams in Markdown — one per scenario, success and failure side by side — and read
them in a browser with navigation, search, dark mode, and a full-screen viewer you can pan and zoom.**

A template you clone per project to document how a system actually behaves: what the user does, which
of your services handle it, where it crosses into a third party, and what happens when it goes wrong.

```sh
pnpm install
pnpm run dev      # http://localhost:5174
```

Three worked examples are included. Delete them once yours exist — they are there so an agent pointed
at this repository can *see* the format rather than be told it.

---

## The idea

```
flows/*.md   ──────▶   the lab   ──────▶   a browser
(source of truth)      (a reader)
```

**The Markdown is the source of truth. The lab only reads it.**

Agents read plain files. People read the lab. There is no export step, no second copy, and nothing to
keep in sync — which matters, because two artefacts describing one system drift, and the one nobody
regenerates becomes the wrong one.

Adding `flows/<group>/<id>-<slug>.md` is the entire publishing step. **You never edit the lab to add
a diagram.**

## Why one diagram per scenario

Signing in is not one diagram. It is at least four: the right password, the wrong password, an
account that does not exist, and a locked account.

**The last three are where the design actually lives.** A feature-level diagram draws the first one
and calls it the design, which is how the error path becomes the one nobody drew.

## What you get

| | |
| :--- | :--- |
| **Navigation** | Grouped by directory, with a scenario count per flow |
| **Search** | Across titles *and* the text of every scenario statement |
| **Dark and light** | Follows the operating system, remembered per browser |
| **Full screen** | Expand any diagram — drag to pan, scroll to zoom toward the cursor, `+` `−` `0` `Esc` |
| **Validation** | `pnpm run check` catches the quiet failures before a reader meets them |
| **Static output** | `pnpm run build` produces a folder you can open, serve, or attach to a ticket |

## Built for AI-assisted documentation

Point an agent at this repository and say *"document the checkout flow"*. Everything it needs is in
[`AGENTS.md`](AGENTS.md): what counts as a scenario, the participant bands, what every diagram must
carry, and the rules the checker enforces. It should not need to ask what format to use.

`CLAUDE.md` and `GEMINI.md` are thin pointers to the same file, so a single guide serves every tool.

## Getting started

1. Fill in [`flows/BANDS.md`](flows/BANDS.md) with your project's participant names. Doing this once
   is what stops fifty diagrams from inventing fifty names for the same service.
2. Copy [`flows/_TEMPLATE.md`](flows/_TEMPLATE.md) into a group directory.
3. Write one scenario per outcome — **including the failures**.
4. `pnpm run check`, then read it in the lab.

## Requirements

Node 20+, pnpm, and Python 3 for the checker. Diagrams render with
[Mermaid](https://mermaid.js.org/); nothing is sent anywhere.

## Licence

MIT.
