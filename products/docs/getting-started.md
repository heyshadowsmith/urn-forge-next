# Getting Started

Welcome.

At this time, URN Forge does not validate or compile a contract.
It can read a contract file in YAML or JSON and check it against the meta-schema.
It can also run referential checks 1 to 4 on it, but it has no command for these steps.
Its tests show that the check rejects a contract that breaks a keyword of the meta-schema.

The product ships [the meta-schema of a capability domain contract](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-forge/contracts/capability-domain-contract.meta.v1.json).
It also ships three example contracts, for an account, an invoice and a shipment.
The [contracts folder](https://github.com/heyshadowsmith/urn-forge-next/tree/main/products/urn-forge/contracts) holds all four files.

## Names in a contract

The meta-schema rejects a name that is not lowercase or that does not have hyphens between its words.
This rule applies to the names of shape fields, states, commands, derivations and events, such as `account-status` and `suspend-account`.
An invariant ID starts with `inv-`, such as `inv-id-01`, and a precondition ID starts with `pre-`, such as `pre-id-01`.
The URN of an event is the URN of its contract, then `:event:`, then a last part that follows the same rule, such as `urn:domain:identity:account:event:suspended`.
But an expression reads a field by the lowerCamelCase spelling of its name, such as `account.accountStatus`.
