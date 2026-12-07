# Complete a project regression baseline

## Inventory the executable flows

1. Start at the build's module list and runnable applications. Inspect active profiles and registration code for HTTP routes, message listeners, scheduled jobs, and batch or command entry points. Include conditional paths used in the target deployment. Record unknown activation conditions.
2. Follow each entry point to the business outcome. Include persistence, outbound calls, and asynchronous consumers that change that outcome. Group entry points only when they share the same contract. Track distinct binding, authorization, or delivery behavior separately when relevant.
3. Build a working table in the task notes, with one row per distinct behavior or failure. Link the entry point and the evidence for its expected outcome. Record the risk, test identifier or gap, and last execution result. Update the rows as tests run or new branches emerge.

## Select and implement cases

Start with a flow whose failure would lose data, duplicate an irreversible effect, or break a widely used contract. Use repository evidence such as incidents, transaction boundaries, retry configuration, and existing assertions to order the rest. A pilot can end after one demonstrated flow. A project-wide request continues through the inventory.

For each flow, trace a successful outcome first. Then ask where a different input, state, or dependency response changes the promised outcome. Use these questions only where the implementation or contract makes the answer relevant.

| Project evidence | Question the test must answer |
| --- | --- |
| Validation, authorization, or tenant scoping | Which input or caller must be rejected, and which protected state must stay intact? |
| A transaction updates multiple records | After a failure between writes, what can another transaction observe? |
| A retrying client or redelivered message | Which effects may repeat? Which must occur on success, and which have only an upper limit? |
| A serializer, SDK, or versioned schema | Can the real reader consume representative older data or the actual writer's output? |
| An asynchronous job or timed transition | What observable event marks completion, and what should happen at the time boundary? |

For example, suppose a webhook contract promises one credit for a valid event and allows repeated delivery. Send the event through the real endpoint and verify the committed credit and amount. Send the same event ID again. Wait for that delivery to finish processing and verify that the ledger still contains one credit. HTTP success alone would also pass if the account were credited twice.

If the contract only limits credits to one per event, zero also satisfies that limit. Find the rule for successful posting before asserting an exact count. If another module consumes the credit event, track its outcome separately.

## Account for every flow

- Link each verified row to a test and the execution that passed. Record whether the expectation comes from a contract or captures observed behavior for comparison. Existing tests count when their assertions distinguish the identified failure and the runner executed them.
- Keep failing, skipped, undiscovered, and unrun cases open. If a missing contract, unavailable dependency, or baseline failure blocks verification, record the evidence and the next decision or check.
- Record the reason and scope decision for exclusions. A blocked in-scope flow remains a gap. Keep provider compatibility inferred from WireMock fixtures separate from behavior observed against the real provider.
- Close the baseline after the documented local command passes all in-scope suites from clean state. Require passing evidence for every in-scope behavior. Otherwise report partial coverage, name the unresolved flows, and give the command that reproduces the current result.
