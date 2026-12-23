Feature: allowed-effects
  The Effects that a commit can declare: none for style, refactor, docs, test, build and ci; none, modify and remove for chore; additive and modify for feat; modify for fix; none and modify for perf; modify and remove for instruction; each Effect for revert; modify and remove for each other breaking change; and no Effect for any other type. A chore can declare modify or remove only when it changes dependencies alone, which commit-checks checks
  Ties what a commit says about behavior to its type

  Scenario: The type style
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "style"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type refactor
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "refactor"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type docs
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "docs"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type test
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "test"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type build
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "build"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type ci
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "ci"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      """

  Scenario: The type chore
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "chore"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      - "modify"
      - "remove"
      """

  Scenario: The type feat
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "feat"
      breaking: false
      """
    Then the output is "result":
      """
      - "additive"
      - "modify"
      """

  Scenario: The type fix
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "fix"
      breaking: false
      """
    Then the output is "result":
      """
      - "modify"
      """

  Scenario: The type perf
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "perf"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      - "modify"
      """

  Scenario: The type instruction
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "instruction"
      breaking: false
      """
    Then the output is "result":
      """
      - "modify"
      - "remove"
      """

  Scenario: The type revert
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "revert"
      breaking: false
      """
    Then the output is "result":
      """
      - "none"
      - "additive"
      - "modify"
      - "remove"
      """

  Scenario: A breaking feature
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "feat"
      breaking: true
      """
    Then the output is "result":
      """
      - "modify"
      - "remove"
      """

  Scenario: A breaking style change
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "style"
      breaking: true
      """
    Then the output is "result":
      """
      - "modify"
      - "remove"
      """

  Scenario: A breaking revert still allows each Effect
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "revert"
      breaking: true
      """
    Then the output is "result":
      """
      - "none"
      - "additive"
      - "modify"
      - "remove"
      """

  Scenario: A type that is not known
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      type: "wip"
      breaking: false
      """
    Then the output is "result":
      """
      []
      """

  Scenario: A header with no type
    When I run "urn:urn-smith-tools:risk-scan:operation:allowed-effects" with:
      """
      breaking: false
      """
    Then the output is "result":
      """
      []
      """
