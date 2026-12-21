Feature: commit-checks
  The failures of a commit that claims an Effect on only test or docs files, a chore that changes more than dependencies, or a Flag that the registry does not turn off
  Keeps each commit to an Effect and a Flag that its files allow

  Scenario: A feat that changes code
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "additive"
      surfaces: 
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A test commit that claims an Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "test"
      effect: "modify"
      surfaces: 
        - "test"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "lint"
        rule: "trailer-effect-companion"
        message: "commits that touch only test or docs files must use Effect: none"
      """

  Scenario: A commit of tests and docs that claims an Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "additive"
      surfaces: 
        - "test"
        - "docs"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "lint"
        rule: "trailer-effect-companion"
        message: "commits that touch only test or docs files must use Effect: none"
      """

  Scenario: A test commit of Effect none
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "test"
      effect: "none"
      surfaces: 
        - "test"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A test commit with no Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "test"
      surfaces: 
        - "test"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A commit of tests and code may claim an Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "modify"
      surfaces: 
        - "test"
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A commit that changes no scored file
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "modify"
      surfaces: []
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore that modifies only dependencies
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "modify"
      surfaces: 
        - "deps"
        - "deps"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore that modifies code
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "modify"
      surfaces: 
        - "deps"
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "lint"
        rule: "trailer-effect-type-compat"
        message: "chore allows Effect: modify or remove only for dependency changes"
      """

  Scenario: A chore that removes code
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "remove"
      surfaces: 
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "lint"
        rule: "trailer-effect-type-compat"
        message: "chore allows Effect: modify or remove only for dependency changes"
      """

  Scenario: A chore of Effect none that changes code
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "none"
      surfaces: 
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore that modifies nothing scored
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "modify"
      surfaces: []
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A fix that modifies code is not a chore
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "fix"
      effect: "modify"
      surfaces: 
        - "code"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A chore that changes only tests
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "chore"
      effect: "modify"
      surfaces: 
        - "test"
      flags: []
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "lint"
        rule: "trailer-effect-companion"
        message: "commits that touch only test or docs files must use Effect: none"
      - check: "lint"
        rule: "trailer-effect-type-compat"
        message: "chore allows Effect: modify or remove only for dependency changes"
      """

  Scenario: A flag that the registry turns off
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "additive"
      surfaces: 
        - "code"
      flags: 
        - "beta"
      off-flags: 
        - "beta"
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A flag that the registry does not turn off
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "additive"
      surfaces: 
        - "code"
      flags: 
        - "beta"
      off-flags: []
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "flag-registered-off"
        message: "Flag: beta is not in the flag registry with default: off"
      """

  Scenario: Each flag gets its own failure
    When I run "urn:urn-smith-tools:risk-scan:operation:commit-checks" with:
      """
      type: "feat"
      effect: "additive"
      surfaces: 
        - "code"
      flags: 
        - "a"
        - "b"
        - "c"
      off-flags: 
        - "b"
      """
    Then the output is "result":
      """
      - check: "verify"
        rule: "flag-registered-off"
        message: "Flag: a is not in the flag registry with default: off"
      - check: "verify"
        rule: "flag-registered-off"
        message: "Flag: c is not in the flag registry with default: off"
      """
