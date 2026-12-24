# URN Smith Fixtures

This directory contains the contracts that the tests of the product use as input.

## Contents

- [`test-contract-set/`](test-contract-set/README.md) holds the domain contracts that the tests load as the other contracts of a set, and that the `build` script builds.
- [`edges/`](edges/README.md) holds the domain contract and the implementation that the value generator tests build and check, with one definition per standard rule and rules of its own.
- [`emitter/`](emitter/README.md) holds the domain contracts and the implementation that the emitter tests read and the generated suite builds and checks.
- [`failures/`](failures/README.md) holds a domain contract, its implementation and its features, which the tests of a failing run copy, build and test.
- [`gated/`](gated/README.md) holds a domain contract, its implementation and its features, which the tests of the mutation gate and of the scenarios of rules copy, build and test.
- [`messages/`](messages/README.md) holds two domain contracts and a list of mistakes, which the test of the messages puts into them one at a time.
- [`refusals/`](refusals/README.md) holds a domain contract, its implementation and its features, which the tests of the scenario run and of the scenarios of rules copy, build, check and test.
- [`scenarios/`](scenarios/README.md) holds a domain contract, its implementation and its features, which the tests of the scenario check copy, build, check and test.
- [`stubs/`](stubs/README.md) holds a domain contract and its implementation, which the tests of the scenario stubs copy, build, check and test.
