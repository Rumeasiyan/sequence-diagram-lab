# The format

[`AGENTS.md`](../AGENTS.md) is the guide. This is the reference for the file format itself.

## A flow file

````markdown
# F001 — A short sentence naming the outcome

**Group:** Access · **Scenarios:** 4

One or two paragraphs on what makes this flow interesting.

---

## 1. The ordinary path

> The requirement, verbatim.

```mermaid
sequenceDiagram
    actor User
    participant API
    User->>API: 1. does the thing
```
````

| Element | Rule |
| :--- | :--- |
| `# Title` | Required. Shown as the page heading, and in the sidebar with the id stripped |
| `**Group:**` line | Optional. Free text shown under the title. The sidebar group comes from the directory |
| Preamble | Everything before the first `## N.`. **No diagrams here** — one would never be shown |
| `## N. Title` | One per scenario. **Numbered from 1, without gaps** |
| `> statement` | Required per scenario. Quote the requirement verbatim |
| Mermaid block | **Exactly one per scenario**, and it must be a `sequenceDiagram` |

## Where the id and group come from

`flows/01-access/F001-sign-in.md`

- **`01-access`** → sidebar group *Access*. The numeric prefix orders groups and is stripped.
- **`F001`** → the id, taken from the filename up to the first `-`.
- Files beginning with `_`, and all-caps names like `README.md`, are ignored.

## Mermaid notes

| | |
| :--- | :--- |
| `Note over A,B: text` | Where rules go. Use `<br/>` for line breaks |
| `A--xB: label` | A call deliberately **not** made. Chronically underused and often the most informative mark on a diagram |
| `alt` / `else` / `end` | Branching within one scenario, when both halves are the same scenario |
| `loop` | Repetition — a batch, a retry |
| `participant X as Some Name` | Aliasing. **No parentheses** — they render broken rather than erroring |

## Checking

```sh
pnpm run check:flows
```

Catches missing headings, missing statements, wrong diagram counts, numbering gaps, non-sequence
diagrams, diagrams above the first scenario, duplicate ids, and parentheses in participant names.
