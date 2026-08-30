# F002 — I can pay, and a failed payment leaves nothing half-done

**Group:** Commerce · **Scenarios:** 4

The sample that shows the **Port** and **Outside** bands doing their job. Money is the clearest case
for a port: processors get replaced, and a system that names one throughout is a system that cannot
change its mind.

The four scenarios are the three shapes every third-party integration has — the synchronous call, the
asynchronous callback, and the case where you never hear back at all. **The last is the one that gets
skipped and the one that causes incidents.**

---

## 1. A successful payment

> **Given** a basket and a valid card
> **When** I pay
> **Then** the order is placed, and it is placed exactly once

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Orders
    participant Payments as Payments port
    participant Processor
    participant DB

    User->>Web: 1. Pay
    Web->>API: 2. POST /orders { basket, idempotency key }
    API->>Orders: 3. place order
    Orders->>DB: 4. insert order — pending, idempotency key unique
    Note over Orders,DB: The key is a unique column, so a retry<br/>collides in the database rather than relying<br/>on the caller behaving
    Orders->>Payments: 5. charge(amount, currency, reference)
    Payments->>Processor: 6. provider call
    Note over Payments,Processor: Only the port knows the vendor. Orders never<br/>names one, so replacing the processor changes<br/>one adapter
    Processor-->>Payments: 7. authorised
    Payments-->>Orders: 8. charge accepted
    Orders->>DB: 9. update order to paid
    Orders-->>API: 10. order
    API-->>Web: 11. 201
    Web-->>User: 12. confirmation
```

---

## 2. The card is declined

> **Given** a card the processor declines
> **When** I pay
> **Then** I am told plainly, the basket survives, and no order exists

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Orders
    participant Payments as Payments port
    participant Processor
    participant DB

    User->>Web: 1. Pay
    Web->>API: 2. POST /orders
    API->>Orders: 3. place order
    Orders->>DB: 4. insert order — pending
    Orders->>Payments: 5. charge
    Payments->>Processor: 6. provider call
    Processor-->>Payments: 7. declined, with a provider code
    Payments-->>Orders: 8. declined — our own reason, not the provider's code
    Note over Payments,Orders: The port translates. A provider's error<br/>vocabulary leaking inward is how vendor<br/>lock-in arrives without a decision
    Orders->>DB: 9. update order to failed
    Note over Orders,DB: Marked failed, not deleted. "It did not work"<br/>is a question support will be asked
    Orders-->>API: 10. declined
    API-->>Web: 11. 402
    Web-->>User: 12. plain reason, basket intact, card details cleared
```

---

## 3. The processor confirms later, by webhook

> **Given** a payment the processor settles asynchronously
> **When** the webhook arrives
> **Then** the order completes once, however many times the webhook is delivered

```mermaid
sequenceDiagram
    participant Processor
    participant API
    participant Payments as Payments port
    participant Orders
    participant DB

    Processor->>API: 1. POST /webhooks/payments
    API->>Payments: 2. verify signature
    Note over API,Payments: Verified before anything is read. An<br/>unverified webhook is an unauthenticated<br/>request that writes to your database
    Payments->>Payments: 3. translate to our own event
    Payments->>Orders: 4. payment settled(reference)
    Orders->>DB: 5. select order by reference
    alt already settled
        DB-->>Orders: 6a. status is already paid
        Orders-->>API: 7a. 200, nothing changed
        Note over Orders: Delivered at least once is the only promise<br/>any processor makes. Handling a repeat is<br/>the normal case, not the edge
    else not yet settled
        DB-->>Orders: 6b. status pending
        Orders->>DB: 7b. update to paid
        Orders-->>API: 8b. 200
    end
    API-->>Processor: 9. 200
```

---

## 4. The processor never answers

> **Given** a charge that times out with no response
> **When** the timeout elapses
> **Then** the order is not silently failed, because the money may have moved

```mermaid
sequenceDiagram
    actor User
    participant Web
    participant API
    participant Orders
    participant Payments as Payments port
    participant Processor
    participant Jobs
    participant DB

    User->>Web: 1. Pay
    Web->>API: 2. POST /orders
    API->>Orders: 3. place order
    Orders->>DB: 4. insert order — pending
    Orders->>Payments: 5. charge
    Payments->>Processor: 6. provider call
    Note over Payments,Processor: No response within the timeout. This is NOT<br/>a decline — the charge may have succeeded<br/>and the reply been lost
    Payments-->>Orders: 7. indeterminate
    Orders->>DB: 8. update order to awaiting confirmation
    Note over Orders,DB: A third state. Collapsing it into "failed" is<br/>how a customer is charged for an order the<br/>system says never happened
    Orders-->>API: 9. accepted, not confirmed
    API-->>Web: 10. 202
    Web-->>User: 11. "We are confirming this — we will email you."
    Jobs->>Payments: 12. later: reconcile by reference
    Payments->>Processor: 13. look up the charge
    Processor-->>Payments: 14. authoritative status
    Payments-->>Jobs: 15. settled, or genuinely never charged
    Jobs->>DB: 16. resolve the order either way
```
