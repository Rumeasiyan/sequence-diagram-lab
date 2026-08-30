#!/usr/bin/env python3
"""Validate every flow document.

Run by `pnpm run check`. It exists because the failures it catches are all quiet ones: a diagram that
renders broken rather than erroring, a scenario heading with no diagram under it, a numbering gap
that makes a reader think they have missed something. None of them stop the lab from building, and
all of them make it wrong.

It is deliberately not clever. It does not parse Mermaid — it checks the handful of things that have
actually gone wrong, and says plainly what to do about each.
"""
import glob
import os
import re
import sys

FLOWS = "flows"

problems: list[str] = []


def fail(where: str, message: str) -> None:
    problems.append(f"  {where}: {message}")


def check(path: str) -> tuple[int, int]:
    """Returns (scenarios, diagrams) for one flow file."""
    name = os.path.relpath(path, FLOWS)
    text = open(path).read()

    if not re.search(r"^# .+$", text, re.M):
        fail(name, "no `# Title` heading")

    sections = re.split(r"^## (?=\d+\. )", text, flags=re.M)
    preamble, bodies = sections[0], sections[1:]

    if "```mermaid" in preamble:
        fail(name, "a diagram sits above the first `## N.` scenario, so it would never be shown")

    if not bodies:
        fail(name, "no `## N. Title` scenario sections — see AGENTS.md §6")
        return 0, 0

    expected = 0
    diagrams = 0
    for body in bodies:
        heading = re.match(r"^(\d+)\. (.+)$", body, re.M)
        if not heading:
            continue
        number = int(heading.group(1))
        expected += 1
        if number != expected:
            fail(
                name,
                f"scenario numbered {number} where {expected} was expected — "
                "numbering must run 1, 2, 3 without gaps",
            )

        label = f"scenario {number}"

        if not any(line.startswith("> ") for line in body.split("\n")):
            fail(name, f"{label} has no `>` statement — quote the requirement it satisfies")

        blocks = re.findall(r"```mermaid\n(.*?)```", body, re.S)
        if len(blocks) != 1:
            fail(name, f"{label} has {len(blocks)} diagrams — exactly one per scenario")
        diagrams += len(blocks)

        for index, block in enumerate(blocks, 1):
            if not block.strip().startswith("sequenceDiagram"):
                fail(name, f"{label} diagram {index} is not a `sequenceDiagram`")
            for line in block.split("\n"):
                stripped = line.strip()
                if stripped.startswith(("participant ", "actor ")) and "(" in stripped:
                    fail(
                        name,
                        f"{label}: a parenthesis in a participant name renders broken rather than "
                        f"erroring — write `Email port`, not `Email (port)` — {stripped}",
                    )

    return expected, diagrams


def main() -> int:
    if not os.path.isdir(FLOWS):
        print(f"  no {FLOWS}/ directory — see AGENTS.md")
        return 1

    paths = [
        p
        for p in sorted(glob.glob(f"{FLOWS}/**/*.md", recursive=True))
        if not os.path.basename(p).startswith("_")
        and not re.fullmatch(r"[A-Z]+\.md", os.path.basename(p))
    ]

    if not paths:
        print("  no flows yet — copy flows/_TEMPLATE.md to begin. See AGENTS.md")
        return 0

    seen: dict[str, str] = {}
    scenarios = diagrams = 0
    for path in paths:
        identifier = os.path.basename(path).removesuffix(".md").split("-")[0]
        relative = os.path.relpath(path, FLOWS)
        if identifier in seen:
            fail(relative, f"id `{identifier}` is already used by {seen[identifier]}")
        seen[identifier] = relative
        found_scenarios, found_diagrams = check(path)
        scenarios += found_scenarios
        diagrams += found_diagrams

    if problems:
        print("\n".join(problems))
        print(f"\n  {len(problems)} problem(s)")
        return 1

    print(f"  ✓ {len(paths)} flows, {scenarios} scenarios, {diagrams} diagrams — all valid")
    return 0


if __name__ == "__main__":
    sys.exit(main())
