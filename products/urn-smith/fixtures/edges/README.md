# Edge Fixtures

This directory contains the domain contract `urn:acme:edges` at version 1.0.0 and its implementation, which the tests of the value generator use as input.

## Contents

- [`edges.contract.yaml`](edges.contract.yaml) holds one definition for each standard rule and format, narrowings, a union, and three rules of its own.
- [`edges.implementation.ts`](edges.implementation.ts) is the implementation of `urn:acme:edges`, with a check that throws a `Failure` on 0.
