# Participants

**Fill this in before writing flows.** Fifty diagrams that invent fifty names for the same service
are worse than five that agree, and this file is the cheapest way to prevent it.

The sample flows use the names below. Replace them; they are a demonstration, not a recommendation.

## Person

| Name | Who |
| :--- | :--- |
| `User` | Someone using the product |
| `Operator` | Someone on your side — support, admin, on-call |
| `Attacker` | Used deliberately in scenarios about abuse, so the reader knows the intent is hostile |
| `Clock` | A schedule. Something has to start a background job, and "nothing" is not an answer |

## Surface

| Name | What |
| :--- | :--- |
| `Web` | The browser application |
| `Mobile` | The native or hybrid application |
| `CLI` | A terminal client, if you have one |

## Service

Name these exactly as they are named in your codebase. **If a reader cannot grep for the participant
and find the module, the diagram is describing an imaginary system.**

| Name | What |
| :--- | :--- |
| `API` | The edge — routing, authentication, validation |
| `Identity` | Accounts, sessions, credentials |
| `Orders` | The example domain module used by the samples |
| `Jobs` | Background work |

## Port

Delete this section if your architecture has no such seam. **An empty lane teaches a lie.**

| Name | Wraps |
| :--- | :--- |
| `Payments port` | Whatever processes money |
| `Email port` | Whatever sends mail |

## Outside

Everything you do not control. Keep vendor names here and **nowhere else** — a vendor named in the
Service band is usually a design problem showing itself.

| Name | What |
| :--- | :--- |
| `Processor` | The payment provider |
| `Mail` | The mail provider |

## Storage

| Name | What |
| :--- | :--- |
| `DB` | The primary database |
| `Cache` | Redis or equivalent |
| `Objects` | Blob or object storage |
