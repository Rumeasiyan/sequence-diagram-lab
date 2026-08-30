# F000 — A short sentence naming the outcome

**Group:** replace me · **Scenarios:** N

One or two paragraphs on what this flow is and what makes it interesting. Say the thing a reader
would otherwise have to work out — the constraint that shapes it, the failure it is built around, the
decision that could have gone another way.

Do not restate the requirement here; each scenario quotes its own below.

---

## 1. The ordinary path

> The scenario, stated as the requirement states it. Quote it verbatim if it exists somewhere — an
> acceptance criterion, a ticket, a spec line.

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Identity
    participant DB

    User->>Web: 1. does the thing
    Web->>API: 2. POST /something
    API->>Identity: 3. check
    Identity->>DB: 4. read
    DB-->>Identity: 5. row
    Note over Identity,DB: The rule this step enforces,<br/>and where it is written down
    Identity-->>API: 6. result
    API-->>Web: 7. 200
    Web-->>User: 8. what they see
```

---

## 2. The failure that matters

> The failure scenario. If the requirement does not name one, that is usually a gap in the
> requirement rather than a flow with only a happy path.

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Identity

    User->>Web: 1. does the thing
    Web->>API: 2. POST /something
    API->>Identity: 3. check
    Identity-->>API: 4. refused
    Note over Identity: Why it is refused, and what is<br/>deliberately not revealed by the refusal
    API-->>Web: 5. 4xx
    Web-->>User: 6. what they see, and what they can do next
```
