Feature: reason-words
  The reason in plain words, as the end of a sentence that starts with the file
  Tells a reviewer who does not know the scan why a file has its score

  Scenario: Chance of a bug for none, mechanical
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "none-mechanical"
      """
    Then the output is "result":
      """
      "changes no behavior, and a tool checked it"
      """

  Scenario: Chance of a bug for none, test-backed
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "none-test-backed"
      """
    Then the output is "result":
      """
      "changes no behavior, and tests show it"
      """

  Scenario: Chance of a bug for additive, verified unreachable
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "additive-verified"
      """
    Then the output is "result":
      """
      "only adds code that nothing calls yet"
      """

  Scenario: Chance of a bug for dependency changes
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "dependency-changes"
      """
    Then the output is "result":
      """
      "changes dependencies"
      """

  Scenario: Chance of a bug for lockfile without its manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "lockfile-alone"
      """
    Then the output is "result":
      """
      "changes a lockfile without its manifest"
      """

  Scenario: Chance of a bug for modify, 1 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines"
        effect: "modify"
        count: 1
      """
    Then the output is "result":
      """
      "changes 1 logic line"
      """

  Scenario: Chance of a bug for additive (unverified), 1234 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines-unproven"
        effect: "additive"
        count: 1234
      """
    Then the output is "result":
      """
      "adds 1,234 logic lines, and its Effect is not proven"
      """

  Scenario: Chance of a bug for remove, 3 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines"
        effect: "remove"
        count: 3
      """
    Then the output is "result":
      """
      "removes 3 logic lines"
      """

  Scenario: Chance of a bug for none, 2 logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines"
        effect: "none"
        count: 2
      """
    Then the output is "result":
      """
      "touches 2 logic lines"
      """

  Scenario: Chance of a bug for complexity +1
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "complexity"
        count: 1
      """
    Then the output is "result":
      """
      "adds 1 branch to the logic"
      """

  Scenario: Chance of a bug for complexity +12
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "complexity"
        count: 12
      """
    Then the output is "result":
      """
      "adds 12 branches to the logic"
      """

  Scenario: Chance of a bug for hotspot, 1 incident
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "hotspot"
        count: 1
      """
    Then the output is "result":
      """
      "is a hotspot, with 1 past incident"
      """

  Scenario: Chance of a bug for hotspot, 3 incidents
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "hotspot"
        count: 3
      """
    Then the output is "result":
      """
      "is a hotspot, with 3 past incidents"
      """

  Scenario: Chance of a bug for concurrency pattern Mutex|Lock
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "concurrency-pattern"
        pattern: "Mutex|Lock"
      """
    Then the output is "result":
      """
      "matches the concurrency pattern `Mutex|Lock`"
      """

  Scenario: Chance of a bug for docs
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "companion-file"
        surface: "docs"
      """
    Then the output is "result":
      """
      "is a docs file"
      """

  Scenario: Chance of a bug for test
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "companion-file"
        surface: "test"
      """
    Then the output is "result":
      """
      "is a test file"
      """

  Scenario: Chance we miss it for docs
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "docs-only"
      """
    Then the output is "result":
      """
      "is only docs"
      """

  Scenario: Chance we miss it for none, mechanical check
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "mechanical-check"
      """
    Then the output is "result":
      """
      "passes the no-change check"
      """

  Scenario: Chance we miss it for full coverage behind a default-off flag
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "full-coverage-behind-flag"
      """
    Then the output is "result":
      """
      "has full test coverage behind an off flag"
      """

  Scenario: Chance we miss it for test, run by CI
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "run-by-ci"
        surface: "test"
      """
    Then the output is "result":
      """
      "runs in CI"
      """

  Scenario: Chance we miss it for build, run by CI
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "run-by-ci"
        surface: "build"
      """
    Then the output is "result":
      """
      "runs in CI"
      """

  Scenario: Chance we miss it for instruction, read by agents with no test signal
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "instruction"
      """
    Then the output is "result":
      """
      "steers agents, and no test checks it"
      """

  Scenario: Chance we miss it for risk map validates and the suite passes
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "risk-map-valid"
      """
    Then the output is "result":
      """
      "validates, and the tests pass"
      """

  Scenario: Chance we miss it for risk map fails validation or the suite
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "risk-map-invalid"
      """
    Then the output is "result":
      """
      "fails validation or the tests"
      """

  Scenario: Chance we miss it for flag registry values only
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "registry-values"
      """
    Then the output is "result":
      """
      "changes only flag values"
      """

  Scenario: Chance we miss it for deps, suite not passing
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "deps-failing"
      """
    Then the output is "result":
      """
      "comes with failing tests"
      """

  Scenario: Chance we miss it for deps, canary
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "deps-canary"
      """
    Then the output is "result":
      """
      "is a canary dependency"
      """

  Scenario: Chance we miss it for deps, suite passes
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "deps-passing"
      """
    Then the output is "result":
      """
      "passes the tests"
      """

  Scenario: Chance we miss it for schema, migration checks pass
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "schema-pass"
      """
    Then the output is "result":
      """
      "passes the migration checks"
      """

  Scenario: Chance we miss it for schema, migration checks fail
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "schema-fail"
      """
    Then the output is "result":
      """
      "fails the migration checks"
      """

  Scenario: Chance we miss it for schema, no migration checker configured
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "schema-unchecked"
      """
    Then the output is "result":
      """
      "has no migration check"
      """

  Scenario: Chance we miss it for workflow, runs on this pull request
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "workflow-on-pull-request"
      """
    Then the output is "result":
      """
      "runs on this PR"
      """

  Scenario: Chance we miss it for loaded by tested code, suite passes
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "loaded-passing"
      """
    Then the output is "result":
      """
      "is loaded by tested code, and the tests pass"
      """

  Scenario: Chance we miss it for loaded by tested code, suite not passing
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "loaded-failing"
      """
    Then the output is "result":
      """
      "is loaded by tested code, and the tests fail"
      """

  Scenario: Chance we miss it for no coverage data
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "no-coverage-data"
      """
    Then the output is "result":
      """
      "has no test coverage"
      """

  Scenario: Chance we miss it for not executable, no test signal
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "not-executable"
      """
    Then the output is "result":
      """
      "has nothing that tests it"
      """

  Scenario: Chance we miss it for coverage 0%
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "no-coverage"
      """
    Then the output is "result":
      """
      "has no test coverage"
      """

  Scenario: Chance we miss it for coverage 0%, no logic lines
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "no-coverage-no-logic"
      """
    Then the output is "result":
      """
      "has no test coverage and no logic"
      """

  Scenario: Chance we miss it for coverage 85%
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "coverage"
        count: 85
      """
    Then the output is "result":
      """
      "has 85% test coverage"
      """

  Scenario: Chance we miss it for coverage 100% with rollout control
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "coverage-with-control"
        count: 100
      """
    Then the output is "result":
      """
      "has 100% test coverage, behind a rollout control"
      """

  Scenario: A file that is scored with its manifest
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "with-manifest"
      """
    Then the output is "result":
      """
      "is scored with its manifest"
      """

  Scenario: A small count that has no separator
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines"
        effect: "modify"
        count: 999
      """
    Then the output is "result":
      """
      "changes 999 logic lines"
      """

  Scenario: A count of millions
    When I run "urn:urn-smith-tools:risk-scan:operation:reason-words" with:
      """
      reason:
        name: "logic-lines"
        effect: "modify"
        count: 1234567
      """
    Then the output is "result":
      """
      "changes 1,234,567 logic lines"
      """
