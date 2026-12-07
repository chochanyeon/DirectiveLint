---
name: spring-regression-tests
description: Build locally reproducible regression suites for Spring Boot projects. Use for a project baseline, a specific bug, or a dependency upgrade across modules and integrations.
---

# Write Spring regression tests

## Goal

Let a developer verify the project's in-scope Spring Boot behavior from a fresh checkout with one documented command. The suite starts and stops its dependencies. It requires the documented build toolchain, a supported container runtime, and access to required artifacts and images. It needs no shared services, manually seeded data, or developer-supplied service credentials. Each test checks an observable outcome and identifies the failed behavior.

## Define the scope

- For a bug or feature, trace the affected entry points and consumers. For a project-wide request, follow the [project coverage guide](references/project-coverage.md) to inventory flows and track them through verification.
- Read the build, active configuration, migrations, existing tests, and fixtures. Identify the modules that run each flow and the commands that actually discover their tests.
- Establish the expected outcome from a published contract, accepted example, incident, or existing test. Trace implementation, configuration, and committed effects to identify the domain rules each test needs. Record the evidence for each rule.
- When only current behavior is known, label the test as characterization. Ask a focused question when an unresolved rule changes what the test should assert. Continue with independent flows.

## Choose the test boundary

- State the defect a test should catch and the result that would expose it. Read existing assertions before adding a case. Strengthen an existing test when it already exercises that path.
- Use the smallest boundary that can reproduce the defect. Test a calculation in its owning module. Exercise real Spring wiring when binding, transactions, security configuration, serialization, or client configuration affects the result.
- Put flow tests in the runnable module that owns the entry point. For a handoff across processes, identify what the producer emits and what the consumer accepts. Claim end-to-end coverage only if the test exercises the handoff.
- Put new integration regression tests in a source set separate from `src/test`. Reuse an existing separate integration suite. Leave existing tests in place.
- For a new Gradle suite, register an on-demand `integrationTest` task. Use `src/integrationTest/java` for Java tests and `src/integrationTest/resources` for fixtures. Keep the suite independently runnable. Preserve default build and CI behavior for a pilot.

## Implement one flow at a time

- Name the test for the observable outcome. Seed only the state needed to distinguish success from the suspected failure.
- Start required databases and brokers with Testcontainers. Use the project's engine and version when available. Apply its migrations. For schema upgrades, also migrate representative data from the previous schema when preserved data is at risk.
- Route real outbound HTTP clients to WireMock. Match contract-relevant request fields and stub the response or failure that triggers the case. Start a real HTTP server when inbound transport behavior matters.
- Set test-owned endpoints and credentials before Spring initializes its clients. Check that the test configuration cannot fall back to developer or shared services. Wait for dependencies to be ready before sending test traffic.
- Isolate database rows, broker traffic, and WireMock history across cases, including parallel cases if supported.
- Assert the caller-visible result and durable effects that distinguish the failure. Read committed data from a separate transaction. For asynchronous flows, await a specific outcome with a deadline. For retries or duplicates, observe the terminal processing point before checking counts.

## Verify and close

- Run the selected test with the project build command. Confirm the runner discovered and executed it. Resolve setup failures before interpreting assertion results.
- For a bug, reproduce the intended assertion failure on the broken revision and pass on the fix. For an upgrade, run the same cases on both versions with the same fixtures and infrastructure. Record intentional changes to the contract.
- For a high-risk assertion without a broken revision, try a plausible defect in an isolated copy when practical. Record which assertion caught it. Keep the submitted changes free of the temporary defect.
- Document prerequisites and one command to run the full in-scope suite from the repository root. Use the build wrapper when present. State where to find failure details.
- Run that command from clean test state without developer overrides or manually started services. Verify test discovery and results for each in-scope suite. If fresh checkout conditions cannot be verified, report what still needs checking.
- Report executed results and remaining gaps. Identify external provider behavior or deployment settings that local tests cannot establish. For project work, reconcile every flow in the inventory before reporting completion.
