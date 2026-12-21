Feature: effect-check
  How the scan proves the Effect of a file, and the failures of an Effect none or additive that no check proves, or of a removal under a weaker Effect
  Checks that each file does no more than its Effect says

  Scenario: A modify of code with no removal
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: []
      """

  Scenario: A file that only comes with a change is not checked
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: true
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: []
      """

  Scenario: A mechanical change is Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: true
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "mechanical"
      additive-checked: false
      failures: []
      """

  Scenario: Code of Effect none that tests prove
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "test-backed"
      additive-checked: false
      failures: []
      """

  Scenario: Code of Effect none at the coverage minimum
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 80
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "test-backed"
      additive-checked: false
      failures: []
      """

  Scenario: Code of Effect none under the coverage minimum
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 79
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
      """

  Scenario: Code of Effect none with no coverage
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
      """

  Scenario: Code of Effect none with an edited test
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: true
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
      """

  Scenario: Code of Effect none with a failing suite
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "failed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
      """

  Scenario: Code of Effect none with an unknown suite
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "unknown"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none needs a mechanical check or tests: no existing test edited, suite passing and diff coverage at least the minimum"
      """

  Scenario: A build file of Effect none that tests prove
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "build"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "test-backed"
      additive-checked: false
      failures: []
      """

  Scenario: A build file of Effect none that no test proves
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "build"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 10
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "unverified"
      additive-checked: false
      failures: []
      """

  Scenario: Config of Effect none needs a mechanical check
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "config"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none on a config file needs a mechanical check, which did not pass"
      """

  Scenario: Deps of Effect none needs a mechanical check
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "deps"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-none"
          message: "Effect: none on a deps file needs a mechanical check, which did not pass"
      """

  Scenario: An instruction of Effect none is not proved
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "instruction"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "unverified"
      additive-checked: false
      failures: []
      """

  Scenario: An instruction of Effect additive is not proved
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "instruction"
      effect: "additive"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "additive"
      verification: "unverified"
      additive-checked: false
      failures: []
      """

  Scenario: Additive code with no problem is verified
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "additive"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "additive"
      verification: "verified"
      additive-checked: true
      failures: []
      """

  Scenario: Additive code with problems
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "additive"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: 
        - "existing lines were changed or deleted"
        - "an existing test file was modified or deleted"
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "additive"
      additive-checked: true
      failures: 
        - check: "verify"
          rule: "effect-additive"
          message: "existing lines were changed or deleted"
        - check: "verify"
          rule: "effect-additive"
          message: "an existing test file was modified or deleted"
      """

  Scenario: Additive config with no problem
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "config"
      effect: "additive"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "additive"
      verification: "verified"
      additive-checked: true
      failures: []
      """

  Scenario: A deleted file under Effect modify
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found file deleted"
      """

  Scenario: A deleted file under Effect remove
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "remove"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: 
        - "b"
        - "a"
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "remove"
      additive-checked: false
      failures: []
      """

  Scenario: Deleted exports in sorted order
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: 
        - "zeta"
        - "alpha"
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found deleted exports: alpha, zeta"
      """

  Scenario: Exports that could not be parsed
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: true
      gone-exports: 
        - "a"
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found exports could not be parsed"
      """

  Scenario: Removed flags
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "config"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: 
        - "a"
        - "b"
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found removed flags: a, b"
      """

  Scenario: Destructive schema operations
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "schema"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: 
        - "DROP TABLE a"
        - "DELETE FROM b"
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found destructive schema operations: DROP TABLE a | DELETE FROM b"
      """

  Scenario: Destructive lines outside a schema are no signal
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: 
        - "DROP TABLE a"
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: []
      """

  Scenario: A schema change with no destructive line
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "schema"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: []
      """

  Scenario: Removed dependencies
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "deps"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: 
        - "left-pad"
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared modify, but found removed dependencies: left-pad"
      """

  Scenario: Removed dependencies outside deps are no signal
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: false
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: 
        - "left-pad"
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: []
      """

  Scenario: Every removal signal under Effect additive
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "schema"
      effect: "additive"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: 
        - "no"
      deleted: true
      exports-unreadable: false
      gone-exports: 
        - "x"
      removed-flags: 
        - "f"
      destructive: 
        - "DROP x"
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "additive"
      additive-checked: true
      failures: 
        - check: "verify"
          rule: "effect-additive"
          message: "no"
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared additive, but found file deleted"
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared additive, but found deleted exports: x"
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared additive, but found removed flags: f"
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared additive, but found destructive schema operations: DROP x"
      """

  Scenario: A removal in a build file is no signal
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "build"
      effect: "modify"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "modify"
      additive-checked: false
      failures: []
      """

  Scenario: A removal under Effect none in code
    When I run "urn:urn-smith-tools:risk-scan:operation:effect-check" with:
      """
      surface: "code"
      effect: "none"
      companion: false
      mechanical: false
      tests-touched: false
      suite: "passed"
      coverage: 90
      d2-min-coverage: 80
      additive-problems: []
      deleted: true
      exports-unreadable: false
      gone-exports: []
      removed-flags: []
      destructive: []
      removed-dependencies: []
      """
    Then the output is "result":
      """
      effect: "none"
      verification: "test-backed"
      additive-checked: false
      failures: 
        - check: "verify"
          rule: "effect-under-declared"
          message: "declared none, but found file deleted"
      """
