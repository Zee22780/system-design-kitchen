# Appointment booking

A signed-in client picks an open time and gets a reliable answer, even if someone else picks the same slot a moment later.

**Design status.** Proposed pilot for one provider. The provider publishes fixed, non-overlapping slots. Clients can book and revisit an appointment. The provider still handles changes by phone during the pilot.

**Success.** Four out of five first-time clients should book without help in under two minutes. If two clients try to reserve the last slot at once, exactly one gets it. These are proposed targets to verify before launch.

> **First build.** Seed two slots. Sign in as one client, reserve a time, and refresh the page. The same appointment should appear under “My bookings.” Then open a second account and try to claim the reserved time.

## How a booking works

The form can show a time that someone else has just booked. The service checks the signed-in client’s request against the database each time. A confirmation means the reservation has been saved.

```mermaid
flowchart TD
    C[Client] -->|Selects a slot| F[Booking form]
    F -->|Sends request| S[Booking service]
    S -->|Reserves slot| D[(Reservations)]
    D -->|Owner or conflict| S
    S -->|Booked or taken| F
    class S gate
    class D store
```

1. **Choose a time.** The form lists upcoming openings in the provider’s time zone. The client selects a slot and checks the date, time and provider before submitting.
2. **Check the request.** The booking service gets the client ID from the signed-in session. It verifies the slot exists, belongs to this provider and is still in the future.
3. **Save the reservation.** A database constraint allows a single reservation for each slot. The service waits for the transaction to commit before returning a confirmation.
4. **Show the result.** The form displays the saved time or explains that the slot was taken and refreshes availability. The client can choose another time without signing in again.

## Two clients, one slot

Maya and Jo both see Tuesday at 10:00. Maya’s write commits first. Even if Jo’s screen still shows 10:00 as open, the database resolves the competing requests.

```mermaid
flowchart TD
    M[Maya] -->|Selects 10:00| U[Unique slot ID]
    J[Jo] -->|Selects 10:00| U
    U -->|First commit| R[(Maya's booking)]
    U -->|Conflict| A[Other times]
    class U gate
    class R store
    class A decision
```

1. **Both requests arrive.** Each client has a valid session. Each asks for the same slot ID. The order in which they loaded the page gives neither client priority.
2. **The database accepts one write.** Maya’s reservation commits. Jo’s attempted insert conflicts with the unique slot ID. The service checks whether the saved reservation belongs to the caller.
3. **Each person gets a different answer.** Maya sees “You’re booked for Tuesday at 10:00.” Jo sees “That time was just taken. Choose another slot.” Jo receives no details about Maya.
4. **A lost reply is recoverable.** If Maya closes the page before seeing the confirmation, she can reopen My bookings. Retrying the same slot also returns her existing reservation.

> **What settles the race?** The database accepts one reservation for the slot across all running copies of the service. Disabling the submit button only prevents extra taps in one browser.

## People and scope

| Person | What they need | Boundary for the pilot |
|---|---|---|
| Signed-in client | Choose an open time, see a clear result and find it again | Can read their own bookings and public availability |
| Provider | Publish valid times and honor the schedule | Supplies the slot list and handles cancellation requests directly |
| Client using a keyboard or screen reader | Identify dates, choose a slot and hear the result | Every action works by keyboard. A status message announces the outcome and identifies the next action |

The provider must confirm the slot list before opening bookings. The pilot assumes the provider can keep that list stable. If a schedule change affects an existing appointment, the provider needs a way to contact that client before changing the slot.

## Records and access

| Record | Fields needed for the pilot | Rule |
|---|---|---|
| Slot | Slot ID, start and end instants, provider time zone | The provider supplies distinct, non-overlapping intervals. Validate the entire schedule before publishing it. |
| Reservation | Reservation ID, slot ID, client ID, creation time | Slot ID references a published slot and is unique. Client ID comes from the session. |
| Session | Authenticated client ID and expiry | Check the session on every private read and write. Ask the client to sign in again when it expires. |

