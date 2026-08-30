# F003 — A nightly job reconciles, and says so when it cannot

**Group:** Background · **Scenarios:** 3

The sample with **no person in it.** Much of what a system does is never initiated by anyone, and
those flows are worth drawing precisely because nobody watches them — a background job that fails
quietly is the definition of a problem found late.

Note the `Clock` participant. Something starts a scheduled job, and leaving that off the diagram
makes the work look spontaneous. It also raises the question worth asking early: **what happens if it
runs twice, or not at all?**

---

## 1. The ordinary run

> **Given** orders left awaiting confirmation
> **When** the nightly job runs
> **Then** each is resolved against the processor's own record

```mermaid
sequenceDiagram
    participant Clock
    participant Jobs
    participant DB
    participant Payments as Payments port
    participant Processor

    Clock->>Jobs: 1. 02:00 — run reconciliation
    Jobs->>DB: 2. claim a run row, or exit if one is active
    Note over Jobs,DB: A lock in the database, not in memory. Two<br/>hosts running the same schedule is the normal<br/>deployment, not a fault
    Jobs->>DB: 3. select orders awaiting confirmation
    DB-->>Jobs: 4. the batch
    loop each order
        Jobs->>Payments: 5. look up by reference
        Payments->>Processor: 6. provider call
        Processor-->>Payments: 7. authoritative status
        Payments-->>Jobs: 8. settled, or never charged
        Jobs->>DB: 9. resolve the order
    end
    Jobs->>DB: 10. record the run — counts, duration, finished at
    Note over Jobs,DB: A run that leaves no record cannot be told<br/>apart later from a run that never started
```

---

## 2. The provider is unreachable

> **Given** the processor cannot be reached
> **When** the job runs
> **Then** it stops, changes nothing, and the run is recorded as failed

```mermaid
sequenceDiagram
    participant Clock
    participant Jobs
    participant DB
    participant Payments as Payments port
    participant Processor

    Clock->>Jobs: 1. 02:00 — run reconciliation
    Jobs->>DB: 2. claim the run
    Jobs->>DB: 3. select orders awaiting confirmation
    Jobs->>Payments: 4. look up by reference
    Payments->>Processor: 5. provider call
    Processor--xPayments: 6. unreachable
    Payments-->>Jobs: 7. unavailable — not "not found"
    Note over Payments,Jobs: The distinction is the whole scenario. Reading<br/>"unreachable" as "no such charge" would mark<br/>paid orders unpaid
    Jobs->>Jobs: 8. stop the batch
    Jobs->>DB: 9. record the run as failed, with the reason
    Note over Jobs,DB: Nothing partial is committed. A half-applied<br/>reconciliation is harder to reason about than<br/>one that plainly did not run
```

---

## 3. The job does not run at all

> **Given** a night on which the job never starts
> **When** the next check runs
> **Then** its absence is noticed, because a job that never ran emits nothing to alert on

```mermaid
sequenceDiagram
    participant Clock
    participant Jobs
    participant DB
    participant Monitor
    participant Operator

    Clock--xJobs: 1. the trigger never fires
    Note over Clock,Jobs: Host down, schedule misconfigured, deployment<br/>removed the timer. All of these look identical<br/>from inside the system: like nothing happening
    Monitor->>DB: 2. select the most recent run row
    DB-->>Monitor: 3. finished at — 26 hours ago
    Monitor->>Monitor: 4. compare against the expected interval
    Note over Monitor: The check is on the LAST SUCCESS, not on<br/>errors. Alerting on errors cannot detect<br/>silence, and silence is the failure that lasts<br/>longest
    Monitor->>Operator: 5. reconciliation has not completed since 02:00 yesterday
    Operator->>Jobs: 6. investigate, and run it by hand if needed
```
