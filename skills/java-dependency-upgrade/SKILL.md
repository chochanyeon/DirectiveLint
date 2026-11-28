---
name: java-dependency-upgrade
description: Upgrade Java dependencies, frameworks, or company SDKs in Maven and Gradle projects. Use when a version change or migration needs compatibility checks and build verification.
---

# Upgrade a Java dependency

## Find the version

1. Identify the dependency, affected modules, and target version. If the target is open, use release and compatibility evidence to choose it.
2. Find the source of the version. Check the declaration, parent POM, BOM, version catalog, build plugin, or dependency lock as applicable.
3. Record the current resolved version with Maven `dependency:tree` or Gradle `dependencyInsight`. Use the repository's build wrapper when available.

## Make the change

- Verify Java and platform compatibility before editing. Use release notes for the current and target versions.
- For a library update, change the declaration that controls the version. Keep unrelated dependencies out of the change.
- For a framework migration, follow the upstream migration guide. Update the APIs and settings that changed. Preview a matching [OpenRewrite recipe](https://docs.openrewrite.org/running-recipes/getting-started) when it helps. Review the diff before applying it.
- For a company SDK, use approved internal release notes, available source, or signatures from the SDK artifact. Verify changed call sites against that evidence. Keep private artifacts and details in approved systems.

## Verify the result

1. Check the resolved target version and any affected transitive dependencies.
2. Run the repository's build and relevant tests for the affected modules. Use an existing smoke test when the migration changes startup or runtime integration.
3. Report the version change, affected modules, and checks you ran. Name any compatibility or runtime behavior you could not verify.