Store times as instants and display the provider’s time zone with the date on selection and confirmation. Derive open times from future slots without a reservation. A second availability flag would require a second write and could disagree with the saved booking.

### Service contract

| Operation | Input | Result |
|---|---|---|
| `GET /slots` | Signed-in session | Open slot IDs and times for the booking form |
| `POST /reservations` | Session and selected slot ID | 201 on commit, 200 on an owner retry, 409 for another owner, 422 for an invalid or past slot |
| `GET /me/reservations` | Signed-in session | The caller’s upcoming bookings, including reservation IDs and times |

An expired session returns 401. For the write, try an insert with conflict handling on the unique slot ID. If it inserts nothing, read the existing owner in a subsequent statement under read committed isolation. If the outcome is uncertain, return a retryable error. Keep the write transaction short so other requests can resolve promptly.

## Decisions and tradeoffs

| Choice | Why it fits | Revisit when |
|---|---|---|
| One service and a relational database | The same transaction can enforce the booking rule and persist the result. | Measured contention slows unrelated bookings. |
| Reserve on submit | Clients can browse without tying up inventory. A popular slot may disappear while they decide. | Pilot users repeatedly lose slots during a longer checkout. |
| One unique slot ID per reservation | An exact slot match handles duplicate submissions and simultaneous clients. | Providers offer overlapping times or appointments of different lengths. Then enforce the provider’s time range across records. |
| Confirmation on the page | A saved booking is available immediately and after refresh. | Clients miss appointments because they need reminders or calendar invitations. |

## Failure and recovery

| What must never happen | Enforcement | What the client sees |
|---|---|---|
| Two clients receive the same appointment | Unique slot constraint and a check of the saved owner | One confirmation and one invitation to choose another time |
| A client sees someone else’s details | Scope reads to the session and omit owner data from conflicts | Only their own reservations appear |
| The form promises an unsaved time | Confirm after commit. On timeout, look up the same slot for the signed-in client. | “We couldn’t verify your booking. Check My bookings or try again.” |
| A retry creates another reservation | The same owner and slot return the saved reservation ID | The original confirmation reappears |

## Verification plan

| Scenario | How to run it | Passing result |
|---|---|---|
| First booking | Start with two slots, book one and refresh | One saved appointment and one remaining opening |
| Simultaneous requests | Release two accounts against the same free slot at once | One 201, one 409 and one database row |
| Lost confirmation | Drop the response after commit and repeat the request | 200 with the original ID and one row |
| Outage | Interrupt database access during submission, restore it and retry | The form reports uncertainty until the service verifies the outcome |
| Privacy | Submit a different client ID and inspect the conflict response | The session determines ownership. The response exposes no other client’s identity. |
| Accessibility | Complete both outcomes by keyboard and with a screen reader | The reader announces the result and the next action is reachable |

Time the pilot from the first display of available times to confirmation. Record where each participant pauses or needs help. Compare the initial five sessions with the proposed target and investigate each failed attempt.

## Operating limits

**Response time.** Start with a proposed target of two seconds for 95% of booking requests. Measure from submit to a visible result. Track database wait time separately to see whether competing reservations explain slow responses.

**Reliability.** Count new reservations, owner retries, conflicts and uncertain outcomes separately. Investigate any confirmed booking that cannot be found after refresh. Record a request ID and outcome for troubleshooting. Keep client names and session credentials out of event logs.

**Cost.** The pilot needs a running service and persistent database. Estimate monthly cost from the provider’s expected request volume and hosting plan before choosing a deployment. The budget is open.

## Open questions

- **Provider policy.** Can one client hold several upcoming appointments? A one-per-client rule would add a second constraint and a different conflict message.
- **Schedule.** How long is each appointment, and how far ahead can someone book? Confirm the publishing rules before importing real times.
- **Changes.** When may a client cancel, and when can another client take the released slot? Resolve how to preserve prior confirmations before allowing reuse.
