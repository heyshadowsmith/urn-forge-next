# 0098: Keep two limits of the contract language for the first release

Status: accepted

Date: 2026-12-24

PR: [#327](https://github.com/heyshadowsmith/urn-forge-next/pull/327)

## Context

The contract language has two limits that make more work for some authors:

- A name is lowercase words joined by hyphens, so a property cannot have the name of a JSON key such as firstName.
- Two contracts in one set cannot have the same domain, also when their namespaces are different.
  The domain names the generated files.

The messages for these limits gave a pattern or a rule, and did not tell the author what to do.

## Options considered

- A property could have a JSON name beside its contract name, so that it matches a key such as firstName.
- The generated files could have the namespace and the domain in their names, so two could share a domain.

## Decision

The first release keeps the two limits.
The `check` command tells the author what the limit is and what to do:

- For a wrong name, it gives the nearest correct name, such as `first-name`.
  For a property, it also tells the author to change the key where the code reads the JSON.
- For a shared domain, it names the other contract, and tells the author to rename one of the domains.

## Consequences

Code that reads JSON with keys such as firstName must change each key to its contract name.
To use two contracts with the same domain together, an author must rename one of the domains.
Each limit can go away after the first release, and no contract that passes today breaks.

## Code

- [`products/urn-smith/src/contract/explain.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/explain.ts)
- [`products/urn-smith/src/contract/check-set.ts`](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/src/contract/check-set.ts)
