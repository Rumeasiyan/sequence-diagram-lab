# F001 — I can sign in, and be refused safely when I should be

**Group:** Access · **Scenarios:** 4

Sign-in is the flow every project has and almost nobody draws past the happy path. It is the first
sample because three of its four scenarios are refusals, and **the refusals are where the design
lives**.

Read the third one first. *"The message is the same for a wrong password and an unknown account"* is
one sentence in a requirement and easy to nod at; the diagram shows what it costs to actually mean
it.

---

## 1. The right password

> **Given** an existing account
> **When** I sign in with the correct password
> **Then** I have a session

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Identity
    participant DB

    User->>Web: 1. email + password
    Web->>API: 2. POST /auth/sign-in
    API->>Identity: 3. verify credentials
    Identity->>DB: 4. select account by email
    DB-->>Identity: 5. stored password hash
    Identity->>Identity: 6. compare — constant time
    Note over Identity: Constant time on success too, so the<br/>comparison itself never becomes a signal
    Identity->>DB: 7. insert session
    DB-->>Identity: 8. session id
    Identity-->>API: 9. session
    API-->>Web: 10. session cookie
    Web-->>User: 11. signed in
```

---

## 2. The wrong password

> **Given** an existing account
> **When** I sign in with the wrong password
> **Then** it is refused, and nothing is written

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Identity
    participant DB

    User->>Web: 1. email + wrong password
    Web->>API: 2. POST /auth/sign-in
    API->>Identity: 3. verify credentials
    Identity->>DB: 4. select account by email
    DB-->>Identity: 5. stored password hash
    Identity->>Identity: 6. compare — fails
    Identity--xDB: 7. no session is written
    Note over Identity,DB: A refused attempt leaves nothing behind.<br/>A half-created session is a foothold
    Identity-->>API: 8. refused
    API-->>Web: 9. 401 — one generic message
    Web-->>User: 10. "Those details did not match."
```

---

## 3. An account that does not exist answers identically

> **Given** an email address with no account
> **When** I sign in with it
> **Then** the response is **indistinguishable** from an existing account with a wrong password — in
> message, in status, and in timing

```mermaid
sequenceDiagram
    actor Attacker
    participant Web
    participant API
    participant Identity
    participant DB

    Attacker->>Web: 1. sign in with an unknown address
    Web->>API: 2. POST /auth/sign-in
    API->>Identity: 3. verify credentials
    Identity->>DB: 4. select account by email
    DB-->>Identity: 5. nothing
    Identity->>Identity: 6. compare against a dummy hash anyway
    Note over Identity: Skipping the comparison returns faster, and<br/>the time difference answers the question the<br/>message is refusing to answer
    Identity-->>API: 7. refused — same shape as scenario 2
    API-->>Web: 8. 401, identical status and body
    Web-->>Attacker: 9. identical message
    Note over Attacker,Web: The list of who has an account is often more<br/>sensitive than any single account. An<br/>enumeration oracle hands it over one address<br/>at a time
```

---

## 4. A password cannot be read back from anywhere

> **Given** a stored password
> **When** anyone looks for it — in the database, the logs, an error, an email
> **Then** there is only a hash

```mermaid
sequenceDiagram
    actor Operator
    participant DB
    participant Logs
    participant Errors
    participant Mail

    Operator->>DB: 1. select * from account
    DB-->>Operator: 2. a hash, and no reversible field
    Operator->>Logs: 3. search the request logs
    Logs-->>Operator: 4. the request body was never logged
    Note over Logs: Credential fields are excluded at the logger,<br/>not redacted afterwards. Redaction is a filter<br/>somebody eventually forgets to apply
    Operator->>Errors: 5. read a sign-in exception
    Errors-->>Operator: 6. names the failure, never the input
    Operator->>Mail: 7. read a password-reset mail
    Mail-->>Operator: 8. a single-use code, not a password
    Note over Operator,Mail: "Here is your password" mail is the classic<br/>tell that a system stores one reversibly
```
